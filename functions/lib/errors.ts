// Error responses that never echo internal or provider error text to clients.
// The detail goes to the Functions log, keyed by a short id the client sees.

import { readJsonBody } from "./recipe-input";

/** Log the real error server-side and return the id that ties it to a response. */
export function logError(context: string, err: unknown): string {
  const requestId = crypto.randomUUID().slice(0, 8);
  const detail = err instanceof Error ? (err.stack ?? err.message) : String(err);
  // Some provider URLs carry the key as a query parameter.
  const safe = detail.replace(/([?&](?:key|token)=)[^&\s"']+/gi, "$1[redacted]");
  console.error(`[Whisk] ${context} (ref ${requestId}):`, safe.slice(0, 2000));
  return requestId;
}

export function withRef(message: string, requestId: string): string {
  return `${message} (ref ${requestId})`;
}

export function errorResponse(
  context: string,
  err: unknown,
  message: string,
  status = 500
): Response {
  const requestId = logError(context, err);
  return Response.json({ error: withRef(message, requestId), requestId }, { status });
}

/** Read a JSON object body. Malformed or non-object bodies get a 4xx response. */
export async function readJsonObject<T>(
  request: Request
): Promise<{ ok: true; data: T } | { ok: false; response: Response }> {
  const body = await readJsonBody(request);
  if (!body.ok) {
    return { ok: false, response: Response.json({ error: body.error }, { status: body.status }) };
  }
  if (!body.data || typeof body.data !== "object" || Array.isArray(body.data)) {
    return { ok: false, response: Response.json({ error: "Invalid JSON" }, { status: 400 }) };
  }
  return { ok: true, data: body.data as T };
}
