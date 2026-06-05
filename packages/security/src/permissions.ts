import type { WorkspaceRole } from "@personal-admin/shared";

export const permissions = [
  "workspace.read",
  "workspace.manage",
  "task.read",
  "task.mutate",
  "reminder.read",
  "reminder.mutate",
  "memory.read",
  "memory.mutate",
  "proposal.read",
  "proposal.create",
  "proposal.approve",
  "audit.read",
  "integration.read",
  "integration.manage",
] as const;

export type Permission = (typeof permissions)[number];

const allPermissions = new Set<Permission>(permissions);

const rolePermissions: Readonly<Record<WorkspaceRole, ReadonlySet<Permission>>> = {
  owner: allPermissions,
  admin: new Set<Permission>(permissions.filter((permission) => permission !== "workspace.manage")),
  editor: new Set<Permission>([
    "workspace.read",
    "task.read",
    "task.mutate",
    "reminder.read",
    "reminder.mutate",
    "memory.read",
    "memory.mutate",
    "proposal.read",
    "proposal.create",
    "integration.read",
  ]),
  viewer: new Set<Permission>([
    "workspace.read",
    "task.read",
    "reminder.read",
    "memory.read",
    "proposal.read",
    "audit.read",
    "integration.read",
  ]),
};

export function hasPermission(role: WorkspaceRole, permission: Permission): boolean {
  return rolePermissions[role].has(permission);
}

export function canMutateWorkspace(role: WorkspaceRole): boolean {
  return (
    hasPermission(role, "task.mutate") ||
    hasPermission(role, "reminder.mutate") ||
    hasPermission(role, "memory.mutate") ||
    hasPermission(role, "proposal.create") ||
    hasPermission(role, "integration.manage")
  );
}
