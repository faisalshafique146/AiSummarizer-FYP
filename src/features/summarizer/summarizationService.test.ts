import { afterEach, describe, expect, it, vi } from "vitest";
import { summarizeText } from "./summarizationService";
import { MIN_SUMMARIZE_WORD_COUNT } from "./types";

const validSource = Array.from(
  { length: MIN_SUMMARIZE_WORD_COUNT },
  (_, index) => `word${String(index + 1)}`,
).join(" ");

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("summarization client service", () => {
  it("parses a successful internal API response", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      Response.json({ ok: true, summary: "A useful summary." }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const controller = new AbortController();

    await expect(
      summarizeText(`  ${validSource}  `, controller.signal),
    ).resolves.toBe("A useful summary.");
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/summarize",
      expect.objectContaining({
        body: JSON.stringify({ text: validSource }),
        method: "POST",
        signal: controller.signal,
      }),
    );
  });

  it("preserves typed safe errors returned by the API", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>().mockResolvedValue(
        Response.json(
          {
            ok: false,
            error: {
              code: "MODEL_UNAVAILABLE",
              message: "The summarization model is temporarily unavailable.",
              retryable: true,
            },
          },
          { status: 503 },
        ),
      ),
    );

    await expect(
      summarizeText(validSource, new AbortController().signal),
    ).rejects.toMatchObject({
      details: {
        code: "MODEL_UNAVAILABLE",
        message: "The summarization model is temporarily unavailable.",
        retryable: true,
      },
    });
  });

  it("maps non-JSON responses without exposing their contents", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>().mockResolvedValue(
        new Response("<html>proxy failure</html>", {
          headers: { "Content-Type": "text/html" },
          status: 502,
        }),
      ),
    );

    await expect(
      summarizeText(validSource, new AbortController().signal),
    ).rejects.toMatchObject({
      details: {
        code: "INVALID_RESPONSE",
        message: "The summarization service returned an invalid response.",
        retryable: true,
      },
    });
  });

  it("preserves the quota error and disables retry instead of reporting an invalid response", async () => {
    const error = {
      code: "PROVIDER_QUOTA_EXCEEDED",
      message:
        "The summarization service needs inference credits. The site owner must add credits before summaries can be generated.",
      retryable: false,
    };
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>().mockResolvedValue(
        Response.json({ ok: false, error }, { status: 503 }),
      ),
    );

    await expect(
      summarizeText(validSource, new AbortController().signal),
    ).rejects.toMatchObject({ details: error });
  });
});
