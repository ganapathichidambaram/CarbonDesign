# Theme system

Production-ready theming for the Carbon workspace. Two themes ship:

| Theme | Token name      | When it is used                              |
| ----- | --------------- | -------------------------------------------- |
| Light | Gray 10 (`g10`) | OS is in light mode, or the user chose Light |
| Dark  | Gray 90 (`g90`) | OS is in dark mode, or the user chose Dark   |

## How the theme is chosen

1. **Default is System.** On first visit the app follows the operating
   system (`prefers-color-scheme`) and switches live when the OS setting
   changes.
2. **User preference after sign-in.** The only appearance control lives
   in the **account menu in the top-right of the header**
   (`UserMenu`): open it to choose **System / Light / Dark**. The choice
   is saved on the device (`localStorage`, key
   `carbon:theme-preference`) and applies immediately; System resumes
   following the OS. The same menu holds the app's only **Sign out**
   action — there are no other sign-out buttons.
3. **No flash on load.** An inline script in `index.html` reads the same
   key before first paint and sets `<html data-theme="g10|g90">`, so the
   correct theme is rendered from the first frame. Keep that script in
   sync with `src/theme/ThemeProvider.tsx`.

There is intentionally **no standalone theme selector** on any page or
on the sign-in screen — appearance is a saved user preference in the
top-right account menu, not a per-page toggle.

## Tokens

All color lives in `src/theme/tokens.css` as semantic tokens
(`--background`, `--layer-01`, `--text-primary`, `--brand`, …). Values
mirror `@carbon/themes` v11 (Gray 10 / Gray 90) — the same theme layer
that backs ibm.com and Carbon for IBM.com — plus Carbon's official
button component tokens (primary hover `#0050e6`, danger hover
`#b81921`, …), so the template matches IBM.com styling without
importing any of its packages. `src/index.css` consumes the variables
directly in element/attribute selectors — there is no utility layer in
between.

Rules:

- Components must reference **semantic tokens only** — never hard-code a
  hex value in JSX or CSS. The gray/blue scales in `tokens.css` are
  audit-only primitives.
- To add a color, add a semantic token for **both** themes in
  `tokens.css`, then use the variable in `src/index.css`.
- Users only ever see **System / Light / Dark**; which palette each
  maps to is an internal detail of the theme layer.

## Components

Shared primitives in `src/components/ui/` are the only way to build UI,
so every page looks identical. They render plain markup; variants are
declared with `data-*` attributes and styled globally in `index.css`:

- `Button` / `IconButton` — variants `primary`, `secondary`,
  `tertiary`, `ghost`, `danger`, `inverse`; sizes `sm`, `md`, `lg`
- `TextField`, `SelectField`, `TextAreaField`, `NumberField` —
  label + hint/error wiring included
- `Checkbox`, `Radio`, `Switch`
- `Panel`, `Tag`, `Alert`, `StatCard`
- `Dialog` — native `<dialog>` with focus restore
- `Tabs`, `BarChart` / `DonutChart` — token-driven, theme-aware
- `Icon` — central registry of vendored Carbon glyphs (path data only);
  inherits `currentColor`, no icon package or SVG assets

Layout (`src/components/layout/`):

- `AppShell` — one sticky header row: product name (left), primary
  navigation (centred), account menu (right) + content
- `TopNav` / `MobileNav` — primary nav with dropdown menus, driven
  by the page registry; grouped panel on small screens
- `UserMenu` — the single top-right account control: user identity,
  icon-only Appearance picker (System/Light/Dark) and Sign out

Pages are modular under `src/features/` (Dashboard, Users &
roles — project summaries live on the Dashboard) and routed by hash
(`src/lib/router.ts`: `#/dashboard`, `#/users`, `#/users/roles`).
The `NAV_ENTRIES` registry in
`router.ts` is the single source of app structure. Shared demo
data lives in `src/data/workspace.ts` (via `src/data/api.ts`) so
page counts and tables always agree, and the permission catalog
is derived from the page groups. See `docs/adding-pages.md` for
how to extend the prototype.

## Accessibility & polish

- `color-scheme` and the `theme-color` meta tag follow the active theme
  (correct scrollbars, form controls and browser chrome).
- Visible focus ring (`--focus`) on all interactive elements.
- `prefers-reduced-motion` disables transitions.
- Status colors meet contrast requirements in both themes.
