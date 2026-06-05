import type { Prisma } from "../generated/client/index.js";
import type { DatabaseClient } from "./client.js";
import { toPrismaWorkspaceRole } from "./prisma-mappers.js";

export interface OwnerBootstrapInput {
  readonly email: string;
  readonly telegramId?: string;
  readonly displayName?: string;
  readonly workspaceName?: string;
}

export interface OwnerBootstrapResult {
  readonly userId: string;
  readonly workspaceId: string;
  readonly userCreated: boolean;
  readonly workspaceCreated: boolean;
  readonly membershipCreated: boolean;
  readonly telegramIdentityCreated: boolean;
}

function normalizeEmail(email: string): string {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !normalized.includes("@")) {
    throw new Error("OWNER_EMAIL must be a valid non-empty email address.");
  }
  return normalized;
}

function workspaceSlug(email: string): string {
  const safe = email
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
  return `${safe || "owner"}-workspace`;
}

export async function bootstrapOwner(
  client: DatabaseClient,
  input: OwnerBootstrapInput,
): Promise<OwnerBootstrapResult> {
  const email = normalizeEmail(input.email);
  const displayName = input.displayName?.trim() || null;
  const name = input.workspaceName?.trim() || "Personal Workspace";
  const slug = workspaceSlug(email);
  const telegramId = input.telegramId?.trim() || null;

  return client.$transaction(async (transaction) => {
    let user = await transaction.user.findUnique({ where: { email } });
    const userCreated = user === null;

    if (!user) {
      user = await transaction.user.create({
        data: { email, displayName },
      });
    }

    let workspace = await transaction.workspace.findUnique({ where: { slug } });
    const workspaceCreated = workspace === null;

    if (workspace && workspace.ownerUserId !== user.id) {
      throw new Error(
        `Workspace slug "${slug}" already belongs to another user; bootstrap refused.`,
      );
    }

    if (!workspace) {
      workspace = await transaction.workspace.create({
        data: {
          name,
          slug,
          ownerUserId: user.id,
          memberships: {
            create: {
              userId: user.id,
              role: toPrismaWorkspaceRole.owner,
            },
          },
        },
      });
    }

    const existingMembership = await transaction.workspaceMembership.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: workspace.id,
          userId: user.id,
        },
      },
    });
    const membershipCreated = existingMembership === null;

    if (!existingMembership) {
      await transaction.workspaceMembership.create({
        data: {
          workspaceId: workspace.id,
          userId: user.id,
          role: toPrismaWorkspaceRole.owner,
        },
      });
    } else if (existingMembership.role !== toPrismaWorkspaceRole.owner) {
      throw new Error(
        "Existing owner workspace membership has a non-owner role; bootstrap refused.",
      );
    }

    let telegramIdentityCreated = false;
    if (telegramId) {
      const identity = await transaction.externalIdentity.findUnique({
        where: {
          provider_providerSubject: {
            provider: "telegram",
            providerSubject: telegramId,
          },
        },
      });

      if (identity && identity.userId !== user.id) {
        throw new Error("Telegram identity is already linked to another user.");
      }

      if (!identity) {
        await transaction.externalIdentity.create({
          data: {
            userId: user.id,
            provider: "telegram",
            providerSubject: telegramId,
          },
        });
        telegramIdentityCreated = true;
      }
    }

    await appendBootstrapAudit(transaction, workspace.id, user.id, {
      userCreated,
      workspaceCreated,
      membershipCreated,
      telegramIdentityCreated,
    });

    return {
      userId: user.id,
      workspaceId: workspace.id,
      userCreated,
      workspaceCreated,
      membershipCreated,
      telegramIdentityCreated,
    };
  });
}

async function appendBootstrapAudit(
  transaction: Prisma.TransactionClient,
  workspaceId: string,
  userId: string,
  metadata: Readonly<Record<string, boolean>>,
): Promise<void> {
  await transaction.auditEvent.create({
    data: {
      workspaceId,
      actorType: "SYSTEM",
      actorUserId: userId,
      eventType: "owner.bootstrap.completed",
      entityType: "workspace",
      entityId: workspaceId,
      metadata: metadata as Prisma.InputJsonObject,
    },
  });
}
