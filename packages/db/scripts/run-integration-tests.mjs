import { spawnSync } from "node:child_process";

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
if (!testDatabaseUrl) {
  console.error("TEST_DATABASE_URL is required for PostgreSQL integration tests.");
  process.exit(1);
}

const databaseName = new URL(testDatabaseUrl).pathname.replace(/^\//, "");
if (!databaseName.endsWith("_test")) {
  console.error(
    `Refusing to reset database "${databaseName}". Integration databases must end in "_test".`,
  );
  process.exit(1);
}

const pnpmEntry = process.env.npm_execpath;
if (!pnpmEntry) {
  console.error("pnpm execution path is unavailable.");
  process.exit(1);
}
const env = {
  ...process.env,
  DATABASE_URL: testDatabaseUrl,
  DIRECT_URL: testDatabaseUrl,
  NODE_ENV: "test",
};

for (const args of [
  ["prisma:generate"],
  ["exec", "prisma", "migrate", "reset", "--force", "--skip-generate", "--schema", "prisma/schema.prisma"],
  ["exec", "vitest", "run", "src/persistence.integration.test.ts"],
]) {
  const result = spawnSync(process.execPath, [pnpmEntry, ...args], {
    cwd: new URL("..", import.meta.url),
    env,
    stdio: "inherit",
    shell: false,
  });
  if (result.error) {
    console.error(result.error.message);
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}
