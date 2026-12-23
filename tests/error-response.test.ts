import { afterEach, beforeEach, describe, expect, spyOn, test, type Mock } from "bun:test";
import { errorResponse, readJsonObject } from "../functions/lib/errors";
import { onRequestPost as importText } from "../functions/api/import/text";
import { onRequestPost as importUrl } from "../functions/api/import/url";
import { onRequest as middleware } from "../functions/api/_middleware";

let consoleError: Mock<typeof console.error>;
beforeEach(() => {
  consoleError = spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => consoleError.mockRestore());

const post = (body: string) =>
  new Request("https://example.test/api", { method: "POST", body });

describe("errorResponse", () => {
  test("hides the error detail and logs it under the returned id", async () => {
    const res = errorResponse("Test", new Error("upstream said secret-detail"), "It failed.");
    expect(res.status).toBe(500);
    const body = (await res.json()) as { error: string; requestId: string };
    expect(body.requestId).toMatch(/^[0-9a-f]{8}$/);
    expect(body.error).toBe(`It failed. (ref ${body.requestId})`);
    const logged = consoleError.mock.calls[0]!.join(" ");
    expect(logged).toContain(body.requestId);
    expect(logged).toContain("secret-detail");
  });

  test("redacts keys carried in URLs", () => {
    errorResponse("Test", "GET https://api.test/x?alt=sse&key=abc123 failed", "It failed.");
    const logged = consoleError.mock.calls[0]!.join(" ");
    expect(logged).not.toContain("abc123");
    expect(logged).toContain("key=[redacted]");
  });
});

describe("malformed JSON bodies", () => {
  test("readJsonObject rejects bad JSON and non-objects with 400", async () => {
    for (const raw of ["{nope", "null", "[1]", '"text"']) {
      const result = await readJsonObject(post(raw));
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.response.status).toBe(400);
    }
  });

  test.each([
    ["import/text", importText],
    ["import/url", importUrl],
  ])("%s returns a generic 400", async (_name, handler) => {
    const res = await handler({ request: post("{nope"), env: {} } as never);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "Invalid JSON" });
  });
});

describe("AI logs in demo mode", () => {
  test("guests get an empty list and the handler never runs", async () => {
    let ran = false;
    const res = await middleware({
      request: new Request("https://example.test/api/ai/logs"),
      env: { DEMO_MODE: "true" },
      data: {},
      next: async () => {
        ran = true;
        return Response.json([{ error: "raw" }]);
      },
    } as never);
    expect(await res.json()).toEqual([]);
    expect(ran).toBe(false);
  });
});
