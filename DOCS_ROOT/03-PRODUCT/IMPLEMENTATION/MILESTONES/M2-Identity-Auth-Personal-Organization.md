## M2 — Identity, Auth & Personal Organization Bootstrap

**Objective.** A real professor can sign in and automatically receives an isolated Personal Organization with no manual provisioning (Roadmap M2).

**Dependencies.** Prerequisites: M1. Enables: M3, M5, M9, M10.

**Prompts of this stage** (serial steps in section 5.1): `M2-P1` (step 12), `M2-P2` (step 13), `M2-P3` (step 14), `M2-G` (step 15).

### Requirements-to-prompts coverage (M2)

| Requirement | Source | Prompt ID | Prerequisites | Verification | Completion evidence (to be supplied in the report) | Status |
|---|---|---|---|---|---|---|
| Supabase Auth email/password wired | RM M2 §4 | M2-P1 | M1 gate passed | Sign-up/in test | Test output | Covered |
| First login creates Personal Organization + Owner membership | RM M2 §4; ED §28.3; RB §32.5 | M2-P1 | M1 gate passed | DB assertion; idempotency test | Query + test output | Covered |
| OrganizationCreated reaches stub consumers; audit row | RM M2 §7, §8; ED §17 | M2-P1 | M1 gate passed | Event test | Test output | Covered |
| [SA hook] email-confirmation state available | A32 §11 M2 | M2-P1 | M1 gate passed | Session inspection | Test output | Covered (funnel projection excluded by A33 §1.2) |
| RBAC middleware skeleton: action-level authorization separate from RLS | RM M2 §4; ED §8.1 | M2-P2 | M2-P1 | Allow/deny tests | Test output | Covered |
| Sign-in page; empty authenticated dashboard shell | RM M2 §5, §10 | M2-P3 | M2-P1, M2-P2 | E2E test | Test output | Covered |

### M2-P1 — Auth wiring and automatic Personal Organization creation

*Position: prompt 1 of 3 in M2. Prerequisites: M1 gate passed.*

````markdown
# PROMPT M2-P1 — Auth wiring and automatic Personal Organization creation

## A. Identity and objective
- Prompt ID: **M2-P1**  |  Official stage: **M2 — Identity, Auth & Personal Organization Bootstrap**  |  Position in stage: 1 of 3  |  Serial step: 12 of 87 (manual section 5)
- Objective: Wire Supabase Auth (email/password) and implement the application-layer first-login hook that creates `Organization(plan_code='PERSONAL', is_personal=true)` plus `Membership(role=Owner)`, writes the audit row and emits `OrganizationCreated`.
- Intended outcome: Sign-up/sign-in works; the first login creates exactly one Personal Organization and Owner membership atomically and idempotently; `OrganizationCreated` reaches stub Notifications and Analytics consumers; audit row exists.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M2 §2–§4, §7, §8
- `00-CORE/Engineering-Document-v5.md` — §14.2, §17 event table (OrganizationCreated: retries 3, idempotency orgId), §28.3, §8.1, §8.6 (session lifecycle, CSRF/XSS)
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.5 steps 2–5
- `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — §11 M2 hook (confirmed email is required for any payment submission)

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M1 gate passed (identity tables, audit_logs, outbox_events exist with RLS).
- Supabase Auth configured in the environment (M0).

## E. Implementation instructions (ordered)
1. Wire Supabase Auth email/password in `apps/web`: sign-up, sign-in, sign-out, session handling with short-lived access token (1 h) and revocable refresh token; cookies `httpOnly`, `Secure`, `SameSite=Lax/Strict`; no `dangerouslySetInnerHTML` anywhere (§8.6).
2. Implement the first-login hook in the application layer (not a database trigger on Auth tables): on first authenticated request, in **one transaction** create the `Organization(plan_code='PERSONAL', is_personal=true)`, the `Membership(role=Owner)`, an `audit_logs` row for organization creation (actor, timestamp), and an `outbox_events(OrganizationCreated)` row. The operation is idempotent on `orgId`/user: a second login never creates a second organization.
3. Create stub consumers for `OrganizationCreated` in Notifications and Analytics that record receipt (event is consumed with 3 attempts and escalating backoff, idempotent by `orgId`). They contain no product logic. Do NOT write to any `admin_*` table (funnel tracking is out of the MVP per ADR-033 §1.2).
4. Expose the user's email-confirmation state in the session/user object so the later payment-proof submission (SA track) can require a confirmed email (ADR-032 §11 M2 hook, SP §5). Do not build any payment feature now.
5. Two-factor authentication stays optional for personal accounts at this stage (mandatory only for organization admins, §8.1); do not enforce it for Owners of personal organizations.
6. Add the rate limits for authentication endpoints named in §4.5 (5 login attempts per IP per minute) at the application layer only if Redis wiring already exists; otherwise rely on Cloudflare network rate limiting and report that Redis-based limiting arrives with M12 classification work (do not invent a limiter).

## F. Explicit exclusions (do NOT implement in this prompt)
- RBAC middleware and dashboard (M2-P2/P3).
- Any billing, subscription or payment code.
- `admin_funnel_events` or any admin projection write.
- 2FA enforcement for professors.

## G. Security and architecture constraints (apply all)
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **Idempotency and reliability.** Every POST that creates a resource or deducts credit requires an `Idempotency-Key` header (UUID); the first result is stored for 24 hours in `idempotency_keys` together with `request_hash`; the same key with a different body returns 422 `Idempotency-Key Conflict`, and the same key with the same body returns the stored result without re-execution (§4.7, ADR-018). Job creation uses the Outbox pattern (`outbox_events` inserted in the same transaction as the business row, relayed by pg_cron) so that no job is silently lost (Sequence-Diagrams §16.1).
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **MVP scope.** Only the Personal Plan is active (Engineering Document §28). Dormant, future and rejected capabilities get at most the schema/interface scaffolding the roadmap names for the current milestone, never a working feature. The Question Marketplace is *rejected*: no table, route, module or UI, not even scaffolding. There are no students in the system (§15.1).
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Sign-up → exactly one `Organization` (`plan_code='PERSONAL'`, `is_personal=true`) and one `Membership(role=Owner)`.
- Repeated first-login calls (including concurrent) create one organization.
- `OrganizationCreated` is published and reaches both stub consumers; redelivery does not duplicate effects.
- `audit_logs` row present with correct actor and timestamp.
- Cross-tenant RLS tests still green; Service-Role scan still passes.

## I. Definition of Done (all must be observable and true)
- A real account signs up/in and lands in an authenticated session; `organizations.plan_code = 'PERSONAL'` is verifiable by direct query (Runbook §32.5 gate).
- Organization, membership, audit row and event are produced atomically and idempotently.
- Stub consumers receive the event; no admin projection is written.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M2-P1. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M2-P2 — Action-level RBAC middleware skeleton

*Position: prompt 2 of 3 in M2. Prerequisites: M2-P1.*

````markdown
# PROMPT M2-P2 — Action-level RBAC middleware skeleton

## A. Identity and objective
- Prompt ID: **M2-P2**  |  Official stage: **M2 — Identity, Auth & Personal Organization Bootstrap**  |  Position in stage: 2 of 3  |  Serial step: 13 of 87 (manual section 5)
- Objective: Create the RBAC middleware skeleton that enforces action-level authorization in the application layer, separate from RLS, in the §15.3 order.
- Intended outcome: `requirePermission(key)` middleware reading the dynamic permission catalog; wired at the correct position in the pipeline; tested for allow/deny; ready for M7/M8/M10 to apply.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M2 §4 last bullet; M7 §7
- `00-CORE/Engineering-Document-v5.md` — §8.1, §15.3 (Auth Middleware → Capability Gate → Rate Limiter → Controller)
- `00-CORE/appendices/Sequence-Diagrams.md` — §16.4, §16.5 (explicit RBAC before Domain call)

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M2-P1 complete.

## E. Implementation instructions (ordered)
1. Implement `requirePermission(permissionKey)` resolving the caller's membership and effective permissions from `memberships`/`roles`/`permissions`/`membership_permissions` (dynamic RBAC from the database, never hard-coded roles).
2. Place it in the API layer so it runs before any Domain/Application call; leave a clearly marked position for `requireCapability` (M9) between Auth and Rate Limiter without implementing it.
3. Return 403 with a standardized RFC 7807 error body (type, title, status, detail) and no internal detail on denial (§25).
4. Add a test route fixture (test-only, not shipped) that applies the middleware to prove allow and deny paths.
5. Add an ownership helper skeleton (course owner / organization member check) to be used by M7/M8; keep it pure and covered by unit tests.

## F. Explicit exclusions (do NOT implement in this prompt)
- Applying the middleware to domain endpoints that do not exist yet.
- `requireCapability` and `requireAAL2` (M9; SA track).
- Any billing permission.

## G. Security and architecture constraints (apply all)
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Unit tests: user with permission passes; without permission gets 403 RFC 7807; user from another organization gets 403.
- Test proves RLS alone is not relied upon: a direct call with a valid session but missing permission is denied by the middleware before any database access to domain tables.
- Test that the 403 body leaks no stack trace or table name.

## I. Definition of Done (all must be observable and true)
- Middleware exists, is dynamic (database-driven), runs before Domain calls, and is covered by passing allow/deny tests.
- RFC 7807 error format is used.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M2-P2. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M2-P3 — Sign-in page and empty authenticated dashboard shell

*Position: prompt 3 of 3 in M2. Prerequisites: M2-P1, M2-P2.*

````markdown
# PROMPT M2-P3 — Sign-in page and empty authenticated dashboard shell

## A. Identity and objective
- Prompt ID: **M2-P3**  |  Official stage: **M2 — Identity, Auth & Personal Organization Bootstrap**  |  Position in stage: 3 of 3  |  Serial step: 14 of 87 (manual section 5)
- Objective: Deliver the sign-in/sign-up UI and empty authenticated dashboard shell in English and Arabic, with correct LTR/RTL behavior.
- Intended outcome: A real account signs in and lands on an empty dashboard; unauthenticated access is redirected.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M2 §5, §10
- `00-CORE/Engineering-Document-v5.md` — §26 (English code, Arabic displayed text via i18n), ADR-009 (accessibility basics only), §8.6
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.5 gate
## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M2-P1 and M2-P2 complete.

## E. Implementation instructions (ordered)
1. Build sign-in and sign-up pages in English LTR and Arabic RTL using the shared i18n layer and CSS logical properties; retain English code identifiers and direction-aware components.
2. Build the authenticated dashboard shell: header with sign-out, empty content area. No course, upload or exam UI.
3. Protect all authenticated routes with the auth middleware; redirect unauthenticated users to sign-in.
4. Show clear localized error messages in the selected language for failed sign-in/sign-up without leaking whether an email exists.
5. Add an end-to-end test: sign up → land on dashboard → direct query shows `plan_code='PERSONAL'`.

## F. Explicit exclusions (do NOT implement in this prompt)
- Course, material, style-profile, exam, export or billing screens.
- Any dormant-capability entry point (no team invite UI, no plan selector).

## G. Security and architecture constraints (apply all)
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **MVP scope.** Only the Personal Plan is active (Engineering Document §28). Dormant, future and rejected capabilities get at most the schema/interface scaffolding the roadmap names for the current milestone, never a working feature. The Question Marketplace is *rejected*: no table, route, module or UI, not even scaffolding. There are no students in the system (§15.1).
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- E2E: sign-up → dashboard; unauthenticated access redirected.
- Rendering checks: English LTR and Arabic RTL, locale switch/persistence only through an already-approved preference mechanism, no hard-coded display strings outside i18n resources.
- Static check: no `dangerouslySetInnerHTML`.

## I. Definition of Done (all must be observable and true)
- A real account signs in and lands on an empty dashboard shell in both English LTR and Arabic RTL; `organizations.plan_code='PERSONAL'` is verifiable by query.
- No dormant/future capability entry point exists in the UI.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M2-P3. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M2-G — M2 completion gate

````markdown
# PROMPT M2-G — M2 completion gate

## A. Identity and objective
- Prompt ID: **M2-G**  |  Stage: **M2 — Identity, Auth & Personal Organization Bootstrap** exit gate  |  Serial step: 15 of 87 (manual section 5)
- Objective: verify, against the complete source-defined scope, that M2 — Identity, Auth & Personal Organization Bootstrap is finished, integrated and safe. This is a verification-only prompt.

## B. Role and boundaries
You are the verifier. Do **not** implement features and do not fix defects here; a defect makes the affected requirement `FAIL` and names the prompt that must be re-run. You may run tests, queries and scans and add verification-only test files if a required test is missing from the repository. Do not weaken, skip or delete any test.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

- `03-PRODUCT/MVP-Roadmap.md` — M2 §8, §10
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.5

## D. Preconditions
- M2-P1…M2-P3 report DoD PASS.

## E. Verification procedure (ordered)
1. Sign up a fresh test account on Staging; verify one Organization (`PERSONAL`, `is_personal`) and one Owner membership by direct query.
2. Verify `OrganizationCreated` fired and both stub consumers recorded it; verify the `audit_logs` row.
3. Run allow/deny RBAC tests; confirm RFC 7807 responses.
4. Run all RLS tests and the Service-Role scan.
5. Confirm no admin projection or billing code was added.

## F. Explicit exclusions
- No new features, no scope expansion, no work belonging to a later stage, no edits to documentation under `DOCS_ROOT`.

## G. Constraints to re-verify
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **ADR-033 scope limit.** The MVP admin surface is exactly: overview, payment-proof queue and review, subscriptions/payments (limited commands), recorded-AI-cost totals, and a billing-only audit view. Out of scope: plan/price/limit editing UI, expenses, provider invoices, 'net profit', team management, organization directory, funnel/retention, CSV export, advanced cost explorer, capabilities screen, operational health screen, electronic payment gateway, automatic refunds, OCR/LLM on receipts, impersonation. The UI must never use the phrase 'net profit'; the three permitted figures are 'Confirmed cash revenue', 'Recorded AI cost', and 'Revenue after recorded AI cost' with the fixed note that the last one does not deduct fixed expenses, fees, taxes or unrecorded adjustments.

## H. Required checks
- E2E sign-up, event delivery test, RBAC tests, RLS suite.

## I. Pass criteria
- A real account signs in and lands on an empty dashboard; `plan_code='PERSONAL'` verifiable (Roadmap M2 DoD).
- RBAC middleware enforced separately from RLS.

## J. Required completion report (milestone completion report)
Produce a table with one row per requirement in the stage's coverage table (requirement, source, prompt ID, verification actually performed, evidence such as command output/query result/test name, status). Use exactly these statuses: `PASS` (all required scope and exit criteria satisfied, supported by evidence), `FAIL` (required implementation or verification incomplete or failing), `BLOCKED` (an authoritative decision or prerequisite is missing; cite the Decision Register entry). Then give the overall stage status. Do not declare `PASS` while any required item is incomplete unless the sources explicitly allow it to remain unresolved.

## K. Stop conditions
Stop and report if verification would require an undocumented decision, an unauthorized security exception, or a change of scope. Never infer a pass from the existence of files.

## Execution boundary
Execute only M2-G. A new stage must not begin until this gate passes and the owner authorizes it. After the report, stop.
````
