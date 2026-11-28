## M1 — Database & RLS Foundation

**Objective.** Establish identity, RBAC catalog and reliability primitives with RLS enforced from the very first commit, before any domain logic (Roadmap M1).

**Dependencies.** Prerequisites: M0. Enables: M2, M3, M9 (and M5–M7 via M1 primitives).

**Prompts of this stage** (serial steps in section 5.1): `M1-P1` (step 7), `M1-P2` (step 8), `M1-P3` (step 9), `M1-P4` (step 10), `M1-G` (step 11).

### Requirements-to-prompts coverage (M1)

| Requirement | Source | Prompt ID | Prerequisites | Verification | Completion evidence (to be supplied in the report) | Status |
|---|---|---|---|---|---|---|
| CI fitness function rejecting migrations lacking matching RLS | RM M1 §7; ED §8.1 | M1-P1 | M0 gate passed; DR-02 resolutions for migration tool and test runner | Throwaway unprotected-table test | CI failure log | Covered |
| Nullable `deleted_at` column on every table; append-only/immutable write restrictions separately tested | ED §5.1; ADR-032 §2 D2 rule 3 | M1-P1; append-only tests in the table-owning prompt | M0 gate passed; DR-02 resolutions for migration tool and test runner | Catalog check plus attempted UPDATE/DELETE tests on append-only/immutable tables | Query and CI test output | Covered (universal column invariant; no mutation exception) |
| Isolation Bypass Registry opened with zero entries | RM M1 §7; RB; ED §8.1 | M1-P1 | M0 gate passed; DR-02 resolutions for migration tool and test runner | Document inspection | File | Covered (ADR-024 registry reflected in v5/KNOWN-GAPS; R-02) |
| organizations/users/memberships + RLS; is_internal_ops partial unique index reserved | RM M1 §3 | M1-P2 | M1-P1 | RLS tests; index test | Test output | Covered |
| roles/permissions/membership_permissions seeded catalog + default Owner role + RLS | RM M1 §3; RB §32.3 | M1-P2 | M1-P1 | Seed + RLS tests | Query + test output | Covered |
| audit_logs partitioned monthly + RLS | RM M1 §3; ED §5.3 | M1-P3 | M1-P2 | RLS + partition tests | Test output | Covered |
| idempotency_keys with request_hash + RLS | RM M1 §3; TS ADR-018 | M1-P3 | M1-P2 | RLS test | Test output | Covered |
| outbox_events + RLS | RM M1 §3 | M1-P3 | M1-P2 | RLS test | Test output | Covered |
| usage_limits(used, reserved, limit, period) + RLS | RM M1 §3; SQ §16.3 | M1-P3 | M1-P2 | RLS + SQL test | Test output | Covered |
| [SA hook] seed analytics.view_cross_org only; no finance/config keys | A33 §1.2, §4; A32 §3, §11 M1 | M1-P4 | M1-P2, M1-P3; owner resolution of DR-04 for any read policy | Catalog test | Query output | Covered (interpretation of ADR-033 §4 recorded in DR-03/04 context) |
| [SA hook] admin_cost_ledger insert-only, append-only, unique source_event_id, no free text | A32 §2 D2, §4.1, §8; A33 §4 | M1-P4 | M1-P2, M1-P3; owner resolution of DR-04 for any read policy | RLS tests; allow-list check | Test output | Covered |
| Ops cross-org read of admin_* (analytics.view_cross_org) | A32 §9; A33 §4, §8.3 | M1-P4 | M1-P2, M1-P3; owner resolution of DR-04 for any read policy | — | — | BLOCKED: DR-04 |

### M1-P1 — Migration pipeline, RLS test harness and RLS CI gate

*Position: prompt 1 of 4 in M1. Prerequisites: M0 gate passed; DR-02 resolutions for migration tool and test runner.*

````markdown
# PROMPT M1-P1 — Migration pipeline, RLS test harness and RLS CI gate

## A. Identity and objective
- Prompt ID: **M1-P1**  |  Official stage: **M1 — Database & RLS Foundation**  |  Position in stage: 1 of 4  |  Serial step: 7 of 87 (manual section 5)
- Objective: Create the migration pipeline and the CI fitness function that rejects any migration lacking a matching RLS policy, plus the reusable cross-tenant RLS test harness every later table will use.
- Intended outcome: Migrations run on Dev/Staging; CI fails on a deliberately unprotected table; a reusable RLS test helper exists; the Isolation Bypass Registry document exists with zero entries.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M1 §2, §7, §8
- `00-CORE/Engineering-Document-v5.md` — §5.1, §8.1, ADR-006 (§27), §26 Architecture Fitness Functions
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.2 (order mandatory; RLS in the same commit; CI gate before real data)
- `02-TESTING/Testing-Strategy.md` — §22 consolidated table (RLS-test and database-test rows)

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M0 complete: environments, CI scaffold, secrets.
- `DOCS_ROOT/_meta/OWNER-DECISIONS.md` contains the owner's migration-tool and test-runner choices; if blank STOP (BLOCKED: DR-02).

## E. Implementation instructions (ordered)
1. Set up the migration tooling chosen by the owner, with migrations stored in the repository and applied to Dev and Staging through CI/CD. Migrations must be forward-compatible (Expand/Contract); do not write down-migrations (ADR-016).
2. Implement the CI fitness function 'every table must have RLS enabled and at least one policy in the same migration commit'. Implement by inspecting the migration SQL and/or catalog after applying to a scratch database: fail if any table in the schema lacks `ENABLE ROW LEVEL SECURITY` or a policy.
3. Add a catalog check that every table has a nullable `deleted_at` column (ED §5.1 mandatory principle). Do not infer a universal SQL type from §5.1 alone; follow an authoritative per-table type where explicitly defined. There is no allow-list and no exemption: append-only and never-overwritten tables (`admin_*`, prompt versions, `question_versions`, `style_profiles`) carry the column too. The database-level append-only enforcement of `admin_*` (no UPDATE/DELETE by any role, including setting `deleted_at`) is tested when `admin_*` tables are introduced in M1-P4; the never-overwrite behavior of versioned rows is tested where those tables are created. Having the column does not make a table soft-deletable or mutable.
4. Create a reusable RLS test harness: helpers to create two tenants (organizations A and B) with users, to open a database session as a tenant user, and to assert that cross-tenant SELECT/INSERT/UPDATE/DELETE attempts are rejected. Later prompts add each table to a registry the harness iterates, so a table not added to the registry fails CI.
5. Create `docs/security/ISOLATION-BYPASS-REGISTRY.md` as a living document with zero entries and the two permitted entry *types* named (Type 1 Service Role confined to `queue-consumer`, registered in M3; Type 2 permission-conditional RLS on billing tables, registered in M10). State that no third entry may be added without a new ADR.
6. Add the CI Service-Role scan skeleton (fails if the Service Role variable is referenced in any file other than a file explicitly named `queue-consumer`); it passes vacuously now and is extended in M3.
7. Prove the gate: add a throwaway migration creating a table without a policy on a branch; CI must fail; discard it.

## F. Explicit exclusions (do NOT implement in this prompt)
- Any real table (M1-P2/P3).
- Domain code or route handlers.
- Registering any registry entry (M3/M10).

## G. Security and architecture constraints (apply all)
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Migrations are forward-compatible.** Every migration must work with the previous application version still running (Expand/Contract). No automatic down-migration is assumed anywhere; a broken migration is fixed forward (§26, ADR-016).
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Deliberately unprotected table → CI fails; protected table → CI passes.
- Harness self-test: a table with an intentionally wrong policy is detected by the cross-tenant assertions.
- `deleted_at` catalog check: a scratch table without the column fails CI; with the column passes.
- Service-Role scan passes on the clean tree and fails on a test reference in a non-`queue-consumer` file.

## I. Definition of Done (all must be observable and true)
- Migrations apply cleanly on Dev and Staging via CI.
- CI rejects a migration lacking RLS (demonstrated) and a table lacking the `deleted_at` column (no exemptions exist).
- A reusable cross-tenant RLS harness exists and a table not registered in it fails CI.
- The Isolation Bypass Registry document exists with zero entries.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M1-P1. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M1-P2 — Identity, RBAC catalog and organization tables with RLS and seeds

*Position: prompt 2 of 4 in M1. Prerequisites: M1-P1.*

````markdown
# PROMPT M1-P2 — Identity, RBAC catalog and organization tables with RLS and seeds

## A. Identity and objective
- Prompt ID: **M1-P2**  |  Official stage: **M1 — Database & RLS Foundation**  |  Position in stage: 2 of 4  |  Serial step: 8 of 87 (manual section 5)
- Objective: Create `organizations`, `users`, `memberships`, `roles`, `permissions`, `membership_permissions` with their RLS and the seeded permission catalog and default `Owner` role.
- Intended outcome: Identity and RBAC schema exists with enforced RLS, seeded catalog, and RLS tests green; `organizations.is_internal_ops` and its reserved partial unique index exist but are unpopulated.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M1 §3 first four bullets
- `00-CORE/Engineering-Document-v5.md` — §5.2 entity table (organizations, users, roles/permissions), §8.1, §14.1, §14.2, §28.3, §28.5
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.2 rows 2; §32.3 `roles`/`permissions` seed
- `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — §3 permission model and §11 M1 hook; ADR-033 §4

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M1-P1 gates exist and pass.
- Supabase Auth is the identity provider (users table links to it); no application auth code is written here.

## E. Implementation instructions (ordered)
1. Migration for `organizations`: id, name, `plan_code text default 'PERSONAL'` (plain text, FK added in M9), `is_personal bool`, `is_internal_ops bool default false`, timestamps, `deleted_at`. Add the **partial unique index** reserved for the single internal-ops organization (`UNIQUE` on a constant expression `WHERE is_internal_ops`) now; it is populated and activated in M10 (§36.1 per roadmap). Do not populate it.
2. Migrations for `users` and `memberships` (membership carries the role; a Membership cannot exist without an Organization — §14.2).
3. Migrations for `roles`, `permissions`, `membership_permissions`. Seed a fixed permission-key catalog containing at least `course.create`, `material.upload`, `question.approve` and the other keys the roadmap/runbook name (§32.3), and one default role `Owner` holding every academic permission within its own organization. Dynamic RBAC is built on this catalog, not instead of it. Do **not** seed billing cross-org permissions here (M10); see the SA hook prompt for the single additional key.
4. RLS policy in each migration commit: tenant isolation by `organization_id` (users via membership). No cross-tenant read for any role.
5. Register each table in the RLS harness and write the RLS tests (cross-tenant read/insert/update/delete rejected) for every table above.
6. Verify the partial unique index rejects a second `is_internal_ops=true` row (insert test inside a transaction that is rolled back).

## F. Explicit exclusions (do NOT implement in this prompt)
- Auth wiring and first-login organization creation (M2).
- Billing permissions and the ops-organization population (M10).
- `audit_logs`, `idempotency_keys`, `outbox_events`, `usage_limits` (M1-P3).
- `plans`/`capability_registry` (M9).

## G. Security and architecture constraints (apply all)
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Migrations are forward-compatible.** Every migration must work with the previous application version still running (Expand/Contract). No automatic down-migration is assumed anywhere; a broken migration is fixed forward (§26, ADR-016).
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.
- **MVP scope.** Only the Personal Plan is active (Engineering Document §28). Dormant, future and rejected capabilities get at most the schema/interface scaffolding the roadmap names for the current milestone, never a working feature. The Question Marketplace is *rejected*: no table, route, module or UI, not even scaffolding. There are no students in the system (§15.1).

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- RLS tests for organizations, users, memberships, roles, permissions, membership_permissions: cross-tenant read and write rejected.
- Seed test: `Owner` role exists and holds the catalog; catalog keys listed above exist.
- Partial unique index test for `is_internal_ops`.
- CI gate from M1-P1 passes on these migrations.

## I. Definition of Done (all must be observable and true)
- All six tables exist with RLS enforced and policies in the same commits.
- Permission catalog and `Owner` role are seeded.
- `is_internal_ops` and its partial unique index exist, unpopulated.
- RLS tests green in CI; zero unprotected tables.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M1-P2. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M1-P3 — Audit log, idempotency, outbox and usage-limit tables

*Position: prompt 3 of 4 in M1. Prerequisites: M1-P2.*

````markdown
# PROMPT M1-P3 — Audit log, idempotency, outbox and usage-limit tables

## A. Identity and objective
- Prompt ID: **M1-P3**  |  Official stage: **M1 — Database & RLS Foundation**  |  Position in stage: 3 of 4  |  Serial step: 9 of 87 (manual section 5)
- Objective: Create the reliability primitives: partitioned `audit_logs`, `idempotency_keys` (with `request_hash`), `outbox_events` and `usage_limits` (with `reserved`), each with RLS in the same commit.
- Intended outcome: Four tables with RLS and tests; `audit_logs` partitioned monthly from day one.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M1 §3 last four bullets
- `00-CORE/Engineering-Document-v5.md` — §5.1, §5.3 (monthly partitioning of audit_logs and prompt_history; composite indexes on organization_id), §4.7, §4.4
- `00-CORE/appendices/Sequence-Diagrams.md` — 'الأثر على بقية الوثيقة' rows: idempotency_keys, usage_limits.reserved, outbox_events; §16.3 reserve-then-confirm
- `02-TESTING/Testing-Strategy.md` — ADR-018 (request_hash)
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.2 rows 8, 10, 12

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M1-P2 complete and passing.

## E. Implementation instructions (ordered)
1. `audit_logs`: partitioned by month from the first migration (§5.3); columns for actor, action, target, before/after summary, organization, timestamp. RLS: tenants read only their own organization's academic events; no tenant can read another's. (The Ops billing-only read exception is added in M10, not here.)
2. `idempotency_keys`: key, `response_payload`, `request_hash` (ADR-018), `expires_at` (24 h TTL by default per §4.7), organization scope; unique key per organization. RLS.
3. `outbox_events`: event type, payload, status, attempts, available-at, organization. RLS. (The relay is built in M3.)
4. `usage_limits`: `used`, `reserved`, `limit`, `period` (reserve-then-confirm pattern, §16.3 redesign), organization scope. RLS. Seed rows are NOT created here; the Runbook §32.3 seed belongs to the seeding step later and must come from the documented values only.
5. Add composite indexes on `organization_id` combined with the common filter columns (§5.3).
6. Every table above carries a nullable `deleted_at` column (ED §5.1). `idempotency_keys` expires logically through `expires_at` (lookups ignore expired keys) and `outbox_events` is relayed by status. Do not implement physical purge/cleanup jobs or retention periods: no authoritative source defines them. A table carrying `deleted_at` is not thereby soft-deletable or mutable.
7. Register all four tables in the RLS harness and write RLS tests; add a test that `audit_logs` rows land in the correct monthly partition and that inserting a month with no partition either routes correctly or fails explicitly (document the behavior).

## F. Explicit exclusions (do NOT implement in this prompt)
- Relay job and event consumers (M3).
- Seeding `usage_limits` values (documented seed: Runbook §32.3, applied when the owner approves seeding).
- Any billing tables (M10) or the Ops audit read exception.

## G. Security and architecture constraints (apply all)
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Migrations are forward-compatible.** Every migration must work with the previous application version still running (Expand/Contract). No automatic down-migration is assumed anywhere; a broken migration is fixed forward (§26, ADR-016).
- **Idempotency and reliability.** Every POST that creates a resource or deducts credit requires an `Idempotency-Key` header (UUID); the first result is stored for 24 hours in `idempotency_keys` together with `request_hash`; the same key with a different body returns 422 `Idempotency-Key Conflict`, and the same key with the same body returns the stored result without re-execution (§4.7, ADR-018). Job creation uses the Outbox pattern (`outbox_events` inserted in the same transaction as the business row, relayed by pg_cron) so that no job is silently lost (Sequence-Diagrams §16.1).
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- RLS tests on all four tables.
- Partition routing test for `audit_logs`.
- `idempotency_keys` unique-key and `request_hash` column tests.
- `usage_limits` constraint test: `used` and `reserved` non-negative; arithmetic atomic update SQL from §16.3 executes correctly on a scratch row (single statement `UPDATE … SET reserved=reserved+1 WHERE used+reserved<limit`).

## I. Definition of Done (all must be observable and true)
- All four tables exist with RLS in the same commits; audit_logs is partitioned monthly.
- RLS tests and CI gate green.
- The atomic reserve statement is verified at SQL level (application endpoint comes in M6).

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M1-P3. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M1-P4 — [SA hook] New permission key and admin cost-ledger projection table

*Position: prompt 4 of 4 in M1. Prerequisites: M1-P2, M1-P3; owner resolution of DR-04 for any read policy.*

````markdown
# PROMPT M1-P4 — [SA hook] New permission key and admin cost-ledger projection table

## A. Identity and objective
- Prompt ID: **M1-P4**  |  Official stage: **M1 — Database & RLS Foundation (ADR-032 §11 hook)**  |  Position in stage: 4 of 4  |  Serial step: 10 of 87 (manual section 5)
- Objective: Install the ADR-032 §11 M1 hook within the ADR-033 narrowing: seed only the permission `analytics.view_cross_org`, and create the single P0 projection table `admin_cost_ledger` with insert-only tenant RLS and tests. No cross-organization read policy is written here.
- Intended outcome: `analytics.view_cross_org` exists in the catalog (granted to no one); `admin_cost_ledger` exists, append-only, insert-only from a tenant-scoped connection, with no tenant SELECT; RLS tests prove it.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — §2 D2 rules 1–4; §3; §4.1 `admin_cost_ledger` columns; §8 SA-2…SA-4; §11 M1 hook
- `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` — §4 (permissions used in P0; `source_event_id` unique; projection columns limited; no free text); §1.2 (finance.manage/config.manage_global excluded)
- `05-GLOSSARY/Terminology.md` — Admin Read Model; Cost Ledger; Price Snapshot

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M1-P2/P3 complete.
- The projection writes use the tenant-scoped connection pattern that `queue-consumer` will establish in M3; this prompt creates only the table and policies.

## E. Implementation instructions (ordered)
1. Add `analytics.view_cross_org` to the permission catalog. Do **not** add `finance.manage` or `config.manage_global`: their features are out of MVP scope (ADR-033 §1.2/§4). Do not grant the new key to anyone.
2. Create `admin_cost_ledger` exactly with the ADR-032 §4.1 columns: `organization_id`, `purpose` (enum: `generation`, `style_profile`, `embedding`, `classification`), `provider`, `model_id`, `tier`, `outcome` (`success`/`failure`), `input_tokens`, `output_tokens`, `cache_write_tokens`, `cache_read_tokens`, `pricing_id`, `cost_usd numeric(12,6)`, `occurred_at`, `source_event_id` **UNIQUE**, `reversal_of`, plus a nullable `deleted_at` required by ED §5.1 which, because the table is append-only (ADR-032 D2 rule 3, SA-4), no role may ever write (this satisfies ED §5.1 and ADR-032 D2 rule 3 together; the type-based column allow-list accepts a `deleted_at timestamptz`). Only identifiers, enums, numbers and timestamps: no free text, no academic content, no file names (SA-3). `pricing_id` references `ai_model_pricing`, which is created in M4-P4; create the column now as a plain uuid and add the FK in M4-P4 (Expand).
3. Policies: INSERT only, `WITH CHECK (organization_id = current tenant)`; **no** SELECT policy for tenants; no UPDATE/DELETE policy and, additionally, a trigger or privilege revocation that makes the table append-only (correction by a reversal row via `reversal_of`, SA-4).
4. Do NOT create `admin_funnel_events`, `platform_expenses` or `provider_invoices` (funnel, expenses and provider invoices are outside the MVP — ADR-033 §1.2).
5. Do NOT create a read policy for Ops/`analytics.view_cross_org` on this table. Whether such a policy is permitted is Decision Register DR-04; check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` for an owner resolution and, if absent, record the read path as BLOCKED.
6. Register the table in the RLS harness. Tests: a tenant connection inserts a row for its own organization (succeeds), inserts a row for another organization (fails), selects (fails); an ordinary professor cannot read any row; UPDATE/DELETE fail for every role, including an attempt to set `deleted_at`; duplicate `source_event_id` fails.
7. Add the CI check from ADR-032 §8 item 3: the `admin_*` schema must match an allow-list of columns (no free-text column types).

## F. Explicit exclusions (do NOT implement in this prompt)
- Any cross-organization SELECT policy (DR-04).
- The event handler that writes the ledger (M4-P4) and any admin UI.
- `ai_model_pricing` table (M4-P4).
- Granting the new permission to any membership.

## G. Security and architecture constraints (apply all)
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **SuperAdmin invariants (ADR-032 §8 SA-1…SA-12, narrowed by ADR-033).** Data-access contract: `apps/admin` has no Service Role and no elevated DB connection string; it imports no `courses`/`exams`/`instructor-intelligence` module; it reads no academic tenant table (courses, materials, embeddings, questions, style profiles, `ai_usage`, `edit_observations`, `candidate_preferences`, Golden Dataset). Its ONLY cross-organization access today is the closed Type-2 exception registered in M10: the tables `subscriptions`, `payments` and `audit_logs`, through `fn_is_billing_ops`, where reads require `billing.view_cross_org`, writes require `billing.manage_cross_org` (two separate permissions, never combined), membership of the singleton `is_internal_ops` organization, and active 2FA; `audit_logs` is readable only for the explicit billing-related `action` allow-list. Global non-tenant configuration tables (`plans`, `plan_prices`, `ai_model_pricing`, read-only `capability_registry`) are not tenant data and need no exception. Cross-organization reads of `payment_proofs` and `admin_*`, any policy based on `analytics.view_cross_org`, and any dedicated projection-writer identity remain BLOCKED by DR-04 until an authoritative security decision permits them (ADR-033 §4, §8.3); never add a new Service-Role path, a new DB role, a `SECURITY DEFINER` aggregate function, or an RLS bypass to make an admin feature work. Every `/admin/*` route passes `requirePermission`; every write also passes `requireAAL2` (recent MFA step-up) and writes an `audit_logs` row with actor, action and before/after inside the same transaction. No free text and no receipt content ever reaches any AI call. Fail closed: any error or missing permission yields 404/403 with no detail. Hiding a navigation item is not authorization; the server checks every request.
- **ADR-033 scope limit.** The MVP admin surface is exactly: overview, payment-proof queue and review, subscriptions/payments (limited commands), recorded-AI-cost totals, and a billing-only audit view. Out of scope: plan/price/limit editing UI, expenses, provider invoices, 'net profit', team management, organization directory, funnel/retention, CSV export, advanced cost explorer, capabilities screen, operational health screen, electronic payment gateway, automatic refunds, OCR/LLM on receipts, impersonation. The UI must never use the phrase 'net profit'; the three permitted figures are 'Confirmed cash revenue', 'Recorded AI cost', and 'Revenue after recorded AI cost' with the fixed note that the last one does not deduct fixed expenses, fees, taxes or unrecorded adjustments.
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.
- **Migrations are forward-compatible.** Every migration must work with the previous application version still running (Expand/Contract). No automatic down-migration is assumed anywhere; a broken migration is fixed forward (§26, ADR-016).

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Insert-only tests described in step 6.
- Append-only test: UPDATE and DELETE rejected for all roles including a billing-ops test role.
- Column allow-list CI check passes and fails when a `text` free-form column is added in a scratch branch.
- Catalog test: `analytics.view_cross_org` exists and is held by no membership.

## I. Definition of Done (all must be observable and true)
- `analytics.view_cross_org` seeded and ungranted; `finance.manage`/`config.manage_global` absent.
- `admin_cost_ledger` exists with exact columns, insert-only tenant policy, append-only enforcement, unique `source_event_id`.
- No funnel/expense/provider-invoice table exists.
- RLS tests and the allow-list check are green; the read path is recorded as BLOCKED (DR-04) unless the owner resolution exists.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.
- If you conclude that a distinct narrow database role is needed to write projections, STOP (DR-04): ADR-033 §4 forbids a new Service-Role path and requires reusing the `queue-consumer` tenant-scoped connection.

## Execution boundary
Execute only prompt M1-P4. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M1-G — M1 completion gate

````markdown
# PROMPT M1-G — M1 completion gate

## A. Identity and objective
- Prompt ID: **M1-G**  |  Stage: **M1 — Database & RLS Foundation** exit gate  |  Serial step: 11 of 87 (manual section 5)
- Objective: verify, against the complete source-defined scope, that M1 — Database & RLS Foundation is finished, integrated and safe. This is a verification-only prompt.

## B. Role and boundaries
You are the verifier. Do **not** implement features and do not fix defects here; a defect makes the affected requirement `FAIL` and names the prompt that must be re-run. You may run tests, queries and scans and add verification-only test files if a required test is missing from the repository. Do not weaken, skip or delete any test.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

- `03-PRODUCT/MVP-Roadmap.md` — M1 §8, §10
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.2 CI gate table
- `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — §11 M1 hook
- `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` — §4

## D. Preconditions
- M1-P1…M1-P4 report DoD PASS or documented BLOCKED.

## E. Verification procedure (ordered)
1. List every table in the schema from the catalog; confirm each has RLS enabled and ≥1 policy.
2. Run the full RLS harness; confirm every table is registered and all cross-tenant attempts are rejected.
3. Run the CI migration gate against a throwaway unprotected table and confirm failure.
4. Confirm `audit_logs` is monthly partitioned; `idempotency_keys` has `request_hash`; `usage_limits` has `reserved`.
5. Confirm the Isolation Bypass Registry document has zero entries and the Service-Role scan passes.
6. Confirm no `admin_funnel_events`, `platform_expenses`, `provider_invoices` table exists and `finance.manage`/`config.manage_global` are not seeded.
7. Confirm DR-04 status and that no cross-org read policy exists on `admin_cost_ledger` unless the owner resolution is recorded.

## F. Explicit exclusions
- No new features, no scope expansion, no work belonging to a later stage, no edits to documentation under `DOCS_ROOT`.

## G. Constraints to re-verify
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **SuperAdmin invariants (ADR-032 §8 SA-1…SA-12, narrowed by ADR-033).** Data-access contract: `apps/admin` has no Service Role and no elevated DB connection string; it imports no `courses`/`exams`/`instructor-intelligence` module; it reads no academic tenant table (courses, materials, embeddings, questions, style profiles, `ai_usage`, `edit_observations`, `candidate_preferences`, Golden Dataset). Its ONLY cross-organization access today is the closed Type-2 exception registered in M10: the tables `subscriptions`, `payments` and `audit_logs`, through `fn_is_billing_ops`, where reads require `billing.view_cross_org`, writes require `billing.manage_cross_org` (two separate permissions, never combined), membership of the singleton `is_internal_ops` organization, and active 2FA; `audit_logs` is readable only for the explicit billing-related `action` allow-list. Global non-tenant configuration tables (`plans`, `plan_prices`, `ai_model_pricing`, read-only `capability_registry`) are not tenant data and need no exception. Cross-organization reads of `payment_proofs` and `admin_*`, any policy based on `analytics.view_cross_org`, and any dedicated projection-writer identity remain BLOCKED by DR-04 until an authoritative security decision permits them (ADR-033 §4, §8.3); never add a new Service-Role path, a new DB role, a `SECURITY DEFINER` aggregate function, or an RLS bypass to make an admin feature work. Every `/admin/*` route passes `requirePermission`; every write also passes `requireAAL2` (recent MFA step-up) and writes an `audit_logs` row with actor, action and before/after inside the same transaction. No free text and no receipt content ever reaches any AI call. Fail closed: any error or missing permission yields 404/403 with no detail. Hiding a navigation item is not authorization; the server checks every request.
- **ADR-033 scope limit.** The MVP admin surface is exactly: overview, payment-proof queue and review, subscriptions/payments (limited commands), recorded-AI-cost totals, and a billing-only audit view. Out of scope: plan/price/limit editing UI, expenses, provider invoices, 'net profit', team management, organization directory, funnel/retention, CSV export, advanced cost explorer, capabilities screen, operational health screen, electronic payment gateway, automatic refunds, OCR/LLM on receipts, impersonation. The UI must never use the phrase 'net profit'; the three permitted figures are 'Confirmed cash revenue', 'Recorded AI cost', and 'Revenue after recorded AI cost' with the fixed note that the last one does not deduct fixed expenses, fees, taxes or unrecorded adjustments.

## H. Required checks
- RLS suite, CI migration gate, schema catalog query, Service-Role scan.

## I. Pass criteria
- All tables above exist with enforced RLS; CI runs RLS tests on every migration and fails on any gap; zero unprotected tables (Roadmap M1 DoD).
- Registry document shows zero entries.

## J. Required completion report (milestone completion report)
Produce a table with one row per requirement in the stage's coverage table (requirement, source, prompt ID, verification actually performed, evidence such as command output/query result/test name, status). Use exactly these statuses: `PASS` (all required scope and exit criteria satisfied, supported by evidence), `FAIL` (required implementation or verification incomplete or failing), `BLOCKED` (an authoritative decision or prerequisite is missing; cite the Decision Register entry). Then give the overall stage status. Do not declare `PASS` while any required item is incomplete unless the sources explicitly allow it to remain unresolved.

## K. Stop conditions
Stop and report if verification would require an undocumented decision, an unauthorized security exception, or a change of scope. Never infer a pass from the existence of files.

## Execution boundary
Execute only M1-G. A new stage must not begin until this gate passes and the owner authorizes it. After the report, stop.
````
