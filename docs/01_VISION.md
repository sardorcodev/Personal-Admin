# Vision

## Product Definition

Personal Admin is a professional AI administrator platform that helps a person
understand, organize, decide, and act across connected services. It begins as a
Personal Alpha for one verified owner. Its architecture must remain suitable
for a future multi-user SaaS ecosystem in which each user can connect their own
Telegram bots, accounts, and integrations.

Telegram is the first conversational interface, not the product boundary. The
web dashboard is required for durable workflows that are unsafe or awkward in
chat: approvals, audit review, permission management, integration setup,
security settings, memory controls, and emergency shutdown.

## Product Promise

Personal Admin should:

- reduce administrative overhead without taking uncontrolled authority;
- explain what it knows, what it inferred, and what it proposes;
- request explicit approval before dangerous or consequential actions;
- give the owner control over integrations, permissions, memory, and data;
- preserve an auditable history of important decisions and actions;
- remain dependable as capabilities and user count grow.

## Initial User

The Personal Alpha has exactly one authorized owner. Owner-only access is a
product constraint, not permission to hard-code a global user. Every durable
record and authorization decision must still support explicit tenant and user
ownership so multi-user expansion does not require a security rewrite.

## Long-Term Direction

The long-term product may support:

- multiple users and organizations;
- user-owned Telegram bots and other communication channels;
- email, calendar, task, document, finance, and business integrations;
- configurable AI providers and models;
- delegated administration and role-based access;
- policy-driven automation with explicit risk limits;
- subscription, usage, and operational controls.

These are architectural directions, not Phase 0 implementation commitments.

## Non-Negotiable Principles

1. **Human authority:** AI may recommend and prepare; humans retain authority
   over dangerous, external, financial, destructive, or irreversible actions.
2. **Explicit action lifecycle:** Dangerous actions follow
   `Action Proposal -> Approval -> Execution -> Audit Log`.
3. **Least privilege:** Every integration and action uses the smallest practical
   permission scope and defaults to denied.
4. **Tenant isolation:** No request, job, memory, secret, or audit event may
   cross a tenant boundary.
5. **Data protection:** Sensitive data is minimized, encrypted where required,
   access-controlled, and excluded from logs.
6. **User-controlled memory:** Users can inspect, correct, export, disable, and
   delete retained memory.
7. **Auditability:** Important system, security, approval, and execution events
   are attributable and reviewable.
8. **Emergency control:** A global and tenant-level emergency stop must prevent
   new external action execution.
9. **Interface independence:** Core domain behavior cannot depend on Telegram,
   a specific web framework, AI provider, or database client.
10. **Professional evolution:** Changes require tests, documentation, reviewable
    decisions, and operational ownership.

## Success Definition

The alpha succeeds when the owner can safely use Telegram and the dashboard to:

- ask for administrative assistance;
- receive grounded responses with clear uncertainty;
- review proposed actions before anything consequential happens;
- approve or reject within an authenticated, expiring workflow;
- inspect a reliable audit trail;
- control connected permissions and remembered information;
- stop action execution immediately.

## Explicit Non-Goals

- autonomous general-purpose control of connected accounts;
- silent execution based only on AI confidence;
- storing all conversation data indefinitely;
- treating chat identity as sufficient authorization;
- coupling the product to one AI provider;
- prioritizing feature volume over security and operability.
