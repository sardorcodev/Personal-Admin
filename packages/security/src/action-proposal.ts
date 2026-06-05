import type { ActionProposalStatus } from "@personal-admin/shared";

export type ActionProposalTransitionErrorCode =
  | "SAME_STATUS"
  | "TERMINAL_STATUS"
  | "INVALID_TRANSITION";

export class ActionProposalTransitionError extends Error {
  readonly code: ActionProposalTransitionErrorCode;
  readonly from: ActionProposalStatus;
  readonly to: ActionProposalStatus;

  constructor(
    code: ActionProposalTransitionErrorCode,
    from: ActionProposalStatus,
    to: ActionProposalStatus,
  ) {
    super(`Action proposal cannot transition from "${from}" to "${to}" (${code}).`);
    this.name = "ActionProposalTransitionError";
    this.code = code;
    this.from = from;
    this.to = to;
  }
}

const terminalStatuses = new Set<ActionProposalStatus>([
  "rejected",
  "executed",
  "failed",
  "cancelled",
]);

const allowedTransitions: Readonly<Record<ActionProposalStatus, readonly ActionProposalStatus[]>> = {
  draft: ["pending_approval", "approved", "cancelled"],
  pending_approval: ["approved", "rejected", "cancelled"],
  approved: ["executing", "cancelled"],
  rejected: [],
  executing: ["executed", "failed"],
  executed: [],
  failed: [],
  cancelled: [],
};

export function isTerminalActionProposalStatus(status: ActionProposalStatus): boolean {
  return terminalStatuses.has(status);
}

export function canTransitionActionProposal(
  from: ActionProposalStatus,
  to: ActionProposalStatus,
): boolean {
  return allowedTransitions[from].includes(to);
}

export function assertActionProposalTransition(
  from: ActionProposalStatus,
  to: ActionProposalStatus,
): void {
  if (from === to) {
    throw new ActionProposalTransitionError("SAME_STATUS", from, to);
  }

  if (isTerminalActionProposalStatus(from)) {
    throw new ActionProposalTransitionError("TERMINAL_STATUS", from, to);
  }

  if (!canTransitionActionProposal(from, to)) {
    throw new ActionProposalTransitionError("INVALID_TRANSITION", from, to);
  }
}

export function getSubmittedActionProposalStatus(
  requiresApproval: boolean,
): ActionProposalStatus {
  return requiresApproval ? "pending_approval" : "approved";
}
