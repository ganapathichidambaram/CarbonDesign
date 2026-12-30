# Using this prototype as a template

This app is a reusable dashboard prototype. Pages are modular:
build them from the shared components (`PageHeader`, `Panel`,
`StatCard`, tables, dialogs, charts) and they match the existing
pages with no extra styling work — all styling is global.

## Add a page

1. **Create the component** — `src/features/<name>/<Name>Page.tsx`,
   using `PageHeader` for the title block and `Panel`/`StatCard`
   for content sections. Markup only: no class names, no inline
   styles — the global stylesheet covers every shared pattern
   (`data-page`, `data-stats`, `data-grid`, `data-panel`,
   `data-table-region`, `data-toolbar`, …).
2. **Register it** — add its id to `PageId` and one entry to
   `NAV_ENTRIES` in `src/lib/router.ts` (a top-level link, or a
   child of a dropdown menu). The centred top nav updates
   automatically, on desktop and mobile. If the entry uses an icon
   name not yet in the registry, add the Carbon icon to
   `src/components/ui/Icon.tsx`.
3. **Render it** — add one entry to `pageContent` in `src/App.tsx`.
4. **Permissions (optional)** — add the page's capabilities to
   `capabilitiesByPage` in `src/data/workspace.ts`. Keys look like
   `<page>.<capability>` (e.g. `users.invite`); the
   permissions matrix groups them by nav group automatically.

That's it — routing (`#/\<page\>`), active-nav highlighting,
focus handling and responsive behaviour come from the shell.

## Data / API

Pages read demo data through `src/data/api.ts` (`workspaceApi`).
Each method currently resolves seed data; in a real project,
replace the bodies with `fetch` calls — response shapes stay the
same:

| Method                 | Endpoint                         |
| ---------------------- | -------------------------------- |
| `listUsers()`          | `GET /api/users`                 |
| `listRoles()`          | `GET /api/roles`                 |
| `listPermissions()`    | `GET /api/permissions`           |
| `getRolePermissions()` | `GET /api/roles/:id/permissions` |

## Theme

Users only ever choose **System / Light / Dark** (icon picker in
the top-right account menu). Which concrete palette each choice
maps to is decided inside the theme layer
(`src/theme/ThemeProvider.tsx` + `src/theme/tokens.css`) — pages
and components never reference it directly, so it can change
without touching any page. See `docs/theme.md`.
