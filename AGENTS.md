# Carbon Workspace

React + Vite workspace app styled with **global, element-level CSS** and
**Carbon Design System tokens**. No Tailwind, no utility-class styling in
TSX — components render plain semantic markup; all styling lives in
`src/index.css`.

## Development

**Use pnpm only** — `pnpm-lock.yaml` is the single committed lockfile. Do not run
`npm install` (it generates `package-lock.json` and an incompatible `node_modules`);
a guard script fails fast on npm/yarn/bun. See `docs/tooling.md` for details.

```sh
corepack enable          # activates the pnpm version in packageManager
pnpm install             # or: pnpm install --frozen-lockfile
pnpm dev                 # Vite dev server (host 0.0.0.0, port $PORT or 8443)
pnpm build               # typecheck + production build to dist/
pnpm preview             # serve the production build
pnpm typecheck           # tsc --noEmit
pnpm lint                # oxlint (.oxlintrc.json); pnpm lint:fix to auto-fix
pnpm format              # oxfmt (.oxfmtrc.json); pnpm format:check to verify
pnpm check               # typecheck + lint + format:check
```

Toolchain versions are pinned in `.mise.toml` and `.nvmrc` (Node 22) and
`package.json` (`pnpm@10.34.3`). Editor config: `.editorconfig`, `.vscode/`.

## Project Structure

- `src/main.tsx` — React entrypoint; mounts `App` inside `ThemeProvider`
- `src/App.tsx` — auth gate + hash routing + shared state (`pageContent` map)
- `src/index.css` — **the only stylesheet**: element/`data-*`-attribute
  selectors for every pattern in the app
- `src/theme/tokens.css` — semantic Carbon tokens for Gray 10 (light) and
  Gray 90 (dark); the single source of truth for color
- `src/theme/ThemeProvider.tsx` — System/Light/Dark preference
  (`localStorage` key `carbon:theme-preference`; keep in sync with the
  inline script in `index.html`)
- `src/components/ui/` — primitives: Button, IconButton, Field (inputs,
  selects, checkbox, radio, switch), Panel/StatCard/Tag/Alert, Dialog,
  Tabs, Chart, Icon
- `src/components/layout/` — AppShell (header + nav), TopNav, MobileNav,
  UserMenu, PageHeader
- `src/features/` — pages: `auth/Login`, `dashboard/DashboardPage`,
  `users/UsersPage`
- `src/lib/router.ts` — hash router + `NAV_ENTRIES` page registry
- `src/data/` — seed data and the mock `workspaceApi` adapter
- `vite.config.ts` — minimal config: React plugin + `@` → `src` alias

## Styling rules (important)

1. **TSX contains markup only.** Do not add `className` or inline styles
   to components. Style by HTML element and by the small set of semantic
   `data-*` hooks declared in `src/index.css`:
   - `data-variant` / `data-size` on `button` (primary, secondary,
     tertiary, ghost, danger, inverse; sm, md, lg)
   - `data-icon-only` on icon buttons, `data-mobile-toggle` in the header
   - `data-field` (form field wrapper), `data-hidden` (visually hidden)
   - `data-panel`, `data-stat`, `data-tag` + `data-tone`, `data-alert`
   - `data-shell`, `data-app-header`, `data-brand`, `data-mobile-nav`,
     `data-user-menu`, `data-page-header`, `data-page`, `data-stats`,
     `data-grid`, `data-panel-body`, `data-table-region`, `data-toolbar`,
     `data-roles`, `data-role`, `data-matrix`, `data-chart`, `data-feed`,
     `data-login`, `data-skip-link`
2. **Semantic tokens only.** Reference `var(--background)`,
   `var(--layer-01)`, `var(--text-primary)`, `var(--brand)`, … — never a
   hard-coded hex. Primitives (gray/blue scales) are audit-only.
3. New visual patterns are added to `src/index.css` as tag/attribute
   selectors, keeping the stylesheet the single place to audit design.

## Icons

Icons are **Carbon icon glyphs vendored as path data** in
`src/components/ui/Icon.tsx` (`<Icon name="…" size={16|18|20} />`, from
`@carbon/icons`, Apache-2.0). They inherit `currentColor` so they
re-theme with the tokens. **Do not add SVG image assets or icon
packages** — copy the glyph's `viewBox` + path data into the registry
instead, keeping the icon layer a few kilobytes.

## Fonts

IBM Plex Sans is self-hosted as a **variable-weight font**
(`@fontsource-variable/ibm-plex-sans/wght.css`, weights 100–700 in one
~49 KB latin file) and IBM Plex Mono as a static 400 via
`@fontsource/ibm-plex-mono`; both are imported at the top of
`src/index.css` (no external font requests). Do not add per-weight
`@fontsource/ibm-plex-sans/<weight>.css` imports — any weight in the
100–700 range resolves from the variable file automatically.

## Pages

Add a page: create `src/features/<name>/<Name>Page.tsx`, register it in
`NAV_ENTRIES` (`src/lib/router.ts`), render it in `pageContent`
(`src/App.tsx`), optionally add capabilities in
`src/data/workspace.ts` (`capabilitiesByPage`). See
`docs/adding-pages.md`.

## Code quality

- TypeScript strict mode; `pnpm typecheck` must pass.
- Lint with `pnpm lint` (oxlint) — errors must be 0; warnings are advisory.
- Format with `pnpm format` (oxfmt); verify with `pnpm check`.
- Use double quotes for strings containing apostrophes, or escape them.
