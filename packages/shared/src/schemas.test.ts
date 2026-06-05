import { describe, expect, it } from "vitest";

import { CreateActionProposalInputSchema, CreateTaskInputSchema } from "./schemas.js";

const id = "8c19b4dd-9d24-48de-a399-9067680dcbab";

describe("domain validation", () => {
  it("validates a workspace-scoped task", () => {
    const value = CreateTaskInputSchema.parse({
      workspaceId: id,
      creatorId: id,
      title: "Prepare weekly review",
    });

    expect(value.status).toBe("todo");
    expect(value.priority).toBe("medium");
  });

  it("rejects high-risk proposals that bypass approval", () => {
    const result = CreateActionProposalInputSchema.safeParse({
      workspaceId: id,
      proposedByType: "ai",
      actionType: "telegram.message.send",
      title: "Send message",
      summary: "Send a message to an external recipient.",
      payload: { chatId: "123" },
      riskLevel: "high",
      requiresApproval: false,
    });

    expect(result.success).toBe(false);
  });
});
