import { Fragment, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Checkbox, SelectField, TextField } from '@/components/ui/Field';
import { Panel, StatCard, Tag, Alert } from '@/components/ui/Panel';
import { Tabs } from '@/components/ui/Tabs';
import { Dialog } from '@/components/ui/Dialog';
import { Icon } from '@/components/ui/Icon';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  initials,
  permissionCatalog,
  type PermissionDefinition,
  roles,
  type PermissionKey,
  type RoleId,
  type UserStatus,
  type WorkspaceUser,
} from '@/data/workspace';
import { teams } from '@/data/projects';

const roleNames: Record<RoleId, string> = Object.fromEntries(roles.map((r) => [r.id, r.name])) as Record<RoleId, string>;

const roleTones: Record<RoleId, 'info' | 'success' | 'neutral' | 'warning'> = {
  owner: 'info',
  admin: 'success',
  editor: 'neutral',
  viewer: 'neutral',
  auditor: 'warning',
};

const statusTones: Record<UserStatus, 'success' | 'warning' | 'error'> = {
  Active: 'success',
  Invited: 'warning',
  Suspended: 'error',
};

/** Permissions grouped by app page group (Dashboard, Projects, Manage, …). */
const permissionGroups: Array<{ group: string; items: PermissionDefinition[] }> = [];
for (const permission of permissionCatalog) {
  const existing = permissionGroups.find((g) => g.group === permission.group);
  if (existing) existing.items.push(permission);
  else permissionGroups.push({ group: permission.group, items: [permission] });
}

function lastActiveLabel(user: WorkspaceUser): string {
  if (user.lastActiveDays === null) return 'Not signed in yet';
  if (user.lastActiveDays === 0) return 'Today';
  if (user.lastActiveDays === 1) return 'Yesterday';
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
        <div className="space-y-4 px-5 pt-3 pb-6 sm:px-6">
          <SelectField
            label="Role"
            options={roles.filter((r) => r.id !== 'owner').map((r) => ({ value: r.id, label: r.name }))}
            value={role}
            onChange={(value) => setRole(value as RoleId)}
          />
          <SelectField label="Team" options={teams} value={team} onChange={setTeam} />
          <SelectField
            label="Status"
            options={['Active', 'Invited', 'Suspended']}
            value={status}
            onChange={(value) => setStatus(value as UserStatus)}
          />
        </div>
        <div className="grid grid-cols-2">
          <Button variant="inverse" size="lg" onClick={onClose}>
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
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<RoleId>('viewer');
  const [team, setTeam] = useState<string>(teams[0]);
  const [error, setError] = useState('');

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError('name');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('email');
    if (existingEmails.includes(email.trim().toLowerCase())) return setError('duplicate');
    onSave({
      id: Date.now(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role,
      team,
      status: 'Invited',
      lastActiveDays: null,
      mfa: false,
    });
  }

  return (
    <Dialog title="Invite user" subtitle="They will appear as Invited until they accept and sign in." onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <div className="space-y-4 px-5 pt-3 pb-6 sm:px-6">
          <TextField label="Full name" required placeholder="e.g. Alex Morgan" value={name} onChange={(e) => setName(e.target.value)} error={error === 'name' ? 'Required field.' : undefined} />
          <TextField
            label="Work email"
            type="email"
            required
            placeholder="name@acmecorp.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error === 'email' ? 'Enter a valid email address.' : error === 'duplicate' ? 'This email is already in the workspace.' : undefined}
          />
          <SelectField
            label="Role"
            options={roles.filter((r) => r.id !== 'owner').map((r) => ({ value: r.id, label: r.name }))}
            value={role}
            onChange={(value) => setRole(value as RoleId)}
            helper="Permissions for this role are managed in Roles & permissions."
          />
          <SelectField label="Team" options={teams} value={team} onChange={setTeam} />
        </div>
        <div className="grid grid-cols-2">
          <Button variant="inverse" size="lg" onClick={onClose}>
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
  initialTab: 'users' | 'roles';
  onUpdateUser: (user: WorkspaceUser) => void;
  onAddUser: (user: WorkspaceUser) => void;
  onTogglePermission: (role: RoleId, key: PermissionKey) => void;
}) {
  const [tab, setTab] = useState(initialTab);
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All roles');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [editing, setEditing] = useState<WorkspaceUser | null>(null);
  const [inviting, setInviting] = useState(false);

  const filtered = users.filter(
    (user) =>
      (roleFilter === 'All roles' || user.role === roleFilter) &&
      (statusFilter === 'All statuses' || user.status === statusFilter) &&
      `${user.name} ${user.email} ${user.team}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const activeCount = users.filter((u) => u.status === 'Active').length;
  const invitedCount = users.filter((u) => u.status === 'Invited').length;
  const adminCount = users.filter((u) => u.role === 'owner' || u.role === 'admin').length;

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

      <div className="mx-auto max-w-[1500px] space-y-5 px-4 py-5 sm:px-8 lg:px-10">
        {notice && (
          <Alert tone="success" onDismiss={() => setNotice('')}>
            {notice}
          </Alert>
        )}

        <section aria-label="People summary" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total people" value={String(users.length).padStart(2, '0')} icon={<Icon name="users" />} />
          <StatCard label="Active" value={String(activeCount).padStart(2, '0')} trend="Signed in at least once" icon={<Icon name="check" />} />
          <StatCard label="Invited" value={String(invitedCount).padStart(2, '0')} trend="Awaiting first sign-in" icon={<Icon name="arrow" />} />
          <StatCard label="Owner & admins" value={String(adminCount).padStart(2, '0')} trend="Can manage users and roles" icon={<Icon name="shield" />} />
        </section>

        <Panel>
          <Tabs
            idPrefix="people"
            label="Users and roles"
            tabs={[
              { id: 'users', label: 'Users' },
              { id: 'roles', label: 'Roles & permissions' },
            ]}
            activeId={tab}
            onChange={(id) => setTab(id as 'users' | 'roles')}
          />

          <div role="tabpanel" id={`people-panel-${tab}`} aria-labelledby={`people-tab-${tab}`}>
            {tab === 'users' ? (
              <>
                <div className="flex flex-wrap items-stretch gap-px border-b border-border-subtle bg-layer-02">
                  <div className="min-w-[180px] flex-1">
                    <TextField
                      label="Search users"
                      hideLabel
                      type="search"
                      placeholder="Search by name, email or team"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      className="[&_input]:border-b-0 [&_input]:bg-transparent [&_input]:hover:bg-transparent"
                    />
                  </div>
                  <div className="w-44">
                    <SelectField
                      label="Filter by role"
                      hideLabel
                      value={roleFilter}
                      onChange={setRoleFilter}
                      options={['All roles', ...roles.map((r) => ({ value: r.id, label: r.name }))]}
                      className="[&_select]:border-b-0 [&_select]:bg-transparent [&_select]:hover:bg-layer-hover"
                    />
                  </div>
                  <div className="w-44">
                    <SelectField
                      label="Filter by status"
                      hideLabel
                      value={statusFilter}
                      onChange={setStatusFilter}
                      options={['All statuses', 'Active', 'Invited', 'Suspended']}
                      className="[&_select]:border-b-0 [&_select]:bg-transparent [&_select]:hover:bg-layer-hover"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto" role="region" tabIndex={0} aria-label="Users table">
                  <table className="w-full min-w-[800px] text-left text-sm">
                    <thead className="bg-layer-03 font-heading text-text-primary">
                      <tr>
                        <th scope="col" className="p-3">User</th>
                        <th scope="col" className="p-3">Role</th>
                        <th scope="col" className="p-3">Team</th>
                        <th scope="col" className="p-3">Status</th>
                        <th scope="col" className="p-3">Last active</th>
                        <th scope="col" className="p-3">MFA</th>
                        <th scope="col" className="p-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((user) => (
                        <tr key={user.id} className="border-t border-border-subtle transition-colors hover:bg-layer-hover">
                          <th scope="row" className="p-3">
                            <span className="flex items-center gap-3">
                              <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-layer-02 font-heading text-xs font-semibold text-text-primary">
                                {initials(user.name)}
                              </span>
                              <span className="min-w-0">
                                <span className="block font-heading font-semibold text-text-primary">{user.name}</span>
                                <span className="block font-normal text-text-secondary">{user.email}</span>
                              </span>
                            </span>
                          </th>
                          <td className="p-3">
                            <Tag tone={roleTones[user.role]}>{roleNames[user.role]}</Tag>
                          </td>
                          <td className="p-3 text-text-secondary">{user.team}</td>
                          <td className="p-3">
                            <Tag tone={statusTones[user.status]}>{user.status}</Tag>
                          </td>
                          <td className="p-3 whitespace-nowrap text-text-secondary">{lastActiveLabel(user)}</td>
                          <td className="p-3 text-text-secondary">{user.mfa ? 'On' : 'Off'}</td>
                          <td className="p-3 whitespace-nowrap">
                            {user.role === 'owner' ? (
                              <span className="text-xs text-text-secondary">Workspace owner</span>
                            ) : (
                              <span className="flex gap-1">
                                <Button variant="ghost" size="sm" onClick={() => setEditing(user)}>
                                  Edit
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    const nextStatus: UserStatus = user.status === 'Suspended' ? 'Active' : 'Suspended';
                                    onUpdateUser({ ...user, status: nextStatus });
                                    setNotice(`${user.name} ${nextStatus === 'Suspended' ? 'suspended' : 'reactivated'}.`);
                                  }}
                                >
                                  {user.status === 'Suspended' ? 'Reactivate' : 'Suspend'}
                                </Button>
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                      {!filtered.length && (
                        <tr>
                          <td className="h-20 px-4 text-center text-text-secondary" colSpan={7}>
                            No users match your filters.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <p className="px-4 py-3 text-sm text-text-secondary" aria-live="polite">
                  Showing {filtered.length} of {users.length} users
                </p>
              </>
            ) : (
              <div className="space-y-5 p-4 sm:p-5">
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                  {roles.map((role) => (
                    <article key={role.id} className="border border-border-subtle bg-layer-02 p-4">
                      <h3 className="font-heading font-semibold text-text-primary">{role.name}</h3>
                      <p className="mt-1 text-sm text-text-secondary">{role.description}</p>
                      <p className="mt-3 text-sm text-text-secondary">
                        {users.filter((u) => u.role === role.id).length} member{users.filter((u) => u.role === role.id).length === 1 ? '' : 's'} ·{' '}
                        {rolePermissions[role.id].length} permissions
                      </p>
                    </article>
                  ))}
                </div>

                <section aria-labelledby="permissions-matrix-heading" className="border border-border-subtle">
                  <div className="border-b border-border-subtle p-4">
                    <h3 id="permissions-matrix-heading" className="text-xl text-text-primary">Permissions matrix</h3>
                    <p className="mt-0.5 text-sm text-text-secondary">Tick to grant a permission to a role. Changes apply immediately in this demo. The owner always has full access.</p>
                  </div>
                  <div className="overflow-x-auto" role="region" tabIndex={0} aria-label="Permissions matrix">
                    <table className="w-full min-w-[760px] text-left text-sm">
                      <thead className="bg-layer-03 font-heading text-text-primary">
                        <tr>
                          <th scope="col" className="p-3">Permission</th>
                          {roles.map((role) => (
                            <th key={role.id} scope="col" className="p-3 text-center whitespace-nowrap">
                              {role.name}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {permissionGroups.map(({ group, items }) => (
                          <Fragment key={group}>
                            <tr className="bg-layer-02">
                              <th scope="colgroup" colSpan={roles.length + 1} className="p-3 font-mono text-xs tracking-wide text-text-secondary">
                                {group.toUpperCase()}
                              </th>
                            </tr>
                            {items.map((permission) => (
                              <tr key={permission.key} className="border-t border-border-subtle">
                            <th scope="row" className="p-3 font-normal">
                              <span className="block font-heading font-semibold text-text-primary">{permission.label}</span>
                              <span className="block text-xs text-text-secondary">{permission.description}</span>
                            </th>
                            {roles.map((role) =>
                              role.id === 'owner' ? (
                                <td key={role.id} className="p-3 text-center">
                                  <span className="inline-flex items-center gap-1 text-link">
                                    <Icon name="check" />
                                    <span className="sr-only">Always enabled for Workspace owner</span>
                                  </span>
                                </td>
                              ) : (
                                <td key={role.id} className="p-3">
                                  <Checkbox
                                    hideLabel
                                    ariaLabel={`${permission.label} for ${role.name}`}
                                    checked={rolePermissions[role.id].includes(permission.key)}
                                    onChange={() => {
                                      onTogglePermission(role.id, permission.key);
                                      setNotice(
                                        `${rolePermissions[role.id].includes(permission.key) ? 'Removed' : 'Granted'} “${permission.label}” ${rolePermissions[role.id].includes(permission.key) ? 'from' : 'to'} ${role.name}.`,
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
