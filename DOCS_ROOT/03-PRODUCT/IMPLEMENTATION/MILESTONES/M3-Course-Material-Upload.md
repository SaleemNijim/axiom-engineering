## M3 — Course & Material Upload — First Vertical Thread


> **Active documentation baseline (2026-11-13):** Read `DOCS_ROOT/_meta/OWNER-DECISIONS.md` and the accepted ADRs referenced by this stage. ADR-035–ADR-041 supersede any older discussion note in this prompt that labels DR-14…DR-20 unresolved. The active prompt source is this milestone file; the original monolithic manual is historical only.
**Objective.** A professor creates a course and uploads a file that is safely scanned, stored and reliably queued — no silent job loss (Roadmap M3; Sequence-Diagrams §16.1).

**Dependencies.** Prerequisites: M1, M2. Enables: M4.

**Prompts of this stage** (serial steps in section 5.1): `M3-P1` (step 16), `M3-P2` (step 17), `M3-P3` (step 18), `M3-P4` (step 19), `M3-P5` (step 20), `M3-G` (step 21).

### Requirements-to-prompts coverage (M3)

| Requirement | Source | Prompt ID | Prerequisites | Verification | Completion evidence (to be supplied in the report) | Status |
|---|---|---|---|---|---|---|
| courses (specialty_code default) + specialties single row; course_materials, storage_metadata, background_jobs + RLS | RM M3 §3 | M3-P1 | M2 gate passed | RLS + seed tests | Test output | Covered |
| Magic Bytes, size/page limits, AV scan before any storage write; 422 on rejection | RM M3 §4, §7, §8 | M3-P2 | M3-P1; DR-02 antivirus-service resolution | Rejection tests | Test output | Covered |
| POST /courses | RM M3 §4 | M3-P3 | M3-P1, M3-P2, M2-P2 | API test | Test output | Covered |
| POST /materials full §16.1 sequence with Idempotency-Key and transactional Outbox + pg_cron relay | RM M3 §4; SQ §16.1 | M3-P3 | M3-P1, M3-P2, M2-P2 | Idempotency, rejection and relay tests | Test output | Covered |
| Duplicate Idempotency-Key → same materialId; conflict → 422 | RM M3 §8; TS ADR-018 | M3-P3 | M3-P1, M3-P2, M2-P2 | Tests | Test output | Covered |
| Background Worker + queue-consumer as sole Service-Role file; registry entry #1 | RM M3 §4, §7; ED §4.4 | M3-P4 | M3-P3; DR-02 Worker-host resolution; R-02 source coverage; DR-14 security-model decision | CI scan; worker tests | Scan + test output | Closed by ADR-035; retain the existing ADR-024 Type-1 exception only. |
| CI Service-Role scan (incl. /admin/* and apps/admin) | RM M3 §8; A32 §8 | M3-P4 | M3-P3; DR-02 Worker-host resolution; R-02 source coverage; DR-14 security-model decision | CI negative test | CI log | Covered |
| Course creation form; upload widget with progress and explicit rejection messaging | RM M3 §5 | M3-P5 | M3-P3 | E2E tests | Test output | Covered |

### M3-P1 — Course and material tables, specialties seed, RLS

*Position: prompt 1 of 5 in M3. Prerequisites: M2 gate passed.*

````markdown
# PROMPT M3-P1 — Course and material tables, specialties seed, RLS

## A. Identity and objective
- Prompt ID: **M3-P1**  |  Official stage: **M3 — Course & Material Upload — First Vertical Thread**  |  Position in stage: 1 of 5  |  Serial step: 16 of 87 (manual section 5)
- Objective: Create `courses`, `specialties`, `course_materials`, `storage_metadata`, `background_jobs` with RLS in the same commits.
- Intended outcome: Course/material schema with `specialty_code` default `'MEDICINE_PHARMACY'`, a `specialties` table seeded with that single row, and RLS tests green.

> **Discussion execution note:** Execution refinement: follow the MAT-C1 upload-intent vertical slice defined by the current prompt and accepted sources; include a minimal user-visible status path and complete independent QA before the next dependent card. Keep source-defined material lifecycle states unchanged; file-format scope is fixed by ADR-037.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M3 §3
- `00-CORE/Engineering-Document-v5.md` — §5.2 (courses, course_materials, storage_metadata, background_jobs), §14.1, §14.4 (CourseMaterial lifecycle: uploaded → processing → ready / failed), §4.4
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.2 rows 3, 8
- `00-CORE/appendices/Sequence-Diagrams.md` — §16.1 (statuses `uploaded`, `ready`, `failed`; `background_jobs` states queued/running/succeeded/failed)

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M2 gate passed; RLS harness and CI gate operational.

## E. Implementation instructions (ordered)
1. Create `specialties` with a single seeded row `MEDICINE_PHARMACY` (ADR-029 / §36.7 per roadmap: the cheap column now, no retrofit later).
2. Create `courses` (organization and owning user, name, `specialty_code text default 'MEDICINE_PHARMACY'` FK to `specialties`, timestamps, `deleted_at`).
3. Create `course_materials` (course, status lifecycle `uploaded | processing | ready | failed`, content hash column for dedup, file reference), `storage_metadata` (separate from `course_materials`, §5.2), `background_jobs` (job type, status `queued | running | succeeded | failed`, attempts, error reason, organization/course scope; the `style_profile_version_pinned` column is added in M6).
4. RLS in each migration commit; course-scoped tables derive isolation through `course_id → organization_id`.
5. Register all tables in the RLS harness and write tests for cross-tenant read/write rejection; add a test that one professor of organization A cannot see organization B's courses.

## F. Explicit exclusions (do NOT implement in this prompt)
- Endpoints, upload logic, worker (M3-P2…P4).
- `embeddings` (M4).
- `style_profiles` (M5).

## G. Security and architecture constraints (apply all)
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Migrations are forward-compatible.** Every migration must work with the previous application version still running (Expand/Contract). No automatic down-migration is assumed anywhere; a broken migration is fixed forward (§26, ADR-016).
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.
- **MVP scope.** Only the Personal Plan is active (Engineering Document §28). Dormant, future and rejected capabilities get at most the schema/interface scaffolding the roadmap names for the current milestone, never a working feature. The Question Marketplace is *rejected*: no table, route, module or UI, not even scaffolding. There are no students in the system (§15.1).

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- RLS tests for all five tables.
- Seed test: exactly one specialty row `MEDICINE_PHARMACY`.
- Default test: a course created without `specialty_code` gets `MEDICINE_PHARMACY`.

## I. Definition of Done (all must be observable and true)
- Five tables exist with enforced RLS, tests green, CI gate green.
- `specialties` has exactly one seeded row and `courses.specialty_code` defaults to it.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M3-P1. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M3-P2 — Upload validation gate: Magic Bytes, limits and antivirus

*Position: prompt 2 of 5 in M3. Prerequisites: M3-P1; DR-02 antivirus-service resolution.*

````markdown
# PROMPT M3-P2 — Upload validation gate: Magic Bytes, limits and antivirus

## A. Identity and objective
- Prompt ID: **M3-P2**  |  Official stage: **M3 — Course & Material Upload — First Vertical Thread**  |  Position in stage: 2 of 5  |  Serial step: 17 of 87 (manual section 5)
- Objective: Implement the mandatory security gate that runs before any storage write for `POST /materials`, with early 422 rejection.
- Intended outcome: A reusable upload-validation component (Magic Bytes, size, page count, AV) returning 422 with explicit reasons and persisting nothing on rejection.

> **Discussion execution note:** Execution refinement: follow the MAT-C2 secure-upload/completion slice under accepted ADR-036 (multipart ingress; validate Magic Bytes and limits; antivirus before any storage write) and ADR-037 (MVP PDF/DOCX/PPTX; text-PDF first slice; scanned/OCR deferred). Do not implement direct signed upload or write to quarantine before scanning.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M3 §4, §7, §8
- `00-CORE/appendices/Sequence-Diagrams.md` — §16.1 orange security gate
- `00-CORE/Engineering-Document-v5.md` — §8.3, §18 (50 MB / 300 pages), risk #9 (§1.1–1.5)

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M3-P1 complete.
- Antivirus service reachable (M0-P4) and its tooling decision recorded; if blank STOP (BLOCKED: DR-02).

## E. Implementation instructions (ordered)
1. Implement a validator that checks Magic Bytes against the supported types (Word, PDF, PowerPoint — §7 day-one integrations) and ignores the extension.
2. Enforce size ≤ 50 MB and page count ≤ 300 before storage (§18).
3. Call the antivirus service; an infected or unscannable file is rejected. Failure of the AV service itself must fail closed (reject), never skip the scan (Runbook §32.0).
4. Return 422 Unprocessable Entity with distinct, explicit Arabic-displayable reason codes (unsupported type / infected / oversized) and persist nothing (no storage object, no row).
5. Keep the component independent of the HTTP layer so M3-P3 and the later receipt upload (SA track) can reuse it; the receipt-specific image re-encoding is added in that track, not here.

## F. Explicit exclusions (do NOT implement in this prompt)
- Storage write, DB insert, outbox, endpoint wiring (M3-P3).
- Receipt-specific rules (SA track).

## G. Security and architecture constraints (apply all)
- **File safety.** Magic Bytes are checked (not the extension), an antivirus scan runs before any storage write, and size/page limits are enforced (50 MB / 300 pages, §18). Rejected files return 422 and nothing is persisted (§8.3, risk #9).
- **Secrets.** All secrets live in the per-environment secrets service, never in frontend-reachable environment variables, never in logs, and never shared across environments (§8.2, §26, Runbook §32.1).
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Bad magic bytes with a `.pdf` extension → rejected.
- EICAR-infected file → rejected.
- Oversized file and over-300-page file → rejected.
- AV service unreachable → rejected (fail closed).
- Valid Word/PDF/PPTX samples → accepted; nothing persisted by the validator itself.

## I. Definition of Done (all must be observable and true)
- All three rejection classes return 422 with distinct reasons and persist nothing.
- AV outage fails closed.
- Validator is reusable and has passing tests.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M3-P2. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M3-P3 — POST /courses and POST /materials with idempotency, storage, transaction and outbox

*Position: prompt 3 of 5 in M3. Prerequisites: M3-P1, M3-P2, M2-P2.*

````markdown
# PROMPT M3-P3 — POST /courses and POST /materials with idempotency, storage, transaction and outbox

## A. Identity and objective
- Prompt ID: **M3-P3**  |  Official stage: **M3 — Course & Material Upload — First Vertical Thread**  |  Position in stage: 3 of 5  |  Serial step: 18 of 87 (manual section 5)
- Objective: Implement `POST /courses` and `POST /materials` following the redesigned §16.1 sequence exactly, ending with a transactional Outbox insert and the pg_cron relay to the queue.
- Intended outcome: Course creation and upload endpoints; duplicate `Idempotency-Key` returns the same `materialId`; the job is never lost even if the queue connection dies mid-flow.

> **Discussion execution note:** Execution refinement: this prompt contributes to `MAT-C1` (idempotent upload intent) and `MAT-C2` (approved secure upload/completion). ADR-036 is accepted: keep multipart ingress and scan before any storage write. Direct signed upload is not part of the approved design. Independent QA is required before the next dependent card.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `00-CORE/appendices/Sequence-Diagrams.md` — §16.1 redesigned sequence (idempotency box, atomic transaction box, Outbox note)
- `03-PRODUCT/MVP-Roadmap.md` — M3 §4, §8
- `00-CORE/Engineering-Document-v5.md` — §4.4, §4.7, §8.1
- `02-TESTING/Testing-Strategy.md` — §22.5 idempotency tests; ADR-018

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M3-P1/P2 complete; M2-P2 RBAC middleware exists; `idempotency_keys` and `outbox_events` exist (M1-P3).
- DR-02 queue-technology resolution recorded; if blank STOP for the relay step only.

## E. Implementation instructions (ordered)
1. `POST /courses`: authenticated, `course.create` permission check, creates the course in the caller's organization.
2. `POST /materials` (multipart, `Idempotency-Key` required): run the M3-P2 validation gate → check `idempotency_keys` (same key + same body → return stored `materialId` without re-execution; same key + different body → 422 `Idempotency-Key Conflict`, `request_hash` compared) → store raw file in Supabase Storage → **BEGIN** → insert `course_materials(status=uploaded)` + `idempotency_keys` + `outbox_events(ProcessMaterial)` + `background_jobs(status=queued)` → **COMMIT** → respond 202 Accepted with `materialId`.
3. Implement the pg_cron Outbox relay that publishes pending `outbox_events` to the queue at-least-once, marks them delivered, and retries; relay publication must be idempotent per event id.
4. Enforce `material.upload` permission and course ownership in the application layer before any domain call.
5. Rate limiting/capability gate positions remain placeholders (M9/M12).

## F. Explicit exclusions (do NOT implement in this prompt)
- Worker that consumes the job and the Service-Role `queue-consumer` (M3-P4).
- Extraction, chunking, embedding (M4).
- Frontend (M3-P5).

## G. Security and architecture constraints (apply all)
- **Idempotency and reliability.** Every POST that creates a resource or deducts credit requires an `Idempotency-Key` header (UUID); the first result is stored for 24 hours in `idempotency_keys` together with `request_hash`; the same key with a different body returns 422 `Idempotency-Key Conflict`, and the same key with the same body returns the stored result without re-execution (§4.7, ADR-018). Job creation uses the Outbox pattern (`outbox_events` inserted in the same transaction as the business row, relayed by pg_cron) so that no job is silently lost (Sequence-Diagrams §16.1).
- **File safety.** Magic Bytes are checked (not the extension), an antivirus scan runs before any storage write, and size/page limits are enforced (50 MB / 300 pages, §18). Rejected files return 422 and nothing is persisted (§8.3, risk #9).
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Rejected file → 422, nothing persisted (no row, no storage object, no outbox row).
- Duplicate `Idempotency-Key` with same body → same `materialId`, no duplicate row.
- Same key, different body → 422 conflict, neither request executed.
- Concurrent identical requests with the same key → exactly one execution (unique constraint decides).
- Outbox-relay test: break the queue connection after COMMIT; the job is still delivered by the pg_cron relay once the connection returns.
- Unauthorized user (no `material.upload` or not course owner) → 403 before domain logic.

## I. Definition of Done (all must be observable and true)
- A signed-in professor creates a course and uploads a file; the file is scanned and stored; a `background_jobs` row exists in `queued` state.
- Killing the queue connection during upload does not lose the job.
- Idempotency behaviors (same, conflict, concurrent) are proven by tests.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M3-P3. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M3-P4 — Background worker, queue-consumer and the first Isolation Bypass Registry entry

*Position: prompt 4 of 5 in M3. Prerequisites: M3-P3; DR-02 Worker-host resolution; R-02 source coverage; ADR-035 accepted.*

````markdown
# PROMPT M3-P4 — Background worker, queue-consumer and the first Isolation Bypass Registry entry

## A. Identity and objective
- Prompt ID: **M3-P4**  |  Official stage: **M3 — Course & Material Upload — First Vertical Thread**  |  Position in stage: 4 of 5  |  Serial step: 19 of 87 (manual section 5)
- Objective: Stand up the Background Worker process and the single `queue-consumer` file — the only place the Service Role key may appear — and register Type 1 in the Isolation Bypass Registry, with the CI Service-Role scan extended.
- Intended outcome: A worker that receives `ProcessMaterial` jobs, reads only `tenant_id` with the Service Role, then opens a tenant-scoped connection and updates `background_jobs`; registry entry #1 documented; CI scan enforces the confinement.

> **Owner-approved amendment (ADR-035, 2026-11-13):** Retain the existing ADR-024 Type-1 exception. Exactly one `queue-consumer` file may use the Service Role solely to discover the job tenant before switching to tenant-scoped access. Do not create discovery/worker roles or new SECURITY DEFINER functions. Verify the boundary with automated scans and restricted-role QA.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M3 §4 last bullet, §7, §8
- `00-CORE/Engineering-Document-v5.md` — §4.4 (the only Service Role exception; risk #20), §8.1, §15.2 Background Worker row
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.1 secrets table (`SUPABASE_SERVICE_ROLE_KEY` only within `queue-consumer`)
- `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` — §4 and §8.2 (the existing `queue-consumer` is the only Service-Role consumer; reuse its tenant-scoped connection pattern)

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M3-P3 complete; `docs/security/ISOLATION-BYPASS-REGISTRY.md` exists with zero entries.
- Worker host decision recorded (DR-02); if blank STOP.

## E. Implementation instructions (ordered)
1. Create the Background Worker process per the owner's host decision, delivering `ProcessMaterial` jobs with at-least-once semantics and `background_jobs` state transitions (`queued → running → succeeded|failed`), retry attempts counted.
2. Create exactly one file named `queue-consumer` containing the only reference to the Service Role key. Its sole use: read the `tenant_id` of the job, then open a **tenant-scoped** database connection (RLS applies from then on). Nothing else is read or written with the Service Role.
3. Make the worker handler for `ProcessMaterial` a stub in this prompt that marks the job `running` and `succeeded` via the tenant-scoped connection without processing (processing arrives in M4). Do not let it write `course_materials.status=ready`.
4. Add the first registry entry to `docs/security/ISOLATION-BYPASS-REGISTRY.md`: Type 1, file-scoped, purpose, owner, tests, review rule (dual code review on any change to the file). State again that the registry is closed at two entries (Type 2 in M10).
5. Extend the CI Service-Role scan: fail when the secret name or Service-Role client constructor appears anywhere other than `queue-consumer`; also fail for any use in `apps/admin` or `/admin/*` (extension of risk #20, ADR-032 §8 CI check 1).
6. Document in the worker README exactly how a tenant-scoped connection is opened so the later admin read-model handler (SA track) reuses it rather than creating another path.

## F. Explicit exclusions (do NOT implement in this prompt)
- Extraction/chunking/embedding (M4).
- Any second Service-Role consumer or any use outside `queue-consumer`.
- Type 2 registry entry (M10).

## G. Security and architecture constraints (apply all)
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Idempotency and reliability.** Every POST that creates a resource or deducts credit requires an `Idempotency-Key` header (UUID); the first result is stored for 24 hours in `idempotency_keys` together with `request_hash`; the same key with a different body returns 422 `Idempotency-Key Conflict`, and the same key with the same body returns the stored result without re-execution (§4.7, ADR-018). Job creation uses the Outbox pattern (`outbox_events` inserted in the same transaction as the business row, relayed by pg_cron) so that no job is silently lost (Sequence-Diagrams §16.1).
- **Secrets.** All secrets live in the per-environment secrets service, never in frontend-reachable environment variables, never in logs, and never shared across environments (§8.2, §26, Runbook §32.1).
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- CI Service-Role scan passes; adding the key reference to another file makes it fail.
- Worker integration test: a queued job transitions queued → running → succeeded via a tenant-scoped connection; verify through the test that after the tenant lookup RLS is in effect (a cross-tenant row is not readable in the same connection).
- Redelivery of the same job does not double-process.
- Registry document lists exactly one entry.

## I. Definition of Done (all must be observable and true)
- A worker consumes jobs; `queue-consumer` is the only file referencing the Service Role key (CI-checked).
- Registry entry #1 is documented and tested; exactly one entry exists.
- Killing the queue connection mid-flow (from M3-P3) still results in delivered jobs.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.
- If implementing a handler seems to need Service-Role use beyond reading `tenant_id`, STOP: that would be a third exception (needs a new ADR).

## Execution boundary
Execute only prompt M3-P4. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M3-P5 — Course creation form and upload widget

*Position: prompt 5 of 5 in M3. Prerequisites: M3-P3.*

````markdown
# PROMPT M3-P5 — Course creation form and upload widget

## A. Identity and objective
- Prompt ID: **M3-P5**  |  Official stage: **M3 — Course & Material Upload — First Vertical Thread**  |  Position in stage: 5 of 5  |  Serial step: 20 of 87 (manual section 5)
- Objective: Build the bilingual professor course-entry/dashboard surface and file-upload widget with progress and explicit rejection messaging, following ADR-034.
- Intended outcome: A professor can see a course-first Dashboard, switch course cards between Grid/List, search/sort courses, create a course, and upload a file in English LTR or Arabic RTL. Rejection messages are localized and clear.

> **Discussion execution note:** Execution refinement: this UI participates in MAT-C1 through MAT-C3. Deliver a minimal, progressively integrated upload/status surface; do not defer all user-visible behavior to a final frontend-only card.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M3 §5, §10
- `00-CORE/Engineering-Document-v5.md` — §26 i18n, §6.4 tone (assistant, not decider), risk #17 (≤3 steps, no technical jargon)
- `00-CORE/appendices/Sequence-Diagrams.md` — §16.1 FE messages
- `00-CORE/appendices/ADR-034-Professor-Workspace-and-Exam-Lifecycle.md` — D1/D2
- `04-DESIGN/Professor-Workspace-UI-Spec.md` — §§1–4
- `00-CORE/Engineering-Document-v5.md` — §14.3 module ownership and public interfaces
## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M3-P3 complete; M2-P3 shell exists.

## E. Implementation instructions (ordered)
1. Implement the course-first Dashboard layout: a concise Needs Your Attention area (only actionable items), Your Courses as the primary area, and concise Recent Activity only when it can be derived from existing source-supported course/material data. Do not create a new activity-log table/event stream or an analytics-heavy dashboard.
2. Course cards default to Grid with a Grid/List toggle; search and sorting work in both views. Use the public course-list read/query contract owned by `modules/courses` for Dashboard and All Courses; apply the authenticated professor's existing organization/course authorization and RLS, and return only existing source-supported course identity/summary fields. If the contract is absent, add the smallest course-owned list query/use case and read endpoint required by this UI, then document its request/response contract. Do not add a dashboard projection table, activity table, analytics store, new course fields, or direct course-table queries from `apps/web`. Keep cards limited to course identity and source-supported summary data.
3. Implement the course creation form (name; specialty fixed to the single seeded value, no other options) and the upload widget with progress. Apply ADR-036: multipart ingress, validate Magic Bytes and limits, scan before any storage write. Do not implement direct signed upload or pre-scan quarantine storage.
4. Generate/send the `Idempotency-Key` per upload attempt (reuse it for retry of the same request/file); show the existing 202 processing response.
5. Localize the three existing 422 rejection reasons (unsupported type / infected / oversized) in English and Arabic; MVP material formats are PDF/DOCX/PPTX under ADR-037; the first vertical slice handles text-based PDF only. Do not invent lifecycle states or rejection codes.
6. Use global and course-context navigation only as defined by ADR-034; no dormant entry points. Keep course registration within three simple steps (risk #17).

## F. Explicit exclusions (do NOT implement in this prompt)
- Material status polling/indicator and re-upload (M4-P5).
- Style profile or exam UI.

## G. Security and architecture constraints (apply all)
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **MVP scope.** Only the Personal Plan is active (Engineering Document §28). Dormant, future and rejected capabilities get at most the schema/interface scaffolding the roadmap names for the current milestone, never a working feature. The Question Marketplace is *rejected*: no table, route, module or UI, not even scaffolding. There are no students in the system (§15.1).
- **Idempotency and reliability.** Every POST that creates a resource or deducts credit requires an `Idempotency-Key` header (UUID); the first result is stored for 24 hours in `idempotency_keys` together with `request_hash`; the same key with a different body returns 422 `Idempotency-Key Conflict`, and the same key with the same body returns the stored result without re-execution (§4.7, ADR-018). Job creation uses the Outbox pattern (`outbox_events` inserted in the same transaction as the business row, relayed by pg_cron) so that no job is silently lost (Sequence-Diagrams §16.1).
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- E2E: sign in → course-first dashboard → create course → upload a valid file → see the existing processing response.
- Rendering: English LTR and Arabic RTL for dashboard, course form, upload control and rejection messages.
- Grid/List toggle preserves the current search/sort state and does not mutate domain data.
- Course-list query tests verify search and supported sorting against existing course records, current professor/course authorization, and RLS; no dashboard projection/activity table or direct UI-to-table query is introduced.
- Bad type, infected (EICAR) and oversized files each show their own localized message and create nothing.
- Double-click/retry upload does not create duplicate materials (same idempotency key).

## I. Definition of Done (all must be observable and true)
- A signed-in professor can navigate the course-first dashboard, change Grid/List view, create a course and upload a file in either language; localized rejections are clear; the existing API/worker path creates the expected queued job.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M3-P5. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M3-G — M3 completion gate

````markdown
# PROMPT M3-G — M3 completion gate

## A. Identity and objective
- Prompt ID: **M3-G**  |  Stage: **M3 — Course & Material Upload — First Vertical Thread** exit gate  |  Serial step: 21 of 87 (manual section 5)
- Objective: verify, against the complete source-defined scope, that M3 — Course & Material Upload — First Vertical Thread is finished, integrated and safe. This is a verification-only prompt.

## B. Role and boundaries
You are the verifier. Do **not** implement features and do not fix defects here; a defect makes the affected requirement `FAIL` and names the prompt that must be re-run. You may run tests, queries and scans and add verification-only test files if a required test is missing from the repository. Do not weaken, skip or delete any test.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

- `03-PRODUCT/MVP-Roadmap.md` — M3 §8, §10
- `00-CORE/appendices/Sequence-Diagrams.md` — §16.1
- `02-TESTING/Testing-Strategy.md` — §22.5
- `00-CORE/appendices/ADR-034-Professor-Workspace-and-Exam-Lifecycle.md` — D1 and §3.9
- `04-DESIGN/Professor-Workspace-UI-Spec.md` — §§2–4

## D. Preconditions
- M3-P1…M3-P5 report DoD PASS.

## E. Verification procedure (ordered)
1. On Staging, create a course and upload a valid file through the UI; confirm file stored and `background_jobs` row `queued` then delivered.
2. Verify the Dashboard/All Courses list is served through the public `courses` query contract; test search, supported sorting, correct course identity/summary fields, and unauthorized/cross-tenant access denial using the real application role.
3. Run the three rejection cases; confirm 422 and no persisted data.
4. Run the idempotency matrix (same key/body, same key/different body, concurrent).
5. Run the Outbox kill-queue test again end to end.
6. Run CI Service-Role scan and review the registry (exactly one entry).
7. Run the full RLS suite including M3 tables.

## F. Explicit exclusions
- No new features, no scope expansion, no work belonging to a later stage, no edits to documentation under `DOCS_ROOT`.

## G. Constraints to re-verify
- **Idempotency and reliability.** Every POST that creates a resource or deducts credit requires an `Idempotency-Key` header (UUID); the first result is stored for 24 hours in `idempotency_keys` together with `request_hash`; the same key with a different body returns 422 `Idempotency-Key Conflict`, and the same key with the same body returns the stored result without re-execution (§4.7, ADR-018). Job creation uses the Outbox pattern (`outbox_events` inserted in the same transaction as the business row, relayed by pg_cron) so that no job is silently lost (Sequence-Diagrams §16.1).
- **File safety.** Magic Bytes are checked (not the extension), an antivirus scan runs before any storage write, and size/page limits are enforced (50 MB / 300 pages, §18). Rejected files return 422 and nothing is persisted (§8.3, risk #9).
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).

## H. Required checks
- E2E upload, rejection tests, idempotency tests, outbox test, Service-Role scan, RLS suite.

## I. Pass criteria
- A signed-in professor creates a course and uploads a file; the file is scanned and stored; a `background_jobs` row exists in `queued` state; killing the queue connection does not lose the job (Roadmap M3 DoD).
- Registry holds exactly one entry.

## J. Required completion report (milestone completion report)
Produce a table with one row per requirement in the stage's coverage table (requirement, source, prompt ID, verification actually performed, evidence such as command output/query result/test name, status). Use exactly these statuses: `PASS` (all required scope and exit criteria satisfied, supported by evidence), `FAIL` (required implementation or verification incomplete or failing), `BLOCKED` (an authoritative decision or prerequisite is missing; cite the Decision Register entry). Then give the overall stage status. Do not declare `PASS` while any required item is incomplete unless the sources explicitly allow it to remain unresolved.

## K. Stop conditions
Stop and report if verification would require an undocumented decision, an unauthorized security exception, or a change of scope. Never infer a pass from the existence of files.

## Execution boundary
Execute only M3-G. A new stage must not begin until this gate passes and the owner authorizes it. After the report, stop.
````
