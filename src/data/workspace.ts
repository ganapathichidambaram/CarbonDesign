/**
 * Shared demo workspace data: people, roles, permissions and
 * activity. Pages import from here so the dashboard counts, the
 * users table and the permissions matrix always agree.
 *
 * Permissions are *derived from the app's page groups* (see
 * `NAV_ENTRIES` in `src/lib/router.ts`): adding a page and its
 * capabilities below extends the catalog — and the matrix UI —
 * automatically. In production these shapes come from the API
 * (see `src/data/api.ts`); `App` owns the mutable copies in state.
 */

import { navPages, type PageId } from "@/lib/router";

export type RoleId = "owner" | "admin" | "editor" | "viewer" | "auditor";

export type UserStatus = "Active" | "Invited" | "Suspended";

export type WorkspaceUser = {
  id: number;
  name: string;
  email: string;
  role: RoleId;
  team: string;
  status: UserStatus;
  /** Days since last sign-in; null for invited users who never signed in. */
  lastActiveDays: number | null;
  mfa: boolean;
};

/**
 * Capabilities per page. Keys are `<page>.<capability>` so they map
 * directly onto backend permission strings. Add a page → add its
 * capabilities here → the matrix groups them automatically.
 */
const capabilitiesByPage: Record<
  PageId,
  Array<{ suffix: string; label: string; description: string }>
> = {
  dashboard: [
    {
      suffix: "view",
      label: "View dashboard",
      description: "See summary counts, charts and activity",
    },
  ],
  users: [
    { suffix: "view", label: "View users", description: "See the user list" },
    { suffix: "invite", label: "Invite users", description: "Send invitations to new users" },
    { suffix: "edit", label: "Edit users", description: "Change a user’s role, team or status" },
    { suffix: "suspend", label: "Suspend users", description: "Suspend and reactivate accounts" },
    {
      suffix: "roles",
      label: "Manage roles & permissions",
      description: "Change what each role can do",
    },
  ],
};

export type PermissionDefinition = {
  /** Backend-style permission string, e.g. `users.invite`. */
  key: string;
  /** Nav group the page belongs to (Dashboard, Manage, …). */
  group: string;
  label: string;
  description: string;
};

export const permissionCatalog: PermissionDefinition[] = navPages().flatMap((page) =>
  capabilitiesByPage[page.page].map((capability) => ({
    key: `${page.page}.${capability.suffix}`,
    group: page.group,
    label: capability.label,
    description: capability.description,
  })),
);

export type PermissionKey = string;

export type Role = { id: RoleId; name: string; description: string };

export const roles: Role[] = [
  {
    id: "owner",
    name: "Workspace owner",
    description: "Full control. Cannot be removed, billing and ownership included.",
  },
  { id: "admin", name: "Admin", description: "Manages users alongside the owner." },
  {
    id: "editor",
    name: "Editor",
    description: "Day-to-day contributor: can view the dashboard and invite users.",
  },
  { id: "viewer", name: "Viewer", description: "Read-only access to the dashboard." },
  {
    id: "auditor",
    name: "Auditor",
    description: "Read-only access including the user list, for compliance reviews.",
  },
];

/** Editable permission defaults; the owner's row is always fully granted and locked. */
export const initialRolePermissions: Record<RoleId, PermissionKey[]> = {
  owner: permissionCatalog.map((p) => p.key),
  admin: permissionCatalog.map((p) => p.key).filter((k) => k !== "users.roles"),
  editor: ["dashboard.view", "users.view", "users.invite"],
  viewer: ["dashboard.view"],
  auditor: ["dashboard.view", "users.view"],
};

const userSeed: Array<[string, string, RoleId, string, UserStatus, number | null, boolean]> = [
  ["Priya Nair", "priya.nair@acmecorp.com", "owner", "Design systems", "Active", 0, true],
  ["Rahul Verma", "rahul.verma@acmecorp.com", "admin", "Platform", "Active", 0, true],
  ["Ananya Iyer", "ananya.iyer@acmecorp.com", "admin", "Engineering", "Active", 1, true],
  ["Karthik Raja", "karthik.raja@acmecorp.com", "editor", "Engineering", "Active", 0, true],
  ["Meera Krishnan", "meera.krishnan@acmecorp.com", "editor", "Design systems", "Active", 2, false],
  ["David Chen", "david.chen@acmecorp.com", "editor", "Platform", "Active", 3, true],
  ["Sarah Mitchell", "sarah.mitchell@acmecorp.com", "viewer", "Research", "Active", 5, false],
  ["Mohamed Farooq", "m.farooq@acmecorp.com", "viewer", "Engineering", "Active", 8, false],
  ["Divya Menon", "divya.menon@acmecorp.com", "auditor", "Research", "Active", 12, true],
  ["James Wilson", "james.wilson@acmecorp.com", "editor", "Design systems", "Suspended", 21, false],
  ["Sneha Patel", "sneha.patel@acmecorp.com", "viewer", "Platform", "Invited", null, false],
  ["Vikram Singh", "vikram.singh@acmecorp.com", "editor", "Research", "Invited", null, false],
];

export function getUsers(): WorkspaceUser[] {
  return userSeed.map(([name, email, role, team, status, lastActiveDays, mfa], index) => ({
    id: index + 1,
    name,
    email,
    role,
    team,
    status,
    lastActiveDays,
    mfa,
  }));
}

export type ActivityItem = {
  id: number;
  actor: string;
  action: string;
  target: string;
  /** Hours ago. */
  hoursAgo: number;
};

export const recentActivity: ActivityItem[] = [
  { id: 1, actor: "Karthik Raja", action: "updated", target: "Workspace migration", hoursAgo: 2 },
  {
    id: 2,
    actor: "Priya Nair",
    action: "changed the role of",
    target: "Meera Krishnan to Editor",
    hoursAgo: 6,
  },
  { id: 3, actor: "Ananya Iyer", action: "created", target: "Design token rollout", hoursAgo: 26 },
  {
    id: 4,
    actor: "David Chen",
    action: "moved to In review",
    target: "Accessibility audit",
    hoursAgo: 30,
  },
  { id: 5, actor: "Divya Menon", action: "exported", target: "Q4 audit report", hoursAgo: 52 },
  {
    id: 6,
    actor: "Rahul Verma",
    action: "invited",
    target: "Sneha Patel to Platform",
    hoursAgo: 74,
  },
];

/** Project updates per month, oldest first. Labels are generated from the current date on the dashboard. */
export const monthlyActivityValues = [42, 55, 48, 67, 72, 64, 89, 104];

export function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
