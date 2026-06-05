import { describe, expect, it } from "vitest";

import {
  ActionProposalTransitionError,
  assertActionProposalTransition,
  canTransitionActionProposal,
  getSubmittedActionProposalStatus,
  isTerminalActionProposalStatus,
} from "./action-proposal.js";

describe("action proposal lifecycle", () => {
  it.each([
    ["draft", "pending_approval"],
    ["draft", "approved"],
    ["pending_approval", "approved"],
    ["pending_approval", "rejected"],
    ["approved", "executing"],
    ["executing", "executed"],
    ["executing", "failed"],
  ] as const)("allows %s -> %s", (from, to) => {
    expect(canTransitionActionProposal(from, to)).toBe(true);
    expect(() => assertActionProposalTransition(from, to)).not.toThrow();
  });

  it.each([
    ["rejected", "executing", "TERMINAL_STATUS"],
    ["cancelled", "executing", "TERMINAL_STATUS"],
    ["executed", "executing", "TERMINAL_STATUS"],
    ["pending_approval", "executing", "INVALID_TRANSITION"],
    ["approved", "executed", "INVALID_TRANSITION"],
    ["executing", "approved", "INVALID_TRANSITION"],
    ["draft", "draft", "SAME_STATUS"],
  ] as const)("rejects %s -> %s", (from, to, code) => {
    try {
      assertActionProposalTransition(from, to);
      throw new Error("Expected transition to fail.");
    } catch (error) {
      expect(error).toBeInstanceOf(ActionProposalTransitionError);
      expect(error).toMatchObject({ code, from, to });
    }
  });

  it("submits proposals according to approval policy", () => {
    expect(getSubmittedActionProposalStatus(true)).toBe("pending_approval");
    expect(getSubmittedActionProposalStatus(false)).toBe("approved");
  });

  it("treats completed and denied outcomes as terminal", () => {
    expect(isTerminalActionProposalStatus("executed")).toBe(true);
    expect(isTerminalActionProposalStatus("failed")).toBe(true);
    expect(isTerminalActionProposalStatus("rejected")).toBe(true);
    expect(isTerminalActionProposalStatus("cancelled")).toBe(true);
    expect(isTerminalActionProposalStatus("executing")).toBe(false);
  });
});
