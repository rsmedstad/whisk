# Error response and preview login hardening

Date: 2026-12-23

## What changed
1. API error responses no longer include internal or provider error text. The detail is logged server-side with a short reference id, and the client gets a generic message with that id. Malformed JSON bodies return 400 on the handlers touched. Demo guests no longer receive the AI interaction log.
   - New helper: `functions/lib/errors.ts`. Tests: `tests/error-response.test.ts`.
2. The preview workflows no longer upload the preview password as a workflow artifact. Preview login now relies on the `PREVIEW_APP_SECRET` repository secret. Without it, a preview gets a random password that is not published anywhere.

## Tested
- `bun install --frozen-lockfile`: clean.
- `bun test`: 268 pass, 0 fail (23 files).
- `npx tsc --noEmit`: exit 0.
- `bun run build`: succeeded.
- Workflow YAML parses; `bash -n` passes on both scripts. The workflows were not run.

## Owner steps
1. Add the `PREVIEW_APP_SECRET` repository secret (random, 20 characters or more).
2. Redeploy open previews and delete older preview deployments in both Pages projects.
3. Clear demo sessions once after merging.

## Left for later
- Other signed-in handlers still read the request body without the shared helper.
- Follow-up items are tracked privately.

## Blockers
None.
