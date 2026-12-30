import { useEffect, useState, type ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Login } from "@/features/auth/Login";
import { DashboardPage } from "@/features/dashboard/DashboardPage";
import { UsersPage } from "@/features/users/UsersPage";
import {
  getUsers,
  initialRolePermissions,
  type PermissionKey,
  type RoleId,
  type WorkspaceUser,
} from "@/data/workspace";
import { workspaceApi } from "@/data/api";
import { navigateTo, parseHash, type PageId, type Route } from "@/lib/router";

/**
 * Prototype shell: authentication gate + hash routing + shared
 * state. To extend the app with a new page: create its component
 * under `src/features/<name>/`, register it in `src/lib/router.ts`
 * (`NAV_ENTRIES`) and add one entry to `pageContent` below — the
 * header, navigation and permissions catalog update automatically.
 */
export default function App() {
  const [screen, setScreen] = useState<"dashboard" | "login">("dashboard");
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  // Seed synchronously for first paint; refreshed from the (mock) API below.
  const [users, setUsers] = useState<WorkspaceUser[]>(getUsers);
  const [rolePermissions, setRolePermissions] = useState(initialRolePermissions);
  const [currentUser, setCurrentUser] = useState({ name: "Demo user", email: "" });

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    let cancelled = false;
    workspaceApi.listUsers().then((data) => {
      if (!cancelled) setUsers(data);
    });
    workspaceApi.getRolePermissions().then((data) => {
      if (!cancelled) setRolePermissions(data);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // On page change: start at the top and move focus to the new page's heading.
  useEffect(() => {
    if (screen !== "dashboard") return;
    window.scrollTo(0, 0);
    requestAnimationFrame(() => document.querySelector<HTMLElement>("#main h1")?.focus());
  }, [route, screen]);

  function switchScreen(next: "dashboard" | "login", email?: string) {
    if (email) setCurrentUser((u) => ({ ...u, email }));
    setScreen(next);
    if (next === "dashboard") navigateTo("dashboard");
    window.scrollTo(0, 0);
  }

  function togglePermission(role: RoleId, key: PermissionKey) {
    setRolePermissions((current) => ({
      ...current,
      [role]: current[role].includes(key)
        ? current[role].filter((k) => k !== key)
        : [...current[role], key],
    }));
  }

  if (screen === "login") {
    return <Login onEnter={(email) => switchScreen("dashboard", email)} />;
  }

  const { page, sub } = route;
  const navigate = (nextPage: PageId, nextSub?: string) => navigateTo(nextPage, nextSub);

  const pageContent: Record<PageId, ReactNode> = {
    dashboard: (
      <DashboardPage
        userCount={users.length}
        invitedCount={users.filter((u) => u.status === "Invited").length}
        onNavigate={navigate}
      />
    ),
    users: (
      <UsersPage
        key={sub ?? "users"}
        initialTab={sub === "roles" ? "roles" : "users"}
        users={users}
        rolePermissions={rolePermissions}
        onUpdateUser={(user) => setUsers((list) => list.map((u) => (u.id === user.id ? user : u)))}
        onAddUser={(user) => setUsers((list) => [user, ...list])}
        onTogglePermission={togglePermission}
      />
    ),
  };

  return (
    <AppShell
      page={page}
      sub={sub}
      onNavigate={navigate}
      userName={currentUser.name}
      userEmail={currentUser.email || undefined}
      onSignOut={() => switchScreen("login")}
    >
      {pageContent[page]}
    </AppShell>
  );
}
