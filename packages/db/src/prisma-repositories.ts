import type {
  ActionProposalStatus,
  WorkspaceRole,
} from "@personal-admin/shared";

import type { Prisma } from "../generated/client/index.js";
import type { DatabaseClient } from "./client.js";
import {
  fromPrismaActionStatus,
  fromPrismaActorType,
  fromPrismaMemoryType,
  fromPrismaProposedByType,
  fromPrismaReminderStatus,
  fromPrismaRiskLevel,
  fromPrismaSensitivity,
  fromPrismaTaskPriority,
  fromPrismaTaskStatus,
  toPrismaActionStatus,
  toPrismaActorType,
  toPrismaMemoryType,
  toPrismaProposedByType,
  toPrismaReminderStatus,
  toPrismaRiskLevel,
  toPrismaSensitivity,
  toPrismaTaskPriority,
  toPrismaTaskStatus,
  toPrismaWorkspaceRole,
} from "./prisma-mappers.js";
import type {
  ActionProposalRecord,
  CreateActionProposalRecord,
  UpdateActionProposalRecord,
} from "./repositories/action-proposals.js";
import type {
  AppendAuditEvent,
  AuditEventRecord,
} from "./repositories/audit-events.js";
import type {
  CreateMemoryItemRecord,
  MemoryItemRecord,
  UpdateMemoryItemRecord,
} from "./repositories/memory-items.js";
import type {
  CreateReminderRecord,
  ReminderRecord,
  UpdateReminderRecord,
} from "./repositories/reminders.js";
import type {
  CreateTaskRecord,
  TaskRecord,
  UpdateTaskRecord,
} from "./repositories/tasks.js";
import type { UserRecord } from "./repositories/users.js";
import type { WorkspaceSummary } from "./repositories/workspaces.js";

export type PrismaRepositoryClient = DatabaseClient | Prisma.TransactionClient;

const taskSelect = {
  id: true,
  workspaceId: true,
  creatorId: true,
  title: true,
  description: true,
  status: true,
  priority: true,
  dueAt: true,
  completedAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.TaskSelect;

const reminderSelect = {
  id: true,
  workspaceId: true,
  creatorId: true,
  taskId: true,
  title: true,
  scheduledAt: true,
  status: true,
  sentAt: true,
  failureReason: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ReminderSelect;

const memorySelect = {
  id: true,
  workspaceId: true,
  creatorId: true,
  type: true,
  content: true,
  sensitivity: true,
  source: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
} satisfies Prisma.MemoryItemSelect;

const proposalSelect = {
  id: true,
  workspaceId: true,
  proposedByType: true,
  proposedByUserId: true,
  actionType: true,
  title: true,
  summary: true,
  payload: true,
  riskLevel: true,
  status: true,
  requiresApproval: true,
  approvedByUserId: true,
  approvedAt: true,
  rejectedByUserId: true,
  rejectedAt: true,
  executedAt: true,
  failedAt: true,
  failureReason: true,
  version: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ActionProposalSelect;

function mapTask(row: Prisma.TaskGetPayload<{ select: typeof taskSelect }>): TaskRecord {
  return {
    ...row,
    status: fromPrismaTaskStatus[row.status],
    priority: fromPrismaTaskPriority[row.priority],
  };
}

function mapReminder(
  row: Prisma.ReminderGetPayload<{ select: typeof reminderSelect }>,
): ReminderRecord {
  return { ...row, status: fromPrismaReminderStatus[row.status] };
}

function mapMemory(
  row: Prisma.MemoryItemGetPayload<{ select: typeof memorySelect }>,
): MemoryItemRecord {
  return {
    ...row,
    type: fromPrismaMemoryType[row.type],
    sensitivity: fromPrismaSensitivity[row.sensitivity],
  };
}

function mapProposal(
  row: Prisma.ActionProposalGetPayload<{ select: typeof proposalSelect }>,
): ActionProposalRecord {
  return {
    ...row,
    payload: row.payload as Readonly<Record<string, unknown>>,
    proposedByType: fromPrismaProposedByType[row.proposedByType],
    riskLevel: fromPrismaRiskLevel[row.riskLevel],
    status: fromPrismaActionStatus[row.status],
  };
}

export function createPrismaRepositories(client: PrismaRepositoryClient) {
  return {
    users: {
      findById(id: string): Promise<UserRecord | null> {
        return client.user.findUnique({ where: { id } });
      },
      findByEmail(email: string): Promise<UserRecord | null> {
        return client.user.findUnique({ where: { email } });
      },
      create(input: {
        readonly email: string;
        readonly displayName?: string | null;
      }): Promise<UserRecord> {
        return client.user.create({ data: input });
      },
    },
    workspaces: {
      listForUser(userId: string): Promise<readonly WorkspaceSummary[]> {
        return client.workspace.findMany({
          where: { memberships: { some: { userId } } },
          orderBy: { createdAt: "asc" },
        });
      },
      findForUser(userId: string, workspaceId: string): Promise<WorkspaceSummary | null> {
        return client.workspace.findFirst({
          where: { id: workspaceId, memberships: { some: { userId } } },
        });
      },
      createOwnerWorkspace(input: {
        readonly ownerUserId: string;
        readonly name: string;
        readonly slug: string;
      }): Promise<WorkspaceSummary> {
        return client.workspace.create({
          data: {
            name: input.name,
            slug: input.slug,
            ownerUserId: input.ownerUserId,
            memberships: {
              create: {
                userId: input.ownerUserId,
                role: toPrismaWorkspaceRole.owner,
              },
            },
          },
        });
      },
    },
    memberships: {
      async ensure(
        workspaceId: string,
        userId: string,
        role: WorkspaceRole,
      ): Promise<void> {
        await client.workspaceMembership.upsert({
          where: { workspaceId_userId: { workspaceId, userId } },
          create: {
            workspaceId,
            userId,
            role: toPrismaWorkspaceRole[role],
          },
          update: {},
        });
      },
    },
    tasks: {
      async list(workspaceId: string): Promise<readonly TaskRecord[]> {
        const rows = await client.task.findMany({
          where: { workspaceId },
          orderBy: { createdAt: "desc" },
          select: taskSelect,
        });
        return rows.map(mapTask);
      },
      async findById(workspaceId: string, id: string): Promise<TaskRecord | null> {
        const row = await client.task.findFirst({
          where: { id, workspaceId },
          select: taskSelect,
        });
        return row ? mapTask(row) : null;
      },
      async create(workspaceId: string, input: CreateTaskRecord): Promise<TaskRecord> {
        const data: Prisma.TaskUncheckedCreateInput = {
          workspaceId,
          creatorId: input.creatorId,
          title: input.title,
          ...(input.description !== undefined
            ? { description: input.description }
            : {}),
          ...(input.status !== undefined
            ? { status: toPrismaTaskStatus[input.status] }
            : {}),
          ...(input.priority !== undefined
            ? { priority: toPrismaTaskPriority[input.priority] }
            : {}),
          ...(input.dueAt !== undefined ? { dueAt: input.dueAt } : {}),
        };
        const row = await client.task.create({
          data,
          select: taskSelect,
        });
        return mapTask(row);
      },
      async update(
        workspaceId: string,
        id: string,
        input: UpdateTaskRecord,
      ): Promise<boolean> {
        const data: Prisma.TaskUpdateManyMutationInput = {
          ...(input.title !== undefined ? { title: input.title } : {}),
          ...(input.description !== undefined
            ? { description: input.description }
            : {}),
          ...(input.status !== undefined
            ? { status: toPrismaTaskStatus[input.status] }
            : {}),
          ...(input.priority !== undefined
            ? { priority: toPrismaTaskPriority[input.priority] }
            : {}),
          ...(input.dueAt !== undefined ? { dueAt: input.dueAt } : {}),
          ...(input.completedAt !== undefined
            ? { completedAt: input.completedAt }
            : {}),
        };
        const result = await client.task.updateMany({
          where: { id, workspaceId },
          data,
        });
        return result.count === 1;
      },
    },
    reminders: {
      async list(workspaceId: string): Promise<readonly ReminderRecord[]> {
        const rows = await client.reminder.findMany({
          where: { workspaceId },
          orderBy: { createdAt: "desc" },
          select: reminderSelect,
        });
        return rows.map(mapReminder);
      },
      async findById(workspaceId: string, id: string): Promise<ReminderRecord | null> {
        const row = await client.reminder.findFirst({
          where: { id, workspaceId },
          select: reminderSelect,
        });
        return row ? mapReminder(row) : null;
      },
      async create(
        workspaceId: string,
        input: CreateReminderRecord,
      ): Promise<ReminderRecord> {
        const data: Prisma.ReminderUncheckedCreateInput = {
          workspaceId,
          creatorId: input.creatorId,
          title: input.title,
          scheduledAt: input.scheduledAt,
          ...(input.taskId !== undefined ? { taskId: input.taskId } : {}),
          ...(input.status !== undefined
            ? { status: toPrismaReminderStatus[input.status] }
            : {}),
        };
        const row = await client.reminder.create({
          data,
          select: reminderSelect,
        });
        return mapReminder(row);
      },
      async update(
        workspaceId: string,
        id: string,
        input: UpdateReminderRecord,
      ): Promise<boolean> {
        const data: Prisma.ReminderUpdateManyMutationInput = {
          ...(input.title !== undefined ? { title: input.title } : {}),
          ...(input.scheduledAt !== undefined
            ? { scheduledAt: input.scheduledAt }
            : {}),
          ...(input.status !== undefined
            ? { status: toPrismaReminderStatus[input.status] }
            : {}),
          ...(input.sentAt !== undefined ? { sentAt: input.sentAt } : {}),
          ...(input.failureReason !== undefined
            ? { failureReason: input.failureReason }
            : {}),
        };
        const result = await client.reminder.updateMany({
          where: { id, workspaceId },
          data,
        });
        return result.count === 1;
      },
    },
    memoryItems: {
      async list(workspaceId: string): Promise<readonly MemoryItemRecord[]> {
        const rows = await client.memoryItem.findMany({
          where: { workspaceId, deletedAt: null },
          orderBy: { createdAt: "desc" },
          select: memorySelect,
        });
        return rows.map(mapMemory);
      },
      async findById(workspaceId: string, id: string): Promise<MemoryItemRecord | null> {
        const row = await client.memoryItem.findFirst({
          where: { id, workspaceId, deletedAt: null },
          select: memorySelect,
        });
        return row ? mapMemory(row) : null;
      },
      async create(
        workspaceId: string,
        input: CreateMemoryItemRecord,
      ): Promise<MemoryItemRecord> {
        const row = await client.memoryItem.create({
          data: {
            workspaceId,
            creatorId: input.creatorId,
            type: toPrismaMemoryType[input.type],
            content: input.content,
            sensitivity: toPrismaSensitivity[input.sensitivity],
            source: input.source,
          },
          select: memorySelect,
        });
        return mapMemory(row);
      },
      async update(
        workspaceId: string,
        id: string,
        input: UpdateMemoryItemRecord,
      ): Promise<boolean> {
        const data: Prisma.MemoryItemUpdateManyMutationInput = {
          ...(input.content !== undefined ? { content: input.content } : {}),
          ...(input.sensitivity !== undefined
            ? { sensitivity: toPrismaSensitivity[input.sensitivity] }
            : {}),
          ...(input.source !== undefined ? { source: input.source } : {}),
          ...(input.deletedAt !== undefined
            ? { deletedAt: input.deletedAt }
            : {}),
        };
        const result = await client.memoryItem.updateMany({
          where: { id, workspaceId },
          data,
        });
        return result.count === 1;
      },
    },
    actionProposals: {
      async list(workspaceId: string): Promise<readonly ActionProposalRecord[]> {
        const rows = await client.actionProposal.findMany({
          where: { workspaceId },
          orderBy: { createdAt: "desc" },
          select: proposalSelect,
        });
        return rows.map(mapProposal);
      },
      async findById(
        workspaceId: string,
        id: string,
      ): Promise<ActionProposalRecord | null> {
        const row = await client.actionProposal.findFirst({
          where: { id, workspaceId },
          select: proposalSelect,
        });
        return row ? mapProposal(row) : null;
      },
      async create(
        workspaceId: string,
        input: CreateActionProposalRecord,
      ): Promise<ActionProposalRecord> {
        const data: Prisma.ActionProposalUncheckedCreateInput = {
          workspaceId,
          proposedByType: toPrismaProposedByType[input.proposedByType],
          actionType: input.actionType,
          title: input.title,
          summary: input.summary,
          payload: input.payload as Prisma.InputJsonObject,
          riskLevel: toPrismaRiskLevel[input.riskLevel],
          status: toPrismaActionStatus[input.status],
          requiresApproval: input.requiresApproval,
          ...(input.proposedByUserId !== undefined
            ? { proposedByUserId: input.proposedByUserId }
            : {}),
        };
        const row = await client.actionProposal.create({
          data,
          select: proposalSelect,
        });
        return mapProposal(row);
      },
      async update(
        workspaceId: string,
        id: string,
        input: UpdateActionProposalRecord,
      ): Promise<boolean> {
        const data = mapProposalUpdate(input);
        const result = await client.actionProposal.updateMany({
          where: { id, workspaceId },
          data,
        });
        return result.count === 1;
      },
      async transition(
        workspaceId: string,
        id: string,
        expectedStatus: ActionProposalStatus,
        expectedVersion: number,
        input: UpdateActionProposalRecord,
      ): Promise<ActionProposalRecord | null> {
        const data: Prisma.ActionProposalUncheckedUpdateManyInput = {
          ...mapProposalUpdate(input),
          version: expectedVersion + 1,
        };
        const result = await client.actionProposal.updateMany({
          where: {
            id,
            workspaceId,
            status: toPrismaActionStatus[expectedStatus],
            version: expectedVersion,
          },
          data,
        });
        if (result.count !== 1) return null;
        const row = await client.actionProposal.findFirst({
          where: { id, workspaceId },
          select: proposalSelect,
        });
        return row ? mapProposal(row) : null;
      },
    },
    auditEvents: {
      async list(workspaceId: string): Promise<readonly AuditEventRecord[]> {
        const rows = await client.auditEvent.findMany({
          where: { workspaceId },
          orderBy: { createdAt: "desc" },
        });
        return rows.map((row) => ({
          ...row,
          actorType: fromPrismaActorType[row.actorType],
          riskLevel: row.riskLevel
            ? fromPrismaRiskLevel[row.riskLevel]
            : null,
          metadata: row.metadata as Readonly<Record<string, unknown>>,
        }));
      },
      async append(
        workspaceId: string,
        event: AppendAuditEvent,
      ): Promise<AuditEventRecord> {
        const data: Prisma.AuditEventUncheckedCreateInput = {
          workspaceId,
          actorType: toPrismaActorType[event.actorType],
          eventType: event.eventType,
          metadata: event.metadata as Prisma.InputJsonObject,
          ...(event.actorUserId !== undefined
            ? { actorUserId: event.actorUserId }
            : {}),
          ...(event.entityType !== undefined
            ? { entityType: event.entityType }
            : {}),
          ...(event.entityId !== undefined ? { entityId: event.entityId } : {}),
          ...(event.riskLevel !== undefined && event.riskLevel !== null
            ? { riskLevel: toPrismaRiskLevel[event.riskLevel] }
            : {}),
        };
        const row = await client.auditEvent.create({
          data,
        });
        return {
          ...row,
          actorType: fromPrismaActorType[row.actorType],
          riskLevel: row.riskLevel
            ? fromPrismaRiskLevel[row.riskLevel]
            : null,
          metadata: row.metadata as Readonly<Record<string, unknown>>,
        };
      },
    },
  };
}

function mapProposalUpdate(
  input: UpdateActionProposalRecord,
): Prisma.ActionProposalUncheckedUpdateManyInput {
  return {
    ...(input.status !== undefined
      ? { status: toPrismaActionStatus[input.status] }
      : {}),
    ...(input.approvedByUserId !== undefined
      ? { approvedByUserId: input.approvedByUserId }
      : {}),
    ...(input.approvedAt !== undefined ? { approvedAt: input.approvedAt } : {}),
    ...(input.rejectedByUserId !== undefined
      ? { rejectedByUserId: input.rejectedByUserId }
      : {}),
    ...(input.rejectedAt !== undefined ? { rejectedAt: input.rejectedAt } : {}),
    ...(input.executedAt !== undefined ? { executedAt: input.executedAt } : {}),
    ...(input.failedAt !== undefined ? { failedAt: input.failedAt } : {}),
    ...(input.failureReason !== undefined
      ? { failureReason: input.failureReason }
      : {}),
    ...(input.version !== undefined ? { version: input.version } : {}),
  };
}
