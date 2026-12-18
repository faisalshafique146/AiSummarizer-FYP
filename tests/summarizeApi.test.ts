// @vitest-environment node

import { afterEach, describe, expect, it, vi } from "vitest";
import {
  MAX_SUMMARIZE_TEXT_LENGTH,
  MIN_SUMMARIZE_WORD_COUNT,
} from "../src/features/summarizer/types.ts";
import vercelHandler, { handleSummarizeRequest } from "../api/summarize.ts";

const validSource = Array.from(
  { length: MIN_SUMMARIZE_WORD_COUNT },
  (_, index) => `word${String(index + 1)}`,
).join(" ");

function postRequest(body: unknown): Request {
  return new Request("http://localhost/api/summarize", {
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
    method: "POST",
  });
}

const space = { id: "reader/hisumz-bart", private: true, host: "https://reader-hisumz-bart.hf.space" };

function mockSpace() {
  const fetchMock = vi.fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json({ name: "reader" }))
    .mockResolvedValueOnce(Response.json(space))
    .mockResolvedValueOnce(Response.json({ event_id: "job123" }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("summarize API handler", () => {
  it("serves JSON through Vercel's Web Handler entry point", async () => {
    const response = await vercelHandler.fetch(
      new Request("https://example.com/api/summarize"),
    );
    const payload: unknown = await response.json();

    expect(response.status).toBe(405);
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(payload).toMatchObject({
      ok: false,
      error: { code: "METHOD_NOT_ALLOWED" },
    });
  });

  it("keeps unexpected exception details out of logs and API responses", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const request = postRequest({ text: validSource });
    Object.defineProperty(request, "method", {
      get() {
        throw new Error("Sensitive request details", { cause: validSource });
      },
    });

    const response = await vercelHandler.fetch(request);
    const payload: unknown = await response.json();

    expect(response.status).toBe(500);
    expect(log).toHaveBeenCalledExactlyOnceWith("Unhandled summarization function error");
    expect(JSON.stringify(payload)).not.toContain("Sensitive request details");
    expect(JSON.stringify(payload)).not.toContain(validSource);
    expect(payload).toMatchObject({
      ok: false,
      error: { code: "UPSTREAM_FAILURE", retryable: true },
    });
  });

  it("rejects whitespace-only input before calling the provider", async () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleSummarizeRequest(postRequest({ text: "   " }), "token");
    const payload: unknown = await response.json();

    expect(response.status).toBe(400);
    expect(payload).toEqual({
      ok: false,
      error: {
        code: "EMPTY_TEXT",
        message: "Enter text to summarize.",
        retryable: false,
      },
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects input beyond the shared client/server limit", async () => {
    const response = await handleSummarizeRequest(
      postRequest({ text: "a".repeat(MAX_SUMMARIZE_TEXT_LENGTH + 1) }),
      "token",
    );
    const payload: unknown = await response.json();

    expect(response.status).toBe(413);
    expect(payload).toMatchObject({
      ok: false,
      error: { code: "INPUT_TOO_LARGE", retryable: false },
    });
  });

  it("rejects a title or fragment before calling the provider", async () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleSummarizeRequest(
      postRequest({ text: "994. Rotting Oranges" }),
      "token",
    );
    const payload: unknown = await response.json();

    expect(response.status).toBe(400);
    expect(payload).toMatchObject({
      ok: false,
      error: { code: "INPUT_TOO_SHORT", retryable: false },
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("maps provider rate limits to a safe typed error", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response("provider details", {
        headers: { "Retry-After": "30" },
        status: 429,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleSummarizeRequest(
      postRequest({ text: validSource }),
      "token",
    );
    const payload: unknown = await response.json();

    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("30");
    expect(payload).toEqual({
      ok: false,
      error: {
        code: "RATE_LIMITED",
        message: "The summarization service is busy. Try again shortly.",
        retryable: true,
      },
    });
  });

  it("keeps quota errors from a queued job private and non-retryable", async () => {
    const fetchMock = mockSpace().mockResolvedValueOnce(
      new Response('event: error\ndata: "GPU quota exceeded: private account details"\n\n'),
    );

    const response = await handleSummarizeRequest(
      postRequest({ text: validSource }),
      "token",
    );

    expect(response.status).toBe(503);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.json()).toEqual({
      ok: false,
      error: {
        code: "PROVIDER_QUOTA_EXCEEDED",
        message:
          "The daily ZeroGPU limit has been reached. Try again after the quota resets.",
        retryable: false,
      },
    });
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it("submits only to the private Space and reads the completed event after heartbeats", async () => {
    const fetchMock = mockSpace().mockResolvedValueOnce(
      new Response('event: heartbeat\r\ndata: null\r\n\r\nevent: complete\r\ndata: ["  A concise result.  "]\r\n\r\n'),
    );
    const response = await handleSummarizeRequest(postRequest({ text: validSource }), "token");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, summary: "A concise result." });
    const endpoint = space.host + "/gradio_api/call/summarize";
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      "https://huggingface.co/api/whoami-v2",
      "https://huggingface.co/api/spaces/reader/hisumz-bart",
      endpoint,
      endpoint + "/job123",
    ]);
    expect(fetchMock.mock.calls[2]?.[1]?.body).toBe(JSON.stringify({ data: [validSource] }));
    for (const [, options] of fetchMock.mock.calls) {
      expect(options?.headers).toMatchObject({ Authorization: "Bearer token" });
      expect(options?.redirect).toBe("error");
    }
  });

  it("does not forward the token or source to an untrusted host", async () => {
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ name: "reader" }))
      .mockResolvedValueOnce(Response.json({ ...space, host: "https://reader.hf.space.example.org" }));
    vi.stubGlobal("fetch", fetchMock);
    const response = await handleSummarizeRequest(postRequest({ text: validSource }), "token");
    expect(response.status).toBe(502);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it.each(["event: heartbeat\ndata: null", "event: complete\ndata: not-json", "event: error\ndata: null"])(
    "handles incomplete or failed result streams safely",
    async (stream) => {
      mockSpace().mockResolvedValueOnce(new Response(stream));
      const response = await handleSummarizeRequest(postRequest({ text: validSource }), "token");
      expect(response.ok).toBe(false);
      expect(await response.json()).toMatchObject({ ok: false, error: { retryable: true } });
    },
  );

  it("rejects a model result that is not shorter than its source", async () => {
    mockSpace().mockResolvedValueOnce(
      new Response(`event: complete\ndata: ${JSON.stringify([validSource])}\n\n`),
    );

    const response = await handleSummarizeRequest(
      postRequest({ text: validSource }),
      "token",
    );
    const payload: unknown = await response.json();

    expect(response.status).toBe(422);
    expect(payload).toEqual({
      ok: false,
      error: {
        code: "UNUSABLE_SUMMARY",
        message:
          "The source is already too concise or repetitive to summarize reliably. Try a longer, more detailed passage.",
        retryable: false,
      },
    });
  });
});
