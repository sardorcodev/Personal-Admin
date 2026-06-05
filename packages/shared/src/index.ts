export * from "./schemas.js";

export type UserId = string & { readonly __brand: "UserId" };
export type WorkspaceId = string & { readonly __brand: "WorkspaceId" };
export type CorrelationId = string & { readonly __brand: "CorrelationId" };

export const CURRENT_PROJECT_PHASE = "phase-1" as const;
