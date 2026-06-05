import { z } from "zod";

export const workspaceRoles = ["owner", "admin", "editor", "viewer"] as const;
export const taskStatuses = ["todo", "in_progress", "completed", "cancelled"] as const;
export const taskPriorities = ["low", "medium", "high", "urgent"] as const;
export const reminderStatuses = ["scheduled", "sent", "cancelled", "failed"] as const;
export const memoryTypes = ["preference", "fact", "context", "instruction"] as const;
export const sensitivityLevels = ["public", "internal", "confidential", "restricted"] as const;
export const actorTypes = ["user", "system", "ai", "worker"] as const;
export const proposedByTypes = ["user", "system", "ai"] as const;
export const riskLevels = ["low", "medium", "high", "critical"] as const;
export const actionProposalStatuses = [
  "draft",
  "pending_approval",
  "approved",
  "rejected",
  "executing",
  "executed",
  "failed",
  "cancelled",
] as const;
export const integrationProviders = [
  "telegram",
  "openai",
  "gmail",
  "google_calendar",
  "cms",
  "payment",
  "custom",
] as const;
export const integrationStatuses = [
  "pending",
  "active",
  "disabled",
  "error",
  "revoked",
] as const;
export const usageEventTypes = [
  "api_request",
  "ai_request",
  "telegram_update",
  "action_proposal",
  "action_execution",
  "storage_byte",
] as const;

export const WorkspaceRoleSchema = z.enum(workspaceRoles);
export const TaskStatusSchema = z.enum(taskStatuses);
export const TaskPrioritySchema = z.enum(taskPriorities);
export const ReminderStatusSchema = z.enum(reminderStatuses);
export const MemoryTypeSchema = z.enum(memoryTypes);
export const SensitivityLevelSchema = z.enum(sensitivityLevels);
export const ActorTypeSchema = z.enum(actorTypes);
export const ProposedByTypeSchema = z.enum(proposedByTypes);
export const RiskLevelSchema = z.enum(riskLevels);
export const ActionProposalStatusSchema = z.enum(actionProposalStatuses);
export const IntegrationProviderSchema = z.enum(integrationProviders);
export const IntegrationStatusSchema = z.enum(integrationStatuses);
export const UsageEventTypeSchema = z.enum(usageEventTypes);

export type WorkspaceRole = z.infer<typeof WorkspaceRoleSchema>;
export type TaskStatus = z.infer<typeof TaskStatusSchema>;
export type TaskPriority = z.infer<typeof TaskPrioritySchema>;
export type ReminderStatus = z.infer<typeof ReminderStatusSchema>;
export type MemoryType = z.infer<typeof MemoryTypeSchema>;
export type SensitivityLevel = z.infer<typeof SensitivityLevelSchema>;
export type ActorType = z.infer<typeof ActorTypeSchema>;
export type ProposedByType = z.infer<typeof ProposedByTypeSchema>;
export type RiskLevel = z.infer<typeof RiskLevelSchema>;
export type ActionProposalStatus = z.infer<typeof ActionProposalStatusSchema>;
export type IntegrationProvider = z.infer<typeof IntegrationProviderSchema>;
export type IntegrationStatus = z.infer<typeof IntegrationStatusSchema>;
export type UsageEventType = z.infer<typeof UsageEventTypeSchema>;

const IdSchema = z.string().uuid();
const NonEmptyTextSchema = z.string().trim().min(1);

export const CreateTaskInputSchema = z.object({
  workspaceId: IdSchema,
  creatorId: IdSchema,
  title: NonEmptyTextSchema.max(200),
  description: z.string().trim().max(10_000).nullable().optional(),
  status: TaskStatusSchema.default("todo"),
  priority: TaskPrioritySchema.default("medium"),
  dueAt: z.coerce.date().nullable().optional(),
});

export const CreateReminderInputSchema = z.object({
  workspaceId: IdSchema,
  creatorId: IdSchema,
  taskId: IdSchema.nullable().optional(),
  title: NonEmptyTextSchema.max(200),
  scheduledAt: z.coerce.date(),
});

export const CreateMemoryItemInputSchema = z.object({
  workspaceId: IdSchema,
  creatorId: IdSchema,
  type: MemoryTypeSchema,
  content: NonEmptyTextSchema.max(50_000),
  sensitivity: SensitivityLevelSchema.default("internal"),
  source: NonEmptyTextSchema.max(500),
});

export const CreateActionProposalInputSchema = z
  .object({
    workspaceId: IdSchema,
    proposedByType: ProposedByTypeSchema,
    proposedByUserId: IdSchema.nullable().optional(),
    actionType: NonEmptyTextSchema.max(200),
    title: NonEmptyTextSchema.max(200),
    summary: NonEmptyTextSchema.max(5_000),
    payload: z.record(z.string(), z.unknown()),
    riskLevel: RiskLevelSchema,
    status: ActionProposalStatusSchema.default("draft"),
    requiresApproval: z.boolean(),
  })
  .superRefine((value, context) => {
    if (value.proposedByType === "user" && !value.proposedByUserId) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["proposedByUserId"],
        message: "User proposals require proposedByUserId.",
      });
    }

    if ((value.riskLevel === "high" || value.riskLevel === "critical") && !value.requiresApproval) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["requiresApproval"],
        message: "High and critical risk proposals require approval.",
      });
    }
  });

export type CreateTaskInput = z.infer<typeof CreateTaskInputSchema>;
export type CreateReminderInput = z.infer<typeof CreateReminderInputSchema>;
export type CreateMemoryItemInput = z.infer<typeof CreateMemoryItemInputSchema>;
export type CreateActionProposalInput = z.infer<typeof CreateActionProposalInputSchema>;
