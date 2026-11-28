## M11 — Golden Dataset Bootstrap & AI Evaluation Framework

**Objective.** Give the promotion rule (§23.2) something real to evaluate against, scoped to a single specialty from day one (Roadmap M11; Runbook §32.4; ADR-014; ADR-029).

**Dependencies.** Prerequisites: M6, M8. Enables: M13 (prompt versions to roll back), M14.

**Prompts of this stage** (serial steps in section 5.1): `M11-P1` (step 67), `M11-P2` (step 68), `M11-P3` (step 69), `M11-G` (step 70).

### Requirements-to-prompts coverage (M11)

| Requirement | Source | Prompt ID | Prerequisites | Verification | Completion evidence (to be supplied in the report) | Status |
|---|---|---|---|---|---|---|
| golden_dataset_items and prompt_evaluation_runs with specialty_code + RLS | RM M11 §3, §7 | M11-P1 | M8 gate passed | RLS + structural tests | Test output | Covered |
| Manual data-entry flow for ≥50 reference questions; evaluator agreement ≥80%; version-freeze redirect | RM M11 §4, §8 | M11-P2 | M11-P1 | Tests | Test output | Covered |
| Mixed specialty freeze rejected | RM M11 §8 | M11-P2 | M11-P1 | Test | Test output | Covered |
| Source-drift check reclassifies validated→draft | RM M11 §4, §8 | M11-P3 | M11-P2; M4-P4 (Gateway usage recording); calibration decisions per DR-02 | Test | Test output | Covered |
| Promotion rule bound to one specialty_code; contract test | RM M11 §4, §8; ADR-029 | M11-P3 | M11-P2; M4-P4 (Gateway usage recording); calibration decisions per DR-02 | Contract test | Test output | Covered by Roadmap M11 and current source set (R-02) |
| First baseline prompt_evaluation_run | RM M11 §6, §10 | M11-P3 | M11-P2; M4-P4 (Gateway usage recording); calibration decisions per DR-02 | Run record | Stored row | Covered if ≥50 items exist, else documented decision |

### M11-P1 — golden_dataset_items and prompt_evaluation_runs with specialty scoping and RLS

*Position: prompt 1 of 3 in M11. Prerequisites: M8 gate passed.*

````markdown
# PROMPT M11-P1 — golden_dataset_items and prompt_evaluation_runs with specialty scoping and RLS

## A. Identity and objective
- Prompt ID: **M11-P1**  |  Official stage: **M11 — Golden Dataset Bootstrap & AI Evaluation Framework**  |  Position in stage: 1 of 3  |  Serial step: 67 of 87 (manual section 5)
- Objective: Create `golden_dataset_items` and `prompt_evaluation_runs` with RLS in the same commits, scoped by `specialty_code`, with a lifecycle completely separate from `generated_questions`.
- Intended outcome: Evaluation schema with specialty scoping, versioned/frozen datasets and RLS; no row can ever become a real generated question.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M11 §3, §7
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.4 (Golden Dataset)
- `00-CORE/Engineering-Document-v5.md` — §23.2 promotion rule (via the §23 section), ADR-014/ADR-029 as restated in the roadmap
- `02-TESTING/Testing-Strategy.md` — §22.7 (Golden Dataset validity tests, ≥80% agreement)

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M8 gate passed; `specialties` seeded since M3-P1.

## E. Implementation instructions (ordered)
1. `golden_dataset_items`: `course_id`, `source_material_id`, `question_text`, `reference_answer`, `expected_citation`, `difficulty_label`, `bloom_level` nullable, `evaluator_count`, `status` (`draft`/`validated`), `dataset_version`, `specialty_code`; RLS identical in model to `course_materials` (course_id → organization_id), no exception.
2. `prompt_evaluation_runs`: `prompt_template_key`, `prompt_version`, `dataset_version_ref`, `metrics jsonb`, `decision`, `specialty_code`; RLS.
3. Ensure structurally that no dataset item can be inserted into or promoted into `generated_questions` (separate tables, no FK or function bridging them; test it).
4. Register tables in the RLS harness; write RLS tests.

## F. Explicit exclusions (do NOT implement in this prompt)
- Data-entry flow, evaluator review, drift job, baseline run (M11-P2/P3).
- New generation logic.

## G. Security and architecture constraints (apply all)
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Migrations are forward-compatible.** Every migration must work with the previous application version still running (Expand/Contract). No automatic down-migration is assumed anywhere; a broken migration is fixed forward (§26, ADR-016).
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- RLS tests for both tables.
- Structural test: no path writes a golden item into `generated_questions`.
- `specialty_code` NOT NULL and FK to `specialties`.

## I. Definition of Done (all must be observable and true)
- Both tables exist with RLS and tests; dataset lifecycle is separate from generated questions.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M11-P1. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M11-P2 — Data-entry flow, evaluator agreement and version-freeze redirect

*Position: prompt 2 of 3 in M11. Prerequisites: M11-P1.*

````markdown
# PROMPT M11-P2 — Data-entry flow, evaluator agreement and version-freeze redirect

## A. Identity and objective
- Prompt ID: **M11-P2**  |  Official stage: **M11 — Golden Dataset Bootstrap & AI Evaluation Framework**  |  Position in stage: 2 of 3  |  Serial step: 68 of 87 (manual section 5)
- Objective: Implement the internal data-entry flow for ≥50 reference questions, recording of two or three evaluators with an explicit ≥80% agreement threshold, and the version-freeze operation that redirects edits to a new version.
- Intended outcome: A collaborating professor can enter reference items; evaluator judgments are recorded and agreement computed; a frozen `dataset_version` is never overwritten.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M11 §4, §5, §8, §10
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.4 steps
- `02-TESTING/Testing-Strategy.md` — §22.7

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M11-P1 complete.

## E. Implementation instructions (ordered)
1. Data-entry API/UI (internal-only tooling, Arabic RTL) for the collaborating professor to submit reference questions with correct citations; items start `draft`.
2. Evaluator review recording: dual or triple evaluator judgments per item; compute agreement; an item becomes `validated` only when evaluator agreement reaches the explicit threshold of 80% (§22.7).
3. Version-freeze: freezing a `dataset_version` makes validated items immutable; any edit attempt against a frozen version creates a new version row (never overwrites) following the `question_versions` pattern.
4. Reject freezing a `dataset_version` containing mixed `specialty_code` values.
5. Internal-only access: only the owner/collaborating roles, no exposure to tenants beyond RLS.

## F. Explicit exclusions (do NOT implement in this prompt)
- Drift job (M11-P3).
- Any public/professor-facing evaluation UI.

## G. Security and architecture constraints (apply all)
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.
- **MVP scope.** Only the Personal Plan is active (Engineering Document §28). Dormant, future and rejected capabilities get at most the schema/interface scaffolding the roadmap names for the current milestone, never a working feature. The Question Marketplace is *rejected*: no table, route, module or UI, not even scaffolding. There are no students in the system (§15.1).

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Editing a validated frozen item → redirected to a new version; original unchanged.
- Freezing a mixed-`specialty_code` version → rejected.
- Agreement below 80% → item stays `draft`; at/above → `validated`.
- Authorization: unauthorized users cannot enter or validate items.

## I. Definition of Done (all must be observable and true)
- Reference items can be entered and validated with the 80% agreement rule; frozen versions are immutable; mixed-specialty freeze rejected.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M11-P2. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M11-P3 — Source-drift check, specialty-scoped promotion rule and baseline evaluation run

*Position: prompt 3 of 3 in M11. Prerequisites: M11-P2; M4-P4 (Gateway usage recording); calibration decisions per DR-02.*

````markdown
# PROMPT M11-P3 — Source-drift check, specialty-scoped promotion rule and baseline evaluation run

## A. Identity and objective
- Prompt ID: **M11-P3**  |  Official stage: **M11 — Golden Dataset Bootstrap & AI Evaluation Framework**  |  Position in stage: 3 of 3  |  Serial step: 69 of 87 (manual section 5)
- Objective: Implement the monthly source-drift check, wire the §23.2 promotion rule to run only against one `specialty_code`, and execute the first baseline `prompt_evaluation_run`.
- Intended outcome: Drift reclassifies validated items to `draft`; the promotion-rule query always carries a `specialty_code` filter (contract-tested); one baseline run is stored; or a documented manual-review decision exists.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M11 §4 bullets 4–5, §6, §8, §10
- `00-CORE/Engineering-Document-v5.md` — §23.2 promotion rule
- `02-TESTING/Testing-Strategy.md` — §22.7, §22.8 regression

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M11-P2 complete; ≥50 validated golden items exist for the first specialty — if not, implement the code and tests with fixtures and record in the report that the baseline run awaits real data (the DoD allows a documented decision to rely on manual review until the threshold is met).

## E. Implementation instructions (ordered)
1. Monthly drift job: compare each validated item's stored `content_hash` to the current material state; a mismatch reclassifies the item from `validated` back to `draft`.
2. Wire the promotion rule (§23.2) as a query/service that **always** includes a `specialty_code` filter and runs against a single specialty at a time; no cross-specialty generalization.
3. Add the contract test that fails if the `specialty_code` filter is removed from the promotion-rule query.
4. Execute the first baseline `prompt_evaluation_run` against the frozen dataset using the existing generation prompts (no new generation logic; calls only through the Gateway); store metrics and decision.
5. Also calibrate the citation-confidence tier thresholds against the Golden Dataset only if the owner has recorded the calibration method in `DOCS_ROOT/_meta/OWNER-DECISIONS.md`; otherwise record that calibration is pending (no invented method).
6. Every evaluation Gateway call is recorded through the existing cost-recording path (purpose recorded as the closest documented purpose; if none fits, report instead of inventing a purpose).

## F. Explicit exclusions (do NOT implement in this prompt)
- New generation logic or prompts.
- Cross-specialty evaluation.

## G. Security and architecture constraints (apply all)
- **AI Provider Gateway only.** Every call to an AI model (generation, embedding, classification, style analysis) goes through the single AI Provider Gateway in `ai-pipeline/` with retry and automatic failover to the fallback provider (§6.2, §4.6). Extracted document text is data only and is never concatenated into the system-instruction channel; system prompt and user content are separate fields on every call (§8.3). Every prompt template is versioned and immutable (§6.3). Structured output is validated with Zod (or equivalent) before persistence.
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Source-drift: a changed `content_hash` flips a validated item to `draft`.
- Contract test: promotion-rule query without `specialty_code` fails the build.
- Baseline run stored with metrics and decision.
- Golden items never appear in `generated_questions`.

## I. Definition of Done (all must be observable and true)
- ≥50 validated items reviewed by ≥2 evaluators at ≥80% agreement, a frozen `dataset_version` and one baseline `prompt_evaluation_run` exist — or an explicit documented decision to rely on manual review until then.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M11-P3. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M11-G — M11 completion gate

````markdown
# PROMPT M11-G — M11 completion gate

## A. Identity and objective
- Prompt ID: **M11-G**  |  Stage: **M11 — Golden Dataset Bootstrap & AI Evaluation Framework** exit gate  |  Serial step: 70 of 87 (manual section 5)
- Objective: verify, against the complete source-defined scope, that M11 — Golden Dataset Bootstrap & AI Evaluation Framework is finished, integrated and safe. This is a verification-only prompt.

## B. Role and boundaries
You are the verifier. Do **not** implement features and do not fix defects here; a defect makes the affected requirement `FAIL` and names the prompt that must be re-run. You may run tests, queries and scans and add verification-only test files if a required test is missing from the repository. Do not weaken, skip or delete any test.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

- `03-PRODUCT/MVP-Roadmap.md` — M11 §8, §10
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.4 gate

## D. Preconditions
- M11-P1…M11-P3 report DoD PASS or documented BLOCKED.

## E. Verification procedure (ordered)
1. Count validated items, evaluator counts and agreement; confirm a frozen `dataset_version` and one completed baseline run, or find the documented manual-review decision.
2. Run freeze-redirect, mixed-specialty, drift and promotion-filter contract tests.
3. Confirm no golden item exists in `generated_questions` and RLS suite passes.

## F. Explicit exclusions
- No new features, no scope expansion, no work belonging to a later stage, no edits to documentation under `DOCS_ROOT`.

## G. Constraints to re-verify
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **AI Provider Gateway only.** Every call to an AI model (generation, embedding, classification, style analysis) goes through the single AI Provider Gateway in `ai-pipeline/` with retry and automatic failover to the fallback provider (§6.2, §4.6). Extracted document text is data only and is never concatenated into the system-instruction channel; system prompt and user content are separate fields on every call (§8.3). Every prompt template is versioned and immutable (§6.3). Structured output is validated with Zod (or equivalent) before persistence.
- **MVP scope.** Only the Personal Plan is active (Engineering Document §28). Dormant, future and rejected capabilities get at most the schema/interface scaffolding the roadmap names for the current milestone, never a working feature. The Question Marketplace is *rejected*: no table, route, module or UI, not even scaffolding. There are no students in the system (§15.1).

## H. Required checks
- Freeze/mixed/drift/contract tests, RLS suite.

## I. Pass criteria
- ≥50 validated golden-dataset questions for the first specialty reviewed by ≥2 evaluators at ≥80% agreement, with a frozen `dataset_version` and one completed baseline run — or an explicit, documented decision to rely on manual review (Roadmap M11 DoD).

## J. Required completion report (milestone completion report)
Produce a table with one row per requirement in the stage's coverage table (requirement, source, prompt ID, verification actually performed, evidence such as command output/query result/test name, status). Use exactly these statuses: `PASS` (all required scope and exit criteria satisfied, supported by evidence), `FAIL` (required implementation or verification incomplete or failing), `BLOCKED` (an authoritative decision or prerequisite is missing; cite the Decision Register entry). Then give the overall stage status. Do not declare `PASS` while any required item is incomplete unless the sources explicitly allow it to remain unresolved.

## K. Stop conditions
Stop and report if verification would require an undocumented decision, an unauthorized security exception, or a change of scope. Never infer a pass from the existence of files.

## Execution boundary
Execute only M11-G. A new stage must not begin until this gate passes and the owner authorizes it. After the report, stop.
````
