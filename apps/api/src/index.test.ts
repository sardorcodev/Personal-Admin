import { once } from "node:events";

import type { DatabaseClient } from "@personal-admin/db";
import { afterEach, describe, expect, it } from "vitest";

import { createApiRuntime, type ApiRuntime } from "./index.js";

describe("API runtime", () => {
  let runtime: ApiRuntime | undefined;

  afterEach(async () => {
    await runtime?.close();
    runtime = undefined;
  });

  it("serves health, readiness, and not-found responses", async () => {
    const database = {
      $disconnect: async () => undefined,
    } as unknown as DatabaseClient;
    runtime = createApiRuntime({
      database,
      readinessCheck: async () => false,
    });
    runtime.server.listen(0);
    await once(runtime.server, "listening");

    const address = runtime.server.address();
    if (!address || typeof address === "string") {
      throw new Error("Expected TCP server address.");
    }
    const baseUrl = `http://127.0.0.1:${address.port}`;

    const health = await fetch(`${baseUrl}/health`);
    expect(health.status).toBe(200);
    expect(await health.json()).toEqual({ status: "ok" });

    const ready = await fetch(`${baseUrl}/ready`);
    expect(ready.status).toBe(503);
    expect(await ready.json()).toEqual({ status: "not_ready" });

    const missing = await fetch(`${baseUrl}/missing`);
    expect(missing.status).toBe(404);
    expect(await missing.json()).toEqual({ error: "not_found" });
  });
});
