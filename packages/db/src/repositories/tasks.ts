import type { TaskPriority, TaskStatus } from "@personal-admin/shared";

import {
  createWorkspaceScopedRepository,
  type WorkspaceRecord,
  type WorkspaceScopedDelegate,
  type WorkspaceScopedRepository,
} from "./workspace-scoped.js";

export interface TaskRecord extends WorkspaceRecord {
  readonly creatorId: string;
  readonly title: string;
  readonly description: string | null;
  readonly status: TaskStatus;
  readonly priority: TaskPriority;
  readonly dueAt: Date | null;
  readonly completedAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface CreateTaskRecord {
  readonly creatorId: string;
  readonly title: string;
  readonly description?: string | null;
  readonly status?: TaskStatus;
  readonly priority?: TaskPriority;
  readonly dueAt?: Date | null;
}

export interface UpdateTaskRecord {
  readonly title?: string;
  readonly description?: string | null;
  readonly status?: TaskStatus;
  readonly priority?: TaskPriority;
  readonly dueAt?: Date | null;
  readonly completedAt?: Date | null;
}

export type TaskRepository = WorkspaceScopedRepository<
  TaskRecord,
  CreateTaskRecord,
  UpdateTaskRecord
>;

export function createTaskRepository(
  delegate: WorkspaceScopedDelegate<TaskRecord, CreateTaskRecord, UpdateTaskRecord>,
): TaskRepository {
  return createWorkspaceScopedRepository(delegate);
}
