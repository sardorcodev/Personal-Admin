import { PrismaClient } from "../generated/client/index.js";

export type DatabaseClient = PrismaClient;

export interface CreateDatabaseClientOptions {
  readonly databaseUrl?: string;
  readonly logQueries?: boolean;
}

/**
 * Creates an explicitly owned Prisma client. Applications and scripts are
 * responsible for calling `$disconnect()` during shutdown.
 */
export function createDatabaseClient(
  options: CreateDatabaseClientOptions = {},
): DatabaseClient {
  const log = options.logQueries ? ["query", "warn", "error"] as const : ["warn", "error"] as const;
  return options.databaseUrl
    ? new PrismaClient({
        datasources: { db: { url: options.databaseUrl } },
        log: [...log],
      })
    : new PrismaClient({ log: [...log] });
}

export async function checkDatabaseReadiness(
  client: DatabaseClient,
): Promise<boolean> {
  try {
    await client.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}
