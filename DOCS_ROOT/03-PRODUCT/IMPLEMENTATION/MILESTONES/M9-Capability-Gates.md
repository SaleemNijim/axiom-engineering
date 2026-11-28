## M9 — Capability Gate Infrastructure

**Objective.** Put the evolutionary-architecture safety net in place: fail-closed capability gating (Roadmap M9; §28.4–§28.9; ADR-010, ADR-026).

**Dependencies.** Prerequisites: M1, M2. Enables: M10, M12, Track PL.

**Prompts of this stage** (serial steps in section 5.1): `M9-P1` (step 48), `M9-P2` (step 49), `M9-G` (step 50).

### Requirements-to-prompts coverage (M9)

| Requirement | Source | Prompt ID | Prerequisites | Verification | Completion evidence (to be supplied in the report) | Status |
|---|---|---|---|---|---|---|
| plans (single PERSONAL row; grace_period_days; preference_thresholds null) + FK from organizations | RM M9 §3; ED §28.4; TS ADR-020 | M9-P1 | M8 gate passed; DR-11 resolution for capability keys | Schema tests | Test output | Covered |
| capability_registry NOT NULL status CHECK no default; seeded rows with correct statuses incl. 4 ADR-031 rows and manual_payment_proof | RM M9 §3; ED §38.7; A32 §4.2 | M9-P1 | M8 gate passed; DR-11 resolution for capability keys | Seed test | Query output | Covered for schema; production seed BLOCKED: DR-11 |
| requireCapability fail-closed (404), no caching, dual check | RM M9 §4, §8; ED §28.4 | M9-P1 | M8 gate passed; DR-11 resolution for capability keys | Failure-mode tests | Test output | Covered |
| Capability Gate Tests and Capability Absence Check in CI | RM M9 §7; ED §28.7 | M9-P1 | M8 gate passed; DR-11 resolution for capability keys | CI runs | CI log | Covered |
| No UI entry point for dormant/future capability (§28.8); 404 across all roles | ED §28.8; RM M9 §5, §7 | M9-P2 | M9-P1 | Matrix + scan | Test output | Covered |

### M9-P1 — plans and capability_registry tables, seed and requireCapability middleware

*Position: prompt 1 of 2 in M9. Prerequisites: M8 gate passed; DR-11 resolution for capability keys.*

````markdown
# PROMPT M9-P1 — plans and capability_registry tables, seed and requireCapability middleware

## A. Identity and objective
- Prompt ID: **M9-P1**  |  Official stage: **M9 — Capability Gate Infrastructure**  |  Position in stage: 1 of 2  |  Serial step: 48 of 87 (manual section 5)
- Objective: Create `plans` and `capability_registry` (status NOT NULL with CHECK, no default), seed every ledger row with the correct status, add the FK `organizations.plan_code → plans.code`, and implement the fail-closed `requireCapability(key)` middleware wired ahead of rate limiting, plus the CI absence and gate tests.
- Intended outcome: Every capability in the ledger has exactly one registry row with its correct status; the gate fails closed under every simulated failure; CI blocks any route for a future/rejected key.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M9 §3, §4, §7, §8, §10
- `00-CORE/Engineering-Document-v5.md` — §28.1–§28.9 (ledger table in §28.2; `plans(code,is_active,config jsonb)`; `capability_registry(key, display_name_ar, status ∈ {active,dormant,future,rejected}, min_plan_code, depends_on_tables, activation_note)`; 404 not 403), ADR-010/011, §38.7 (four preference-learning rows), §28.4 `preference_thresholds` null values
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.3 `plans` and `capability_registry` seeds (Marketplace `rejected` from the first insert; ADR-013 row; four ADR-031 rows)
- `02-TESTING/Testing-Strategy.md` — §22.1 row 'Capability Gate — electronic payment gateway (ADR-017)', ADR-026 note
- `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — §4.2 (`manual_payment_proof` row `active` or the route is refused 404), §11 M9 hook

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M8 gate passed.
- DR-11: the ledger defines no machine keys and no attributes for the ADR-013 and ADR-017 rows. Check `DOCS_ROOT/_meta/OWNER-DECISIONS.md`. If the owner has not supplied key naming and row attributes, build the schema, middleware and tests with test fixtures and mark the production seed BLOCKED (DR-11); do not invent keys.

## E. Implementation instructions (ordered)
1. Create `plans` (code, `is_active`, `config jsonb`): exactly one active row `PERSONAL`; `config` includes `grace_period_days` (14 per ADR-020) and `preference_thresholds: {min_evidence_count: null, min_confidence: null, expiry_days: null}` (ADR-031 item 8: values null). Add the FK `organizations.plan_code → plans.code` as a non-breaking addition over the M2 text column.
2. Create `capability_registry`: `status NOT NULL` with `CHECK (status IN ('active','dormant','future','rejected'))` and **no default** (ADR-026); other columns per §28.4; RLS in the same commit (reads by the application; no tenant write).
3. Seed (subject to DR-11) one row per capability in the §28.2 ledger plus the ADR-013 intra-organization question-bank-sharing row (dormant), the ADR-017 electronic-payment-gateway row (dormant), the four ADR-031 rows (evidence capture `active`; preference-aware generation `dormant`; Critic loop `future`; DPO/fine-tuning `future`) and the ADR-032 row `manual_payment_proof` with status `active`. Marketplace is `rejected` in the very first seed insert (Runbook §32.3).
4. Implement `requireCapability(key)` once, wired ahead of rate limiting in the §15.3 order. **Fail closed**: any exception, timeout, or missing registry row is treated identically to `dormant` → HTTP 404 (never 403, never a silent `active`), RFC 7807 body with no stack trace. Do **not** cache registry reads (deferred until a real need and a new ADR). A key is allowed only when `status='active'` **and** the organization's plan satisfies `min_plan_code` (dual check).
5. Add a dormant route stub for each dormant capability that exists in the ledger only where the sources require a route (e.g., the electronic payment path `POST /subscriptions`): it returns 404 via the gate for every role; mark dormant routes in internal OpenAPI with `x-capability-status: dormant`; future/rejected capabilities have no route and no OpenAPI entry (§28.8).
6. CI: Capability Gate Tests (every dormant key → 404 across every role) and Capability Absence Check (no route exists for any `future`/`rejected` key) on every commit.
7. The `PaymentProvider` interface may be declared only as an unimplemented interface (§9.3); no adapter implementation.

## F. Explicit exclusions (do NOT implement in this prompt)
- Any dormant capability's schema or UI (§28.5 allows only the listed extension points).
- Caching of registry reads.
- Webhook handler (DR-09).
- Billing tables (M10).

## G. Security and architecture constraints (apply all)
- **Capability gate (from M9).** Dormant capabilities return HTTP 404 (never 403) through `requireCapability(key)`; future and rejected capabilities have no route at all; no UI entry point references an inactive capability (§28.4, §28.8, ADR-026 fail-closed: any error, timeout or missing registry row behaves as `dormant`).
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **Migrations are forward-compatible.** Every migration must work with the previous application version still running (Expand/Contract). No automatic down-migration is assumed anywhere; a broken migration is fixed forward (§26, ADR-016).
- **MVP scope.** Only the Personal Plan is active (Engineering Document §28). Dormant, future and rejected capabilities get at most the schema/interface scaffolding the roadmap names for the current milestone, never a working feature. The Question Marketplace is *rejected*: no table, route, module or UI, not even scaffolding. There are no students in the system (§15.1).
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Known dormant key with a registry row → 404.
- Registry row missing for a code-referenced key → 404 (fail-closed, not 500).
- Simulated database read failure during the gate check → 404, no stack trace leaked.
- `active` status without satisfying `min_plan_code` → still 404 (dual check).
- Marketplace row `rejected` and absent from routes; Capability Absence Check fails when a test route for a `future` key is added.
- Seed completeness test: each ledger capability has exactly one row with the expected status (subject to DR-11).
- `plans` has one active row `PERSONAL`; FK in place.

## I. Definition of Done (all must be observable and true)
- Every capability in the ledger has exactly one registry row with the correct status (DR-11 permitting); the gate demonstrably fails closed under every simulated failure; CI blocks any PR adding a route for a future/rejected key.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M9-P1. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M9-P2 — Capability gate integration audit across existing routes

*Position: prompt 2 of 2 in M9. Prerequisites: M9-P1.*

````markdown
# PROMPT M9-P2 — Capability gate integration audit across existing routes

## A. Identity and objective
- Prompt ID: **M9-P2**  |  Official stage: **M9 — Capability Gate Infrastructure**  |  Position in stage: 2 of 2  |  Serial step: 49 of 87 (manual section 5)
- Objective: Verify and wire the gate into the API pipeline so no dormant capability is reachable and no UI entry exists; confirm role matrix behavior.
- Intended outcome: A role × dormant-capability matrix test proving 404 for every role; a frontend scan proving no entry point to inactive capabilities.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `00-CORE/Engineering-Document-v5.md` — §28.8, §15.3
- `03-PRODUCT/MVP-Roadmap.md` — M9 §5, §7
- `02-TESTING/Testing-Strategy.md` — §22 consolidated table (capability-gate and capability-absence rows)

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M9-P1 complete.

## E. Implementation instructions (ordered)
1. Enumerate all roles/memberships that exist and every dormant registry key; generate a matrix test calling each dormant route as each role and as an anonymous caller: all 404.
2. Confirm the gate precedes the rate limiter in the middleware chain by test.
3. Scan the frontend for any link, menu or component referencing a dormant/future/rejected capability; the scan must be a CI check.
4. Confirm OpenAPI output marks dormant routes and omits future/rejected.

## F. Explicit exclusions (do NOT implement in this prompt)
- Adding any capability UI.
- New capabilities.

## G. Security and architecture constraints (apply all)
- **Capability gate (from M9).** Dormant capabilities return HTTP 404 (never 403) through `requireCapability(key)`; future and rejected capabilities have no route at all; no UI entry point references an inactive capability (§28.4, §28.8, ADR-026 fail-closed: any error, timeout or missing registry row behaves as `dormant`).
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **MVP scope.** Only the Personal Plan is active (Engineering Document §28). Dormant, future and rejected capabilities get at most the schema/interface scaffolding the roadmap names for the current milestone, never a working feature. The Question Marketplace is *rejected*: no table, route, module or UI, not even scaffolding. There are no students in the system (§15.1).
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Role × dormant-key matrix → all 404.
- Middleware-order test.
- Frontend capability-entry scan (positive and negative).
- OpenAPI check for `x-capability-status`.

## I. Definition of Done (all must be observable and true)
- Every dormant key returns 404 across every role; no UI entry point exists; CI enforces both.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M9-P2. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M9-G — M9 completion gate

````markdown
# PROMPT M9-G — M9 completion gate

## A. Identity and objective
- Prompt ID: **M9-G**  |  Stage: **M9 — Capability Gate Infrastructure** exit gate  |  Serial step: 50 of 87 (manual section 5)
- Objective: verify, against the complete source-defined scope, that M9 — Capability Gate Infrastructure is finished, integrated and safe. This is a verification-only prompt.

## B. Role and boundaries
You are the verifier. Do **not** implement features and do not fix defects here; a defect makes the affected requirement `FAIL` and names the prompt that must be re-run. You may run tests, queries and scans and add verification-only test files if a required test is missing from the repository. Do not weaken, skip or delete any test.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

- `03-PRODUCT/MVP-Roadmap.md` — M9 §8, §10
- `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — §11 M9 hook

## D. Preconditions
- M9-P1, M9-P2 report DoD PASS or documented BLOCKED (DR-11).

## E. Verification procedure (ordered)
1. Query `capability_registry` and compare to the ledger source list; confirm one row per capability with the expected status; report any row blocked by DR-11.
2. Run all four fail-closed tests and the role matrix.
3. Run Capability Gate Tests and Absence Check in CI; attempt a PR adding a route for a `future` key and confirm CI blocks it.
4. Confirm `manual_payment_proof` row status and that the electronic gateway row is dormant.
5. Confirm no registry caching exists.

## F. Explicit exclusions
- No new features, no scope expansion, no work belonging to a later stage, no edits to documentation under `DOCS_ROOT`.

## G. Constraints to re-verify
- **Capability gate (from M9).** Dormant capabilities return HTTP 404 (never 403) through `requireCapability(key)`; future and rejected capabilities have no route at all; no UI entry point references an inactive capability (§28.4, §28.8, ADR-026 fail-closed: any error, timeout or missing registry row behaves as `dormant`).
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **MVP scope.** Only the Personal Plan is active (Engineering Document §28). Dormant, future and rejected capabilities get at most the schema/interface scaffolding the roadmap names for the current milestone, never a working feature. The Question Marketplace is *rejected*: no table, route, module or UI, not even scaffolding. There are no students in the system (§15.1).

## H. Required checks
- Registry audit query, fail-closed tests, matrix, CI block test.

## I. Pass criteria
- Every capability in the ledger has exactly one registry row with the correct status; the gate fails closed under every simulated failure mode; CI blocks any PR adding a route for a future/rejected key (Roadmap M9 DoD).

## J. Required completion report (milestone completion report)
Produce a table with one row per requirement in the stage's coverage table (requirement, source, prompt ID, verification actually performed, evidence such as command output/query result/test name, status). Use exactly these statuses: `PASS` (all required scope and exit criteria satisfied, supported by evidence), `FAIL` (required implementation or verification incomplete or failing), `BLOCKED` (an authoritative decision or prerequisite is missing; cite the Decision Register entry). Then give the overall stage status. Do not declare `PASS` while any required item is incomplete unless the sources explicitly allow it to remain unresolved.

## K. Stop conditions
Stop and report if verification would require an undocumented decision, an unauthorized security exception, or a change of scope. Never infer a pass from the existence of files.

## Execution boundary
Execute only M9-G. A new stage must not begin until this gate passes and the owner authorizes it. After the report, stop.
````
