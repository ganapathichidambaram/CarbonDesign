import {
  getUsers,
  initialRolePermissions,
  permissionCatalog,
  roles,
  type PermissionKey,
  type Role,
  type RoleId,
  type WorkspaceUser,
} from "./workspace";
import type { PermissionDefinition } from "./workspace";

/**
 * Mock API adapter — the only place pages get workspace data from.
 *
 * In this prototype each method resolves immediately with seed
 * data. In production, replace the bodies with `fetch` calls; the
 * response shapes (users, roles, permission catalog, role
 * assignments) are the API contract, and pages won't need to change.
 *
 * Suggested endpoints:
 *   GET  /api/users
 *   GET  /api/roles
 *   GET  /api/permissions            (catalog, grouped by page group)
 *   GET  /api/roles/:id/permissions
 *   PUT  /api/roles/:id/permissions
 */
export const workspaceApi = {
  async listUsers(): Promise<WorkspaceUser[]> {
    return getUsers();
  },
  async listRoles(): Promise<Role[]> {
    return roles;
  },
  async listPermissions(): Promise<PermissionDefinition[]> {
    return permissionCatalog;
  },
  async getRolePermissions(): Promise<Record<RoleId, PermissionKey[]>> {
    return initialRolePermissions;
  },
};
