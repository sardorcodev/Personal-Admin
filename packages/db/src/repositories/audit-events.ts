import type { ActorType, RiskLevel } from "@personal-admin/shared";

export interface AuditEventRecord {
  readonly id: string;
  readonly workspaceId: string;
  readonly actorType: ActorType;
  readonly actorUserId: string | null;
  readonly eventType: string;
  readonly entityType: string | null;
  readonly entityId: string | null;
  readonly riskLevel: RiskLevel | null;
  readonly metadata: Readonly<Record<string, unknown>>;
  readonly createdAt: Date;
}

export interface AppendAuditEvent {
  readonly actorType: ActorType;
  readonly actorUserId?: string | null;
  readonly eventType: string;
  readonly entityType?: string | null;
  readonly entityId?: string | null;
  readonly riskLevel?: RiskLevel | null;
  readonly metadata: Readonly<Record<string, unknown>>;
}

export interface AuditEventDelegate {
  findMany(args: {
    readonly where: { readonly workspaceId: string };
    readonly orderBy: { readonly createdAt: "desc" };
  }): Promise<readonly AuditEventRecord[]>;
  create(args: {
    readonly data: AppendAuditEvent & { readonly workspaceId: string };
  }): Promise<AuditEventRecord>;
}

export interface AuditEventRepository {
  list(workspaceId: string): Promise<readonly AuditEventRecord[]>;
  append(workspaceId: string, event: AppendAuditEvent): Promise<AuditEventRecord>;
}

/**
 * Audit events intentionally expose append and read operations only.
 */
export function createAuditEventRepository(
  delegate: AuditEventDelegate,
): AuditEventRepository {
  return {
    list(workspaceId) {
      return delegate.findMany({
        where: { workspaceId },
        orderBy: { createdAt: "desc" },
      });
    },
    append(workspaceId, event) {
      return delegate.create({ data: { ...event, workspaceId } });
    },
  };
}
