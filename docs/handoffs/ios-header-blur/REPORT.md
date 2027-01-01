# iOS header blur

## What changed
- On iOS 26+ the installed app showed a system blur over the status bar and page header, smearing the header text. Community reports tie it to the `black-translucent` status bar style and to top bars that are not fully opaque.
- `index.html`: status bar style is now `default`, so iOS lays the app out below the status bar.
- All 12 sticky page headers: `bg-white/95 backdrop-blur-sm` is now solid `bg-white` (and solid `dark:bg-stone-950`).
- The Glass style's header rules in `app.css` are unchanged, so its main tabs keep a translucent header and may still get the iOS blur. Headers Glass never styled (recipe, form, cook, settings, import) are now solid there too.

## Tested
- `bun test`: 268 pass, 0 fail.
- `bun run build` (includes `tsc`): clean. The repo has no lint script.
- Headless Chromium, iPhone 13 size, Modern style, local backend: 10 pages in light and dark. Every header is opaque, has no backdrop filter, and stays at the top after scrolling.
- Not tested on a real iPhone; Chromium does not reproduce the iOS blur.

## Left / follow-ups
- On the phone: delete Whisk from the Home Screen, add it again, then check the header. iOS reportedly keeps the old status bar style until reinstall.
- If blur remains, the next step is a `position: fixed` opaque band at the top in standalone mode.
- Noticed, not changed: the List page laid out 421px wide on a 390px screen in the emulator.
