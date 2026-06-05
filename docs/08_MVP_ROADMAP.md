# MVP Roadmap

## Delivery Principle

Build vertical safety slices before broad capability. No phase may introduce
external side effects without the approval, execution, audit, and emergency-stop
controls required for that side effect.

## Phase 0: Project Brain and Foundation

**Goal:** Establish architecture, security invariants, repository boundaries,
documentation, and engineering workflow.

Deliverables:

- TypeScript pnpm/Turborepo skeleton;
- app and package ownership boundaries;
- project brain documents;
- strict TypeScript baseline;
- environment variable template;
- logical database and action lifecycle model;
- decision log and future-phase workflow.

Exit criteria:

- all required files exist and parse;
- no bot, AI, database migration, or complex UI implementation;
- safety invariants are explicit and consistent across documents.

## Phase 1: Domain Core and Persistence

**Goal:** Implement deterministic core models without external actions.

Completed foundation:

- validated Prisma schema for users, workspaces, memberships, Telegram metadata,
  tasks, reminders, memory, proposals, audit, integrations, and usage;
- strict shared enums and Zod validation;
- pure action state machine, risk registry, and permission policy;
- workspace-scoped repository contracts;
- unit tests for transitions, risk, permissions, validation, and scoping.

These foundations were composed into real persistence behavior in Phase 2A.

No real integration credential is accepted or used.

## Phase 2A: Owner Bootstrap and Persistence Composition

Completed:

- committed initial Prisma migration;
- local PostgreSQL Docker Compose definition;
- concrete Prisma client and repository adapters;
- idempotent owner/workspace/identity bootstrap;
- transactional mutations with audit append;
- guarded proposal approval/rejection persistence;
- minimal API health and readiness composition;
- executable PostgreSQL integration test suite.

Database-backed validation is finalized by the Phase 2A.1 gate.

## Phase 2A.1: Database Validation Gate (Current)

**Goal:** Prove Phase 2A against a clean, real PostgreSQL database before adding
authentication or transport features.

Deliverables:

- reproducible local start, migration, test, stop, and reset workflow;
- root environment loading for database commands;
- GitHub Actions PostgreSQL service and migration deployment;
- real integration checks for bootstrap, isolation, rollback, proposals, and audit;
- documented migration and destructive-change policy.

Exit criteria:

- CI installs from the frozen lockfile;
- committed migrations deploy to a clean PostgreSQL database;
- all unit and integration tests pass;
- lint, typecheck, schema validation, and build pass;
- no database validation step is skipped or mocked.

Phase 2B must not start before these exit criteria pass in CI.

## Phase 2B: Authentication and Protected Control Plane

**Goal:** Create secure owner authentication and protected API foundations.

Dashboard UI can follow after authentication and protected query/command APIs.

Deliverables:

- dashboard authentication and owner bootstrap;
- proposal list/detail;
- audit event viewer;
- permission and integration metadata screens;
- memory preference controls;
- tenant emergency-stop control;
- secure session and CSRF protections.

Exit criteria:

- only the configured owner can enter;
- stop state is visible and auditable;
- dashboard contains no secret material.

## Phase 3: Telegram Transport

**Goal:** Add Telegram as an authenticated interface without AI.

Deliverables:

- bot connection and secure owner enrollment;
- verified webhook transport or deliberately selected alternative;
- update deduplication and rate limiting;
- deterministic `/help`, `/status`, `/proposals`, `/approve`, `/reject`, `/stop`;
- Telegram-originated audit trail;
- transport integration tests.

Exit criteria:

- unknown users and replayed updates are rejected;
- approval callbacks are exact, expiring, and single-use;
- Telegram cannot bypass dashboard/security policy.

## Phase 4: AI Read-Only Assistant

**Goal:** Add provider-neutral AI for answers, classification, summarization, and drafts.

Deliverables:

- AI provider adapter and disabled/test provider;
- schema validation and prompt-injection defenses;
- context minimization and redaction;
- token, latency, cost, and provider metadata;
- evaluation suite;
- no external side-effect tools.

Exit criteria:

- AI failures do not break security commands;
- provider output cannot alter permissions;
- cross-tenant and secret-disclosure evaluations pass.

## Phase 5: Proposal and Approval Workflow

**Goal:** Allow AI and deterministic flows to prepare actions without executing them.

Deliverables:

- versioned proposal schemas;
- deterministic risk engine;
- immutable proposal preview/hash;
- Telegram and dashboard approval/rejection;
- expiration, cancellation, step-up hooks, and audit lifecycle;
- outbox and durable queue selection.

Exit criteria:

- proposal tampering and replay tests pass;
- every approval binds to exact immutable parameters;
- still no real external side effects.

## Phase 6: First Controlled Integration

**Goal:** Execute one narrowly scoped, reversible integration action.

Selection criteria:

- clear permission scopes;
- provider-supported idempotency or reliable reconciliation;
- low blast radius and reversible behavior;
- good sandbox/test environment.

Deliverables:

- worker execution plane;
- encrypted credential handling;
- integration adapter;
- pre-execution revalidation;
- bounded retries and unknown-outcome handling;
- emergency-stop enforcement;
- complete audit and owner notifications.

Exit criteria:

- threat model reviewed;
- stop works with queued jobs;
- duplicate delivery cannot duplicate the external action;
- credential rotation and disconnect are tested.

## Phase 7: Personal Alpha Hardening

**Goal:** Operate safely for the single owner.

Deliverables:

- monitoring, alerts, backups, restoration, and runbooks;
- data export/deletion and memory lifecycle;
- dependency/security scanning;
- load and failure testing;
- incident response and access review;
- alpha feedback instrumentation without sensitive data.

Exit criteria:

- recovery and key rotation exercises completed;
- known critical risks resolved or explicitly accepted;
- operational owner can diagnose action history end to end.

## Phase 8: SaaS Readiness Review

**Goal:** Validate rather than assume multi-user safety.

Deliverables:

- multi-tenant isolation review and adversarial tests;
- user-owned bot onboarding;
- roles/delegation and tenant lifecycle;
- quotas, metering, billing boundaries, and abuse controls;
- privacy, retention, legal, and support processes;
- migration and scaling plan;
- row-level security decision.

This phase is required before external customer onboarding.

## Features Deliberately Deferred

- broad autonomous workflows;
- financial or destructive critical actions;
- marketplace of third-party skills;
- many simultaneous AI providers;
- native mobile applications;
- complex visual workflow builder;
- enterprise organization controls.

## Phase Gate Template

Each future phase must document:

- goal and non-goals;
- threat model changes;
- data model changes;
- permission scopes;
- migration and rollback;
- tests and observability;
- operational owner;
- unresolved decisions and explicit exit criteria.
