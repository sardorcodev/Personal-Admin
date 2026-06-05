import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { spawnSync } from "node:child_process";

const envFile = new URL("../.env", import.meta.url);
if (existsSync(envFile)) {
  loadEnvFile(envFile);
}

const pnpmEntry = process.env.npm_execpath;
if (!pnpmEntry) {
  console.error("pnpm execution path is unavailable.");
  process.exit(1);
}

const args = process.argv.slice(2).filter((argument) => argument !== "--");
const result = spawnSync(process.execPath, [pnpmEntry, ...args], {
  cwd: new URL("..", import.meta.url),
  env: process.env,
  stdio: "inherit",
  shell: false,
});

if (result.error) {
  console.error(result.error.message);
}

process.exit(result.status ?? 1);
