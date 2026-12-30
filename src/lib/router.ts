import type { IconName } from "@/components/ui/Icon";

/**
 * Minimal hash router + the app's page registry — no dependency,
 * deep-linkable, back-button friendly. Routes:
 *
 *   #/dashboard   #/users   #/users/roles
 *
 * THE PAGE REGISTRY (`NAV_ENTRIES` below) is the single place that
 * defines the app's structure. To add a page in this prototype:
 *   1. Create the page component under `src/features/<name>/`
 *      using PageHeader + Panel — no new styling needed.
 *   2. Add its `PageId` and one entry here (link, or a dropdown
 *      child). The top nav updates automatically.
 *   3. Render it in `src/App.tsx` (`pageContent` map).
 *   4. Optionally add its capabilities in `src/data/workspace.ts`
 *      (`capabilitiesByPage`) — the permissions matrix picks them up.
 *
 * The optional `sub` segment is used by the Users page tabs
 * (`#/users` = Users tab, `#/users/roles` = Roles & permissions tab).
 */

export type PageId = "dashboard" | "users";

export type Route = { page: PageId; sub?: string };

export type NavChild = { label: string; icon: IconName; page: PageId; sub?: string };

export type NavEntry =
  | { kind: "link"; label: string; icon: IconName; page: PageId }
  | { kind: "menu"; label: string; icon: IconName; children: NavChild[] };

export const NAV_ENTRIES: NavEntry[] = [
  { kind: "link", label: "Dashboard", icon: "chart", page: "dashboard" },
  {
    kind: "menu",
    label: "Manage",
    icon: "users",
    children: [
      { label: "Users & roles", icon: "users", page: "users" },
      { label: "Roles & permissions", icon: "shield", page: "users", sub: "roles" },
    ],
  },
];

/** Every page flattened with its nav group label — used to derive permission groups. Deduped by page (a page can appear twice in menus, e.g. Users). */
export function navPages(): Array<{ page: PageId; label: string; group: string }> {
  const flattened = NAV_ENTRIES.flatMap((entry) =>
    entry.kind === "link"
      ? [{ page: entry.page, label: entry.label, group: entry.label }]
      : entry.children.map((child) => ({
          page: child.page,
          label: child.label,
          group: entry.label,
        })),
  );
  return [...new Map(flattened.map((p) => [p.page, p])).values()];
}

const pages: PageId[] = ["dashboard", "users"];

export function parseHash(hash: string): Route {
  const [page, sub] = hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  return {
    page: (pages as string[]).includes(page ?? "") ? (page as PageId) : "dashboard",
    sub: sub || undefined,
  };
}

export function hrefFor(page: PageId, sub?: string): string {
  return `#/${page}${sub ? `/${sub}` : ""}`;
}

export function navigateTo(page: PageId, sub?: string): void {
  const href = hrefFor(page, sub);
  if (window.location.hash !== href) window.location.hash = href;
}
