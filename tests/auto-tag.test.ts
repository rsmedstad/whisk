import { afterEach, describe, expect, test } from "bun:test";
import { onRequestPost } from "../functions/api/ai/auto-tag";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

async function autoTag(kv: Record<string, unknown>, suggested: string[]) {
  let prompt = "";
  globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
    prompt = String(init?.body);
    return Response.json({
      choices: [{ message: { content: JSON.stringify({ tags: suggested, difficulty: "easy" }) } }],
    });
  }) as unknown as typeof fetch;

  const context = {
    request: new Request("https://whisk.test/api/ai/auto-tag", {
      method: "POST",
      body: JSON.stringify({ title: "Chili", ingredients: ["beans"] }),
    }),
    env: {
      GROQ_API_KEY: "test",
      WHISK_KV: { get: async (key: string) => kv[key] ?? null },
    },
  } as unknown as Parameters<typeof onRequestPost>[0];
  const response = await onRequestPost(context);
  return { prompt, body: (await response.json()) as { tags: string[] } };
}

describe("auto-tag", () => {
  test("offers and accepts custom tags saved by /api/tags", async () => {
    const saved = {
      tags: [
        { name: "game day", type: "custom", usageCount: 0 },
        { name: "under 30 min", type: "preset", usageCount: 0 },
        { name: "dinner", type: "preset", usageCount: 0 },
      ],
      updatedAt: "2026-12-01T00:00:00.000Z",
    };
    const { prompt, body } = await autoTag({ "tags:index": saved }, [
      "game day",
      "dinner",
      "under 30 min",
      "invented",
    ]);
    expect(prompt).toContain("game day");
    expect(body.tags).toEqual(["game day", "dinner"]);
  });

  test("falls back to presets when no tags are saved", async () => {
    const { body } = await autoTag({}, ["dinner", "game day"]);
    expect(body.tags).toEqual(["dinner"]);
  });
});
