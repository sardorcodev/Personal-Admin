import type {
  ActionProposalStatus,
  ActorType,
  MemoryType,
  ProposedByType,
  ReminderStatus,
  RiskLevel,
  SensitivityLevel,
  TaskPriority,
  TaskStatus,
  WorkspaceRole,
} from "@personal-admin/shared";

import {
  ActionProposalStatus as PrismaActionProposalStatus,
  ActorType as PrismaActorType,
  MemoryType as PrismaMemoryType,
  ProposedByType as PrismaProposedByType,
  ReminderStatus as PrismaReminderStatus,
  RiskLevel as PrismaRiskLevel,
  SensitivityLevel as PrismaSensitivityLevel,
  TaskPriority as PrismaTaskPriority,
  TaskStatus as PrismaTaskStatus,
  WorkspaceRole as PrismaWorkspaceRole,
} from "../generated/client/index.js";

export const toPrismaWorkspaceRole = {
  owner: PrismaWorkspaceRole.OWNER,
  admin: PrismaWorkspaceRole.ADMIN,
  editor: PrismaWorkspaceRole.EDITOR,
  viewer: PrismaWorkspaceRole.VIEWER,
} satisfies Record<WorkspaceRole, PrismaWorkspaceRole>;

export const toPrismaTaskStatus = {
  todo: PrismaTaskStatus.TODO,
  in_progress: PrismaTaskStatus.IN_PROGRESS,
  completed: PrismaTaskStatus.COMPLETED,
  cancelled: PrismaTaskStatus.CANCELLED,
} satisfies Record<TaskStatus, PrismaTaskStatus>;

export const fromPrismaTaskStatus = {
  TODO: "todo",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
} satisfies Record<PrismaTaskStatus, TaskStatus>;

export const toPrismaTaskPriority = {
  low: PrismaTaskPriority.LOW,
  medium: PrismaTaskPriority.MEDIUM,
  high: PrismaTaskPriority.HIGH,
  urgent: PrismaTaskPriority.URGENT,
} satisfies Record<TaskPriority, PrismaTaskPriority>;

export const fromPrismaTaskPriority = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  URGENT: "urgent",
} satisfies Record<PrismaTaskPriority, TaskPriority>;

export const toPrismaReminderStatus = {
  scheduled: PrismaReminderStatus.SCHEDULED,
  sent: PrismaReminderStatus.SENT,
  cancelled: PrismaReminderStatus.CANCELLED,
  failed: PrismaReminderStatus.FAILED,
} satisfies Record<ReminderStatus, PrismaReminderStatus>;

export const fromPrismaReminderStatus = {
  SCHEDULED: "scheduled",
  SENT: "sent",
  CANCELLED: "cancelled",
  FAILED: "failed",
} satisfies Record<PrismaReminderStatus, ReminderStatus>;

export const toPrismaMemoryType = {
  preference: PrismaMemoryType.PREFERENCE,
  fact: PrismaMemoryType.FACT,
  context: PrismaMemoryType.CONTEXT,
  instruction: PrismaMemoryType.INSTRUCTION,
} satisfies Record<MemoryType, PrismaMemoryType>;

export const fromPrismaMemoryType = {
  PREFERENCE: "preference",
  FACT: "fact",
  CONTEXT: "context",
  INSTRUCTION: "instruction",
} satisfies Record<PrismaMemoryType, MemoryType>;

export const toPrismaSensitivity = {
  public: PrismaSensitivityLevel.PUBLIC,
  internal: PrismaSensitivityLevel.INTERNAL,
  confidential: PrismaSensitivityLevel.CONFIDENTIAL,
  restricted: PrismaSensitivityLevel.RESTRICTED,
} satisfies Record<SensitivityLevel, PrismaSensitivityLevel>;

export const fromPrismaSensitivity = {
  PUBLIC: "public",
  INTERNAL: "internal",
  CONFIDENTIAL: "confidential",
  RESTRICTED: "restricted",
} satisfies Record<PrismaSensitivityLevel, SensitivityLevel>;

export const toPrismaActorType = {
  user: PrismaActorType.USER,
  system: PrismaActorType.SYSTEM,
  ai: PrismaActorType.AI,
  worker: PrismaActorType.WORKER,
} satisfies Record<ActorType, PrismaActorType>;

export const fromPrismaActorType = {
  USER: "user",
  SYSTEM: "system",
  AI: "ai",
  WORKER: "worker",
} satisfies Record<PrismaActorType, ActorType>;

export const toPrismaProposedByType = {
  user: PrismaProposedByType.USER,
  system: PrismaProposedByType.SYSTEM,
  ai: PrismaProposedByType.AI,
} satisfies Record<ProposedByType, PrismaProposedByType>;

export const fromPrismaProposedByType = {
  USER: "user",
  SYSTEM: "system",
  AI: "ai",
} satisfies Record<PrismaProposedByType, ProposedByType>;

export const toPrismaRiskLevel = {
  low: PrismaRiskLevel.LOW,
  medium: PrismaRiskLevel.MEDIUM,
  high: PrismaRiskLevel.HIGH,
  critical: PrismaRiskLevel.CRITICAL,
} satisfies Record<RiskLevel, PrismaRiskLevel>;

export const fromPrismaRiskLevel = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  CRITICAL: "critical",
} satisfies Record<PrismaRiskLevel, RiskLevel>;

export const toPrismaActionStatus = {
  draft: PrismaActionProposalStatus.DRAFT,
  pending_approval: PrismaActionProposalStatus.PENDING_APPROVAL,
  approved: PrismaActionProposalStatus.APPROVED,
  rejected: PrismaActionProposalStatus.REJECTED,
  executing: PrismaActionProposalStatus.EXECUTING,
  executed: PrismaActionProposalStatus.EXECUTED,
  failed: PrismaActionProposalStatus.FAILED,
  cancelled: PrismaActionProposalStatus.CANCELLED,
} satisfies Record<ActionProposalStatus, PrismaActionProposalStatus>;

export const fromPrismaActionStatus = {
  DRAFT: "draft",
  PENDING_APPROVAL: "pending_approval",
  APPROVED: "approved",
  REJECTED: "rejected",
  EXECUTING: "executing",
  EXECUTED: "executed",
  FAILED: "failed",
  CANCELLED: "cancelled",
} satisfies Record<PrismaActionProposalStatus, ActionProposalStatus>;
