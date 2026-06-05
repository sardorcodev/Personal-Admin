export interface WorkspaceRecord {
  readonly id: string;
  readonly workspaceId: string;
}

export interface WorkspaceScopedDelegate<
  TRecord extends WorkspaceRecord,
  TCreate extends object,
  TUpdate extends object,
> {
  findMany(args: {
    readonly where: { readonly workspaceId: string };
    readonly orderBy: { readonly createdAt: "desc" };
  }): Promise<readonly TRecord[]>;
  findFirst(args: {
    readonly where: { readonly id: string; readonly workspaceId: string };
  }): Promise<TRecord | null>;
  create(args: {
    readonly data: TCreate & { readonly workspaceId: string };
  }): Promise<TRecord>;
  updateMany(args: {
    readonly where: { readonly id: string; readonly workspaceId: string };
    readonly data: TUpdate;
  }): Promise<{ readonly count: number }>;
}

export interface WorkspaceScopedRepository<
  TRecord extends WorkspaceRecord,
  TCreate extends object,
  TUpdate extends object,
> {
  list(workspaceId: string): Promise<readonly TRecord[]>;
  findById(workspaceId: string, id: string): Promise<TRecord | null>;
  create(workspaceId: string, input: TCreate): Promise<TRecord>;
  update(workspaceId: string, id: string, input: TUpdate): Promise<boolean>;
}

/**
 * All reads and writes include workspaceId in the delegate query. Do not expose
 * raw delegates from this package or add an unscoped list method.
 */
export function createWorkspaceScopedRepository<
  TRecord extends WorkspaceRecord,
  TCreate extends object,
  TUpdate extends object,
>(
  delegate: WorkspaceScopedDelegate<TRecord, TCreate, TUpdate>,
): WorkspaceScopedRepository<TRecord, TCreate, TUpdate> {
  return {
    list(workspaceId) {
      return delegate.findMany({
        where: { workspaceId },
        orderBy: { createdAt: "desc" },
      });
    },
    findById(workspaceId, id) {
      return delegate.findFirst({ where: { id, workspaceId } });
    },
    create(workspaceId, input) {
      return delegate.create({ data: { ...input, workspaceId } });
    },
    async update(workspaceId, id, input) {
      const result = await delegate.updateMany({
        where: { id, workspaceId },
        data: input,
      });
      return result.count === 1;
    },
  };
}
