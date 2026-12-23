# fix: AI auto-tagging uses saved custom tags

AI auto-tagging never saw custom tags. It read the KV key `tag_index`, but tags are saved under `tags:index`. It also expected a list, while the saved value is an object with a `tags` list, so changing the key alone would still have failed silently.

It now reads the right key and shape, and offers only tags marked custom. Speed tags such as "under 30 min" stay out, because those come from the recipe times.

No saved data changes. Presets that were renamed in Settings are still not offered.

**Tested:** `bun test` (262 pass, 2 new; the custom tag test fails on the old code), `bun run build`, `npx tsc --noEmit`. The AI call is mocked in the test. The root TypeScript check may not cover `functions/`.
