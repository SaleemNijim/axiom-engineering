## M6 — Exam Generation — Core Value Slice


> **Active documentation baseline (2026-11-13):** Read `DOCS_ROOT/_meta/OWNER-DECISIONS.md` and the accepted ADRs referenced by this stage. ADR-035–ADR-041 supersede any older discussion note in this prompt that labels DR-14…DR-20 unresolved. The active prompt source is this milestone file; the original monolithic manual is historical only.
**Objective.** Deliver the product promise: a citation-backed, style-matched, difficulty-tagged question batch through the most safety-critical sequence (Roadmap M6; Sequence-Diagrams §16.3).

**Dependencies.** Prerequisites: M5, M1. Enables: M7, M11.

**Order inside this stage.** `M6-P3` (Engine signals `scoreCitationConfidence` and `suggestDifficulty`) must pass before `M6-P4` (the generation worker), because the worker calls both signals in its per-question loop. The order is `M6-P1` → `M6-P2` → `M6-P3` → `M6-P4` → `M6-P5` → `M6-G`.

**Prompts of this stage** (serial steps in section 5.1): `M6-P1` (step 34), `M6-P2` (step 35), `M6-P3` (step 36), `M6-P4` (step 37), `M6-P5` (step 38), `M6-G` (step 39).

### Requirements-to-prompts coverage (M6)

| Requirement | Source | Prompt ID | Prerequisites | Verification | Completion evidence (to be supplied in the report) | Status |
|---|---|---|---|---|---|---|
| generated_questions (version, nullable bloom_level, style_profile_version FK), question_banks, prompt_history, ai_usage + RLS | RM M6 §3; ED §5.2; A32 §4.2 | M6-P1 | M5 gate passed; DR-05 awareness | RLS tests | Test output | Covered (DR-05 noted) |
| exam_templates at minimum scope; question_versions; background_jobs.style_profile_version_pinned | RM M6 §3 | M6-P1 | M5 gate passed; DR-05 awareness | Schema tests | Test output | Covered |
| Atomic reserve closing the usage-limit race (single SQL statement) | RM M6 §4, §8; SQ §16.3 | M6-P2 | M6-P1, M2-P2, M1-P3 | Concurrency test | Test output | Covered |
| Idempotency-Key conflict → 422 | RM M6 §8; TS ADR-018 | M6-P2 | M6-P1, M2-P2, M1-P3 | Test | Test output | Covered |
| 'Active subscription required' gating | A32 §0; TS §22.6 | M6-P2 | M6-P1, M2-P2, M1-P3 | — | — | BLOCKED: DR-08 (placement undefined) |
| scoreCitationConfidence and suggestDifficulty as Engine signals 2 and 3 | RM M6 §6; ED §29.3 | M6-P3 | M5-P1 | Contract/stability tests | Test output | Covered (threshold values: BLOCKED until owner/calibration) |
| Single getStyleProfile call; version pinned for the batch (ADR-028) | RM M6 §4, §7, §8 | M6-P4 | M6-P2, M6-P3 (signals) for the per-question loop, M4-P3, M5-P3 | Spy + rebuild-during-generation test | Test output | Covered by Roadmap M6 and Engineering Document version-pinning requirements (R-02) |
| Per-question loop with partial-failure isolation; low-confidence flag; no auto-approval | RM M6 §4, §7; ED §4.6, §6.4 | M6-P4 | M6-P2, M6-P3 (signals) for the per-question loop, M4-P3, M5-P3 | Tests | Test output | Covered |
| Idempotent per-question persistence/finalization incl. question_versions v1, AIUsage, PromptHistory and per-slot reserved→used/release | ADR-040/041; RM M6 §4; SQ §16.3 as amended | M6-P4 | M6-P2, M6-P3 (signals), M4-P3, M5-P3 | Fault-injection/recovery tests | Test output | Covered |
| ExamGenerationCompleted published | RM M6 §4; ED §17 | M6-P4 | M6-P2, M6-P3 (signals) for the per-question loop, M4-P3, M5-P3 | Event test | Test output | Covered |
| Generation request form; results view with tiers, difficulty and manual-review flag | RM M6 §5 | M6-P5 | M6-P2, M6-P4 | E2E | Test output | Covered |

### M6-P1 — Generation schema: questions, versions, history, usage and templates

*Position: prompt 1 of 5 in M6. Prerequisites: M5 gate passed; DR-05 awareness.*

````markdown
# PROMPT M6-P1 — Generation schema: questions, versions, history, usage and templates

## A. Identity and objective
- Prompt ID: **M6-P1**  |  Official stage: **M6 — Exam Generation — Core Value Slice**  |  Position in stage: 1 of 5  |  Serial step: 34 of 87 (manual section 5)
- Objective: Create `generated_questions`, `question_banks`, `prompt_history` (if not yet complete), `ai_usage`, `exam_templates`, `question_versions`, and the `background_jobs.style_profile_version_pinned` column, with RLS.
- Intended outcome: Generation schema with optimistic-lock `version`, nullable `bloom_level`, `style_profile_version` FK, `question_versions` v1 support (ADR-031), `ai_usage` with the ADR-032 §4.2 minimum columns, all RLS-protected.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M6 §3
- `00-CORE/Engineering-Document-v5.md` — §5.2 (generated_questions, question_banks, question_versions, prompt_history, ai_usage, exam_templates), §5.3, §5.4, §14.4 note on `question_versions` v1 (created_by NULL, is_ai_draft true), §29.6 (bloom_level nullable)
- `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — §4.2 `ai_usage` minimum columns: organization_id, user_id, job_id, purpose, provider, model_id, tier, outcome, four token counts, pricing_id, cost_usd, counted_against_limits, occurred_at, source_event_id UNIQUE
- `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` — §2.2
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.2 rows 5–6

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M5 gate passed; `prompt_history` and ledger infrastructure from M4/M5 exist.
- DR-05: the roadmap places `ai_usage` here; the cost columns come from ADR-032 §4.2 (not yet in the Engineering Document). Proceed per the roadmap and ADR-032 §4.2; report the DR-05 status.

## E. Implementation instructions (ordered)
1. `generated_questions`: question text/options/correct answer/citation, suggested difficulty, `version int` (optimistic lock), `status` lifecycle (`pending_review` … `approved/rejected/archived` per §14.4), `bloom_level` nullable (no logic), `style_profile_version` FK to `style_profiles(course_id, version)` (ADR-028), `question_bank_id`.
2. `question_banks`, `exam_templates` (minimum scope: the professor's requested distribution — chapter, MCQ/essay counts — for this request only; the full 'Exam Blueprint Generation' is dormant and not built), `prompt_history` (versioned immutable rows; monthly partitions), `ai_usage` per ADR-032 §4.2 (including `counted_against_limits` and unique `source_event_id`).
3. `question_versions`: version history with columns able to express `version`, `created_by` (NULL for AI draft), `is_ai_draft`; a v1 row is inserted for every generated question (ADR-031, written in M6-P4).
4. Add `background_jobs.style_profile_version_pinned` (ADR-028). `usage_limits.reserved` is already present and becomes active in M6-P2.
5. Inspect the existing `background_jobs` outcome/status enum. If `partially_succeeded` is absent, add it with a forward-compatible migration and tests, as required by ADR-040; do not rename or remove existing states. If it is already supported, document the evidence and do not add a redundant migration.
6. RLS in each migration commit; register in the harness and write RLS tests; add the immutability test that UPDATE of an existing `prompt_history` row is rejected (versions are inserted, never changed — TS §22.9).

## F. Explicit exclusions (do NOT implement in this prompt)
- Endpoints and worker (M6-P2/P3).
- `edit_observations` (M7).
- Any Bloom classification logic.

## G. Security and architecture constraints (apply all)
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Migrations are forward-compatible.** Every migration must work with the previous application version still running (Expand/Contract). No automatic down-migration is assumed anywhere; a broken migration is fixed forward (§26, ADR-016).
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.
- **No auto-approval, ever.** No generated question is approved automatically at any confidence level, under any plan (§6.4). Approval and rejection are human-only transitions. A citation that does not match the source is flagged 'needs careful manual review', never silently approved or silently rejected.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- RLS tests for every new table.
- `prompt_history` UPDATE rejected.
- `background_jobs` supports `succeeded`, `partially_succeeded` and `failed` outcomes without breaking existing consumers; migration is forward-compatible.
- `ai_usage.source_event_id` uniqueness test.
- FK test: a question cannot reference a non-existent `(course_id, version)` style profile.

## I. Definition of Done (all must be observable and true)
- All tables and columns exist with RLS in the same commits and green tests; `bloom_level` is nullable and unused.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M6-P1. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M6-P2 — POST /exams/generate: idempotency and per-question quota reservation

*Position: prompt 2 of 5 in M6. Prerequisites: M6-P1, M2-P2, M1-P3.*

````markdown
# PROMPT M6-P2 — POST /exams/generate: idempotency and per-question quota reservation

## A. Identity and objective
- Prompt ID: **M6-P2**  |  Official stage: **M6 — Exam Generation — Core Value Slice**  |  Position in stage: 2 of 5  |  Serial step: 35 of 87 (manual section 5)
- Objective: Implement the API half of §16.3: scope-coverage gate, Idempotency-Key check, atomic reservation of the requested question slots, job enqueue and 202 response.
- Intended outcome: `POST /exams/generate` that cannot exceed the usage limit even under concurrent requests; limit exhaustion returns 429; duplicate key returns the same `jobId`; conflicting body returns 422.

> **Owner-approved amendments (ADR-038, ADR-041, 2026-11-13):** Validate requested chapter/page scope before creating a job, reserving quota or calling an AI provider. Coverage 100% proceeds; 80–99% requires the professor to explicitly confirm the narrower supported scope; below 80% blocks. Reserve one unit per requested question slot atomically; settle one unit only when that slot passes deterministic validation and is persisted as `pending_review`; release unused/failed slots after bounded retries. A later professor rejection does not refund the settled unit.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `00-CORE/appendices/Sequence-Diagrams.md` — §16.3 redesigned (reserve-then-confirm box)
- `03-PRODUCT/MVP-Roadmap.md` — M6 §4 first three bullets, §8
- `00-CORE/Engineering-Document-v5.md` — §4.5, §4.7, §18 (max 30 questions per batch), ADR-008 and its narrowing in the §16.3 redesign
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.3 `usage_limits` seed values (limits stated in §4.5/§18); §32.6 step 5
- `02-TESTING/Testing-Strategy.md` — §22.5 idempotency tests, §22.6 note on usage limits

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M6-P1 complete; `usage_limits` rows exist for the test organization from the Runbook §32.3 documented values (seed only documented values; DR-08 concerns subscription gating, see below).

## E. Implementation instructions (ordered)
1. Endpoint order: authenticate/RBAC/course ownership → validate professor-selected page range or verified TOC scope → calculate verifiable coverage → apply ADR-038 gate (100% proceed; 80–99% require explicit confirmation of the narrower effective scope; <80% block) → Idempotency-Key check → atomically reserve N requested question slots in `usage_limits` (0 insufficient capacity → 429) → create job/idempotency/outbox records → enqueue → 202. A blocked coverage result must create no generation job, reserve no quota and invoke no AI provider.
2. Validate the request: chapter, MCQ/essay counts, total ≤ 30 (§18); persist requested distribution and the professor-confirmed effective scope in the existing approved request contract. Do not infer chapter/page mappings with an LLM.
3. Release path: expose an idempotent per-slot release for each requested slot that does not produce a valid persisted `pending_review` question after the approved bounded Gateway retry/failover policy. Successful slots settle one reserved unit to used; failed/unused slots release one unit.
4. DR-08: do **not** add 'active subscription required' gating here — its place is undecided. Check `DOCS_ROOT/_meta/OWNER-DECISIONS.md`; if the owner has resolved DR-08, implement exactly that resolution; otherwise leave a documented seam and report it.
5. Keep the Capability Gate and Rate Limiter positions as placeholders (M9/M12).

## F. Explicit exclusions (do NOT implement in this prompt)
- Worker generation pipeline (M6-P4).
- Any automatic narrowing of the scope without explicit professor confirmation.
- Subscription-state gating unless DR-08 is resolved.
- Frontend (M6-P5).

## G. Security and architecture constraints (apply all)
- **Idempotency and reliability.** Every POST that creates a resource or deducts credit requires an `Idempotency-Key` header (UUID); the first result is stored for 24 hours in `idempotency_keys` together with `request_hash`; the same key with a different body returns 422 `Idempotency-Key Conflict`, and the same key with the same body returns the stored result without re-execution (§4.7, ADR-018). Job creation uses the Outbox pattern (`outbox_events` inserted in the same transaction as the business row, relayed by pg_cron) so that no job is silently lost (Sequence-Diagrams §16.1).
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.
- **No auto-approval, ever.** No generated question is approved automatically at any confidence level, under any plan (§6.4). Approval and rejection are human-only transitions. A citation that does not match the source is flagged 'needs careful manual review', never silently approved or silently rejected.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Concurrent-request race test on `usage_limits`: requested slots are reserved atomically; total reserved+used never exceeds limit.
- Coverage tests: 100% proceeds; 80–99% requires explicit confirmation; below 80% creates no job, quota reservation or provider call.
- Settlement tests: one credit per valid `pending_review` question; invalid/failed slots release reservations; later professor rejection does not refund.
- Idempotency tests: same key/body → same `jobId`; same key/different body → 422.
- Over-30 questions → validation error.
- Unauthorized user → 403 before any DB reservation.
- Per-slot release test: failed slot reduces reserved by one while valid slots settle one unit each; repeated finalization is idempotent.

## I. Definition of Done (all must be observable and true)
- The usage limit cannot be exceeded even under concurrent requests (proven by the race test).
- Idempotency and conflict behaviors proven.
- A job is queued for valid requests.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.
- If the subscription-gating question (DR-08) blocks a documented acceptance criterion, report it; do not invent a rule.

## Execution boundary
Execute only prompt M6-P2. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M6-P3 — Engine signals: scoreCitationConfidence and suggestDifficulty

*Position: prompt 3 of 5 in M6. Prerequisites: M5-P1.*

````markdown
# PROMPT M6-P3 — Engine signals: scoreCitationConfidence and suggestDifficulty

## A. Identity and objective
- Prompt ID: **M6-P3**  |  Official stage: **M6 — Exam Generation — Core Value Slice**  |  Position in stage: 3 of 5  |  Serial step: 36 of 87 (manual section 5)
- Objective: Implement the Engine's second and third active signals. It must be complete before M6-P4 (the generation worker), which calls both signals in its per-question loop.
- Intended outcome: Deterministic, local (no extra model call) `scoreCitationConfidence(question, chunk)` returning a three-tier confidence and `suggestDifficulty(questionDraft)`; stable output shape under contract tests.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `00-CORE/Engineering-Document-v5.md` — §6.4 (automatic matching of cited passage with page content; three-tier confidence; calibrated against the Golden Dataset before first display), §29.3, §19.1 (validation done programmatically, ≈$0)
- `03-PRODUCT/MVP-Roadmap.md` — M6 §6
- `02-TESTING/Testing-Strategy.md` — §22.10 (stability of both signals; contract shape; failure isolation)

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M5-P1 complete (Engine skeleton with signal slots).

## E. Implementation instructions (ordered)
1. Implement `scoreCitationConfidence` as local text/semantic similarity between the cited passage and the retrieved chunk content; output one of three tiers. Do not call a model. Threshold values are not defined in the sources: read them from configuration whose values are an owner decision (`DOCS_ROOT/_meta/OWNER-DECISIONS.md`); with no resolution, implement the tier mapping with configuration slots and mark threshold calibration BLOCKED (calibration against the Golden Dataset happens in M11) — do not hard-code invented numbers.
2. Implement `suggestDifficulty(questionDraft)` as the structured-output derived difficulty signal (§6.3), returning a closed-vocabulary value.
3. Both signals return a stable, schema-validated output (contract/schema tests) and never throw for an ordinary question; internal failures are isolated and logged in the Engine-signal failure log.
4. Do not implement any dormant/future signal logic.

## F. Explicit exclusions (do NOT implement in this prompt)
- Calibration against the Golden Dataset (M11).
- Bloom, coverage, `predictDifficulty`, preference signals.

## G. Security and architecture constraints (apply all)
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **AI Provider Gateway only.** Every call to an AI model (generation, embedding, classification, style analysis) goes through the single AI Provider Gateway in `ai-pipeline/` with retry and automatic failover to the fallback provider (§6.2, §4.6). Extracted document text is data only and is never concatenated into the system-instruction channel; system prompt and user content are separate fields on every call (§8.3). Every prompt template is versioned and immutable (§6.3). Structured output is validated with Zod (or equivalent) before persistence.
- **No auto-approval, ever.** No generated question is approved automatically at any confidence level, under any plan (§6.4). Approval and rejection are human-only transitions. A citation that does not match the source is flagged 'needs careful manual review', never silently approved or silently rejected.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Contract/schema test on the outputs of both signals.
- Stability test: the same fixture pair always yields the same tier/difficulty.
- Failure isolation: a forced exception in a signal does not propagate to the caller as a batch failure.
- Non-active signals still throw `NotImplementedCapabilityError`.

## I. Definition of Done (all must be observable and true)
- Both signals exist behind the Engine contract with stable schemas and tests; no model call occurs inside them.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M6-P3. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M6-P4 — Generation worker: verified evidence, per-question outcomes and partial success

*Position: prompt 4 of 5 in M6. Prerequisites: M6-P2, M6-P3 (signals) for the per-question loop, M4-P3, M5-P3.*

````markdown
# PROMPT M6-P4 — Generation worker: verified evidence, per-question outcomes and partial success

## A. Identity and objective
- Prompt ID: **M6-P4**  |  Official stage: **M6 — Exam Generation — Core Value Slice**  |  Position in stage: 4 of 5  |  Serial step: 37 of 87 (manual section 5)
- Objective: Implement the worker half of §16.3: hybrid retrieval over verified PROSE evidence only, a single pinned `getStyleProfile` call, PromptBuilder, Gateway generation with bounded retry/failover, durable per-question outcomes, partial success and per-slot quota settlement.
- Intended outcome: A generation job produces a reviewable batch; every question has a pinned style-profile version, citation-confidence tier, suggested difficulty and a `question_versions` v1 row; the reservation is confirmed or released exactly once.

> **Owner-approved amendments (ADR-039–041, 2026-11-13):** Persist valid question outputs as `pending_review` with their source provenance and v1 version; retain valid slots when other slots fail. Retry only failed transient slots within the existing bounded Gateway retry/failover policy. Never repeat already persisted successful slots. Settle one quota unit per valid question, release each exhausted/invalid slot, and retain settled usage if the professor later rejects the question. `background_jobs` remains the job-state source; `prompt_history` and `ai_usage` remain the prompt/cost records—do not add a competing AI-call ledger.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `00-CORE/appendices/Sequence-Diagrams.md` — §16.3 worker half (retrieval, getStyleProfile, PromptBuilder, retry/failover, per-question loop and reservation release), as amended by ADR-040/041 for partial success, durable checkpoints and idempotent per-slot settlement
- `03-PRODUCT/MVP-Roadmap.md` — M6 §4 bullets 4–9, §6, §7, §8
- `00-CORE/Engineering-Document-v5.md` — §4.3 retrieval hybrid, §4.6 partial-failure isolation, §6.3, §6.4, §17 (`ExamGenerationCompleted`), §19.1 (classification not counted — ADR-031 item 10)
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.3 `question-generation-v1` seeded in `prompt_history`

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M6-P2 complete and M6-P3 (Engine signals `scoreCitationConfidence` and `suggestDifficulty`) complete and passing: this prompt calls them in its per-question loop.
- `question-generation-v1` registered as a versioned prompt before first use.

## E. Implementation instructions (ordered)
1. Worker: set job `running`; re-validate the durable confirmed scope and retrieve only `PROSE + verified` evidence inside that scope. Exclude CODE/TABLE/MATH and suspect/unverified evidence from generation v1.
2. Call `Engine.getStyleProfile(courseId)` **exactly once**; store its version in `background_jobs.style_profile_version_pinned` and reuse it for the whole batch (ADR-028). Prompt-building callers receive only the closed fields.
3. PromptBuilder merges retrieved chunks, closed style fields and the request spec; chunks go in the user channel, instructions in the system channel.
4. Call `Gateway.generate(prompt, promptVersion)` under the existing bounded retry/failover policy. Record each attempt through the existing `prompt_history`/`ai_usage` contracts. Do not start an unbounded retry loop.
5. Per-question loop: preserve a stable slot identity; run schema, evidence eligibility and citation/provenance validation, then `Engine.scoreCitationConfidence` and `Engine.suggestDifficulty`. Persist each valid question immediately/idempotently as `pending_review` with its `question_versions` v1 and exact source reference. A malformed, evidence-ineligible or terminally failed slot is excluded without discarding valid slots. A citation mismatch is flagged for careful human review, never auto-approved or silently discarded. Retry only failed transient slots within the bounded Gateway retry/failover policy.
6. Finalize idempotently after slot processing: settle one reserved unit for each persisted valid question; release one unit for each failed/invalid/unproduced slot; set job outcome to `succeeded` when all requested slots succeed, `partially_succeeded` when at least one succeeds and at least one fails, and `failed` only when none succeeds. Persist the final counts before acknowledging the queue message, then publish `ExamGenerationCompleted` idempotently by `jobId`. A later professor rejection does not reverse quota settlement.
7. Every Gateway attempt continues to emit `AIUsageRecorded` (M4-P4) with `purpose=generation`; classification calls (Track PL) are recorded with `counted_against_limits=false`.
8. Record Engine-signal failures in a log separate from generation failures (§20).

## F. Explicit exclusions (do NOT implement in this prompt)
- Any consumption of preferences (`getActivePreferences` stays a stub).
- Auto-approval of any question.
- Review/approval endpoints (M7).
- Frontend (M6-P5).

## G. Security and architecture constraints (apply all)
- **AI Provider Gateway only.** Every call to an AI model (generation, embedding, classification, style analysis) goes through the single AI Provider Gateway in `ai-pipeline/` with retry and automatic failover to the fallback provider (§6.2, §4.6). Extracted document text is data only and is never concatenated into the system-instruction channel; system prompt and user content are separate fields on every call (§8.3). Every prompt template is versioned and immutable (§6.3). Structured output is validated with Zod (or equivalent) before persistence.
- **Idempotency and reliability.** Every POST that creates a resource or deducts credit requires an `Idempotency-Key` header (UUID); the first result is stored for 24 hours in `idempotency_keys` together with `request_hash`; the same key with a different body returns 422 `Idempotency-Key Conflict`, and the same key with the same body returns the stored result without re-execution (§4.7, ADR-018). Job creation uses the Outbox pattern (`outbox_events` inserted in the same transaction as the business row, relayed by pg_cron) so that no job is silently lost (Sequence-Diagrams §16.1).
- **No auto-approval, ever.** No generated question is approved automatically at any confidence level, under any plan (§6.4). Approval and rejection are human-only transitions. A citation that does not match the source is flagged 'needs careful manual review', never silently approved or silently rejected.
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Partial-failure: one malformed/terminally failed slot excluded; valid slots remain persisted and reviewable.
- Retry recovery: only failed transient slots retry; completed slots are never generated or charged twice.
- Per-slot quota accounting and idempotent finalization across worker redelivery/crash.
- Evidence filter: only verified PROSE enters generation retrieval; CODE/TABLE/MATH and suspect/unverified blocks are excluded.
- Citation mismatch → flagged for manual review, never approved.
- Style-profile-rebuild-during-generation (§36.6 per roadmap): rebuild concurrently; all questions of the batch carry the same pinned version.
- Crash/recovery tests at each persistence/finalization boundary: previously persisted successful slots remain; retry does not duplicate questions, versions, prompt history or usage; reserved quota is settled/released exactly once per slot.
- Every generated question has a `question_versions` v1 row before any edit.
- All slots fail after bounded Gateway retry/failover → all reservations released, job `failed`, professor notified. Mixed outcomes → `partially_succeeded` with valid results retained.
- Exactly one `getStyleProfile` call per batch (spy).
- No `free_text_note` content in any Gateway payload.

## I. Definition of Done (all must be observable and true)
- A professor receives all valid generated questions for review, including partial results; every persisted question has a citation tier, suggested difficulty, pinned style version and source provenance; per-question quota is correct and cannot exceed the limit under concurrency.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M6-P4. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M6-P5 — Generation request form and results view

*Position: prompt 5 of 5 in M6. Prerequisites: M6-P2, M6-P4.*

````markdown
# PROMPT M6-P5 — Generation request form and results view

## A. Identity and objective
- Prompt ID: **M6-P5**  |  Official stage: **M6 — Exam Generation — Core Value Slice**  |  Position in stage: 5 of 5  |  Serial step: 38 of 87 (manual section 5)
- Objective: Build the Guided Exam Generation Wizard and results view, with Standard mode by default and optional Advanced mode, following ADR-034 and the existing M6 request contract.
- Intended outcome: A professor can request generation without writing a prompt, review a pre-submit scope/configuration summary, and see a reviewable batch with per-question tiers.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M6 §5
- `00-CORE/appendices/ADR-034-Professor-Workspace-and-Exam-Lifecycle.md` — D4
- `04-DESIGN/Professor-Workspace-UI-Spec.md` — §6
- `00-CORE/Engineering-Document-v5.md` — §6.4, §26 i18n
## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M6-P2 and M6-P4 complete.

## E. Implementation instructions (ordered)
1. Implement a Guided Wizard (not prompt-first chat). Standard is the default; Advanced is optional. Both submit to the same existing generation use case.
2. Standard exposes only current M6 request fields: chapter/scope field as already defined, MCQ count, essay count, and the 30-question cap. Do not add question types or controls absent from the current request contract.
3. Advanced may reorganize or expose only fields already accepted by that same backend request contract; it must not introduce new difficulty controls, prompt/model controls or unsupported taxonomies. No required or free-form prompt field is added.
4. Before submission, display a clear summary of selected source/scope and request counts; respect ADR-038 coverage gate, ADR-039 evidence eligibility, ADR-040 partial-success/recovery and ADR-041 per-question quota settlement; never bypass those controls.
5. Generate an `Idempotency-Key` per logical submission; preserve idempotency and implement the accepted ADR-040/ADR-041 semantics: retry only failed transient slots; settle one unit per valid persisted question and release unused/failed slots.
6. Results view retains confidence tier, suggested difficulty and manual-review flag; no generated question is automatically approved.
7. All UI strings are bilingual EN/LTR and AR/RTL through i18n. The system prompt is never displayed or requested from the professor.
4. 429 limit message; failure message with retry.
5. No approval controls here (M7).

## F. Explicit exclusions (do NOT implement in this prompt)
- Review/approve/edit UI (M7).
- Any auto-approve control.

## G. Security and architecture constraints (apply all)
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **No auto-approval, ever.** No generated question is approved automatically at any confidence level, under any plan (§6.4). Approval and rejection are human-only transitions. A citation that does not match the source is flagged 'needs careful manual review', never silently approved or silently rejected.
- **Idempotency and reliability.** Every POST that creates a resource or deducts credit requires an `Idempotency-Key` header (UUID); the first result is stored for 24 hours in `idempotency_keys` together with `request_hash`; the same key with a different body returns 422 `Idempotency-Key Conflict`, and the same key with the same body returns the stored result without re-execution (§4.7, ADR-018). Job creation uses the Outbox pattern (`outbox_events` inserted in the same transaction as the business row, relayed by pg_cron) so that no job is silently lost (Sequence-Diagrams §16.1).
- **MVP scope.** Only the Personal Plan is active (Engineering Document §28). Dormant, future and rejected capabilities get at most the schema/interface scaffolding the roadmap names for the current milestone, never a working feature. The Question Marketplace is *rejected*: no table, route, module or UI, not even scaffolding. There are no students in the system (§15.1).
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- E2E: professor completes Standard Wizard → sees clear summary → submits → sees processing and results.
- Advanced mode uses the same backend contract; no unsupported request fields are emitted.
- Validation: negative counts, total above 30 and missing required existing scope field are rejected client-side and by API.
- Retry with the same submission key does not create a second batch.
- No prompt-first requirement or system-prompt field is present.
- English LTR and Arabic RTL rendering, validation and result states are verified.

## I. Definition of Done (all must be observable and true)
- A professor requests an exam and receives a reviewable batch UI with tier, difficulty and flags.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M6-P5. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M6-G — M6 completion gate

````markdown
# PROMPT M6-G — M6 completion gate

## A. Identity and objective
- Prompt ID: **M6-G**  |  Stage: **M6 — Exam Generation — Core Value Slice** exit gate  |  Serial step: 39 of 87 (manual section 5)
- Objective: verify, against the complete source-defined scope, that M6 — Exam Generation — Core Value Slice is finished, integrated and safe. This is a verification-only prompt.

## B. Role and boundaries
You are the verifier. Do **not** implement features and do not fix defects here; a defect makes the affected requirement `FAIL` and names the prompt that must be re-run. You may run tests, queries and scans and add verification-only test files if a required test is missing from the repository. Do not weaken, skip or delete any test.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

- `03-PRODUCT/MVP-Roadmap.md` — M6 §8, §10
- `00-CORE/appendices/Sequence-Diagrams.md` — §16.3
- `02-TESTING/Testing-Strategy.md` — §22.5, §22.10

## D. Preconditions
- M6-P1…M6-P5 report DoD PASS or documented BLOCKED.

## E. Verification procedure (ordered)
1. Run the concurrent reserve race test on Staging.
2. Run partial-failure, citation-mismatch, rebuild-during-generation and idempotency-conflict tests.
3. Verify every generated question has `question_versions` v1, a pinned style version, a tier and a suggested difficulty.
4. Verify per-slot transactional persistence, crash/redelivery recovery, no duplicate successful slots, exact per-slot quota settlement/release, and all-failure behavior after bounded retry/failover.
5. Verify `ai_usage` rows and `AIUsageRecorded` ledger rows for the run; confirm classification rows (when present) have `counted_against_limits=false`.
6. Verify no question was approved automatically and no preference was consumed.
7. Run RLS suite and Service-Role scan.

## F. Explicit exclusions
- No new features, no scope expansion, no work belonging to a later stage, no edits to documentation under `DOCS_ROOT`.

## G. Constraints to re-verify
- **AI Provider Gateway only.** Every call to an AI model (generation, embedding, classification, style analysis) goes through the single AI Provider Gateway in `ai-pipeline/` with retry and automatic failover to the fallback provider (§6.2, §4.6). Extracted document text is data only and is never concatenated into the system-instruction channel; system prompt and user content are separate fields on every call (§8.3). Every prompt template is versioned and immutable (§6.3). Structured output is validated with Zod (or equivalent) before persistence.
- **Idempotency and reliability.** Every POST that creates a resource or deducts credit requires an `Idempotency-Key` header (UUID); the first result is stored for 24 hours in `idempotency_keys` together with `request_hash`; the same key with a different body returns 422 `Idempotency-Key Conflict`, and the same key with the same body returns the stored result without re-execution (§4.7, ADR-018). Job creation uses the Outbox pattern (`outbox_events` inserted in the same transaction as the business row, relayed by pg_cron) so that no job is silently lost (Sequence-Diagrams §16.1).
- **No auto-approval, ever.** No generated question is approved automatically at any confidence level, under any plan (§6.4). Approval and rejection are human-only transitions. A citation that does not match the source is flagged 'needs careful manual review', never silently approved or silently rejected.
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.

## H. Required checks
- Race, partial failure, mismatch, rebuild, idempotency, atomicity, RLS, scan.

## I. Pass criteria
- A professor requests an exam and receives a reviewable batch; every question carries a citation-confidence tier, a suggested difficulty and a pinned style-profile version; the usage limit cannot be exceeded under concurrent requests (Roadmap M6 DoD).

## J. Required completion report (milestone completion report)
Produce a table with one row per requirement in the stage's coverage table (requirement, source, prompt ID, verification actually performed, evidence such as command output/query result/test name, status). Use exactly these statuses: `PASS` (all required scope and exit criteria satisfied, supported by evidence), `FAIL` (required implementation or verification incomplete or failing), `BLOCKED` (an authoritative decision or prerequisite is missing; cite the Decision Register entry). Then give the overall stage status. Do not declare `PASS` while any required item is incomplete unless the sources explicitly allow it to remain unresolved.

## K. Stop conditions
Stop and report if verification would require an undocumented decision, an unauthorized security exception, or a change of scope. Never infer a pass from the existence of files.

## Execution boundary
Execute only M6-G. A new stage must not begin until this gate passes and the owner authorizes it. After the report, stop.
````
