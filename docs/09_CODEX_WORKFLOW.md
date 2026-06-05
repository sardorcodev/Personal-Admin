# Codex Workflow

## Purpose

This repository is intended for disciplined collaboration between maintainers
and coding agents. Codex should treat the project brain as binding context and
make small, reviewable changes that preserve security and SaaS readiness.

## Required Reading Order

Before implementation work:

1. `README.md`;
2. relevant product and architecture documents;
3. `docs/04_SECURITY_MODEL.md` for any identity, data, AI, integration, or action work;
4. `docs/10_DECISION_LOG.md`;
5. package-level code and tests in the affected boundary.

## Task Intake

For each task, identify:

- requested outcome and explicit non-goals;
- affected actors, tenants, resources, and trust boundaries;
- whether sensitive data or external side effects are involved;
- package ownership and dependency direction;
- required tests, documentation, migrations, and operational changes;
- unresolved decisions that must be recorded before coding.

Do not infer permission to build adjacent features.

## Change Workflow

1. Inspect the repository and working tree.
2. Confirm existing patterns and avoid overwriting unrelated changes.
3. State a concise implementation plan for non-trivial work.
4. Update contracts and tests with the implementation.
5. Validate lint, typecheck, tests, build, and relevant security cases.
6. Review the diff for secrets, generated junk, scope creep, and data leakage.
7. Update project brain or decision log when behavior or architecture changes.
8. Report changed files, verification, assumptions, and remaining risks.

## Architecture Rules

- Apps orchestrate; packages own reusable contracts and domain behavior.
- No app imports another app's private source.
- Telegram and web are adapters to the same domain commands.
- AI provider SDKs stay behind `packages/ai-core`.
- Prisma usage is centralized in `packages/db`.
- Permission and risk logic lives in `packages/security` or a clearly defined
  domain service, never only in UI code.
- Only the worker executes approved external side effects.
- Queue payloads carry IDs, not credentials or full sensitive records.

## Security Checklist

Any change involving actions, integrations, identity, memory, or AI must answer:

- What tenant owns each record?
- How is the actor authenticated?
- What exact permission is checked and where?
- Can the request be replayed or duplicated?
- Does AI output remain untrusted?
- Is approval required and bound to immutable parameters?
- Is emergency stop checked immediately before execution?
- What sensitive data enters storage, logs, queues, telemetry, or prompts?
- Which audit events are emitted?
- How are denial and failure tested?

## Database Change Rules

- Update the logical model and decision log for material schema decisions.
- Every Prisma schema change requires a committed migration.
- Generate migrations with `pnpm db:migrate:dev -- --name <descriptive_name>`.
- Inspect generated SQL before applying.
- Preserve tenant-scoped foreign keys and indexes.
- Avoid destructive migration shortcuts; use staged backfills where needed.
- Define rollback or forward-recovery strategy.
- Add tests for constraints and cross-tenant misuse.
- Never place seed data or owner bootstrap records in migration SQL.
- Production and CI use `pnpm db:migrate:deploy`.
- Database resets are restricted to local/test databases.

## Dependency Policy

Add a dependency only when:

- the current phase requires it;
- existing platform or repository capabilities are insufficient;
- maintenance, license, security, and bundle/runtime impact are understood;
- it is added to the narrowest owning workspace;
- lockfile changes are intentional and reviewed.

Avoid speculative SDKs and framework packages in placeholder modules.

## Testing Expectations

Minimum layers as the project develops:

- unit tests for state machines, policies, redaction, and schema validation;
- integration tests for repositories, transactions, outbox, and adapters;
- contract tests for AI and external providers;
- end-to-end tests for enrollment, proposal, approval, execution, stop, and audit;
- adversarial tests for cross-tenant access, replay, prompt injection, and secrets.

Tests must include denied and failure paths, not only successful behavior.

PostgreSQL integration tests run with `pnpm test:integration`. They require
`TEST_DATABASE_URL` and intentionally reset that database. The runner must keep
the `_test` database-name guard. Never point it at development or production.

The CI PostgreSQL job is a required Phase 2A.1 gate. Do not begin Phase 2B work
while that job is failing or has not run.

Schema changes require:

1. update `schema.prisma`;
2. run `pnpm db:migrate:dev -- --name <descriptive_name>`;
3. review generated SQL;
4. run unit and PostgreSQL integration tests;
5. commit schema and migration together.

## Documentation Rules

- Keep documents practical and current with implementation.
- Use `docs/10_DECISION_LOG.md` for accepted, superseded, and deferred decisions.
- Mark proposals as proposed until accepted.
- Document invariants and rationale, not line-by-line code behavior.
- Never place real secrets, personal data, or production identifiers in examples.

## Definition of Done

A task is done when:

- requested behavior is implemented within scope;
- types and boundaries remain coherent;
- security controls and audit behavior are present;
- tests cover relevant success and failure paths;
- lint, typecheck, test, and build pass or exceptions are reported;
- documentation and environment examples are updated;
- no secrets, debug artifacts, or unrelated generated files are included;
- risks and assumptions are explicitly reported.

## Historical Phase 0 Constraint

During Phase 0, do not add Telegram networking, AI calls, production database
migrations, real action execution, or complex UI. The goal is a trustworthy
foundation, not a demo.
