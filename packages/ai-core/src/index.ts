export interface AiRequest {
  readonly tenantId: string;
  readonly userId: string;
  readonly correlationId: string;
  readonly input: string;
}

export interface AiResponse {
  readonly text: string;
  readonly proposedActions: readonly unknown[];
  readonly providerRequestId?: string;
}

export interface AiProvider {
  readonly name: string;
  generate(request: AiRequest): Promise<AiResponse>;
}
