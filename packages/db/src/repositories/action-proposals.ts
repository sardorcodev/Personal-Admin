import type {
  ActionProposalStatus,
  ProposedByType,
  RiskLevel,
} from "@personal-admin/shared";

import {
  createWorkspaceScopedRepository,
  type WorkspaceRecord,
  type WorkspaceScopedDelegate,
  type WorkspaceScopedRepository,
} from "./workspace-scoped.js";

export type JsonObject = Readonly<Record<string, unknown>>;

export interface ActionProposalRecord extends WorkspaceRecord {
  readonly proposedByType: ProposedByType;
  readonly proposedByUserId: string | null;
  readonly actionType: string;
  readonly title: string;
  readonly summary: string;
  readonly payload: JsonObject;
  readonly riskLevel: RiskLevel;
  readonly status: ActionProposalStatus;
  readonly requiresApproval: boolean;
  readonly approvedByUserId: string | null;
  readonly approvedAt: Date | null;
  readonly rejectedByUserId: string | null;
  readonly rejectedAt: Date | null;
  readonly executedAt: Date | null;
  readonly failedAt: Date | null;
  readonly failureReason: string | null;
  readonly version: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface CreateActionProposalRecord {
  readonly proposedByType: ProposedByType;
  readonly proposedByUserId?: string | null;
  readonly actionType: string;
  readonly title: string;
  readonly summary: string;
  readonly payload: JsonObject;
  readonly riskLevel: RiskLevel;
  readonly status: ActionProposalStatus;
  readonly requiresApproval: boolean;
}

export interface UpdateActionProposalRecord {
  readonly status?: ActionProposalStatus;
  readonly approvedByUserId?: string | null;
  readonly approvedAt?: Date | null;
  readonly rejectedByUserId?: string | null;
  readonly rejectedAt?: Date | null;
  readonly executedAt?: Date | null;
  readonly failedAt?: Date | null;
  readonly failureReason?: string | null;
  readonly version?: number;
}

export type ActionProposalRepository = WorkspaceScopedRepository<
  ActionProposalRecord,
  CreateActionProposalRecord,
  UpdateActionProposalRecord
>;

export function createActionProposalRepository(
  delegate: WorkspaceScopedDelegate<
    ActionProposalRecord,
    CreateActionProposalRecord,
    UpdateActionProposalRecord
  >,
): ActionProposalRepository {
  return createWorkspaceScopedRepository(delegate);
}
