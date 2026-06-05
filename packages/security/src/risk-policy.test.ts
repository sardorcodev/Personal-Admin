import { describe, expect, it } from "vitest";

import { getRiskPolicy } from "./risk-policy.js";

describe("risk policy", () => {
  it.each([
    "telegram.message.send",
    "telegram.message.delete",
    "cms.article.publish",
    "integration.connect",
    "payment.issue",
  ])("requires approval for dangerous action %s", (actionType) => {
    const decision = getRiskPolicy(actionType);

    expect(["high", "critical"]).toContain(decision.riskLevel);
    expect(decision.requiresApproval).toBe(true);
  });

  it("allows low-risk internal task creation without approval", () => {
    expect(getRiskPolicy("task.create")).toEqual({
      actionType: "task.create",
      riskLevel: "low",
      requiresApproval: false,
      knownAction: true,
    });
  });

  it("fails closed for unknown action types", () => {
    expect(getRiskPolicy("unknown.action")).toEqual({
      actionType: "unknown.action",
      riskLevel: "critical",
      requiresApproval: true,
      knownAction: false,
    });
  });
});
