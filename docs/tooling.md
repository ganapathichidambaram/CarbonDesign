# Package manager, local development, production, and editor setup

## Why `package-lock.json` appeared (and what `pnpm-lock.yaml` is for)

This repo uses **pnpm**, declared in three places that must stay in sync:

| File                                                | Purpose                                                                                                       |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `package.json` → `"packageManager": "pnpm@10.34.3"` | Tells Corepack / CI / editors which pnpm version to use                                                       |
| `pnpm-lock.yaml`                                    | The **one committed lockfile**: exact resolved version, integrity hash, and dependency tree for every package |
| `.mise.toml`, `.nvmrc`                              | Node 22 + pnpm 10.34.3 for local toolchains                                                                   |

`pnpm-lock.yaml` is not optional or redundant:

- It guarantees that you, your teammates, CI, and production installs get the **exact same** transitive dependency versions (`pnpm install --frozen-lockfile` fails if it is missing or out of sync with `package.json`).
- pnpm uses a content-addressable store with symlinks in `node_modules`, so lockfile entries point at pnpm's resolution format, not npm's flat tree.

`package-lock.json` is **npm's** lockfile. Running `npm install` (or an IDE/tool that runs npm for you) ignores `pnpm-lock.yaml`, resolves dependencies on its own, generates `package-lock.json`, and replaces `node_modules` with npm's flat layout. The two lockfiles can disagree on versions, which is why builds that work locally can fail in CI. `npm run <script>` by itself does not create a lockfile, but if npm had to install dependencies first, it creates one.

**Rule: one package manager — pnpm. Commit only `pnpm-lock.yaml`.**
`package-lock.json`, `yarn.lock`, and `bun.lock` are gitignored, and `scripts/ensure-pnpm.mjs` fails fast with an explanation if `preinstall`, `predev`, `prebuild`, or `prepreview` is invoked through npm/yarn/bun. Note that npm writes `package-lock.json` during resolution _before_ `preinstall` runs, so a stray (ignored) file can still be left behind — delete it as shown below.

### Enable the pinned toolchain

With Corepack (bundled with Node 22):

```sh
corepack enable           # activates the pnpm shim using packageManager
pnpm --version            # should print 10.34.3
```

Or with mise (already configured in `.mise.toml`):

```sh
mise install
```

`engines` in `package.json` requires Node >= 22.12 and pnpm >= 10; `.npmrc` sets `engine-strict=true` so incompatible toolchains fail early.

### Clean up after an accidental npm install

```sh
rm -rf node_modules package-lock.json
corepack enable
pnpm install --frozen-lockfile
```

## Local development

```sh
pnpm install                 # uses pnpm-lock.yaml (locally: pnpm install --frozen-lockfile is safest)
pnpm dev                     # Vite dev server on 0.0.0.0:$PORT (default 8443)
pnpm typecheck               # tsc --noEmit
pnpm lint                    # oxlint (errors fail, warnings are advisory)
pnpm lint:fix                # oxlint --fix
pnpm format                  # oxfmt (writes formatted files)
pnpm format:check            # oxfmt --check (CI)
pnpm check                   # typecheck + lint + format:check
```

When adding or updating a dependency, always use pnpm so `pnpm-lock.yaml` is updated:

```sh
pnpm add <pkg>               # runtime dependency
pnpm add -D <pkg>            # dev dependency
pnpm update                  # refresh within semver ranges, updates the lockfile
```

Commit `package.json` and `pnpm-lock.yaml` together.

## Production usage

For a static SPA (this repo): CI/production installs from the lockfile, typechecks, and builds `dist/`:

```sh
pnpm install --frozen-lockfile   # never modifies the lockfile; fails if out of sync
pnpm build                       # tsc --noEmit && vite build -> dist/
pnpm preview                     # serve dist/ locally to verify the production bundle
```

Deploy the contents of `dist/` to any static host (nginx, S3 + CloudFront, Vercel, Netlify, etc.). Set `PORT` if your host requires a specific dev/preview port; for static hosting there is no runtime Node server. Set the build base path with `pnpm build --base=/app/` if needed.

For a Node deployment that only needs runtime dependencies, use `pnpm deploy` or `pnpm install --frozen-lockfile --prod`; for building this Vite app you need dev dependencies too, so do **not** pass `--prod` before `pnpm build`.

`.github/workflows/ci.yml` runs `pnpm install --frozen-lockfile`, `pnpm check`, and `pnpm build` on every push and pull request.

## Formatting, linting, and editor integration

The project uses the **Oxc toolchain** (already a dev dependency):

- **Formatter:** `oxfmt` (`oxfmt` 0.76, Prettier-compatible) configured in `.oxfmtrc.json` — 2 spaces, LF, double quotes, semicolons, trailing commas, print width 100. It formats TS/TSX/JS/JSON/CSS/HTML/Markdown/YAML and reads `.gitignore`.
- **Linter:** `oxlint` configured in `.oxlintrc.json` — correctness + suspicious as errors, React/JSX-a11y/TypeScript/unicorn/oxc plugins; accessibility and React Compiler advisories are warnings. It is a fast ESLint-compatible linter, so no ESLint config or plugin installation is needed.
- **Prettier:** intentionally **not** installed — `oxfmt` is the Prettier-compatible formatter here and avoids two formatters fighting over format-on-save. If you prefer Prettier, remove `oxfmt` and `.oxfmtrc.json`, add `prettier` + `.prettierrc`, and change `format`/`format:check` and the VS Code formatter accordingly; do not run both.

### Files added for editors and Git

| File                      | What it does                                                                                                                                 |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `.editorconfig`           | Universal editor defaults (UTF-8, LF, 2 spaces, final newline, 100 cols) used by VS Code, JetBrains, Vim, etc.; aligned with `.oxfmtrc.json` |
| `.oxfmtrc.json`           | Explicit formatter options shared by CLI and editor                                                                                          |
| `.oxlintrc.json`          | Lint rules shared by CLI and editor                                                                                                          |
| `.vscode/extensions.json` | Recommends `oxc.oxc-vscode` and `EditorConfig.EditorConfig`                                                                                  |
| `.vscode/settings.json`   | Format on save with Oxfmt, fix-on-save with Oxlint, project TypeScript SDK                                                                   |
| `.gitattributes`          | LF normalization, binary detection, generated-file diff hints; replaces the generated Git LFS rule list (this repo does not use LFS)         |
| `.gitignore`              | Ignores other package managers' lockfiles plus editor/OS noise                                                                               |
| `.npmrc`, `.nvmrc`        | Engine strictness and Node 22 pin                                                                                                            |

In VS Code / Cursor, install the recommended `oxc.oxc-vscode` extension — it spawns the locally installed `oxlint --lsp` and `oxfmt` servers, so diagnostics match `pnpm lint` and `pnpm format`. Other editors can use `pnpm exec oxlint --lsp` with an LSP client and `pnpm exec oxfmt --lsp` for formatting.
