## M4 — AI Provider Gateway & Embedding Pipeline


> **Active documentation baseline (2026-11-13):** Read `DOCS_ROOT/_meta/OWNER-DECISIONS.md` and the accepted ADRs referenced by this stage. ADR-035–ADR-041 supersede any older discussion note in this prompt that labels DR-14…DR-20 unresolved. The active prompt source is this milestone file; the original monolithic manual is historical only.
**Objective.** Uploaded content is extracted, chunked, embedded and retrievable through a single AI Gateway (Roadmap M4; second half of §16.1).

**Dependencies.** Prerequisites: M3. Enables: M5, M6.

**Prompts of this stage** (serial steps in section 5.1): `M4-P1` (step 22), `M4-P2` (step 23), `M4-P3` (step 24), `M4-P4` (step 25), `M4-P5` (step 26), `M4-G` (step 27).

### Requirements-to-prompts coverage (M4)

| Requirement | Source | Prompt ID | Prerequisites | Verification | Completion evidence (to be supplied in the report) | Status |
|---|---|---|---|---|---|---|
| AI Provider Gateway wrapping Claude + fallback; embedding calls through the same Gateway | RM M4 §4; ED §6.2 | M4-P1 | M3 gate; DR-02 embedding model/provider and fallback provider resolutions | Failover tests; static import check | Test output | Covered |
| embeddings table with embedding_model_version and content_hash + RLS, per-course index | RM M4 §3; ED §5.3, §6.6 | M4-P1 | M3 gate; DR-02 embedding model/provider and fallback provider resolutions | RLS tests | Test output | Covered |
| Extractor (mammoth, PDF lib, PPTX XML, Tesseract) and paragraph/heading-aware Chunker with page/paragraph numbers | RM M4 §4; ED §4.3 | M4-P2 | M4-P1; DR-02 PDF-library resolution | Fixture tests | Test output | Covered |
| Atomic transaction: embeddings + status ready + job succeeded; content-hash dedup; 3 retries; failure path + notification | RM M4 §4, §8; SQ §16.1 | M4-P3 | M4-P1, M4-P2, M3-P4 | E2E and failure tests | Test output | Covered |
| Extracted content treated as data, never in system channel | RM M4 §7; ED §8.3 | M4-P3 | M4-P1, M4-P2, M3-P4 | Payload recorder test | Test output | Covered |
| [SA hook] ai_model_pricing seeded from documented prices; cost snapshot at call time; every attempt recorded | A32 §2 D5, §11 M4; A33 §2.2 | M4-P4 | M4-P1, M1-P4, M3-P4; DR-04/DR-05 awareness | Snapshot and failure-attempt tests | Test output | Covered (embedding/cache prices not documented → BLOCKED where absent) |
| [SA hook] AIUsageRecorded via Outbox; trusted handler idempotent; DLQ + alert | A32 §5.1; A33 §4, §5 | M4-P4 | M4-P1, M1-P4, M3-P4; DR-04/DR-05 awareness | Redelivery + DLQ tests | Test output | Covered (DR-04 identity question) |
| ai_usage cost columns in M4 | A32 §11 M4 | M4-P4 | M4-P1, M1-P4, M3-P4; DR-04/DR-05 awareness | — | — | BLOCKED: DR-05 (roadmap creates ai_usage in M6) |
| Material status indicator with re-upload on failure | RM M4 §5 | M4-P5 | M4-P3 | E2E | Test output | Covered |

### M4-P1 — AI Provider Gateway (embedding and generation) and embeddings table

*Position: prompt 1 of 5 in M4. Prerequisites: M3 gate; DR-02 embedding model/provider and fallback provider resolutions.*

````markdown
# PROMPT M4-P1 — AI Provider Gateway (embedding and generation) and embeddings table

## A. Identity and objective
- Prompt ID: **M4-P1**  |  Official stage: **M4 — AI Provider Gateway & Embedding Pipeline**  |  Position in stage: 1 of 5  |  Serial step: 22 of 87 (manual section 5)
- Objective: Build the single AI Provider Gateway in `ai-pipeline/` wrapping the primary (Claude) and the fallback provider, covering embedding calls as well as generation, plus the `embeddings` table.
- Intended outcome: A Gateway module with retry (3 attempts, escalating backoff) and automatic failover; `embeddings` table with `embedding_model_version` and `content_hash`, RLS, per-course index.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M4 §3, §4 first bullet, §6
- `00-CORE/Engineering-Document-v5.md` — §6.2 (all AI calls incl. embedding go through the Gateway), §6.3, §6.6, §4.3 pipeline table, §4.4, §5.3, ADR-004
- `00-CORE/appendices/Sequence-Diagrams.md` — §16.1 Embed loop
- `02-TESTING/Testing-Strategy.md` — §22.8 (Provider swap regression)
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.3 embedding-model config value; §32.7 Failover check

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M3 gate passed; DR-02 resolutions recorded for the embedding model/provider and the fallback AI provider (if blank STOP: BLOCKED).
- Secrets for both providers exist (M0).

## E. Implementation instructions (ordered)
1. Create the Gateway interface in `modules/ai-pipeline/gateway`: `embed(chunks)`, `generate(prompt, promptVersion)`, `analyze/classify` entry points to be used later by other modules; each carries separate `system` and `user` fields, a prompt-version identifier and a purpose tag (`embedding`, `generation`, `style_profile`, `classification`).
2. Implement primary (Claude) and fallback provider adapters per the owner's DR-02 resolution; retry policy: embedding up to 3 attempts with escalating backoff (§4.4); generation and style analysis 2 attempts then automatic failover (§4.6, §6.2).
3. Create `embeddings`: chunk text, page/paragraph number, `course_id`, `material_id`, `embedding_model_version` (from the configuration value, §6.6), `content_hash`, vector column; RLS; per-course logical index (§5.3). Full Recall@k validation is deferred (ADR-004 update) — do not add it.
4. Expose the configured `embedding_model_version` as a single configuration value read at embedding time (Runbook §32.3).
5. Add a contract test harness that records every Gateway request payload so later prompts can assert what never appears in a payload.
6. Every Gateway call produces a usage record for the SA-hook (done in M4-P4); in this prompt expose a hook point the usage recorder will use but do not implement the ledger here.

## F. Explicit exclusions (do NOT implement in this prompt)
- Extractor, chunker, job handler (M4-P2/P3).
- Style profile, generation prompts (M5/M6).
- Cost ledger and `AIUsageRecorded` (M4-P4).
- Recall@k statistical validation (M11).

## G. Security and architecture constraints (apply all)
- **AI Provider Gateway only.** Every call to an AI model (generation, embedding, classification, style analysis) goes through the single AI Provider Gateway in `ai-pipeline/` with retry and automatic failover to the fallback provider (§6.2, §4.6). Extracted document text is data only and is never concatenated into the system-instruction channel; system prompt and user content are separate fields on every call (§8.3). Every prompt template is versioned and immutable (§6.3). Structured output is validated with Zod (or equivalent) before persistence.
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Secrets.** All secrets live in the per-environment secrets service, never in frontend-reachable environment variables, never in logs, and never shared across environments (§8.2, §26, Runbook §32.1).
- **Migrations are forward-compatible.** Every migration must work with the previous application version still running (Expand/Contract). No automatic down-migration is assumed anywhere; a broken migration is fixed forward (§26, ADR-016).
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Unit tests with provider stubs: primary success; primary fails twice → fallback engages; both fail → typed final error.
- Payload-separation test: system and user fields are distinct on every call.
- RLS tests for `embeddings`; `embedding_model_version` is stamped on every inserted row.
- Gateway is the only module importing a provider SDK (static check).

## I. Definition of Done (all must be observable and true)
- Gateway exists with retry and failover proven by tests; embedding calls go through it.
- `embeddings` exists with RLS, `embedding_model_version` and `content_hash`.
- No module other than the Gateway imports a provider SDK.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M4-P1. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M4-P2 — Extractor and Chunker with page/paragraph preservation

*Position: prompt 2 of 5 in M4. Prerequisites: M4-P1; DR-02 PDF-library resolution; ADR-037 and ADR-039.*

````markdown
# PROMPT M4-P2 — Extractor and Chunker with page/paragraph preservation

## A. Identity and objective
- Prompt ID: **M4-P2**  |  Official stage: **M4 — AI Provider Gateway & Embedding Pipeline**  |  Position in stage: 2 of 5  |  Serial step: 23 of 87 (manual section 5)
- Objective: Build the text extraction and paragraph/heading-aware chunking stages that preserve page/paragraph numbers per chunk — the citation foundation.
- Intended outcome: text extractors for PDF (first vertical slice), DOCX (mammoth) and PPTX (XML parsing). Scanned/image-only pages are not OCR-processed in MVP. Extracted evidence is typed and provenance-preserving under ADR-039.

> **Owner-approved amendments (ADR-037–039, 2026-11-13):** MVP accepts PDF, DOCX and PPTX; the first vertical slice implements text-based PDF only. OCR and scanned-page extraction are out of scope. Non-extractable pages must be surfaced as excluded/unprocessed, never silently represented as evidence. Evidence blocks are typed `PROSE|CODE|TABLE|MATH` and assessed `verified|suspect|unverified`; only verified PROSE is eligible for question generation v1. Preserve page/paragraph provenance.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M4 §4 bullets 2–3, §7
- `00-CORE/Engineering-Document-v5.md` — §4.3 pipeline table (extraction by type; semantic chunking, page/paragraph kept mandatorily), risk #3 (Arabic chunking quality)
- `00-CORE/appendices/Sequence-Diagrams.md` — §16.1 Extractor/Chunker steps

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M4-P1 complete; PDF library decision recorded (DR-02).

## E. Implementation instructions (ordered)
1. Implement the text-based PDF extractor first using the owner-selected library. Preserve stable page provenance and surface empty/scanned-only pages as excluded or unprocessed; never run OCR.
2. Implement the Chunker for the PDF vertical slice: split by paragraph and heading boundaries (never fixed-size character splits), and keep page and paragraph/block locator on every chunk.
3. Run PDF extraction, provenance, empty-page and chunk-boundary tests. Do not expand to another format until the PDF slice is green.
4. After the PDF slice tests pass within this card, add DOCX extraction (`mammoth`) and PPTX text/XML extraction as the remaining accepted MVP formats. Preserve format-specific source/page/paragraph provenance and explicit extraction failures.
5. Treat extracted content strictly as data: it is returned as typed evidence blocks and never used to build system instructions (§8.3). Apply ADR-039 quality labels; only verified `PROSE` may later enter generation v1.
6. Add representative Arabic/English text fixtures for basic Unicode and paragraph integrity. This is not an advanced Arabic-quality guarantee or an OCR task.
7. Return structured results with provenance and typed evidence without calling the Gateway; embedding happens in M4-P3.

## F. Explicit exclusions (do NOT implement in this prompt)
- Embedding calls, persistence, job handler (M4-P3).
- Any change to upload validation.

## G. Security and architecture constraints (apply all)
- **AI Provider Gateway only.** Every call to an AI model (generation, embedding, classification, style analysis) goes through the single AI Provider Gateway in `ai-pipeline/` with retry and automatic failover to the fallback provider (§6.2, §4.6). Extracted document text is data only and is never concatenated into the system-instruction channel; system prompt and user content are separate fields on every call (§8.3). Every prompt template is versioned and immutable (§6.3). Structured output is validated with Zod (or equivalent) before persistence.
- **File safety.** Magic Bytes are checked (not the extension), an antivirus scan runs before any storage write, and size/page limits are enforced (50 MB / 300 pages, §18). Rejected files return 422 and nothing is persisted (§8.3, risk #9).
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Per-type extraction tests (DOCX, text PDF, PPTX) plus a scan-only fixture proving no OCR is attempted and excluded/unprocessed pages never become evidence.
- Chunk tests: every chunk has page and paragraph numbers; no chunk crosses a heading boundary; Arabic fixtures keep paragraph integrity.
- A fixture containing an injected instruction is extracted as plain data and no code path passes it as a system instruction (asserted via the Gateway payload recorder in later prompts).

## I. Definition of Done (all must be observable and true)
- Text-PDF vertical slice passes before expansion; DOCX and PPTX extraction then pass format-specific tests. Every usable chunk carries page/paragraph provenance; scan-only content is explicitly excluded/unprocessed and never becomes evidence. No OCR code/path is introduced. Do not claim advanced Arabic-document quality until a separately approved language-quality contract exists.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M4-P2. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M4-P3 — Embedding job: dedup, retries, atomic commit and failure path

*Position: prompt 3 of 5 in M4. Prerequisites: M4-P1, M4-P2, M3-P4.*

````markdown
# PROMPT M4-P3 — Embedding job: dedup, retries, atomic commit and failure path

## A. Identity and objective
- Prompt ID: **M4-P3**  |  Official stage: **M4 — AI Provider Gateway & Embedding Pipeline**  |  Position in stage: 3 of 5  |  Serial step: 24 of 87 (manual section 5)
- Objective: Replace the stub `ProcessMaterial` handler with the real pipeline: content-hash dedup → extract → chunk → embed via Gateway (3 attempts) → atomic commit, with a defined failure path and notification.
- Intended outcome: A material reaches `status=ready` with real embeddings retrievable by `course_id`; duplicates skip re-embedding; failures set `failed` and notify the professor.

> **Owner-approved amendments (ADR-037–039, 2026-11-13):** Apply the approved material-format and evidence contracts. Only activated formats are processed; preserve page-level provenance and typed evidence quality. The generation eligibility gate is verified PROSE only. Do not invent new material lifecycle states without a schema-level ADR.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `00-CORE/appendices/Sequence-Diagrams.md` — §16.1 worker half (hash check, embed loop, atomic transaction, failure break)
- `03-PRODUCT/MVP-Roadmap.md` — M4 §4 last four bullets, §8, §10
- `00-CORE/Engineering-Document-v5.md` — §17 (MaterialProcessed event; idempotency materialId + content hash), §19.1 (hash reuse), §4.4, §6.6

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M4-P1/P2 and M3-P4 complete.

## E. Implementation instructions (ordered)
1. In the worker handler: set `background_jobs=running`; download the file; compute the content hash; if embeddings with the same hash exist, link the material to the existing index and set `ready` (no re-embedding).
2. Otherwise extract, chunk, and call `Gateway.embed` with up to 3 attempts and escalating backoff; the Gateway handles failover.
3. On success, in **one transaction**: insert embeddings (with `embedding_model_version`), set `course_materials.status=ready`, set `background_jobs=succeeded`; then publish `MaterialProcessed` (idempotency: materialId + content hash) with 3 attempts to Notifications, Analytics and Instructor Intelligence consumers (stubs allowed; no new product logic).
4. On failure after all attempts: `course_materials.status=failed`, `background_jobs=failed`, notify the professor to re-upload.
5. Treat extracted content as data only; never place it in a system-instruction field.
6. Idempotent against redelivery: reprocessing the same job must not duplicate embeddings.

## F. Explicit exclusions (do NOT implement in this prompt)
- Status indicator UI (M4-P5).
- Cost ledger events (M4-P4).
- Style profile and generation retrieval (M5/M6; retrieval query is built in M6).

## G. Security and architecture constraints (apply all)
- **AI Provider Gateway only.** Every call to an AI model (generation, embedding, classification, style analysis) goes through the single AI Provider Gateway in `ai-pipeline/` with retry and automatic failover to the fallback provider (§6.2, §4.6). Extracted document text is data only and is never concatenated into the system-instruction channel; system prompt and user content are separate fields on every call (§8.3). Every prompt template is versioned and immutable (§6.3). Structured output is validated with Zod (or equivalent) before persistence.
- **Idempotency and reliability.** Every POST that creates a resource or deducts credit requires an `Idempotency-Key` header (UUID); the first result is stored for 24 hours in `idempotency_keys` together with `request_hash`; the same key with a different body returns 422 `Idempotency-Key Conflict`, and the same key with the same body returns the stored result without re-execution (§4.7, ADR-018). Job creation uses the Outbox pattern (`outbox_events` inserted in the same transaction as the business row, relayed by pg_cron) so that no job is silently lost (Sequence-Diagrams §16.1).
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **File safety.** Magic Bytes are checked (not the extension), an antivirus scan runs before any storage write, and size/page limits are enforced (50 MB / 300 pages, §18). Rejected files return 422 and nothing is persisted (§8.3, risk #9).
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- End-to-end on Staging: upload → `ready` with embeddings retrievable by `course_id`.
- Forced primary-embedding failure → fallback engages within the retry window.
- Duplicate file (same content hash) skips re-embedding and still reaches `ready`.
- All embeddings carry the configured `embedding_model_version`.
- Forced total failure → `failed`, job `failed`, notification created.
- Redelivery of the same job creates no duplicate embeddings.
- A fixture with an injected instruction never appears in any system field of a recorded Gateway payload.

## I. Definition of Done (all must be observable and true)
- A course material reaches `status=ready` with real embeddings retrievable by `course_id`; a simulated primary-provider failure proves fallback engagement.
- Atomic transaction proven: an injected failure mid-commit leaves no partial state.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M4-P3. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M4-P4 — [SA hook] Model pricing, cost recording and AIUsageRecorded event

*Position: prompt 4 of 5 in M4. Prerequisites: M4-P1, M1-P4, M3-P4; DR-04/DR-05 awareness.*

````markdown
# PROMPT M4-P4 — [SA hook] Model pricing, cost recording and AIUsageRecorded event

## A. Identity and objective
- Prompt ID: **M4-P4**  |  Official stage: **M4 — AI Provider Gateway & Embedding Pipeline (ADR-032 §11 hook)**  |  Position in stage: 4 of 5  |  Serial step: 25 of 87 (manual section 5)
- Objective: From the first Gateway call, record every provider attempt's cost with a price snapshot, emit `AIUsageRecorded` through the Outbox, and write `admin_cost_ledger` idempotently via a trusted handler that reuses the `queue-consumer` tenant-scoped connection.
- Intended outcome: `ai_model_pricing` seeded with dated prices; every Gateway attempt (success or billable failure) produces exactly one ledger row per source event; redelivery never duplicates cost; a pricing change never rewrites old rows.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — §2 D5 (1–3), §4.1 `ai_model_pricing`, §5.1 events table (`AIUsageRecorded`: 5 retries + DLQ), §11 M4 hook ('most important hook')
- `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` — §2.2 (recorded AI cost semantics; source_event_id unique; price changes never alter old events; failures with billable usage recorded), §4 (writes only via trusted handler reusing queue-consumer pattern; DLQ + retry + alert; no misleading zeros), §5 acceptance tests
- `00-CORE/Engineering-Document-v5.md` — §6.1 price table (Sonnet 5 introductory 2$/10$ until 31 Aug 2026 then 3$/15$; Haiku 4.5 1$/5$), §19.1

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M4-P1 Gateway exists; `admin_cost_ledger` exists (M1-P4); `queue-consumer` pattern exists (M3-P4).
- Open items: DR-05 (ai_usage timing — you must NOT create `ai_usage` here) and DR-04 (no Ops read policy). Check `DOCS_ROOT/_meta/OWNER-DECISIONS.md`.

## E. Implementation instructions (ordered)
1. Create `ai_model_pricing` (global settings table, not tenant data): model id, tier, input/output/cache-write/cache-read USD per million tokens, `effective_from`, `effective_to`. RLS/permissions: readable by the application, writable only by migrations/seed (no admin UI in MVP, ADR-033 §1.2). Add the foreign key `admin_cost_ledger.pricing_id → ai_model_pricing` (Expand step planned in M1-P4).
2. Seed prices from the documented values only (Engineering Document §6.1 table) with their documented effective dates: Sonnet 5 at 2$/10$ until 31 Aug 2026 and 3$/15$ afterwards; Haiku 4.5 at 1$/5$. If the embedding model's price or any cache price is not documented, do not invent it: leave the row absent and record BLOCKED for that purpose (cost cannot be shown as reliable).
3. In the Gateway, after every provider attempt that may be billable (success, or failure that returned tokens), compute `cost_usd` **at call time** from the pricing row effective at that moment and emit `AIUsageRecorded` via `outbox_events` with a unique `source_event_id`, purpose, provider, model, tier, outcome, the four token counts, `pricing_id`, `cost_usd`, organization. Never recompute with today's price.
4. Implement the trusted handler for `AIUsageRecorded`: consumes the event (5 retries, then DLQ with an operational alert) and inserts the ledger row through the **tenant-scoped connection pattern created by `queue-consumer`**; `source_event_id` UNIQUE makes redelivery a no-op. The admin application and a professor session never write `admin_*`.
5. Do not create `ai_usage` in this prompt (DR-05). Do not read any raw tenant tables from the handler beyond what the event carries.
6. Expose lag/DLQ state (a simple query/metric) so the later panel can show 'data delayed' instead of a misleading zero (ADR-033 §4).

## F. Explicit exclusions (do NOT implement in this prompt)
- `ai_usage` table (M6 — DR-05).
- Any admin UI or Ops read policy (SA track; DR-04).
- Price editing UI.
- Any new Service-Role use or new DB role.

## G. Security and architecture constraints (apply all)
- **AI Provider Gateway only.** Every call to an AI model (generation, embedding, classification, style analysis) goes through the single AI Provider Gateway in `ai-pipeline/` with retry and automatic failover to the fallback provider (§6.2, §4.6). Extracted document text is data only and is never concatenated into the system-instruction channel; system prompt and user content are separate fields on every call (§8.3). Every prompt template is versioned and immutable (§6.3). Structured output is validated with Zod (or equivalent) before persistence.
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **Idempotency and reliability.** Every POST that creates a resource or deducts credit requires an `Idempotency-Key` header (UUID); the first result is stored for 24 hours in `idempotency_keys` together with `request_hash`; the same key with a different body returns 422 `Idempotency-Key Conflict`, and the same key with the same body returns the stored result without re-execution (§4.7, ADR-018). Job creation uses the Outbox pattern (`outbox_events` inserted in the same transaction as the business row, relayed by pg_cron) so that no job is silently lost (Sequence-Diagrams §16.1).
- **SuperAdmin invariants (ADR-032 §8 SA-1…SA-12, narrowed by ADR-033).** Data-access contract: `apps/admin` has no Service Role and no elevated DB connection string; it imports no `courses`/`exams`/`instructor-intelligence` module; it reads no academic tenant table (courses, materials, embeddings, questions, style profiles, `ai_usage`, `edit_observations`, `candidate_preferences`, Golden Dataset). Its ONLY cross-organization access today is the closed Type-2 exception registered in M10: the tables `subscriptions`, `payments` and `audit_logs`, through `fn_is_billing_ops`, where reads require `billing.view_cross_org`, writes require `billing.manage_cross_org` (two separate permissions, never combined), membership of the singleton `is_internal_ops` organization, and active 2FA; `audit_logs` is readable only for the explicit billing-related `action` allow-list. Global non-tenant configuration tables (`plans`, `plan_prices`, `ai_model_pricing`, read-only `capability_registry`) are not tenant data and need no exception. Cross-organization reads of `payment_proofs` and `admin_*`, any policy based on `analytics.view_cross_org`, and any dedicated projection-writer identity remain BLOCKED by DR-04 until an authoritative security decision permits them (ADR-033 §4, §8.3); never add a new Service-Role path, a new DB role, a `SECURITY DEFINER` aggregate function, or an RLS bypass to make an admin feature work. Every `/admin/*` route passes `requirePermission`; every write also passes `requireAAL2` (recent MFA step-up) and writes an `audit_logs` row with actor, action and before/after inside the same transaction. No free text and no receipt content ever reaches any AI call. Fail closed: any error or missing permission yields 404/403 with no detail. Hiding a navigation item is not authorization; the server checks every request.
- **ADR-033 scope limit.** The MVP admin surface is exactly: overview, payment-proof queue and review, subscriptions/payments (limited commands), recorded-AI-cost totals, and a billing-only audit view. Out of scope: plan/price/limit editing UI, expenses, provider invoices, 'net profit', team management, organization directory, funnel/retention, CSV export, advanced cost explorer, capabilities screen, operational health screen, electronic payment gateway, automatic refunds, OCR/LLM on receipts, impersonation. The UI must never use the phrase 'net profit'; the three permitted figures are 'Confirmed cash revenue', 'Recorded AI cost', and 'Revenue after recorded AI cost' with the fixed note that the last one does not deduct fixed expenses, fees, taxes or unrecorded adjustments.
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Redelivering the same `AIUsageRecorded` event does not double the cost (unique `source_event_id`).
- Changing `ai_model_pricing` mid-period leaves earlier ledger rows unchanged.
- A failed provider attempt with returned tokens is recorded with `outcome=failure`.
- Handler failure → retries → DLQ entry and an operational alert; ledger shows no partial/misleading total.
- Static check: the handler uses no Service-Role reference outside `queue-consumer` and creates no new DB role.
- No ledger column holds free text.

## I. Definition of Done (all must be observable and true)
- Every Gateway attempt produces one ledger row per unique source event with a price snapshot.
- Idempotency and price-snapshot tests pass.
- DLQ/alert behavior is demonstrated.
- No `ai_usage` table, no Ops read policy, no new Service-Role use exists.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.
- If cost can be recorded only through a new privileged identity, STOP (DR-04).

## Execution boundary
Execute only prompt M4-P4. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M4-P5 — Materials Library read/query contract and workspace UI

*Position: prompt 5 of 5 in M4. Prerequisites: M4-P3.*

````markdown
# PROMPT M4-P5 — Materials Library read/query contract and workspace UI

## A. Identity and objective
- Prompt ID: **M4-P5**  |  Official stage: **M4 — AI Provider Gateway & Embedding Pipeline**  |  Position in stage: 5 of 5  |  Serial step: 26 of 87 (manual section 5)
- Objective: Deliver the bilingual Materials Library and Material Workspace: searchable/filterable/paginated data table, quick details drawer, and split PDF workspace, while preserving source-defined material lifecycle states.
- Intended outcome: Professors can efficiently find a material among many files, inspect its status/details, open its PDF workspace, and retry a failed upload using the existing contract.

> **Discussion execution note:** Execution refinement: this UI participates in MAT-C1/MAT-C2/MAT-C3 and must show upload/queued/processing/ready/failure and any accepted partial-coverage information without presenting incomplete content as complete.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M4 §5
- `00-CORE/appendices/Sequence-Diagrams.md` — §16.1 notifications
- `00-CORE/Engineering-Document-v5.md` — §14.4 CourseMaterial lifecycle
- `00-CORE/appendices/ADR-034-Professor-Workspace-and-Exam-Lifecycle.md` — D2/D3 and §3 architectural consequences
- `04-DESIGN/Professor-Workspace-UI-Spec.md` — §5
## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M4-P3 complete.

## E. Implementation instructions (ordered)
1. Show the course's materials in a professional data table, not decorative file cards. Include source-supported document identity, page count when known, processing status and upload/updated time.
2. Use the `courses` module public read/query contract for the library. It must support course-scoped search by material name, quick filters for All/Ready/Processing/Needs Attention using only source-defined states, sorting by name/latest update, and server-side pagination. Reuse existing material storage and lifecycle data; add no new material domain table, activity-log table or cross-module direct query. If the current API has no such read contract, implement the smallest course-owned query contract/route within this card and document its request/response contract. Do not invent new domain states, fields or filters. Implement scope-coverage feedback only as defined by ADR-038 and typed evidence eligibility only as defined by ADR-039; keep the course-material lifecycle states source-defined.
3. Selecting a row opens a lightweight side drawer with summary and safe quick actions. Provide `Open Material` for the dedicated Material Workspace.
4. Material Workspace uses the approved split layout: left PDF page navigation; show a document-provided outline only when it exists in the accepted extraction result; central PDF viewer is the primary pane, and quality/extraction details appear on demand. Do not create chapter entities or an independently editable chapter manager. Do not add chapter entities, chapter manager, automatic chapter discovery or multi-PDF chapter aggregation.
5. Show status updates through polling or the existing notification mechanism; do not add realtime infrastructure. On `failed`, offer re-upload using a new `Idempotency-Key`.
6. Use bilingual EN/LTR and AR/RTL layouts; responsive table treatment may become compact rows/cards on small screens without losing search/filter/sort/actions. No separate new product screen beyond the Materials Library, drawer and file workspace.

## F. Explicit exclusions (do NOT implement in this prompt)
- Style profile and exam screens.
- Real-time infrastructure not already approved.

## G. Security and architecture constraints (apply all)
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **MVP scope.** Only the Personal Plan is active (Engineering Document §28). Dormant, future and rejected capabilities get at most the schema/interface scaffolding the roadmap names for the current milestone, never a working feature. The Question Marketplace is *rejected*: no table, route, module or UI, not even scaffolding. There are no students in the system (§15.1).
- **Idempotency and reliability.** Every POST that creates a resource or deducts credit requires an `Idempotency-Key` header (UUID); the first result is stored for 24 hours in `idempotency_keys` together with `request_hash`; the same key with a different body returns 422 `Idempotency-Key Conflict`, and the same key with the same body returns the stored result without re-execution (§4.7, ADR-018). Job creation uses the Outbox pattern (`outbox_events` inserted in the same transaction as the business row, relayed by pg_cron) so that no job is silently lost (Sequence-Diagrams §16.1).
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- E2E: upload → material appears in the table → status transitions using source-defined states.
- E2E with a forced failure: `failed` is visible, the drawer explains the actionable state, and re-upload works.
- Search, quick filters, sort and server-side pagination return correct results, including empty-result states.
- Row drawer opens; `Open Material` navigates to the split workspace; page navigation/preview does not cross tenant boundaries.
- English LTR and Arabic RTL render correctly; status text uses i18n.
- No unsupported material states or chapter tables are introduced; implement only ADR-037 format scope, ADR-038 coverage gate and ADR-039 evidence eligibility.

## I. Definition of Done (all must be observable and true)
- Materials table, search/filter/sort/pagination, row drawer and split Material Workspace work end to end using only source-defined lifecycle states; re-upload on failure works.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M4-P5. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M4-G — M4 completion gate

````markdown
# PROMPT M4-G — M4 completion gate

## A. Identity and objective
- Prompt ID: **M4-G**  |  Stage: **M4 — AI Provider Gateway & Embedding Pipeline** exit gate  |  Serial step: 27 of 87 (manual section 5)
- Objective: verify, against the complete source-defined scope, that M4 — AI Provider Gateway & Embedding Pipeline is finished, integrated and safe. This is a verification-only prompt.

## B. Role and boundaries
You are the verifier. Do **not** implement features and do not fix defects here; a defect makes the affected requirement `FAIL` and names the prompt that must be re-run. You may run tests, queries and scans and add verification-only test files if a required test is missing from the repository. Do not weaken, skip or delete any test.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

- `03-PRODUCT/MVP-Roadmap.md` — M4 §8, §10
- `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` — §2.2, §5 (idempotency of AIUsageRecorded)
- `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — §11 M4 hook
- `00-CORE/appendices/ADR-034-Professor-Workspace-and-Exam-Lifecycle.md` — D2/D3
- `04-DESIGN/Professor-Workspace-UI-Spec.md` — §5

## D. Preconditions
- M4-P1…M4-P5 report DoD PASS or documented BLOCKED.

## E. Verification procedure (ordered)
1. On Staging, upload a file and verify `status=ready` with embeddings retrievable by `course_id` and the correct `embedding_model_version`.
2. Force primary failure and verify fallback engagement; force duplicate upload and verify no re-embedding.
3. Verify every Gateway attempt produced exactly one `admin_cost_ledger` row; redeliver an event and confirm no duplicate; change a price and confirm old rows unchanged.
4. Verify DLQ/alert on handler failure.
5. Run the RLS suite and Service-Role scan (registry still exactly one entry).
6. Confirm no module other than the Gateway calls a provider and that no extracted text appears in system fields (payload recorder).
7. Verify the Materials Library query contract is course-scoped and supports search, source-defined status filtering, sorting and server-side pagination without adding a new material table or unsupported lifecycle state.
8. Verify row drawer → full split Material Workspace navigation and English LTR / Arabic RTL rendering.
9. Report DR-04/DR-05/DR-02 status.

## F. Explicit exclusions
- No new features, no scope expansion, no work belonging to a later stage, no edits to documentation under `DOCS_ROOT`.

## G. Constraints to re-verify
- **AI Provider Gateway only.** Every call to an AI model (generation, embedding, classification, style analysis) goes through the single AI Provider Gateway in `ai-pipeline/` with retry and automatic failover to the fallback provider (§6.2, §4.6). Extracted document text is data only and is never concatenated into the system-instruction channel; system prompt and user content are separate fields on every call (§8.3). Every prompt template is versioned and immutable (§6.3). Structured output is validated with Zod (or equivalent) before persistence.
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Idempotency and reliability.** Every POST that creates a resource or deducts credit requires an `Idempotency-Key` header (UUID); the first result is stored for 24 hours in `idempotency_keys` together with `request_hash`; the same key with a different body returns 422 `Idempotency-Key Conflict`, and the same key with the same body returns the stored result without re-execution (§4.7, ADR-018). Job creation uses the Outbox pattern (`outbox_events` inserted in the same transaction as the business row, relayed by pg_cron) so that no job is silently lost (Sequence-Diagrams §16.1).
- **SuperAdmin invariants (ADR-032 §8 SA-1…SA-12, narrowed by ADR-033).** Data-access contract: `apps/admin` has no Service Role and no elevated DB connection string; it imports no `courses`/`exams`/`instructor-intelligence` module; it reads no academic tenant table (courses, materials, embeddings, questions, style profiles, `ai_usage`, `edit_observations`, `candidate_preferences`, Golden Dataset). Its ONLY cross-organization access today is the closed Type-2 exception registered in M10: the tables `subscriptions`, `payments` and `audit_logs`, through `fn_is_billing_ops`, where reads require `billing.view_cross_org`, writes require `billing.manage_cross_org` (two separate permissions, never combined), membership of the singleton `is_internal_ops` organization, and active 2FA; `audit_logs` is readable only for the explicit billing-related `action` allow-list. Global non-tenant configuration tables (`plans`, `plan_prices`, `ai_model_pricing`, read-only `capability_registry`) are not tenant data and need no exception. Cross-organization reads of `payment_proofs` and `admin_*`, any policy based on `analytics.view_cross_org`, and any dedicated projection-writer identity remain BLOCKED by DR-04 until an authoritative security decision permits them (ADR-033 §4, §8.3); never add a new Service-Role path, a new DB role, a `SECURITY DEFINER` aggregate function, or an RLS bypass to make an admin feature work. Every `/admin/*` route passes `requirePermission`; every write also passes `requireAAL2` (recent MFA step-up) and writes an `audit_logs` row with actor, action and before/after inside the same transaction. No free text and no receipt content ever reaches any AI call. Fail closed: any error or missing permission yields 404/403 with no detail. Hiding a navigation item is not authorization; the server checks every request.

## H. Required checks
- E2E pipeline, failover test, hash-dedup test, ledger idempotency/price-snapshot tests, RLS suite, scan.

## I. Pass criteria
- A course material reaches `status=ready` with real embeddings retrievable by `course_id`; a simulated primary-provider failure proves fallback engagement (Roadmap M4 DoD).
- Cost recording is idempotent and snapshot-priced (ADR-033 §2.2 precondition for showing the metric).

## J. Required completion report (milestone completion report)
Produce a table with one row per requirement in the stage's coverage table (requirement, source, prompt ID, verification actually performed, evidence such as command output/query result/test name, status). Use exactly these statuses: `PASS` (all required scope and exit criteria satisfied, supported by evidence), `FAIL` (required implementation or verification incomplete or failing), `BLOCKED` (an authoritative decision or prerequisite is missing; cite the Decision Register entry). Then give the overall stage status. Do not declare `PASS` while any required item is incomplete unless the sources explicitly allow it to remain unresolved.

## K. Stop conditions
Stop and report if verification would require an undocumented decision, an unauthorized security exception, or a change of scope. Never infer a pass from the existence of files.

## Execution boundary
Execute only M4-G. A new stage must not begin until this gate passes and the owner authorizes it. After the report, stop.
````


### Cross-milestone integration gate reference

The canonical definition of `MAT-VS-G` is maintained once at [`INTEGRATION/MAT-VS-G-Material-Vertical-Slice.md`](../INTEGRATION/MAT-VS-G-Material-Vertical-Slice.md). Do not copy or execute a second embedded version from this milestone file. Its canonical serial position remains step 28 of 87.
