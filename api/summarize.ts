// Keep this function self-contained. Vercel compiles files in `api/` separately
// from the Vite client, so runtime imports from `src/` can make the function
// fail during cold start before its request-level error handling can run.
const maximumTextLength = 12_000;
const minimumWordCount = 30;

type SummarizeErrorCode =
  | "EMPTY_TEXT"
  | "INPUT_TOO_SHORT"
  | "INPUT_TOO_LARGE"
  | "INVALID_REQUEST"
  | "METHOD_NOT_ALLOWED"
  | "MODEL_UNAVAILABLE"
  | "PROVIDER_QUOTA_EXCEEDED"
  | "RATE_LIMITED"
  | "SERVER_CONFIGURATION"
  | "UNUSABLE_SUMMARY"
  | "UPSTREAM_FAILURE";

interface SummarizeError {
  code: SummarizeErrorCode;
  message: string;
  retryable: boolean;
}

interface SummarizeRequest {
  text: string;
}

type SummarizeResponse =
  | { ok: true; summary: string }
  | { ok: false; error: SummarizeError };

type SummarizeTextValidation =
  | { valid: true; text: string }
  | { valid: false; error: SummarizeError };

const hubApi = "https://huggingface.co/api";
// Leave five seconds for Vercel to send a typed response after a queue timeout.
const upstreamTimeoutMilliseconds = 55_000;

const invocationFailure: SummarizeError = {
  code: "UPSTREAM_FAILURE",
  message: "The summarization service could not process the request.",
  retryable: true,
};

function countWords(value: string): number {
  const trimmedValue = value.trim();
  return trimmedValue ? trimmedValue.split(/\s+/u).length : 0;
}

function validateSummarizeText(input: string): SummarizeTextValidation {
  const text = input.trim();

  if (!text) {
    return {
      valid: false,
      error: {
        code: "EMPTY_TEXT",
        message: "Enter text to summarize.",
        retryable: false,
      },
    };
  }

  if (text.length > maximumTextLength) {
    return {
      valid: false,
      error: {
        code: "INPUT_TOO_LARGE",
        message: `Text must be ${maximumTextLength.toLocaleString()} characters or fewer.`,
        retryable: false,
      },
    };
  }

  if (countWords(text) < minimumWordCount) {
    return {
      valid: false,
      error: {
        code: "INPUT_TOO_SHORT",
        message: `Add at least ${minimumWordCount.toLocaleString()} words so there is enough source material to summarize.`,
        retryable: false,
      },
    };
  }

  return { valid: true, text };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function errorResponse(
  status: number,
  error: SummarizeError,
  headers?: HeadersInit,
): Response {
  const response: SummarizeResponse = { ok: false, error };
  const responseHeaders = new Headers(headers);
  responseHeaders.set("Cache-Control", "no-store");

  return Response.json(response, { status, headers: responseHeaders });
}

function successResponse(summary: string): Response {
  const response: SummarizeResponse = { ok: true, summary };

  return Response.json(response, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}

function validateRequestBody(
  body: unknown,
):
  | { valid: true; request: SummarizeRequest }
  | { valid: false; status: number; error: SummarizeError } {
  if (!isRecord(body) || typeof body.text !== "string") {
    return {
      valid: false,
      status: 400,
      error: {
        code: "INVALID_REQUEST",
        message: "The request body must contain a text string.",
        retryable: false,
      },
    };
  }

  const validation = validateSummarizeText(body.text);

  if (!validation.valid) {
    return {
      valid: false,
      status: validation.error.code === "INPUT_TOO_LARGE" ? 413 : 400,
      error: validation.error,
    };
  }

  return { valid: true, request: { text: validation.text } };
}

function quotaFailure(): Response {
  return errorResponse(503, {
    code: "PROVIDER_QUOTA_EXCEEDED",
    message: "The daily ZeroGPU limit has been reached. Try again after the quota resets.",
    retryable: false,
  });
}

function mapUpstreamFailure(response: Response): Response {
  if (response.status === 402) return quotaFailure();

  if (response.status === 401 || response.status === 403) {
    return errorResponse(503, {
      code: "SERVER_CONFIGURATION",
      message: "The summarization service is not configured correctly.",
      retryable: false,
    });
  }

  if (response.status === 429) {
    const retryAfter = response.headers.get("Retry-After");
    const headers = retryAfter ? { "Retry-After": retryAfter } : undefined;

    return errorResponse(
      429,
      {
        code: "RATE_LIMITED",
        message: "The summarization service is busy. Try again shortly.",
        retryable: true,
      },
      headers,
    );
  }

  if (
    response.status === 404 ||
    response.status === 410 ||
    response.status === 503
  ) {
    const retryable = response.status === 503;

    return errorResponse(retryable ? 503 : 502, {
      code: "MODEL_UNAVAILABLE",
      message: retryable
        ? "The summarization model is loading or temporarily unavailable."
        : "The configured summarization model is unavailable.",
      retryable,
    });
  }

  return errorResponse(502, {
    code: "UPSTREAM_FAILURE",
    message: "The summarization provider could not complete the request.",
    retryable: response.status >= 500,
  });
}

function invalidProviderResponse(): Response {
  return errorResponse(502, {
    code: "UPSTREAM_FAILURE",
    message: "The summarization service returned an unexpected response.",
    retryable: true,
  });
}

function readSpaceResult(events: string): string | Response {
  // Gradio emits heartbeats and optional progress before the terminal event.
  for (const frame of events.split(/\r?\n\r?\n/u)) {
    const lines = frame.split(/\r?\n/u);
    const event = lines.find((line) => line.startsWith("event:"))?.slice(6).trim();
    if (event !== "complete" && event !== "error") continue;

    const data = lines.filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trimStart()).join("\n");
    if (event === "error") {
      if (/quota|gpu time limit/iu.test(data)) return quotaFailure();
      return errorResponse(503, {
        code: "MODEL_UNAVAILABLE",
        message: "The summarizer couldn’t finish the request. Try again later.",
        retryable: true,
      });
    }

    const result: unknown = JSON.parse(data);
    const summary = Array.isArray(result) && typeof result[0] === "string"
      ? result[0].trim() : "";
    return summary || invalidProviderResponse();
  }
  return invalidProviderResponse();
}

async function summarizeWithSpace(text: string, token: string, signal: AbortSignal): Promise<string | Response> {
  const options = {
    headers: { Authorization: `Bearer ${token}` },
    redirect: "error",
    signal,
  } satisfies RequestInit;

  // Resolve only the runtime token owner's private Space. Never take an
  // upstream host from a browser request or follow redirects with credentials.
  const identity = await fetch(`${hubApi}/whoami-v2`, options);
  if (!identity.ok) return mapUpstreamFailure(identity);
  const owner: unknown = await identity.json();
  if (!isRecord(owner) || typeof owner.name !== "string") return invalidProviderResponse();

  const id = `${encodeURIComponent(owner.name)}/hisumz-bart`;
  const metadata = await fetch(`${hubApi}/spaces/${id}`, options);
  if (!metadata.ok) return mapUpstreamFailure(metadata);
  const space: unknown = await metadata.json();
  if (!isRecord(space) || space.id !== id || space.private !== true ||
      typeof space.host !== "string" || !/^https:\/\/[a-z0-9-]+\.hf\.space$/u.test(space.host)) {
    return invalidProviderResponse();
  }

  const endpoint = `${space.host}/gradio_api/call/summarize`;
  const queued = await fetch(endpoint, {
    ...options,
    method: "POST",
    headers: { ...options.headers, "Content-Type": "application/json" },
    body: JSON.stringify({ data: [text] }),
  });
  if (!queued.ok) return mapUpstreamFailure(queued);
  const job: unknown = await queued.json();
  if (!isRecord(job) || typeof job.event_id !== "string" ||
      !/^[a-zA-Z0-9_-]{1,128}$/u.test(job.event_id)) {
    return invalidProviderResponse();
  }

  const result = await fetch(`${endpoint}/${job.event_id}`, options);
  if (!result.ok) return mapUpstreamFailure(result);
  return readSpaceResult(await result.text());
}

export async function handleSummarizeRequest(
  request: Request,
  tokenValue: string | undefined,
): Promise<Response> {
  if (request.method !== "POST") {
    return errorResponse(
      405,
      {
        code: "METHOD_NOT_ALLOWED",
        message: "Use POST for this endpoint.",
        retryable: false,
      },
      { Allow: "POST" },
    );
  }

  const contentType = request.headers.get("Content-Type");
  const mediaType = contentType?.split(";").at(0)?.trim().toLowerCase();

  if (mediaType !== "application/json") {
    return errorResponse(415, {
      code: "INVALID_REQUEST",
      message: "The request body must be JSON.",
      retryable: false,
    });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return errorResponse(400, {
      code: "INVALID_REQUEST",
      message: "The request body contains invalid JSON.",
      retryable: false,
    });
  }

  const validation = validateRequestBody(body);

  if (!validation.valid) {
    return errorResponse(validation.status, validation.error);
  }

  const token = tokenValue?.trim();

  if (!token) {
    return errorResponse(503, {
      code: "SERVER_CONFIGURATION",
      message: "The summarization service is not configured correctly.",
      retryable: false,
    });
  }

  const signal = AbortSignal.any([
    request.signal,
    AbortSignal.timeout(upstreamTimeoutMilliseconds),
  ]);
  let summary: string | Response;
  try {
    summary = await summarizeWithSpace(validation.request.text, token, signal);
  } catch (error: unknown) {
    if (error instanceof SyntaxError) return invalidProviderResponse();
    return errorResponse(signal.aborted ? 504 : 502, {
      code: "UPSTREAM_FAILURE",
      message: signal.aborted
        ? "The summarizer took too long. Please try again shortly."
        : "The summarization provider could not be reached.",
      retryable: true,
    });
  }

  if (summary instanceof Response) return summary;

  if (countWords(summary) >= countWords(validation.request.text)) {
    return errorResponse(422, {
      code: "UNUSABLE_SUMMARY",
      message:
        "The source is already too concise or repetitive to summarize reliably. Try a longer, more detailed passage.",
      retryable: false,
    });
  }

  return successResponse(summary);
}

export default {
  async fetch(request: Request): Promise<Response> {
    try {
      return await handleSummarizeRequest(
        request,
        process.env.HUGGING_FACE_API_TOKEN,
      );
    } catch {
      // Exception details can include headers, request text or provider data.
      console.error("Unhandled summarization function error");
      return errorResponse(500, invocationFailure);
    }
  },
};
