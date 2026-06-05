import type { ReminderStatus } from "@personal-admin/shared";

import {
  createWorkspaceScopedRepository,
  type WorkspaceRecord,
  type WorkspaceScopedDelegate,
  type WorkspaceScopedRepository,
} from "./workspace-scoped.js";

export interface ReminderRecord extends WorkspaceRecord {
  readonly creatorId: string;
  readonly taskId: string | null;
  readonly title: string;
  readonly scheduledAt: Date;
  readonly status: ReminderStatus;
  readonly sentAt: Date | null;
  readonly failureReason: string | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface CreateReminderRecord {
  readonly creatorId: string;
  readonly taskId?: string | null;
  readonly title: string;
  readonly scheduledAt: Date;
  readonly status?: ReminderStatus;
}

export interface UpdateReminderRecord {
  readonly title?: string;
  readonly scheduledAt?: Date;
  readonly status?: ReminderStatus;
  readonly sentAt?: Date | null;
  readonly failureReason?: string | null;
}

export type ReminderRepository = WorkspaceScopedRepository<
  ReminderRecord,
  CreateReminderRecord,
  UpdateReminderRecord
>;

export function createReminderRepository(
  delegate: WorkspaceScopedDelegate<
    ReminderRecord,
    CreateReminderRecord,
    UpdateReminderRecord
  >,
): ReminderRepository {
  return createWorkspaceScopedRepository(delegate);
}
