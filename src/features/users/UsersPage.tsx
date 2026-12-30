import { Fragment, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Checkbox, SelectField, TextField } from "@/components/ui/Field";
import { Panel, StatCard, Tag, Alert } from "@/components/ui/Panel";
import { Tabs } from "@/components/ui/Tabs";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/layout/PageHeader";
import {
  initials,
  permissionCatalog,
  type PermissionDefinition,
  roles,
  type PermissionKey,
  type RoleId,
  type UserStatus,
  type WorkspaceUser,
} from "@/data/workspace";
import { teams } from "@/data/projects";

const roleNames: Record<RoleId, string> = Object.fromEntries(
  roles.map((r) => [r.id, r.name]),
) as Record<RoleId, string>;

const roleTones: Record<RoleId, "info" | "success" | "neutral" | "warning"> = {
  owner: "info",
  admin: "success",
  editor: "neutral",
  viewer: "neutral",
  auditor: "warning",
};

const statusTones: Record<UserStatus, "success" | "warning" | "error"> = {
  Active: "success",
  Invited: "warning",
  Suspended: "error",
};

/** Permissions grouped by app page group (Dashboard, Projects, Manage, …). */
const permissionGroups: Array<{ group: string; items: PermissionDefinition[] }> = [];
for (const permission of permissionCatalog) {
  const existing = permissionGroups.find((g) => g.group === permission.group);
  if (existing) existing.items.push(permission);
  else permissionGroups.push({ group: permission.group, items: [permission] });
}

function lastActiveLabel(user: WorkspaceUser): string {
  if (user.lastActiveDays === null) return "Not signed in yet";
  if (user.lastActiveDays === 0) return "Today";
  if (user.lastActiveDays === 1) return "Yesterday";
  return `${user.lastActiveDays}d ago`;
}

function EditUserDialog({
  user,
  onClose,
  onSave,
}: {
  user: WorkspaceUser;
  onClose: () => void;
  onSave: (user: WorkspaceUser) => void;
}) {
  const [role, setRole] = useState<RoleId>(user.role);
  const [team, setTeam] = useState(user.team);
  const [status, setStatus] = useState<UserStatus>(user.status);

  return (
    <Dialog title="Edit user" subtitle={`${user.name} · ${user.email}`} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave({ ...user, role, team, status });
        }}
      >
        <div>
          <SelectField
            label="Role"
            options={roles
              .filter((r) => r.id !== "owner")
              .map((r) => ({ value: r.id, label: r.name }))}
            value={role}
            onChange={(value) => setRole(value as RoleId)}
          />
          <SelectField label="Team" options={teams} value={team} onChange={setTeam} />
          <SelectField
            label="Status"
            options={["Active", "Invited", "Suspended"]}
            value={status}
            onChange={(value) => setStatus(value as UserStatus)}
          />
        </div>
        <div>
          <Button variant="secondary" size="lg" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="lg">
            Save changes
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

function InviteUserDialog({
  existingEmails,
  onClose,
  onSave,
}: {
  existingEmails: string[];
  onClose: () => void;
  onSave: (user: WorkspaceUser) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<RoleId>("viewer");
  const [team, setTeam] = useState<string>(teams[0]);
  const [error, setError] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("name");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("email");
    if (existingEmails.includes(email.trim().toLowerCase())) return setError("duplicate");
    onSave({
      id: Date.now(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role,
      team,
      status: "Invited",
      lastActiveDays: null,
      mfa: false,
    });
  }

  return (
    <Dialog
      title="Invite user"
      subtitle="They will appear as Invited until they accept and sign in."
      onClose={onClose}
    >
      <form onSubmit={submit} noValidate>
        <div>
          <TextField
            label="Full name"
            required
            placeholder="e.g. Alex Morgan"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={error === "name" ? "Required field." : undefined}
          />
          <TextField
            label="Work email"
            type="email"
            required
            placeholder="name@acmecorp.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={
              error === "email"
                ? "Enter a valid email address."
                : error === "duplicate"
                  ? "This email is already in the workspace."
                  : undefined
            }
          />
          <SelectField
            label="Role"
            options={roles
              .filter((r) => r.id !== "owner")
              .map((r) => ({ value: r.id, label: r.name }))}
            value={role}
            onChange={(value) => setRole(value as RoleId)}
            helper="Permissions for this role are managed in Roles & permissions."
          />
          <SelectField label="Team" options={teams} value={team} onChange={setTeam} />
        </div>
        <div>
          <Button variant="secondary" size="lg" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="lg">
            Send invite <Icon name="arrow" />
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export function UsersPage({
  users,
  rolePermissions,
  initialTab,
  onUpdateUser,
  onAddUser,
  onTogglePermission,
}: {
  users: WorkspaceUser[];
  rolePermissions: Record<RoleId, PermissionKey[]>;
  initialTab: "users" | "roles";
  onUpdateUser: (user: WorkspaceUser) => void;
  onAddUser: (user: WorkspaceUser) => void;
  onTogglePermission: (role: RoleId, key: PermissionKey) => void;
}) {
  const [tab, setTab] = useState(initialTab);
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All roles");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [editing, setEditing] = useState<WorkspaceUser | null>(null);
  const [inviting, setInviting] = useState(false);

  const filtered = users.filter(
    (user) =>
      (roleFilter === "All roles" || user.role === roleFilter) &&
      (statusFilter === "All statuses" || user.status === statusFilter) &&
      `${user.name} ${user.email} ${user.team}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const activeCount = users.filter((u) => u.status === "Active").length;
  const invitedCount = users.filter((u) => u.status === "Invited").length;
  const adminCount = users.filter((u) => u.role === "owner" || u.role === "admin").length;

  return (
    <>
      <PageHeader
        title="Users & roles"
        description="Manage who can access the workspace and what each role is allowed to do."
        actions={
          <Button onClick={() => setInviting(true)}>
            Invite user <Icon name="add" />
          </Button>
        }
      />

      <div data-page>
        {notice && (
          <Alert tone="success" onDismiss={() => setNotice("")}>
            {notice}
          </Alert>
        )}

        <section aria-label="People summary" data-stats>
          <StatCard
            label="Total people"
            value={String(users.length).padStart(2, "0")}
            icon={<Icon name="users" />}
          />
          <StatCard
            label="Active"
            value={String(activeCount).padStart(2, "0")}
            trend="Signed in at least once"
            icon={<Icon name="check" />}
          />
          <StatCard
            label="Invited"
            value={String(invitedCount).padStart(2, "0")}
            trend="Awaiting first sign-in"
            icon={<Icon name="add" />}
          />
          <StatCard
            label="Owner & admins"
            value={String(adminCount).padStart(2, "0")}
            trend="Can manage users and roles"
            icon={<Icon name="shield" />}
          />
        </section>

        <Panel>
          <Tabs
            idPrefix="people"
            label="Users and roles"
            tabs={[
              { id: "users", label: "Users" },
              { id: "roles", label: "Roles & permissions" },
            ]}
            activeId={tab}
            onChange={(id) => setTab(id as "users" | "roles")}
          />

          <div role="tabpanel" id={`people-panel-${tab}`} aria-labelledby={`people-tab-${tab}`}>
            {tab === "users" ? (
              <>
                <div data-toolbar>
                  <div>
                    <TextField
                      label="Search users"
                      hideLabel
                      type="search"
                      placeholder="Search by name, email or team"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </div>
                  <div>
                    <SelectField
                      label="Filter by role"
                      hideLabel
                      value={roleFilter}
                      onChange={setRoleFilter}
                      options={["All roles", ...roles.map((r) => ({ value: r.id, label: r.name }))]}
                    />
                  </div>
                  <div>
                    <SelectField
                      label="Filter by status"
                      hideLabel
                      value={statusFilter}
                      onChange={setStatusFilter}
                      options={["All statuses", "Active", "Invited", "Suspended"]}
                    />
                  </div>
                </div>

                <div data-table-region role="region" tabIndex={0} aria-label="Users table">
                  <table>
                    <thead>
                      <tr>
                        <th scope="col">User</th>
                        <th scope="col">Role</th>
                        <th scope="col">Team</th>
                        <th scope="col">Status</th>
                        <th scope="col">Last active</th>
                        <th scope="col">MFA</th>
                        <th scope="col">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((user) => (
                        <tr key={user.id}>
                          <th scope="row">
                            <span>
                              <span aria-hidden="true">{initials(user.name)}</span>
                              <span>
                                <span>{user.name}</span>
                                <span>{user.email}</span>
                              </span>
                            </span>
                          </th>
                          <td>
                            <Tag tone={roleTones[user.role]}>{roleNames[user.role]}</Tag>
                          </td>
                          <td>{user.team}</td>
                          <td>
                            <Tag tone={statusTones[user.status]}>{user.status}</Tag>
                          </td>
                          <td>{lastActiveLabel(user)}</td>
                          <td>{user.mfa ? "On" : "Off"}</td>
                          <td>
                            {user.role === "owner" ? (
                              <small>Workspace owner</small>
                            ) : (
                              <span>
                                <Button variant="ghost" size="sm" onClick={() => setEditing(user)}>
                                  Edit
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    const nextStatus: UserStatus =
                                      user.status === "Suspended" ? "Active" : "Suspended";
                                    onUpdateUser({ ...user, status: nextStatus });
                                    setNotice(
                                      `${user.name} ${nextStatus === "Suspended" ? "suspended" : "reactivated"}.`,
                                    );
                                  }}
                                >
                                  {user.status === "Suspended" ? "Reactivate" : "Suspend"}
                                </Button>
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                      {!filtered.length && (
                        <tr>
                          <td colSpan={7}>No users match your filters.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <p aria-live="polite">
                  Showing {filtered.length} of {users.length} users
                </p>
              </>
            ) : (
              <div data-panel-body>
                <div data-roles>
                  {roles.map((role) => (
                    <article key={role.id} data-role>
                      <h3>{role.name}</h3>
                      <p>{role.description}</p>
                      <p>
                        {users.filter((u) => u.role === role.id).length} member
                        {users.filter((u) => u.role === role.id).length === 1 ? "" : "s"} ·{" "}
                        {rolePermissions[role.id].length} permissions
                      </p>
                    </article>
                  ))}
                </div>

                <section aria-labelledby="permissions-matrix-heading" data-matrix>
                  <div>
                    <h3 id="permissions-matrix-heading">Permissions matrix</h3>
                    <p>
                      Tick to grant a permission to a role. Changes apply immediately in this demo.
                      The owner always has full access.
                    </p>
                  </div>
                  <div data-table-region role="region" tabIndex={0} aria-label="Permissions matrix">
                    <table>
                      <thead>
                        <tr>
                          <th scope="col">Permission</th>
                          {roles.map((role) => (
                            <th key={role.id} scope="col">
                              {role.name}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {permissionGroups.map(({ group, items }) => (
                          <Fragment key={group}>
                            <tr>
                              <th scope="colgroup" colSpan={roles.length + 1}>
                                {group.toUpperCase()}
                              </th>
                            </tr>
                            {items.map((permission) => (
                              <tr key={permission.key}>
                                <th scope="row">
                                  <span>
                                    <span>{permission.label}</span>
                                    <span>{permission.description}</span>
                                  </span>
                                </th>
                                {roles.map((role) =>
                                  role.id === "owner" ? (
                                    <td key={role.id}>
                                      <span>
                                        <Icon name="check" />
                                        <span data-hidden>Always enabled for Workspace owner</span>
                                      </span>
                                    </td>
                                  ) : (
                                    <td key={role.id}>
                                      <Checkbox
                                        hideLabel
                                        ariaLabel={`${permission.label} for ${role.name}`}
                                        checked={rolePermissions[role.id].includes(permission.key)}
                                        onChange={() => {
                                          onTogglePermission(role.id, permission.key);
                                          setNotice(
                                            `${rolePermissions[role.id].includes(permission.key) ? "Removed" : "Granted"} “${permission.label}” ${rolePermissions[role.id].includes(permission.key) ? "from" : "to"} ${role.name}.`,
                                          );
                                        }}
                                      />
                                    </td>
                                  ),
                                )}
                              </tr>
                            ))}
                          </Fragment>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>
            )}
          </div>
        </Panel>
      </div>

      {editing && (
        <EditUserDialog
          user={editing}
          onClose={() => setEditing(null)}
          onSave={(user) => {
            onUpdateUser(user);
            setEditing(null);
            setNotice(`${user.name} updated.`);
          }}
        />
      )}
      {inviting && (
        <InviteUserDialog
          existingEmails={users.map((u) => u.email.toLowerCase())}
          onClose={() => setInviting(false)}
          onSave={(user) => {
            onAddUser(user);
            setInviting(false);
            setNotice(`Invite sent to ${user.email}.`);
          }}
        />
      )}
    </>
  );
}
