# Light mode

## Decided

- The app gets a light theme next to the OLED dark one. A setting offers Automático (follows the
  OS), Claro and Escuro. Automático is the default.
- The choice is per device and never syncs.
- Every visual change is reviewed by the user before tests are written.
- Theme switches MUST NOT animate, and tags need a light palette.
- Elevation differs per theme. Dark keeps luminance only; light pairs a cool off-white background
  (`oklch(0.96 0.002 250)`) with white cards and a subtle shadow. Each theme defines
  `--elevation-card` (a no-op `0 0 #0000` in dark, since `none` is invalid inside Tailwind's
  composed `box-shadow`) and `--scrim` (80% black in dark, 35% in light).
- Tag colors are CSS variables per theme: light uses lightness around 0.5, dark keeps 0.72 to 0.82.

## Approach

- **Storage:** `localStorage` key `theme` (`system`, `light`, `dark`). It is read synchronously
  before first paint; Dexie is async and would flash the wrong theme. It is per device by nature
  and stays out of `db.settings`, which syncs.
- **No flash:** `public/theme-boot.js`, loaded as a blocking script in the `<head>`, resolves the
  preference with `matchMedia("(prefers-color-scheme: dark)")`, sets the `dark` class and
  `color-scheme` on `<html>`, and writes `<meta name="theme-color">` before the bundle loads. It is
  a file, not an inline script, because the CSP in `vercel.json` has `script-src 'self'`. A small
  `<style>` in the head paints the background meanwhile.
- **Tailwind v4:** `@custom-variant dark (&:where(.dark, .dark *));`. `:root` holds the light
  palette, `.dark` the OLED one. The shadcn `dark:` classes now follow the app theme instead of
  the OS.
- **No library:** `next-themes` targets SSR; a Vite SPA needs the `index.html` script regardless.
  shadcn's own Vite guide hand-rolls a provider of the same size.
- **No transition on switch:** while the class changes, a style disabling every transition is
  injected, a reflow is forced, and the style is removed on the next frame (the `next-themes`
  technique).
- **Toasts:** Sonner gets the resolved theme instead of a fixed `dark`.

## Limits

- The manifest takes one `theme_color` and one `background_color`. The per-scheme member
  (`color_scheme_dark`, w3c/manifest PR #1207) has no browser implementation as of 2026-12, so
  the installed PWA's splash stays black and the status bar corrects itself once the page runs.

## Research on light-mode elevation

Design systems agree that dark mode conveys depth with lighter surfaces and light mode with
shadows, and that shadow and surface tokens come in pairs per theme so one component works in
both (Atlassian, warp, Coloplast, Material 3). Inverting the dark luminance ladder left white
cards on `#f5f5f5` with about 3% lightness difference, which vanishes on bright screens.

## References

- https://atlassian.design/foundations/elevation
- https://warp-ds.github.io/docs/foundations/elevation
- https://material.io/blog/tone-based-surface-color-m3
- https://developer.apple.com/design/human-interface-guidelines/dark-mode

- https://tailwindcss.com/docs/dark-mode
- https://ui.shadcn.com/docs/dark-mode/vite
- https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/theme_color
