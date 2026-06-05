import { describe, expect, it, vi } from "vitest";

import { createAuditEventRepository } from "./audit-events.js";
import { createTaskRepository, type TaskRecord } from "./tasks.js";
import type { WorkspaceScopedDelegate } from "./workspace-scoped.js";
import { createWorkspaceRepository } from "./workspaces.js";

const workspaceId = "workspace-a";

describe("workspace-scoped repositories", () => {
  it("includes workspaceId in every task read and write", async () => {
    const delegate: WorkspaceScopedDelegate<TaskRecord, never, never> = {
      findMany: vi.fn().mockResolvedValue([]),
      findFirst: vi.fn().mockResolvedValue(null),
      create: vi.fn(),
      updateMany: vi.fn().mockResolvedValue({ count: 1 }),
    };
    const repository = createTaskRepository(delegate);

    await repository.list(workspaceId);
    await repository.findById(workspaceId, "task-a");
    await repository.update(workspaceId, "task-a", { title: "Scoped update" });

    expect(delegate.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { workspaceId } }),
    );
    expect(delegate.findFirst).toHaveBeenCalledWith({
      where: { id: "task-a", workspaceId },
    });
    expect(delegate.updateMany).toHaveBeenCalledWith({
      where: { id: "task-a", workspaceId },
      data: { title: "Scoped update" },
    });
  });

  it("scopes workspace discovery through membership", async () => {
    const delegate = {
      findMany: vi.fn().mockResolvedValue([]),
      findFirst: vi.fn().mockResolvedValue(null),
      create: vi.fn(),
    };
    const repository = createWorkspaceRepository(delegate);

    await repository.listForUser("user-a");
    await repository.findForUser("user-a", workspaceId);

    expect(delegate.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { memberships: { some: { userId: "user-a" } } },
      }),
    );
    expect(delegate.findFirst).toHaveBeenCalledWith({
      where: {
        id: workspaceId,
        memberships: { some: { userId: "user-a" } },
      },
    });
  });

  it("keeps audit events append-only and workspace-scoped", async () => {
    const delegate = {
      findMany: vi.fn().mockResolvedValue([]),
      create: vi.fn().mockResolvedValue({ id: "event-a" }),
    };
    const repository = createAuditEventRepository(delegate);

    expect("update" in repository).toBe(false);
    expect("delete" in repository).toBe(false);

    await repository.append(workspaceId, {
      actorType: "system",
      eventType: "workspace.created",
      metadata: {},
    });

    expect(delegate.create).toHaveBeenCalledWith({
      data: {
        workspaceId,
        actorType: "system",
        eventType: "workspace.created",
        metadata: {},
      },
    });
  });
});
