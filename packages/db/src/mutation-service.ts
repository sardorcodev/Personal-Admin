import {
  assertActionProposalTransition,
  getRiskPolicy,
  getSubmittedActionProposalStatus,
} from "@personal-admin/security";
import {
  CreateMemoryItemInputSchema,
  CreateReminderInputSchema,
  CreateTaskInputSchema,
  type ActorType,
  type CreateMemoryItemInput,
  type CreateReminderInput,
  type CreateTaskInput,
  type ProposedByType,
} from "@personal-admin/shared";

import type { Prisma } from "../generated/client/index.js";
import type { DatabaseClient } from "./client.js";
import { createPrismaRepositories } from "./prisma-repositories.js";
import type { AppendAuditEvent } from "./repositories/audit-events.js";

export class WorkspaceAccessError extends Error {
  constructor(workspaceId: string, userId: string) {
    super(`User "${userId}" is not a member of workspace "${workspaceId}".`);
    this.name = "WorkspaceAccessError";
  }
}

export class ConcurrentProposalTransitionError extends Error {
  constructor(proposalId: string) {
    super(`Action proposal "${proposalId}" changed concurrently.`);
    this.name = "ConcurrentProposalTransitionError";
  }
}

export interface CreateProposalInput {
  readonly workspaceId: string;
  readonly proposedByType: ProposedByType;
  readonly proposedByUserId?: string | null;
  readonly actionType: string;
  readonly title: string;
  readonly summary: string;
  readonly payload: Readonly<Record<string, unknown>>;
}

export interface ProposalDecisionInput {
  readonly workspaceId: string;
  readonly proposalId: string;
  readonly decidedByUserId: string;
  readonly decision: "approved" | "rejected";
}

export type AuditAppender = (
  transaction: Prisma.TransactionClient,
  workspaceId: string,
  event: AppendAuditEvent,
) => Promise<void>;

const defaultAuditAppender: AuditAppender = async (
  transaction,
  workspaceId,
  event,
) => {
  const repositories = createPrismaRepositories(transaction);
  await repositories.auditEvents.append(workspaceId, event);
};

export function createMutationService(
  client: DatabaseClient,
  auditAppender: AuditAppender = defaultAuditAppender,
) {
  return {
    createTask(input: CreateTaskInput) {
      const value = CreateTaskInputSchema.parse(input);
      return client.$transaction(async (transaction) => {
        await assertWorkspaceMembership(transaction, value.workspaceId, value.creatorId);
        const repositories = createPrismaRepositories(transaction);
        const task = await repositories.tasks.create(value.workspaceId, {
          creatorId: value.creatorId,
          title: value.title,
          status: value.status,
          priority: value.priority,
          ...(value.description !== undefined
            ? { description: value.description }
            : {}),
          ...(value.dueAt !== undefined ? { dueAt: value.dueAt } : {}),
        });
        await auditAppender(transaction, value.workspaceId, {
          actorType: "user",
          actorUserId: value.creatorId,
          eventType: "task.created",
          entityType: "task",
          entityId: task.id,
          riskLevel: "low",
          metadata: { title: task.title },
        });
        return task;
      });
    },

    createReminder(input: CreateReminderInput) {
      const value = CreateReminderInputSchema.parse(input);
      return client.$transaction(async (transaction) => {
        await assertWorkspaceMembership(transaction, value.workspaceId, value.creatorId);
        const repositories = createPrismaRepositories(transaction);
        const reminder = await repositories.reminders.create(value.workspaceId, {
          creatorId: value.creatorId,
          title: value.title,
          scheduledAt: value.scheduledAt,
          ...(value.taskId !== undefined ? { taskId: value.taskId } : {}),
        });
        await auditAppender(transaction, value.workspaceId, {
          actorType: "user",
          actorUserId: value.creatorId,
          eventType: "reminder.created",
          entityType: "reminder",
          entityId: reminder.id,
          riskLevel: "low",
          metadata: { scheduledAt: reminder.scheduledAt.toISOString() },
        });
        return reminder;
      });
    },

    createMemoryItem(input: CreateMemoryItemInput) {
      const value = CreateMemoryItemInputSchema.parse(input);
      return client.$transaction(async (transaction) => {
        await assertWorkspaceMembership(transaction, value.workspaceId, value.creatorId);
        const repositories = createPrismaRepositories(transaction);
        const memory = await repositories.memoryItems.create(value.workspaceId, {
          creatorId: value.creatorId,
          type: value.type,
          content: value.content,
          sensitivity: value.sensitivity,
          source: value.source,
        });
        await auditAppender(transaction, value.workspaceId, {
          actorType: "user",
          actorUserId: value.creatorId,
          eventType: "memory.created",
          entityType: "memory_item",
          entityId: memory.id,
          riskLevel: "medium",
          metadata: {
            type: memory.type,
            sensitivity: memory.sensitivity,
            source: memory.source,
          },
        });
        return memory;
      });
    },

    createActionProposal(input: CreateProposalInput) {
      const policy = getRiskPolicy(input.actionType);
      const status = getSubmittedActionProposalStatus(policy.requiresApproval);

      return client.$transaction(async (transaction) => {
        if (input.proposedByUserId) {
          await assertWorkspaceMembership(
            transaction,
            input.workspaceId,
            input.proposedByUserId,
          );
        }
        if (input.proposedByType === "user" && !input.proposedByUserId) {
          throw new Error("User proposals require proposedByUserId.");
        }

        const repositories = createPrismaRepositories(transaction);
        const proposal = await repositories.actionProposals.create(input.workspaceId, {
          proposedByType: input.proposedByType,
          actionType: input.actionType,
          title: input.title,
          summary: input.summary,
          payload: input.payload,
          riskLevel: policy.riskLevel,
          status,
          requiresApproval: policy.requiresApproval,
          ...(input.proposedByUserId !== undefined
            ? { proposedByUserId: input.proposedByUserId }
            : {}),
        });
        await auditAppender(transaction, input.workspaceId, {
          actorType: input.proposedByType as ActorType,
          eventType: "action_proposal.created",
          entityType: "action_proposal",
          entityId: proposal.id,
          riskLevel: policy.riskLevel,
          metadata: {
            actionType: input.actionType,
            status,
            requiresApproval: policy.requiresApproval,
            knownAction: policy.knownAction,
          },
          ...(input.proposedByUserId !== undefined
            ? { actorUserId: input.proposedByUserId }
            : {}),
        });
        return proposal;
      });
    },

    decideActionProposal(input: ProposalDecisionInput) {
      return client.$transaction(async (transaction) => {
        await assertWorkspaceMembership(
          transaction,
          input.workspaceId,
          input.decidedByUserId,
        );
        const repositories = createPrismaRepositories(transaction);
        const proposal = await repositories.actionProposals.findById(
          input.workspaceId,
          input.proposalId,
        );
        if (!proposal) {
          throw new Error(`Action proposal "${input.proposalId}" was not found.`);
        }

        const nextStatus = input.decision;
        assertActionProposalTransition(proposal.status, nextStatus);
        const now = new Date();
        const updated = await repositories.actionProposals.transition(
          input.workspaceId,
          proposal.id,
          proposal.status,
          proposal.version,
          input.decision === "approved"
            ? {
                status: "approved",
                approvedByUserId: input.decidedByUserId,
                approvedAt: now,
              }
            : {
                status: "rejected",
                rejectedByUserId: input.decidedByUserId,
                rejectedAt: now,
              },
        );
        if (!updated) {
          throw new ConcurrentProposalTransitionError(proposal.id);
        }

        await auditAppender(transaction, input.workspaceId, {
          actorType: "user",
          actorUserId: input.decidedByUserId,
          eventType: `action_proposal.${input.decision}`,
          entityType: "action_proposal",
          entityId: proposal.id,
          riskLevel: proposal.riskLevel,
          metadata: {
            actionType: proposal.actionType,
            previousStatus: proposal.status,
            status: updated.status,
          },
        });
        return updated;
      });
    },
  };
}

async function assertWorkspaceMembership(
  transaction: Prisma.TransactionClient,
  workspaceId: string,
  userId: string,
): Promise<void> {
  const membership = await transaction.workspaceMembership.findUnique({
    where: { workspaceId_userId: { workspaceId, userId } },
    select: { id: true },
  });
  if (!membership) {
    throw new WorkspaceAccessError(workspaceId, userId);
  }
}
