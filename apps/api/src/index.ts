import { createServer, type Server } from "node:http";

import {
  checkDatabaseReadiness,
  createDatabaseClient,
  type DatabaseClient,
} from "@personal-admin/db";

export interface ApiRuntime {
  readonly server: Server;
  close(): Promise<void>;
}

export interface ApiRuntimeOptions {
  readonly database?: DatabaseClient;
  readonly readinessCheck?: (database: DatabaseClient) => Promise<boolean>;
}

export function createApiRuntime(options: ApiRuntimeOptions = {}): ApiRuntime {
  const database = options.database ?? createDatabaseClient();
  const readinessCheck = options.readinessCheck ?? checkDatabaseReadiness;
  const server = createServer(async (request, response) => {
    response.setHeader("content-type", "application/json; charset=utf-8");

    if (request.method === "GET" && request.url === "/health") {
      response.statusCode = 200;
      response.end(JSON.stringify({ status: "ok" }));
      return;
    }

    if (request.method === "GET" && request.url === "/ready") {
      const ready = await readinessCheck(database);
      response.statusCode = ready ? 200 : 503;
      response.end(JSON.stringify({ status: ready ? "ready" : "not_ready" }));
      return;
    }

    response.statusCode = 404;
    response.end(JSON.stringify({ error: "not_found" }));
  });

  return {
    server,
    async close() {
      await new Promise<void>((resolve, reject) => {
        if (!server.listening) {
          resolve();
          return;
        }
        server.close((error) => (error ? reject(error) : resolve()));
      });
      await database.$disconnect();
    },
  };
}

async function start(): Promise<void> {
  const port = Number(process.env["API_PORT"] ?? "4000");
  const runtime = createApiRuntime();

  runtime.server.listen(port, () => {
    console.log(`Personal Admin API listening on http://localhost:${port}`);
  });

  const shutdown = async () => {
    await runtime.close();
    process.exitCode = 0;
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

if (process.env["NODE_ENV"] !== "test") {
  void start();
}
