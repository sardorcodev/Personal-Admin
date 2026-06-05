import { bootstrapOwner } from "./bootstrap.js";
import { createDatabaseClient } from "./client.js";

async function main(): Promise<void> {
  const email = process.env["OWNER_EMAIL"];
  if (!email) {
    throw new Error("OWNER_EMAIL is required.");
  }

  const client = createDatabaseClient();
  try {
    const telegramId = process.env["OWNER_TELEGRAM_ID"];
    const displayName = process.env["OWNER_DISPLAY_NAME"];
    const workspaceName = process.env["DEFAULT_WORKSPACE_NAME"];
    const result = await bootstrapOwner(client, {
      email,
      ...(telegramId ? { telegramId } : {}),
      ...(displayName ? { displayName } : {}),
      ...(workspaceName ? { workspaceName } : {}),
    });

    console.log("Owner bootstrap completed.");
    console.log(`User: ${result.userId} (${result.userCreated ? "created" : "existing"})`);
    console.log(
      `Workspace: ${result.workspaceId} (${result.workspaceCreated ? "created" : "existing"})`,
    );
    console.log(
      `Membership: ${result.membershipCreated ? "created" : "existing"}`,
    );
    console.log(
      `Telegram identity: ${
        result.telegramIdentityCreated ? "created" : "unchanged/not configured"
      }`,
    );
  } finally {
    await client.$disconnect();
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown bootstrap error";
  console.error(`Owner bootstrap failed: ${message}`);
  process.exitCode = 1;
});
