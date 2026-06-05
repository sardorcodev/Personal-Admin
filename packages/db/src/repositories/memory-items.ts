import type { MemoryType, SensitivityLevel } from "@personal-admin/shared";

import {
  createWorkspaceScopedRepository,
  type WorkspaceRecord,
  type WorkspaceScopedDelegate,
  type WorkspaceScopedRepository,
} from "./workspace-scoped.js";

export interface MemoryItemRecord extends WorkspaceRecord {
  readonly creatorId: string;
  readonly type: MemoryType;
  readonly content: string;
  readonly sensitivity: SensitivityLevel;
  readonly source: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly deletedAt: Date | null;
}

export interface CreateMemoryItemRecord {
  readonly creatorId: string;
  readonly type: MemoryType;
  readonly content: string;
  readonly sensitivity: SensitivityLevel;
  readonly source: string;
}

export interface UpdateMemoryItemRecord {
  readonly content?: string;
  readonly sensitivity?: SensitivityLevel;
  readonly source?: string;
  readonly deletedAt?: Date | null;
}

export type MemoryItemRepository = WorkspaceScopedRepository<
  MemoryItemRecord,
  CreateMemoryItemRecord,
  UpdateMemoryItemRecord
>;

export function createMemoryItemRepository(
  delegate: WorkspaceScopedDelegate<
    MemoryItemRecord,
    CreateMemoryItemRecord,
    UpdateMemoryItemRecord
  >,
): MemoryItemRepository {
  return createWorkspaceScopedRepository(delegate);
}
