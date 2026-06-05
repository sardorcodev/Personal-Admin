import type { RiskLevel } from "@personal-admin/shared";

export const knownActionTypes = [
  "task.create",
  "task.update",
  "reminder.create",
  "memory.create",
  "telegram.message.send",
  "telegram.message.delete",
  "cms.article.publish",
  "integration.connect",
  "payment.issue",
] as const;

export type KnownActionType = (typeof knownActionTypes)[number];

export interface RiskPolicyDecision {
  readonly actionType: string;
  readonly riskLevel: RiskLevel;
  readonly requiresApproval: boolean;
  readonly knownAction: boolean;
}

const riskPolicyRegistry: Readonly<
  Record<KnownActionType, Omit<RiskPolicyDecision, "actionType" | "knownAction">>
> = {
  "task.create": { riskLevel: "low", requiresApproval: false },
  "task.update": { riskLevel: "low", requiresApproval: false },
  "reminder.create": { riskLevel: "low", requiresApproval: false },
  "memory.create": { riskLevel: "medium", requiresApproval: true },
  "telegram.message.send": { riskLevel: "high", requiresApproval: true },
  "telegram.message.delete": { riskLevel: "high", requiresApproval: true },
  "cms.article.publish": { riskLevel: "critical", requiresApproval: true },
  "integration.connect": { riskLevel: "high", requiresApproval: true },
  "payment.issue": { riskLevel: "critical", requiresApproval: true },
};

export function getRiskPolicy(actionType: string): RiskPolicyDecision {
  if (Object.hasOwn(riskPolicyRegistry, actionType)) {
    const policy = riskPolicyRegistry[actionType as KnownActionType];
    return { actionType, ...policy, knownAction: true };
  }

  return {
    actionType,
    riskLevel: "critical",
    requiresApproval: true,
    knownAction: false,
  };
}
