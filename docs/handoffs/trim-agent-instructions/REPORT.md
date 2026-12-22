# Trim AGENTS.md to rules the code does not show

## What changed
Docs only: the repo-specific part of `AGENTS.md`. Shared rules are untouched. Criteria: keep what an agent cannot see from the code.

| | Lines | Bytes |
|---|---|---|
| Before | 264 | 17545 |
| After | 143 | 11374 |

## Removed or merged
| Item | Reason | Where it survives |
|---|---|---|
| Carried-over wrapper headings and note | Boilerplate | Normal headings |
| Directory tree (src, functions, public) | `ls` shows it | Kept as sentences: types in one file, `src/lib` purity, R2 `photos/` prefix and photo route, lazy routes, middleware path |
| Version numbers (Vite 7, TypeScript 5.9) | Version list; also stale | One stack line |
| Second Tech Stack list, second Commands and Deploy text | Duplicate | Stack, Commands, Deploy |
| "Don't add test files yet" and the gotcha overriding it | Stale: tests exist | "Tests go in tests/" |
| "Don't create default exports", "Don't scatter types", CSS-framework rule | Duplicate of conventions | Coding conventions |
| "Hooks for all stateful logic", props interfaces | Merged | Architecture and Coding conventions |
| localStorage key examples | Visible in code | Prefix rule |
| Model version names in env table (GPT-4.1/4o, Claude 4.5/4.6, Llama 4 Scout, Gemini 2.5 Flash) | Dated version lists | Providers named |
| `update-recipes.ts` / `update-missing.ts` | Files do not exist | Removed |
| R2 example path `photos/import-abc123.jpg` and repeated prefix pitfall | Duplicate | One gotcha |
| `/api/foo` file-routing example | Framework convention visible in the tree | Stack line: Pages Functions in `functions/api/` |
| "Skills ... currently untracked locally" | Stale | Skills heading |

## Factual corrections
| Correction | Evidence |
|---|---|
| KV keys are `recipes:index`, `shopping:current`, `plan:`, `tags:index` (not `recipe_index`, `shopping_list`, `meal_plan`, `tag_index`) | grep of `functions/` |
| Middleware also leaves `/api/image-proxy` public, only GET on `/api/share/` is public, demo mode allows guest reads and some POSTs; `/mcp` has its own token | `functions/api/_middleware.ts`, `functions/mcp.ts`, `lib/mcp-auth.ts` |
| Added env names OWNER_PASSWORD, DEMO_MODE, UNSPLASH_ACCESS_KEY, CF_ACCOUNT_ID, CF_BR_TOKEN, WHISK_MCP_TOKEN and Cerebras | `functions/`, `.dev.vars.example` |
| Scripts authenticate with CLOUDFLARE_API_TOKEN or the wrangler login (several paths) and need CF_ACCOUNT_ID, not only the `%APPDATA%` file | `scripts/lib/cloudflare.ts` |
| Skills are tracked in git | `git ls-files .claude` |
| `bun run deploy` is `wrangler pages deploy`; a push to main also deploys | `package.json`, `deploy.yml`, `deploy-demo.yml` |

## Checked
- Text from the top of the file through `## Crawling` is byte-identical to origin.
- Env, secret and binding names in the old file are all still in the new one.
- No other file links to a removed AGENTS.md heading (searched for AGENTS and CLAUDE).
- Docs only: tests, lint, typecheck and build were not run.

## Left
- Possible bug: `functions/api/ai/auto-tag.ts` reads `tag_index` while `tags.ts` writes `tags:index`.
- `.claude/skills/reindex-vectorize/SKILL.md` says `rebuild-index.ts` rebuilds the Vectorize index; the script rebuilds `recipes:index` in KV (out of scope).
- The rule against inline `style={}` is kept although a few dynamic `style={{}}` uses exist.
- Not pushed, no PR.
