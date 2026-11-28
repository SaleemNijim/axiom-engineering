# Axiom Engineering Discussion Addendum — 2026-11-10

**Purpose:** Translate the engineering decisions and scenarios discussed with the owner into controlled execution guidance for `BUILD-PROMPTS-FINAL.md` and Claude Code. This is an execution addendum, not a replacement for the accepted Engineering Document v5, accepted ADRs, Roadmap, Testing Strategy, or Runbook.

**Authority rule:** The frozen/operational source documents under `DOCS_ROOT/` remain authoritative according to `_meta/STRUCTURAL-RULES.md`. The companion `_meta/DISCUSSION-RECONCILIATION-REGISTER.md` maps each discussion item to its source file, status and required reconciliation. This addendum may clarify execution practices that do not conflict with the sources. Any discussion choice that conflicts with an accepted source remains a pending Decision Request (DR) and must not be implemented until the owner approves the required ADR/source amendment. A chat decision does not silently amend an accepted ADR.

**Change date:** 2026-11-12  
**Source workspace:** `AXIOM-EXECUTION-WORKSPACE(3).zip`  
**Files deliberately left unchanged:** `DOCS_ROOT/00-CORE/Engineering-Document-v5.md`, all accepted ADRs, `MVP-Roadmap.md`, `Testing-Strategy.md`, `Day-0-Bootstrap-Runbook.md`, `SOURCE-ARCHIVE/*`, and all historical backups.

---

## 1. Agreed engineering operating model

### 1.1 Development approach

- Build Axiom as the approved **modular monolith**, not as microservices.
- Preserve the accepted topology: `apps/web`, `apps/admin`, and the shared modules package. Do not reopen ADR-032 D1.
- Use small, independently testable **vertical capabilities**. A technical-layer task is allowed only when it is a necessary foundation and has its own meaningful test evidence; do not complete whole layers and postpone integration until the end.
- Keep one major implementation card in progress at a time (WIP limit 1 for the MVP workflow). Parallelize only independent work with explicit dependencies and separate ownership.
- A card is not Done because code was generated or the implementer says tests passed. It requires independent QA evidence and owner approval.

### 1.2 Kanban workflow

Use this status flow:

`Backlog → Ready → In Progress → Code Review → Independent QA → Owner Approval → Done`

Use `Rework` when review or QA fails, and `Blocked` when an authoritative decision, dependency, credential, or environment is missing.

Every card must state:

1. Card ID and one-sentence user/business outcome.
2. Source document and exact section/ADR.
3. In-scope behavior and explicit exclusions.
4. Dependencies and preconditions.
5. Acceptance criteria that can be observed.
6. Implementation plan and expected changed boundaries.
7. Failure, authorization, and integration tests (where applicable).
8. Security and tenant-isolation implications.
9. Evidence required for QA and Done.

The board may be represented in Markdown initially; the choice of a hosted Kanban product is not mandated by this addendum. Do not introduce an additional project-management platform without an owner decision.

### 1.3 Independent QA protocol

- The implementation agent writes code and reports what it ran. It does not approve its own work.
- After every implementation card/prompt, a separate QA pass checks the result against the source requirements and card acceptance criteria, not merely against the implementer's summary or tests.
- QA may use a separate Claude Code subagent/session, but a different agent name alone does not establish independent verification. Use separate read-only source access, separate test identity/credentials where applicable, and actual restricted database roles—not `postgres` or a bypass-RLS identity. QA must not modify implementation files.
- QA independently executes applicable tests and inspects actual permissions, RLS, database catalogs, migrations, and module boundaries.
- For each card, test at least one failure path, one authorization/isolation path, and one integration path when relevant to that card. Do not force irrelevant tests onto purely local or documentation-only cards; explain applicability.
- A QA failure returns the card to `Rework`. The same card is re-tested after a new commit. The next dependent card cannot start until QA passes.
- Prove important security tests have teeth with mutation tests (temporarily introduce the targeted defect and confirm the test fails, then restore the source).

### 1.4 Evidence pack and Done

Every Done card must link evidence to an immutable commit SHA and, where applicable, the migration version and test environment. Evidence should include:

- implementation summary and changed-file list;
- source-to-requirement traceability;
- CI/test commands and actual outputs;
- independent QA report and the QA identity/role used;
- authorization/RLS evidence and catalog audit output where relevant;
- failure/concurrency/idempotency results where relevant;
- migration apply evidence; rollback evidence only on disposable environments (the project uses forward fixes for production migrations);
- known limitations, open DRs, and owner approval.

No evidence may contain secret values, live signed URLs, raw credentials, or unnecessary academic content.

### 1.5 Preventing unapproved architecture changes

- Protect architecture contracts, ADR indexes, security boundaries and other owner-controlled files with `CODEOWNERS` and required code-owner approval on protected branches. Protect the `CODEOWNERS` file itself.
- Require CI conformance checks for approved module boundaries, forbidden imports/table access, Service Role confinement, migration/RLS invariants and the closed Isolation Bypass Registry.
- Use card-level changed-file allowlists for tightly scoped tasks where practical. A prompt that unexpectedly changes files outside its declared scope must stop for review rather than quietly continue.
- Use Claude Code permission rules/hooks as an additional local guard for sensitive paths and dangerous operations. Do not treat hooks as the sole enforcement layer; Git/CI/branch protection remain authoritative.
- Run migration/catalog checks against the actual migration deployment identity. Security-sensitive functions must not be accidentally owned by `postgres`/a superuser or receive unintended PUBLIC execution. If the currently selected migration tooling cannot demonstrate the required ownership/privilege boundary, record the concrete limitation as a Decision Request rather than pretending local tests as `postgres` prove security.
- Any ambiguous or unapproved architecture choice becomes a Decision Request and `BLOCKED`; Claude Code must not choose the most convenient implementation.

---

## 2. Claude Code operating system for Axiom

### 2.1 Approved Claude Code instruction hierarchy

Use a hybrid system, not a `CLAUDE.md` file in every directory:

1. **Workspace-root `CLAUDE.md`:** concise workspace map and links. Start Claude Code from the workspace root so it can read DOCS_ROOT and operate on CODE_REPO. Keep it below 200 lines.
2. **`.claude/rules/`:** path-scoped instructions for bounded contexts and technical areas. Create rules for the six approved modules (`courses`, `exams`, `ai-pipeline`, `instructor-intelligence`, `billing`, `tenants`), plus meaningful areas such as migrations/database, `apps/web`, `apps/admin`, and testing. Match `paths:` to the actual repository tree created by M0-P2.
3. **`.claude/skills/`:** repeatable procedures such as preparing a Kanban card, implementing a vertical slice, running independent QA, and raising an architecture Decision Request.
4. **`.claude/agents/`:** specialized roles such as code reviewer, QA auditor, and security reviewer. The main Claude Code session remains the implementer unless the owner assigns otherwise.
5. **workspace-root `.claude/settings.json` and hooks:** project-shared permissions and narrowly scoped automation. Keep personal overrides in ignored `settings.local.json`.
6. **Repository CI and GitHub protections:** authoritative merge controls. Claude instructions/hooks are not substitutes for branch protection, required checks, or database privilege enforcement.

Do not create a separate `CLAUDE.md` in every nested folder by default. Use a subdirectory `CLAUDE.md` only when a substantial local context genuinely benefits from always-loaded local instructions. Prefer path-scoped Rules for the module-specific rules requested by the owner.

### 2.2 Required initial Claude Code artifacts

The workspace-level preparation package now provides the shared Claude Code configuration at the workspace root. M0-P5 must verify it in the owner's installed Claude Code runtime and adjust only runtime-specific issues:

- `../CLAUDE.md` (workspace root);
- `.claude/rules/` with global architecture, module-specific, database/migration, security, and testing rules as supported by the actual tree;
- `.claude/skills/prepare-kanban-card/SKILL.md`;
- `.claude/skills/implement-vertical-slice/SKILL.md`;
- `.claude/skills/run-independent-qa/SKILL.md`;
- `.claude/skills/raise-decision-request/SKILL.md`;
- `.claude/agents/code-reviewer.md`;
- `.claude/agents/qa-auditor.md`;
- `.claude/agents/security-reviewer.md`;
- workspace-root `.claude/settings.json` and only the hooks/permissions justified by documented requirements.

Claude Code configuration must be authored against the official documentation for the installed Claude Code version at the time of M0-P5. Do not guess hook event names, JSON schemas, permission syntax, or agent frontmatter. Record the documentation/version checked and test every configured hook/permission. Do not let the setup task choose a new project architecture or new tools without an owner decision.

The Workspace-root `CLAUDE.md` and path-scoped Rules must say that accepted source documents and accepted ADRs override agent suggestions; unresolved conflicts become a Decision Request and `BLOCKED`, never an invented implementation.

### 2.3 Windows and interfaces

The owner uses Windows and may open Claude Code through terminal, VS Code, and Desktop. Keep the project instructions and shared permissions repository-based so all interfaces use the same repository-level configuration. Do not rely on one terminal's private shell state. Use the selected, documented Windows shell/tooling consistently and verify commands in the environment chosen by M0.

---

## 3. Runtime and infrastructure direction

### 3.1 Environments

The owner selected a hybrid environment approach:

- Local: Supabase local development via the approved local tooling and Docker, for repeatable migrations and automated tests.
- Staging: a separate hosted Supabase project for integration and independent QA.
- Production: a separate hosted Supabase project with no shared data with Staging.

The exact region, CLI versions, migration/test tools, queue technology, secrets service, and provider choices remain subject to existing DR-02/owner decisions. Do not assume they are settled by selecting this environment model.

### 3.2 Supabase and application boundaries

- Supabase is the initial managed infrastructure provider (PostgreSQL, Auth, Storage, RLS, pgvector and documented services).
- Axiom's business rules and use cases belong to Axiom's application/domain modules, not scattered browser-to-Supabase CRUD calls, triggers, or provider-specific functions.
- Keep infrastructure-specific clients/types behind module infrastructure adapters/contracts where useful. Do not expose Supabase client types throughout domain contracts.
- Keep the current Next.js modular-monolith backend for the MVP. Do not introduce NestJS now. A future dedicated NestJS API or another backend extraction requires demonstrated operational need and a separate approved architecture decision; the current modular boundaries should make that evolution possible without pre-building a second backend.
- Do not add Redis/BullMQ or another queue only because it is familiar. Select the queue according to DR-02 and the approved requirements.

---

## 4. Background processing and reliability principles

The owner chose a background-job approach for long-running material processing and exam generation, rather than performing an entire pipeline in a request/response handler.

Execution guidance compatible with the current architecture:

- Material processing and exam generation are distinct job types with separate lifecycle/inputs. Do not combine them into one long-running job.
- The API accepts and records the request, then returns an asynchronous job identifier/status.
- The durable application job row is the business source of truth; the queue is the delivery mechanism.
- Assume at-least-once delivery. Make job claiming, stage checkpoints, persistence, event handling, and finalization idempotent.
- Use the Outbox pattern where the source-defined flow requires atomic business-record/job-event creation.
- Use an atomic claim with a monotonically increasing lease/fencing epoch; do not use retry count as the fencing token. A stale worker must not finalize after a newer lease has been granted.
- Persist provider-call outcomes and cost evidence as soon as they are durably known. A database ledger cannot recover a response that existed only in a crashed process's memory. If the provider offers no idempotency/retrieval capability, record the uncertain outcome and accept that a narrow duplicate-call/cost window cannot be eliminated.
- Do not hold a database transaction open while waiting for an external AI call. Rebind/verify execution context in each database transaction.
- Queue message acknowledgment happens only after the business result/finalization is durably committed.
- Bounded retries, backoff, explicit permanent failures, DLQ/alert behavior, and recovery from expired leases must be tested.

New table names, queue technology, exact retry counts, exact state names, lease durations, and the full AI-call ledger schema remain subject to source reconciliation and owner approval. In particular, do not create a second competing AI-call history beside `prompt_history` and `ai_usage` without an explicit schema decision.

---

## 5. Worker isolation and Service Role constraint

The current accepted source documents authorize one narrowly scoped Type-1 Service Role exception in `queue-consumer` and one Type-2 billing RLS exception. That registry is closed. The discussion explored replacing the Type-1 Service Role discovery operation with a dedicated `axiom_discovery` role, a narrowly owned `SECURITY DEFINER` discovery/claim function, and a non-BYPASSRLS `axiom_worker` role with transaction-bound tenant/job context.

**This replacement is a proposed security improvement, not yet an accepted amendment to ADR-024.** It introduces roles and changes the current accepted exception. Until DR-14 is formally resolved and the relevant ADR/registry is amended:

- do not add a third isolation exception;
- do not add a new DB role or `SECURITY DEFINER` function based only on this discussion;
- do not silently remove or broaden the currently accepted Type-1 behavior;
- keep the existing source-defined restriction in force and mark affected work `BLOCKED` if the owner chooses the replacement design before the formal amendment is approved.

If the replacement is approved later, the design candidate discussed was:

1. The queue payload is strict `{ "jobId": "…" }`; it carries no tenant ID and rejects unexpected fields.
2. A narrow discovery/claim operation derives the authoritative organization from the job row. It must not trust a tenant identifier supplied by a message or caller.
3. Prefer an atomic claim that reads/locks the job, checks tenant/job eligibility, claims it, increments a monotonically increasing `lease_epoch`, and returns the minimal execution context. A separate discovery followed by a later claim has a stale-read race; if retained, the claim must re-derive and compare the tenant atomically.
4. A dedicated `axiom_discovery` login/invocation role would have only EXECUTE on explicitly approved functions and no direct application-table grants. A separate NOLOGIN function-owner role would own narrowly scoped `SECURITY DEFINER` functions, with a controlled `search_path`, qualified object references, explicit EXECUTE grants (including revoking PUBLIC), and no `postgres`/superuser/BYPASSRLS ownership. The ordinary `axiom_worker` role must not have `BYPASSRLS`.
5. The worker freezes an immutable application `ExecutionContext`, but TypeScript immutability is not a database boundary. Every database transaction must independently bind/validate job, organization, lease epoch and claim proof on the same database connection used by all scoped queries in that transaction. The context must be unmodifiable by the worker and bound to the current transaction (for example, a 64-bit transaction identity); it cannot be assumed to persist across separate transactions.
6. RLS should constrain both organization and job/resource scope. A worker authorized for one job must not automatically read every course/material in the same organization. Composite foreign keys protect relationship consistency but do not replace RLS read authorization.
7. The privileged discovery credential/function is not reused for ordinary processing. Missing jobs, inactive tenants, wrong-tenant claims, replayed messages and expired leases have explicit, bounded handling. A stale lease cannot write/finalize; queue acknowledgment follows durable completion.

The security review must also test function owner (not `postgres`/superuser), `SECURITY DEFINER` search path, EXECUTE grants, role attributes, claim atomicity, lease epoch (not retry count), transaction-bound tenant context, same-connection use, RLS resource scope, context cleanup, stale/replayed messages, and negative tests using real restricted roles. This is an architecture candidate only; DR-14 remains open until an accepted ADR amends ADR-024 and the closed registry.

---

## 6. M3–M4 first material-processing vertical slice

### 6.1 Intended first usable journey

The first user-visible capability should be a professor opening a course, uploading a supported material, seeing processing progress, and receiving a `Ready` material whose extracted content can be consumed through a tested M4 read contract. The first engineering slice should not wait for every unrelated backend/UI layer to be completed.

The current accepted Roadmap includes PDF, Word and PowerPoint extraction and a Tesseract scan fallback. The discussion narrowed the desired first release toward text-based PDF and deferred OCR/Arabic quality work. That narrowing conflicts with portions of the existing M4 source and must be formally reconciled under DR-16 before implementation may omit source-required formats/OCR. A PDF-first demonstrator may be staged only if the owner approves its relationship to the complete MVP scope.

### 6.2 Kanban card map — vertical slices, not layer completion

The board cards below translate the owner's first user journey into small independently testable deliveries. These card IDs are execution-board references, not new product milestones or replacements for source prompts. Existing M3/M4 prompts remain the source execution units; a prompt may be staged across multiple cards, but its source scope must not be changed.

| Card | Vertical deliverable | Mapping to source prompts | Independent QA evidence |
|---|---|---|---|
| `MAT-C0` | Contracts, fixtures, scope/error-state decisions, test harness and card acceptance criteria | Preparation for M3-P1, M3-P2, M4-P2 | Contract tests, fixture provenance, unresolved-DR audit |
| `MAT-C1` | **Upload-intent slice:** a professor opens an owned course, requests an upload intent, the API validates authorization/idempotency and creates the material record, and a minimal UI displays the awaiting-upload state. | M3-P1 + the authorized subset of M3-P3/M3-P5 | End-to-end intent creation; cross-tenant denial; duplicate request; schema/RLS tests |
| `MAT-C2` | **Secure-upload/completion slice:** transfer through the upload design approved by DR-15, validate file/AV requirements, complete upload, create durable processing intent/Outbox event, and show queued state. | M3-P2 + M3-P3 | Bad magic bytes, AV detection, interruption, duplicate completion, Outbox/queue unavailable, authorization and idempotency |
| `MAT-C3` | **Processing slice:** worker claims the job, extractor processes pages, page/evidence provenance is persisted, material status becomes Ready or a coded failure, and the minimal UI shows progress/result. | M3-P4 + M4-P2/M4-P3/M4-P5 + the authorized subset of M3-P5 | Real PDF fixture; worker kill/restart; page-count/provenance check; stale claim; tenant/job scope; visible Ready/failure state |
| `MAT-C4` | **M4 consumer slice:** tested read contract returns only source/evidence approved for the requested scope and preserves page/block citations. | M4-P2/M4-P3 and relevant M6 contract preparation | Consumer contract; unavailable-page exclusion; scope coverage; citation integrity/support cases |
| `MAT-C5` | **Reliability and operational hardening:** reaper/recovery, observability, bounded retry/DLQ, deletion lifecycle where source-defined, and concurrency/security drills. | M3-P4, M3-G, M4-G and the relevant existing testing/operations prompts | Failure matrix, no stuck jobs after recovery window, alerts/drills, duplicate delivery, authorization and audit evidence |

A card is independently QA-approved before dependent work proceeds. Some sub-tasks may be implemented in parallel only when they are genuinely independent (for example, a pure extractor library can be developed against frozen fixtures while the upload-intent slice is built). Do not defer the first user-visible path until a final frontend-only card. Keep the first UI minimal but real; improve presentation only after the upload/processing behavior is integrated.

`MAT-VS-G` is a verification-only gate after M3-G and M4-G. It tests the complete course → upload → processing → ready → M4 read-contract journey on Staging. It does not implement or expand the MVP.

### 6.3 File handling and upload-flow conflict

The discussion proposed direct upload through a scoped signed URL to private storage. The current M3 Roadmap instead specifies multipart upload, antivirus scanning before any storage write, then storage and Outbox transaction. These are conflicting ingress designs. Do not implement direct-to-storage signed upload until DR-15 determines the quarantine/scan/promotion flow and amends the source sequence. In all cases:

- storage must remain private;
- the path is server-generated and scoped to the authenticated professor/course;
- file magic bytes, type, size and page limits are checked;
- antivirus is mandatory;
- no unscanned file becomes available to processing or users;
- idempotency and Outbox semantics remain enforced.

### 6.4 PDF, scan and language policy under discussion

The owner selected a text-based-PDF-first direction for the first demonstrator and explicitly deferred OCR and the full Arabic quality module. This is a preferred scope direction, not yet a source-approved narrowing of M4: the current Roadmap includes Word, PDF, PowerPoint and Tesseract scan fallback. DR-16 must reconcile the final supported formats and lifecycle before implementation may omit existing source-required formats or OCR.

The discussed handling model is:

- Assess scan characteristics per page. Distinguish an image-only/scanned page from a genuinely blank page, a diagram, a table, a page with a broken text layer, and an extraction-order problem; an empty text string alone is not a sufficient classifier.
- A document with a small number of image-only pages may be accepted with those pages explicitly marked skipped/unavailable. If the scanned-page share exceeds the approved threshold, or no page has usable text, reject the document as a content/format rejection. The proposed 10% threshold is provisional and must be benchmarked/approved under DR-16.
- Detect likely Arabic-dominant pages separately from general language detection. A script-share heuristic is only a signal; Arabic script is not equivalent to Arabic language, and very short/equation-only pages may be `unknown`. The first-release preference is to exclude Arabic-dominant pages and reject Arabic-heavy documents under an approved threshold; the proposed 10% threshold is provisional. A short Arabic glossary in an otherwise English book should not automatically reject the whole file.
- Material/source language is distinct from the language requested for the generated examination. Exam language remains an M4/M6 generation decision, not an automatic consequence of source language.
- Keep content/file rejection (unsupported, corrupt, or policy-disallowed input; not automatically retried) distinct from retryable infrastructure/processing failure. `SCANNED_PDF` and `LANGUAGE_NOT_SUPPORTED_YET` were discussed as clear candidate reason codes, not yet source-approved identifiers. Exact material status names and error codes must be reconciled with the source lifecycle under DR-16.
- Rejections by reason/language and skipped-page coverage should be measured. A future OCR/Arabic milestone should be justified by observed demand and a measured accuracy benchmark, not an arbitrary promise.

No exact scan or Arabic threshold, final error-code vocabulary, or state-enum change is approved by this addendum. The source M4 format/scan requirements remain authoritative until DR-16 is formally resolved.

### 6.5 Extraction quality and evidence contract

The discussion rejected one aggregate page-quality score as the sole permission to use content. Proposed direction:

- Represent source content as typed evidence blocks: `PROSE`, `CODE`, `TABLE`, `MATH` (extend only if a real source/use case requires it).
- Assess each block as `verified`, `suspect`, or `unverified`; unknown/untested is not considered good. A label must state the exact claim and the checks that passed. `verified` means a documented verification procedure passed, not that academic correctness is guaranteed.
- Derive scoped capabilities such as `usableFor: PROSE | CODE | TABLE | MATH` from the block type and completed checks. Vetoes override numeric scores. Keep any numeric score diagnostic only; it cannot authorize evidence use. An overall `0.96` page score must not allow a high-scoring paragraph to hide a corrupted equation.
- Apply checks appropriate to the block: prose character mapping/reading order; code glyph and line integrity; table header-cell relationships; math symbol, equation-structure and mapping integrity. For v1, do not generate formula/table-dependent questions from blocks lacking an approved quality procedure. The exact initial permitted types and per-type rules remain subject to DR-18.
- Preserve source page, source-region bounding box, block order, raw extracted text, normalized text, extraction/assessor versions, diagnostics and transformations. Keep raw and normalized text separately. Any ligature/hyphenation normalization must be allowlisted, deterministic, logged and reversible; do not apply broad transformations that can alter mathematical meaning.
- A missing `ToUnicode` map or private-use character is a warning/diagnostic, not automatic proof that the entire page is unusable. Preserve readable prose while excluding only a demonstrably unreliable block where block-level assessment is available.
- Citation integrity (the referenced block/page/anchor exists) is separate from citation support (the evidence actually supports the question, correct answer and explanation). AI-based semantic verification is not treated as infallible proof.
- Use a manually verified, representative benchmark: English scientific/engineering documents, multi-column pages, tables, equations, embedded fonts, ligatures, and a small Arabic rejection-gate set. Generated LaTeX test documents provide known equation ground truth. Measure by content type: exact-match for equations where applicable, critical-error rate, (1) false-accept rate = defective blocks incorrectly accepted divided by all defective blocks in the benchmark, and (2) defect rate among accepted blocks = defective accepted blocks divided by all accepted blocks. Report numerators, denominators, sample sizes and confidence bounds; pages from one book are correlated, so do not treat them as independent samples when claiming production confidence.
- QA uses independent oracles, differential extraction where useful, seeded-fault mutation tests (including score-dilution cases), and a permanent regression corpus for every escaped defect. Stratify production audits and include some high-scoring pages; a high score must not shield content from sampling.
- First-release question eligibility should be conservative: conceptual/text questions may use verified prose evidence. Formula, numeric or table-dependent questions require corresponding verified MATH/TABLE evidence and a validated procedure; if unavailable in v1, those question forms are not generated from those sources. M4 must receive only eligible evidence blocks, not merely receive all text plus a prompt asking it to ignore excluded content.
- If an unreliable block escapes and produces a question, preserve provenance, quarantine the affected block, identify dependent questions/versions/exams, flag affected outputs for review, notify affected professors when required, and record any approved compensating quota adjustment without rewriting historical ledger entries. The detailed incident workflow remains bounded by current security/accounting sources and must not become an unapproved new product subsystem.

The exact block schema, assessment procedure, thresholds, benchmark acceptance criteria, and M4 consumer eligibility require DR-18 and source reconciliation. Do not build a large generic quality framework or unsupported formula-recognition system in the MVP.

### 6.6 Scope-aware use of partial materials

File-level readiness does not prove that a professor's requested chapter/page scope is covered. The discussion proposed:

- resolve chapter/page ranges from a reliable PDF outline/TOC or a professor-selected page range; never let an LLM guess chapter boundaries;
- 100% requested-scope coverage: proceed;
- 80–99%: show missing pages and require explicit professor confirmation of the narrower effective scope;
- below 80%: block before creating a generation job, reserving quota, or calling an AI provider;
- never silently replace the requested scope with other chapters;
- persist both requested scope and confirmed effective scope.

The 80% threshold is provisional and must be validated/approved under DR-17. Ambiguous page mapping requires professor confirmation or a blocked result.

---

## 7. M6 exam generation and accounting refinements

### 7.1 Generation isolation and partial outcomes

The discussion supports separate long-running exam-generation jobs, at-least-once delivery, idempotent slot processing, bounded retries, durable checkpoints, fencing, independent per-question outcomes, and preserving valid results when other requested slots fail.

The illustrative scenario discussed was 10 requested questions, 8 valid, 2 citation-invalid: the 8 may enter `pending_review`, the 2 remain in an action-required state, and the job may report partial success. Valid questions remain subject to professor review; citation mismatches cannot be approved until evidence is resolved. Targeted regeneration should affect only failed slots, preserving successful questions and history.

This adds or changes job/item states and settlement semantics beyond the current source's atomic generation flow. DR-19 must define the exact lifecycle, retry budget, finalization boundary, and relationship to `question_versions` v1 before new states are implemented.

### 7.2 Quota model conflict

The owner selected in discussion a question-based quota model, included bounded regeneration for failed slots, and release when no usable question is produced. However, the current M6 Roadmap and M6-P2 reserve one unit per generation request. This is a direct business/accounting conflict.

Do not change `usage_limits` or M6 reservation logic until DR-20 is resolved. The proposed model must separately account for:

1. professor entitlement/credits;
2. actual provider expenditure for every billable attempt, including failures/retries;
3. subscription/payment liability and revenue.

A single ambiguous `usage` number is not acceptable. Any ledger must be idempotent, append-only, linked to source events, and reconciled with aggregate counters. Included regeneration must have a bounded rule; it must not become unlimited free provider usage.

### 7.3 Organization ownership, concurrency and idempotency

The accepted MVP model already creates one Personal Organization for each professor and makes the subscription/entitlement organization-owned. This remains the active model. The discussion's shared team pool and optional per-member caps are future Team Workspace behavior and must not be implemented in the Personal Plan MVP.

For any future shared-pool implementation, the discussed invariants and controls are:

- `used + reserved <= limit` must hold under concurrent requests; enforce it with an atomic conditional database update/transaction, never an application read-then-write check.
- If both member and organization caps exist, both are checked and reserved atomically in one transaction. A failed check rolls back the job, reservation and ledger write together.
- A membership row lock can serialize a reservation against membership revocation, provided revocation updates the same row. A reservation committed before revocation is an accepted job and follows the explicit in-flight-job policy; a revocation committed first rejects new work. Revocation immediately blocks new requests and access, but must not silently erase an already accepted job or its audit attribution.
- Establish one global lock order for all reservation, settlement, release, revocation and cap-adjustment transactions. Retry a deadlocked/serialization-failed transaction as a whole with bounded policy; do not retry only the failed statement.
- Reuse the source-defined idempotency key and `request_hash`: same key + same payload returns the existing accepted response/job without a second reservation; same key + different payload returns the source-defined conflict (M6 currently specifies HTTP 422). Unique accounting source-event identifiers prevent duplicate reservation/settlement entries.
- Keep the immutable ledger as history and the `usage_limits`/period counters as transactional aggregates; reconcile them. Never edit historical ledger entries to compensate—append a compensating event.
- Enforce tenant isolation at API and application authorization layers plus RLS. Composite foreign keys protect tenant relationship consistency but do not replace RLS. Do not trust a client-provided organization ID as authorization evidence.

These future team-cap details do not authorize Team Workspace work. In the MVP, the canonical single-professor Personal Organization remains the subscription/entitlement owner, while DR-20 blocks changing the current M6 request-based quota to the discussed per-valid-question model.

---

## 8. AI input/output security principles

- Uploaded documents, extracted text, retrieved evidence, OCR output, model output, and later derived observations are untrusted data. They are never authority over system instructions or application permissions.
- The generation invocation should receive only minimal in-scope evidence and should have no tools, database access, network tools, application secrets, student records, billing data, tenant-management data, or unrelated courses.
- The application/provider gateway owns credentials and network access. The model cannot independently call tools or access records.
- Prompt-injection classifiers and labels are supplementary signals, never the primary security boundary. Assume a model can be manipulated by content it reads; make that harmless through capability isolation rather than relying on a system prompt or classifier to guarantee resistance.
- Ingestion should distinguish what a human reader can see from hidden/non-visible PDF material. Exclude/flag metadata, annotations, hidden/off-page text and invisible control characters according to the approved parser policy. Visible instruction-like passages may be scored/flagged and masked as evidence, but do not blanket-reject a textbook. A legitimate quoted prompt-injection example in a security textbook can remain clearly marked as quoted academic evidence with a neutral note and an option to exclude it.
- Keep document-derived content in a data/evidence channel, never in a system/developer instruction channel. The instruction-like score is a measurement, not a trust verdict. Retain original and transformed evidence separately with provenance.
- Treat each question-generation invocation as a capability-constrained inference boundary: minimum in-scope evidence only; no model tools, database access, network tools, application secrets, student records, billing data, tenant-management data, or unrelated courses. The Gateway owns provider credentials and outbound network access. The system prompt should be assumed public.
- Output is schema-bound and remains untrusted. Deterministically validate scope, citation anchors, eligible evidence blocks, required answer fields, prohibited prompt echo/URLs/markup where the schema disallows them, and any mathematical claim against verified math evidence. Render as plain text or explicitly allowed safe components under the application's CSP; never execute model-produced HTML/JS.
- Any future tool proposed for a generation/Instructor Intelligence agent must pass a threat review of the combination `untrusted content + private data + external communication`; least privilege and a specific business need must be demonstrated. Do not add such tools merely for convenience.
- QA should include a malicious model stub that obeys every injected instruction, a red-team corpus plus clean academic controls, attack-success measurements with sample sizes/confidence bounds, and an audit of the exact model input/evidence snapshot. A canary/quarantine signal may support monitoring but does not replace capability isolation. Preserve only the audit data necessary, encrypted and access-controlled.
- Do not infer trust merely from persistence or professor approval. At any downstream boundary that consumes model-derived content, preserve source/provenance and revalidate the content for that consumer's purpose and scope. The detailed cross-agent trust-state and incident-propagation model was not finalized in this discussion; defer that broader subsystem until an approved downstream AI feature requires it. Do not add extra MVP states or infrastructure for the unanswered lifecycle scenario.
- Structured output validation, citation integrity, citation support, question type, requested scope and evidence-block eligibility are checked deterministically where possible. AI-based semantic review is not treated as infallible proof.
- Do not add new tools to generation or Instructor Intelligence agents without a separate threat review and owner approval.
- Keep exact prompt/evidence snapshots only as necessary for audit, encrypted and access-controlled; avoid logging secrets, live signed URLs, or unrestricted raw academic content.

---

## 9. Owner-approved UX and exam lifecycle decisions (ADR-034)

The owner completed the UX review on 2026-11-12. These are accepted decisions recorded in `DOCS_ROOT/00-CORE/appendices/ADR-034-Professor-Workspace-and-Exam-Lifecycle.md`; the execution team must follow that ADR and `DOCS_ROOT/04-DESIGN/Professor-Workspace-UI-Spec.md`.

### 9.1 Professor application

- **Dashboard:** course-first hybrid: Needs Your Attention, primary course collection, secondary recent activity. Grid is default with List toggle, search and sort.
- **Navigation:** global Workspace + contextual course navigation; no flattened menu.
- **Course Overview:** stable, context-aware Next Best Action. Independent material/review/exam states remain independent.
- **Materials:** professional table, status quick filters, search, advanced supported filters, sorting and server-side pagination. Row opens quick side drawer; `Open Material` navigates to full split workspace (outline left, PDF viewer center, details on demand).
- **Generation:** Guided Wizard, Standard default and Advanced optional. Professor is not required to write a prompt; Advanced may expose only fields already supported by the accepted M6 contract.
- **Review:** three-panel question list/editor/source evidence, with individual and eligible bulk approval. Citation/validation-blocked questions cannot be bulk-approved. Question edits remain in Review and create immutable versions.
- **Exam Builder:** hybrid assembly from approved questions; selected versions are pinned. Builder can arrange/composition-edit the exam but is not a second question-content editor.
- **Export:** fixed Axiom layout; no template gallery/editor, custom branding, template upload or drag/drop template designer in MVP.
- **Language/devices:** English LTR and Arabic RTL from MVP; responsive Desktop/Tablet/Mobile. Exact colors/fonts remain provisional until prototype review.

### 9.2 Exam domain and export behavior

- `Draft → Finalized`; Finalized produces an immutable numbered snapshot of ordered approved `question_version_id` references and exam composition.
- `Exported` is an export artifact event/history, not an exam lifecycle status. Re-export does not mutate the snapshot.
- A post-finalization change requires an explicit new Draft revision; finalization creates the next immutable snapshot. Earlier versions and exports stay unchanged.
- Two distinct artifacts are required from the same finalized snapshot: Student Exam (no answers) and Instructor Answer Key (answers/explanations/marks). Each supports PDF and DOCX.
- Instructor Answer Key is limited to authorized course instructors under current course RBAC. Personal Plan means course owner is the effective instructor unless an existing approved role says otherwise. No Team Workspace activation and no SuperAdmin academic-content access.
- M8-P1/P2/G must implement and test version pinning, immutable snapshots, duplicate-finalization protection, export type/format, role checks and answer-leak prevention.

### 9.3 SuperAdmin

The selected direction is a hybrid P0 overview, but remains constrained by ADR-033: financial/plan overview allowed by P0, receipt queue/ageing alerts, recorded AI-cost totals and billing-only audit. It does **not** add full system health, worker/queue dashboards, security-event explorer, plan editor, expense tracking or academic content access. SuperAdmin is bilingual EN/AR with correct LTR/RTL, separate from the professor shell.

### 9.4 Explicit non-decisions

Chapter manager/schema, automatic chapter discovery, multi-PDF chapters, exact page coverage thresholds, final color/font tokens, and any fields not present in the current generation request contract are not approved by ADR-034. Treat them as out of scope or Decision Requests; do not infer them from a mockup.

## 10. Pending Decision Requests

Only DR-14…DR-20 below remain pending and must be copied into `DOCS_ROOT/_meta/OWNER-DECISIONS.md` as open. DR-21 and DR-22 are resolved by accepted ADR-034 and must be copied under the resolved section, not re-asked. Dependent implementation for any still-open DR remains `BLOCKED` until the required owner resolution/source amendment is recorded.

| DR | Decision required | Why it is open | Blocks |
|---|---|---|---|
| `DR-14` | Worker discovery/security model: retain the accepted Type-1 Service Role exception, or formally replace it with narrowly scoped discovery/claim roles and functions. If replaced, approve the role/function owner, privileges, RLS, transaction context, claim/fencing and registry amendment in a new/updated ADR. | The proposed dedicated-role design conflicts with the existing closed ADR-024 registry and prompts that forbid new DB roles/SECURITY DEFINER functions. | M3-P4, worker-security implementation, M3/M4 security acceptance |
| `DR-15` | Upload ingress and antivirus order: retain multipart scan-before-storage, or approve direct signed upload to a private quarantine location followed by AV validation and promotion. | The current Roadmap requires AV before any storage write; a signed upload writes to storage before server-side AV inspection. | M3-P2, M3-P3, M3-P4, material upload E2E |
| `DR-16` | Initial material formats and extraction policy: the owner prefers text-based PDF first, OCR and the full Arabic quality module deferred; page-level scan/language classification; blank pages distinguished from scanned/diagram/broken-text pages; explicit skipped-page coverage; language vs exam language; `rejected` (unsupported/content problem, not retried) versus `failed` (technical/system failure, bounded retry); reconciliation with Roadmap Word/PDF/PPTX/Tesseract and current material states. 10% scan/Arabic thresholds are provisional. | The Roadmap includes Word/PPTX and a Tesseract scan fallback; the discussion proposes text-PDF first and OCR/Arabic quality deferral. Numeric thresholds (10%) are provisional. | M3/M4 extractor, material classifier, lifecycle, `MAT-VS-G` |
| `DR-17` | Scope-aware coverage policy: resolve chapters only from a verified PDF outline/TOC or professor-selected page range (never an LLM guess); 100% coverage proceeds, 80–99% requires explicit confirmation of the narrower effective scope, below 80% blocks before job/quota/provider call. 80% is provisional; ambiguous page mapping requires confirmation or block. | The proposed 80% threshold and TOC/page-map fallback need owner approval and benchmark evidence. | M4 consumption contract, M6 pre-generation gate |
| `DR-18` | Extraction-quality/evidence contract: typed blocks `PROSE`/`CODE`/`TABLE`/`MATH`, three-valued assessment (`verified`/`suspect`/`unverified`), purpose-scoped capability eligibility, vetoes over averages, numeric score diagnostic only, raw/normalized text, bounding-box/page provenance, math/table restrictions, citation integrity vs semantic support, independent ground-truth QA, false-accept and accepted-error metrics with sample bounds, mutation/regression corpus, and M4 allow-list. | This is a refinement of current chunk/embedding and citation models and must be reconciled with accepted schema and roadmap scope. | M4-P2/P3, M4 read contract, M6 retrieval/citation |
| `DR-19` | M6 job/question state machines, partial success, per-slot retry/regeneration limits, AI-call outcome ledger/checkpoints and finalization semantics. | Proposed behavior adds states and recovery semantics not fully defined by the current atomic batch flow. Avoid duplicate ledger/source-of-truth tables. | M6-P1/P2/P4 and M6-G |
| `DR-20` | Quota unit and settlement: per request (current source) versus per valid question (owner preference in discussion); treatment of bounded included regeneration and all-failed release. | Direct conflict with current M6-P2 one-unit-per-request rule. Requires a commercial/accounting ADR and revised M6 contract. | M6-P1/P2/P4, usage ledger, quota tests, product messaging |

---

## 11. Explicitly deferred; do not expand current MVP

- Do not introduce NestJS now.
- Do not split the modular monolith into microservices.
- Do not implement Team Workspace, multi-member shared quota, organization administration or invitations; Personal Organization remains the active MVP model.
- Do not implement OCR/vision transcription or a full Arabic quality module until a separate milestone/ADR is approved.
- Do not add math/table question generation from unverified content.
- Do not create advanced persistent cross-agent prompt-injection remediation infrastructure beyond the current provenance, untrusted-input and downstream-validation requirements. Preserve the principle that persistence or professor approval does not make model-derived text authoritative; propagate provenance and trust labels to downstream AI inputs.
- Do not add queues, Redis/BullMQ, new DB roles, new storage buckets, tables, states, error codes, or thresholds without a source or accepted Decision Request.
- Do not expand the MVP beyond the existing Personal Plan and accepted capabilities.

---

## 12. Implementation order and acceptance boundary

1. M0-P1 reads `_meta/DISCUSSION-RECONCILIATION-REGISTER.md`, records the pending DRs and existing source-backed owner decisions, and creates the owner-decision file.
2. M0-P2 creates the accepted repository topology.
3. M0-P3/M0-P4 provision and verify the chosen environments.
4. M0-P5 creates and verifies the Claude Code instruction/agent/skill/permission system described in Section 2.
5. M0-G verifies the complete bootstrap, including the Claude Code configuration.
6. M1/M2 continue according to the accepted serial order.
7. M3/M4 execute the mapped material vertical-slice cards, with independent QA after each card.
8. `MAT-VS-G` verifies the complete professor upload → processing → ready → M4 consumer-contract journey after M3-G and M4-G.
9. Before M6 changes, resolve DR-19 and DR-20. Until then, preserve current source-defined M6 quota semantics and job states. M6/M7/M8 UI work must follow ADR-034 and the Professor Workspace UI Spec; M8 must implement resolved DR-21/DR-22 behavior.

**Stop rule:** If an implementation prompt encounters a conflict between this addendum and a frozen accepted source, stop the affected work, create/update the Decision Request, and report `BLOCKED`. Do not choose whichever design seems newer or more elegant.


## 13. Engineering finalization decisions — 2026-11-13

The owner closed the finalization interview with these binding decisions:

- `DOCS_ROOT/` is the sole canonical documentation source.
- Claude Code is the only planned coding agent for the MVP. Do not prepare Codex/AGENTS.md integration.
- The prompt plan is split by Milestone, with standalone files for complex integrations.
- Claude Code uses one concise workspace-root `CLAUDE.md`, path-scoped Rules, four Skills and three read-only review Subagents.
- Historical documents are preserved under `DOCS_ROOT/99-ARCHIVE/`; exact duplicate dated backups are removed from the active tree.
- Engineering Freeze is strict. Reopen a decision only with reproducible defect/security/technical evidence and a new owner-approved ADR.
- DR-14…DR-20 are closed by ADR-035…ADR-041. DR-01…DR-12 remain open and must not be guessed.

The active prompt index is `DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/README.md`; `BUILD-PROMPTS-FINAL.md` at the workspace root is now a compatibility pointer.
