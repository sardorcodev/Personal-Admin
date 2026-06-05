import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { ActionProposalTransitionError } from "@personal-admin/security";

import { bootstrapOwner } from "./bootstrap.js";
import { createDatabaseClient, type DatabaseClient } from "./client.js";
import { createMutationService } from "./mutation-service.js";
import { createPrismaRepositories } from "./prisma-repositories.js";

describe("PostgreSQL persistence composition", () => {
  let client: DatabaseClient;
  const runId = randomUUID();
  const email = (label: string) => `${label}-${runId}@example.com`;

  beforeAll(() => {
    const databaseUrl =
      process.env["TEST_DATABASE_URL"] ?? process.env["DATABASE_URL"];
    if (!databaseUrl) {
      throw new Error("TEST_DATABASE_URL is required.");
    }
    client = createDatabaseClient({
      databaseUrl,
    });
  });

  afterAll(async () => {
    await client.$disconnect();
  });

  it("bootstraps the owner and workspace idempotently", async () => {
    const first = await bootstrapOwner(client, {
      email: email("owner"),
      telegramId: "10001",
      displayName: "Owner",
      workspaceName: "Personal Workspace",
    });
    const second = await bootstrapOwner(client, {
      email: email("owner").toUpperCase(),
      telegramId: "10001",
      displayName: "Changed name is not silently applied",
      workspaceName: "Changed workspace is not silently applied",
    });

    expect(second.userId).toBe(first.userId);
    expect(second.workspaceId).toBe(first.workspaceId);
    expect(second).toMatchObject({
      userCreated: false,
      workspaceCreated: false,
      membershipCreated: false,
      telegramIdentityCreated: false,
    });
    expect(
      await client.workspaceMembership.count({
        where: { workspaceId: first.workspaceId, userId: first.userId },
      }),
    ).toBe(1);
  });

  it("creates and reads tasks only through their workspace scope", async () => {
    const ownerA = await bootstrapOwner(client, { email: email("workspace-a") });
    const ownerB = await bootstrapOwner(client, { email: email("workspace-b") });
    const service = createMutationService(client);
    const repositories = createPrismaRepositories(client);

    const task = await service.createTask({
      workspaceId: ownerA.workspaceId,
      creatorId: ownerA.userId,
      title: "Workspace A task",
      status: "todo",
      priority: "medium",
    });

    expect(await repositories.tasks.findById(ownerA.workspaceId, task.id)).not.toBeNull();
    expect(await repositories.tasks.findById(ownerB.workspaceId, task.id)).toBeNull();
    expect(await repositories.tasks.list(ownerB.workspaceId)).toEqual([]);
  });

  it("rolls back a mutation when audit append fails", async () => {
    const owner = await bootstrapOwner(client, { email: email("rollback") });
    const service = createMutationService(client, async () => {
      throw new Error("simulated audit failure");
    });
    const before = await client.task.count({
      where: { workspaceId: owner.workspaceId },
    });

    await expect(
      service.createTask({
        workspaceId: owner.workspaceId,
        creatorId: owner.userId,
        title: "Must roll back",
        status: "todo",
        priority: "medium",
      }),
    ).rejects.toThrow("simulated audit failure");

    expect(
      await client.task.count({ where: { workspaceId: owner.workspaceId } }),
    ).toBe(before);
  });

  it("persists proposal policy and guarded approval transitions", async () => {
    const owner = await bootstrapOwner(client, { email: email("proposal") });
    const service = createMutationService(client);

    const proposal = await service.createActionProposal({
      workspaceId: owner.workspaceId,
      proposedByType: "user",
      proposedByUserId: owner.userId,
      actionType: "telegram.message.send",
      title: "Send external message",
      summary: "Send a prepared message after owner approval.",
      payload: { chatId: "123", text: "Hello" },
    });

    expect(proposal).toMatchObject({
      riskLevel: "high",
      requiresApproval: true,
      status: "pending_approval",
    });

    const approved = await service.decideActionProposal({
      workspaceId: owner.workspaceId,
      proposalId: proposal.id,
      decidedByUserId: owner.userId,
      decision: "approved",
    });
    expect(approved.status).toBe("approved");

    await expect(
      service.decideActionProposal({
        workspaceId: owner.workspaceId,
        proposalId: proposal.id,
        decidedByUserId: owner.userId,
        decision: "rejected",
      }),
    ).rejects.toBeInstanceOf(ActionProposalTransitionError);
  });

  it("keeps audit repository append-only and persists events", async () => {
    const owner = await bootstrapOwner(client, { email: email("audit") });
    const repositories = createPrismaRepositories(client);

    expect("update" in repositories.auditEvents).toBe(false);
    expect("delete" in repositories.auditEvents).toBe(false);

    const event = await repositories.auditEvents.append(owner.workspaceId, {
      actorType: "system",
      eventType: "integration.test.event",
      entityType: "workspace",
      entityId: owner.workspaceId,
      metadata: { source: "integration-test" },
    });

    expect(
      await client.auditEvent.findUnique({ where: { id: event.id } }),
    ).not.toBeNull();
  });
});
