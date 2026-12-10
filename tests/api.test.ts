import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { handleRun } from "@/lib/lab/api";
import { AiError, generateJson, hasKey } from "@/lib/lab/gemini";
import { rateLimit } from "@/lib/lab/rate-limit";
import { POST } from "@/app/api/run/route";

vi.mock("@/lib/lab/gemini", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/lab/gemini")>()),
  hasKey: vi.fn(),
  generateJson: vi.fn(),
}));

vi.mock("@/lib/lab/rate-limit", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/lab/rate-limit")>()),
  rateLimit: vi.fn(),
}));

const input = z.object({
  text: z.string().min(1),
});

const run = vi.fn(async () => ({
  summary: "ok",
}));

function request(body: string, headers?: Record<string, string>) {
  return new Request("http://localhost/api/run", {
    method: "POST",
    body,
    headers,
  });
}

beforeEach(() => {
  vi.mocked(hasKey).mockReturnValue(true);

  vi.mocked(rateLimit).mockReturnValue({
    ok: true,
  });
});

describe("API error mapping", () => {
  it("returns NO_KEY 503 without invoking AI", async () => {
    vi.mocked(hasKey).mockReturnValue(false);

    const response = await handleRun({
      req: request('{"text":"hello"}'),
      input,
      run,
    });

    expect(response.status).toBe(503);

    expect((await response.json()).error).toEqual({
      code: "NO_KEY",
      message: "Live AI is off for this demo. Try one of the samples.",
    });

    expect(run).not.toHaveBeenCalled();
    expect(generateJson).not.toHaveBeenCalled();
  });

  it.each<Record<string, string>>([
    {},
    {
      "content-length": "1000",
    },
  ])("returns TOO_LARGE 413 for actual or declared size", async (headers) => {
    const response = await handleRun({
      req: request("x".repeat(100), headers),
      input,
      maxBytes: 30,
      run,
    });

    expect(response.status).toBe(413);
    expect((await response.json()).error.code).toBe("TOO_LARGE");
    expect(run).not.toHaveBeenCalled();
  });

  it("counts UTF-8 bytes rather than JavaScript characters", async () => {
    const response = await handleRun({
      req: request(
        JSON.stringify({
          text: "é".repeat(10),
        }),
      ),

      input,
      maxBytes: 25,
      run,
    });

    expect(response.status).toBe(413);
  });

  it.each(['{"text":3}', "not json", '{"text":""}'])(
    "returns BAD_INPUT 400 for %s",
    async (body) => {
      const response = await handleRun({
        req: request(body),
        input,
        run,
      });

      expect(response.status).toBe(400);
      expect((await response.json()).error.code).toBe("BAD_INPUT");
    },
  );

  it("returns a rate limit and HTTP Retry-After", async () => {
    vi.mocked(rateLimit).mockReturnValue({
      ok: false,
      retryAfter: 42,
    });

    const response = await handleRun({
      req: request("{}"),
      input,
      run,
    });

    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("42");
    expect((await response.json()).error.retryAfter).toBe(42);
  });

  it("does not expose unexpected exception details", async () => {
    const response = await handleRun({
      req: request('{"text":"hello"}'),
      input,

      run: async () => {
        throw new Error("private input");
      },
    });

    expect(response.status).toBe(502);
    expect(await response.text()).not.toContain("private input");
  });

  it("maps typed AI failures", async () => {
    const response = await handleRun({
      req: request('{"text":"hello"}'),
      input,

      run: async () => {
        throw new AiError("AI_FAILED", "Please retry.");
      },
    });

    expect(response.status).toBe(502);
    expect((await response.json()).error.code).toBe("AI_FAILED");
  });

  it("runs the reviews route and applies deterministic holds", async () => {
    vi.mocked(generateJson).mockResolvedValue({
      data: {
        reviews: [
          {
            sentiment: "positive",
            score: 0.8,

            topics: [
              {
                topic: "food",
                sentiment: "positive",
              },
            ],

            gist: "Good pizza",
            reply: "Thank you for the feedback about the pizza.",
          },
        ],
      },

      model: "mock",
      ms: 25,
    });

    const response = await POST(
      request(
        JSON.stringify({
          business: {
            name: "Fictional Cafe",
          },

          tone: "warm",

          reviews: [
            {
              stars: 1,
              text: "Good pizza, long wait.",
            },
          ],
        }),
      ),
    );

    const result = await response.json();
    expect(response.status).toBe(200);
    expect(result.mode).toBe("live");
    expect(result.output.reviews[0].flag).toBe("held");
    expect(result.output.reviews[0].alert).toContain("Never auto-post");

    expect(result.steps.map((step: { id: string }) => step.id)).toEqual([
      "fetched",
      "sentiment",
      "topics",
      "drafts",
      "rules",
    ]);

    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });

  it("rejects a batch that has missing AI results", async () => {
    vi.mocked(generateJson).mockResolvedValue({
      data: {
        reviews: [],
      },

      model: "mock",
      ms: 1,
    });

    const response = await POST(
      request(
        JSON.stringify({
          business: {
            name: "Example",
          },

          tone: "short",

          reviews: [
            {
              stars: 5,
              text: "Great.",
            },
          ],
        }),
      ),
    );

    expect(response.status).toBe(502);
  });

  it.each([
    {
      business: {
        name: "",
      },

      tone: "warm",

      reviews: [
        {
          stars: 5,
          text: "Good",
        },
      ],
    },
    {
      business: {
        name: "Example",
      },

      tone: "friendly",

      reviews: [
        {
          stars: 5,
          text: "Good",
        },
      ],
    },
    {
      business: {
        name: "Example",
      },

      tone: "warm",

      reviews: Array(13).fill({
        stars: 5,
        text: "Good",
      }),
    },
    {
      business: {
        name: "Example",
      },

      tone: "warm",

      reviews: [
        {
          stars: 5,
          text: "x".repeat(1501),
        },
      ],
    },
  ])("validates review input before invoking AI", async (body) => {
    const response = await POST(request(JSON.stringify(body)));
    expect(response.status).toBe(400);
    expect(generateJson).not.toHaveBeenCalled();
  });
});
