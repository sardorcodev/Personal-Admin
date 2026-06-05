import type { WorkspaceRole } from "@personal-admin/shared";

export interface WorkspaceSummary {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly ownerUserId: string;
  readonly executionEnabled: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface WorkspaceDelegate {
  findMany(args: {
    readonly where: {
      readonly memberships: { readonly some: { readonly userId: string } };
    };
    readonly orderBy: { readonly createdAt: "asc" };
  }): Promise<readonly WorkspaceSummary[]>;
  findFirst(args: {
    readonly where: {
      readonly id: string;
      readonly memberships: { readonly some: { readonly userId: string } };
    };
  }): Promise<WorkspaceSummary | null>;
  create(args: {
    readonly data: {
      readonly name: string;
      readonly slug: string;
      readonly ownerUserId: string;
      readonly memberships: {
        readonly create: { readonly userId: string; readonly role: WorkspaceRole };
      };
    };
  }): Promise<WorkspaceSummary>;
}

export interface WorkspaceRepository {
  listForUser(userId: string): Promise<readonly WorkspaceSummary[]>;
  findForUser(userId: string, workspaceId: string): Promise<WorkspaceSummary | null>;
  createOwnerWorkspace(input: {
    readonly ownerUserId: string;
    readonly name: string;
    readonly slug: string;
  }): Promise<WorkspaceSummary>;
}

export function createWorkspaceRepository(
  delegate: WorkspaceDelegate,
): WorkspaceRepository {
  return {
    listForUser(userId) {
      return delegate.findMany({
        where: { memberships: { some: { userId } } },
        orderBy: { createdAt: "asc" },
      });
    },
    findForUser(userId, workspaceId) {
      return delegate.findFirst({
        where: {
          id: workspaceId,
          memberships: { some: { userId } },
        },
      });
    },
    createOwnerWorkspace(input) {
      return delegate.create({
        data: {
          name: input.name,
          slug: input.slug,
          ownerUserId: input.ownerUserId,
          memberships: {
            create: { userId: input.ownerUserId, role: "owner" },
          },
        },
      });
    },
  };
}
