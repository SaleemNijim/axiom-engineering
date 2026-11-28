# Implementation Roadmap — Personal Plan MVP
### AI Exam Question Generation Platform — Solo-Developer Execution Plan

**Status of source architecture:** Frozen; canonical source is `00-CORE/Engineering-Document-v5.md` (v5.0, incorporating the accepted §38 / ADR-031 Capture-only decision). Supporting frozen references remain the ADR-013 addendum, §16 Sequence Diagram redesign, Day-0 Bootstrap Runbook, Testing Strategy Expansion, and Pre-Freeze Blocker Closure addendum. **Accepted:** Preference Learning addendum §38 / ADR-031 — Capture-only, applied; see M7, M9, M12, M14 and Track PL.

**Ground rules for this roadmap:**
- No architecture redesign. No new features. No infrastructure beyond what is already approved (Next.js, Supabase [Postgres+RLS+pgvector+Auth+Storage+Queues+pg_cron], Vercel, Upstash Redis, Cloudflare, Sentry, ClamAV-equivalent, Claude Sonnet 5 + fallback provider).
- Only the **Personal Plan** is active (§28). Every dormant/future capability gets, at most, the schema scaffolding the architecture already mandates (e.g. `plans`, `capability_registry`) — never a working feature.
- Milestones are sequential and dependency-ordered for **one developer**, front-loading the earliest possible working vertical slice.
- Every § / ADR reference below points to the frozen source documents for traceability.

---

## Explicitly Out of Scope for This Roadmap

These are real parts of the architecture, but classified **dormant** or **future** (§28.2) — nothing beyond the schema/interface stub already required by the frozen design is built here:

- Electronic payment gateway real integration (§16.6a) — only the capability-gate 404 stub is built (M9/M10). The `PaymentProvider` adapter stays an unimplemented interface.
- Department / Enterprise licensing, Team Workspace member-invite UI (§28.2, §28.9).
- Public API real usage beyond the `api_keys` table existing (§9.2).
- SSO (SAML/OIDC), LMS integrations (Moodle/Canvas/SCORM/LTI) (§7).
- Full Bloom taxonomy classification, Learning Outcome mapping, Accreditation reports, Course Recommendations, `predictDifficulty`, personalized-assistant context (§29.3–29.4) — all remain **future** signals with a defined contract shape only, no logic.
- Question Marketplace — **rejected**, not built, not scaffolded (§28.0).
- Intra-organization question-bank sharing (ADR-013) — kept dormant, no UI.
- Preference-aware generation (consuming Active Preferences) and the preference-approval UI (§38, ADR-031, ACCEPTED) — **dormant**: only the `candidate_preferences` table and a `getActivePreferences` stub that throws `NotImplementedCapabilityError`.
- Critic / Iterative Refinement loop, DPO/LoRA training, per-instructor fine-tuning (§38) — **future**; only the raw Before/After data is captured.
- Chaos Engineering (§22) — deferred past MVP by explicit prior decision.

---

## Milestone Summary

| # | Milestone | One-line objective |
|---|---|---|
| M0 | Environment & Infrastructure Bootstrap | Stand up every approved service so nothing later blocks on missing infra |
| M1 | Database & RLS Foundation | Identity + RBAC + reliability primitives, RLS from the first commit |
| M2 | Identity, Auth & Personal Org Bootstrap | Real sign-in auto-creates an isolated Personal Organization |
| M3 | Course & Material Upload — First Vertical Thread | Safe upload → scan → store → queue, with the Outbox pattern and the one Service-Role exception |
| M4 | AI Provider Gateway & Embedding Pipeline | Extraction → chunking → embedding, through a single AI Gateway |
| M5 | Instructor Intelligence Engine v1 — Style Profile | First Engine signal, with stored-prompt-injection hardening built in from creation |
| M6 | Exam Generation — Core Value Slice | The actual product promise: citation-backed, style-matched questions |
| M7 | Review, Approval & Optimistic Locking | The human-in-the-loop gate the whole safety model depends on (+ ADR-031 edit capture, ACCEPTED) |
| M8 | Export (Word/PDF) | **First full end-to-end vertical slice complete** |
| M9 | Capability Gate Infrastructure | Fail-closed evolutionary-architecture scaffolding |
| M10 | Manual Billing (§16.6b) & Ops Isolation | The only payment path actually active at MVP |
| M11 | Golden Dataset Bootstrap & AI Evaluation | Give the promotion rule something real, scoped to one specialty |
| M12 | Observability & Resilience Hardening | Failures become visible and non-catastrophic |
| M13 | Disaster Recovery & Rollback Verification | Prove restore/rollback work — don't assume it |
| M14 | Go-Live Readiness | Final integrated gate before any additional real customer |

**Vertical-slice milestone: M8.** Everything M0–M8 exists to get a real professor from sign-up to a downloaded exam file as fast as possible. M9 onward hardens billing, evolutionary-architecture scaffolding, evaluation, and operational safety around that working core.

---

## M0 — Environment & Infrastructure Bootstrap

**1. Objective**
Stand up every approved external service so that no later milestone is blocked waiting on infrastructure provisioning.

**2. Scope**
§32.0–32.1 (Pre-flight checklist, Initial Deployment). No domain logic.

**3. Database changes**
None yet. Enable `pgvector` and `pg_cron` extensions on the Supabase project (§32.1.2) — verified, not yet used.

**4. Backend/API changes**
Skeleton Next.js app with the Modular Monolith folder structure created empty: `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26). No route handlers with real logic yet.

**5. Frontend changes**
Empty Next.js + Tailwind shell. No pages with real content.

**6. AI changes**
Verify connectivity only: one test call each to the primary Claude API key and the fallback provider key. No pipeline logic yet.

**7. Security requirements**
- Supabase project region chosen deliberately for the target market (§8.5, §32.1.1) — not the implicit default.
- Three fully separate environments (Dev → Staging → Production) with separate Supabase projects (§26).
- All secrets (Anthropic key, fallback provider key, Service Role key, Webhook HMAC secret, AV-scan credentials, Cloudflare token) stored in a per-environment secrets manager — never a plain env var reachable from the frontend (§8.2, §32.1 secrets table).

**8. Tests**
- Staging deploy responds to a basic health check.
- Secret retrieval smoke test in each environment.
- AV-scan service reachability check.

**9. Dependencies**
None — first milestone.

**10. Definition of Done**
Staging is deployed and healthy; every secret in the §32.1 table exists per environment; Cloudflare/Redis/Sentry projects exist and are reachable; no production data exists yet.

---

## M1 — Database & RLS Foundation

**1. Objective**
Establish the non-negotiable safety baseline — identity, RBAC catalog, and reliability primitives — with RLS enforced from the very first commit, before any domain logic exists.

**2. Scope**
§5.1 (mandatory principles), ADR-006, §32.2 (steps 2, 6 partial, 10), the reliability tables identified in the §16 redesign (`idempotency_keys`, `outbox_events`).

**3. Database changes**
- `organizations` (plan_code text default `'PERSONAL'`, is_personal bool, is_internal_ops bool default false with a partial unique index reserved now for §36.1, populated later in M10) + RLS.
- `users`, `memberships` + RLS.
- `roles`, `permissions`, `membership_permissions` — seeded catalog (`course.create`, `material.upload`, `question.approve`, etc.) and a default `Owner` role (§32.3) + RLS.
- `audit_logs`, partitioned monthly from day one (§5.3) + RLS.
- `idempotency_keys` (key, response_payload, request_hash [ADR-018], expires_at) + RLS.
- `outbox_events` + RLS.
- `usage_limits` (used, reserved [reserve-then-confirm pattern from the §16.3 redesign], limit, period) + RLS.

**4. Backend/API changes**
None — pure migrations + CI wiring. No route handlers yet.

**5. Frontend changes**
None.

**6. AI changes**
None.

**7. Security requirements**
- Every table ships with its RLS policy in the *same commit* (ADR-006) — no table is ever created "to be secured later."
- CI fitness function that rejects any migration lacking a matching RLS policy (§8.1).
- Open the **Isolation Bypass Registry** (§36.2) as a living document — zero entries yet; the first entry (Service Role / `queue-consumer`) is registered in M3.

**8. Tests**
- RLS Tests: cross-tenant read attempt rejected on every table above.
- CI migration gate: a deliberately-unprotected table fails the pipeline.

**9. Dependencies**
M0.

**10. Definition of Done**
All tables above exist with enforced RLS; CI runs RLS Tests on every migration and fails the build on any policy gap; zero unprotected tables in the schema.

---

## M2 — Identity, Auth & Personal Organization Bootstrap

**1. Objective**
A real professor can sign in and automatically receives an isolated Personal Organization — no manual provisioning step.

**2. Scope**
§14.2, §28.3, §32.5.

**3. Database changes**
None beyond M1 (schema already present). Seed the `Owner` role + permission catalog rows if not already done in M1 (§32.3).

**4. Backend/API changes**
- Supabase Auth wiring (email/password).
- On first login: application-layer hook creates `Organization(plan_code='PERSONAL', is_personal=true)` + `Membership(role=Owner)` (§28.3) — this behavior already exists structurally by design; this milestone verifies it works.
- RBAC middleware skeleton: **action-level authorization is a separate check from RLS**, enforced in the application layer from this point forward (the gap identified across the §16 redesign and formalized in §8.1).

**5. Frontend changes**
Sign-in page; empty authenticated dashboard shell.

**6. AI changes**
None.

**7. Security requirements**
- 2FA optional for personal accounts at this stage (mandatory only for org admins per §8.1 — not yet relevant to a solo professor).
- `audit_logs` entry written on organization creation (§32.5 step 5).

**8. Tests**
- Sign-up → `Organization` + `Membership` created correctly.
- `OrganizationCreated` event fires and reaches stub Notifications/Analytics consumers (§17).
- Audit log row present with correct actor/timestamp.

**9. Dependencies**
M1.

**10. Definition of Done**
A real account signs in and lands on an empty dashboard; `organizations.plan_code = 'PERSONAL'` is verifiable by direct query (§32.5 gate).

---

## M3 — Course & Material Upload — First Vertical Thread

**1. Objective**
A professor can create a course and upload a file that is safely scanned, stored, and reliably queued for processing — no silent job loss.

**2. Scope**
§16.1 (redesigned sequence), §4.4, §8.3.

**3. Database changes**
- `courses` (including `specialty_code` text default `'MEDICINE_PHARMACY'`, with a `specialties` table seeded with that single row — folding in the cheap, non-breaking §36.7 column now rather than retrofitting later) + RLS.
- `course_materials`, `storage_metadata`, `background_jobs` + RLS.

**4. Backend/API changes**
- `POST /courses`.
- `POST /materials` (multipart, `Idempotency-Key` header) implementing the full redesigned §16.1 sequence: Magic Bytes check → size/page-count limit → AV scan → early 422 rejection → idempotency check → store to Supabase Storage → **BEGIN TRANSACTION** → insert `CourseMaterial(status=uploaded)` + `idempotency_keys` + `outbox_events(ProcessMaterial)` → **COMMIT** → pg_cron relay to the Queue (the Outbox pattern closes the reliability gap the redesign identified between storage write and queue entry).
- Stand up the Background Worker process now. This is where the **Isolation Bypass Registry's first (and only file-scoped) entry** is created: Service Role key usage confined strictly to the `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20).

**5. Frontend changes**
Course creation form; file upload widget with progress indicator and explicit rejection messaging (bad type / infected / oversized).

**6. AI changes**
None yet — extraction/chunking/embedding is M4.

**7. Security requirements**
- Magic Bytes checked, not file extension.
- AV scan mandatory before any storage write.
- Service Role key referenced nowhere except `queue-consumer` — CI fitness function scans for this (§8.1, risk #20).
- File size/page caps enforced (§18: 50MB / 300 pages).

**8. Tests**
- Rejected file (bad magic bytes / infected / oversized) → 422, nothing persisted.
- Duplicate `Idempotency-Key` → same `materialId` returned, no duplicate row.
- Outbox-relay test: kill the queue connection mid-flow, confirm the job is still delivered via the pg_cron relay.
- CI Service-Role scan passes.

**9. Dependencies**
M1, M2.

**10. Definition of Done**
A signed-in professor creates a course and uploads a file; the file is scanned and stored; a `background_jobs` row exists in `queued` state; killing the queue connection during upload does not lose the job.

---

## M4 — AI Provider Gateway & Embedding Pipeline

**1. Objective**
Uploaded content is actually extracted, chunked, embedded, and retrievable — closing the loop opened in M3.

**2. Scope**
§6.2, §4.3, second half of the §16.1 redesign.

**3. Database changes**
`embeddings` (embedding_model_version, content_hash for hash-based dedup per §19.1) + RLS, indexed per course (§5.3; full Recall@k validation deferred until real production data volume per the updated ADR-004).

**4. Backend/API changes**
- Build the **AI Provider Gateway** module (`ai-pipeline/`) as a single internal interface wrapping Claude (primary) + fallback provider. **Explicit fix from the redesign: embedding calls go through this same Gateway, not just generation calls** (§6.2 clarification).
- Extractor (mammoth for Word, an open-source PDF library, PPTX XML parsing, Tesseract fallback for scans).
- Chunker (paragraph/heading-aware, page/paragraph number preserved per chunk — the citation foundation).
- Embedder call with retry (3 attempts, escalating backoff, §4.4).
- Content-hash check to skip re-embedding an already-processed file.
- Atomic transaction: insert embeddings + `CourseMaterial(status=ready)` + `background_jobs(status=succeeded)`.
- Failure path: `CourseMaterial(status=failed)` + professor notification to re-upload.

**5. Frontend changes**
Material status indicator (uploaded / processing / ready / failed) with a re-upload action on failure.

**6. AI changes**
First real Claude API integration — embedding calls only at this stage. A lightweight internal check of embedding quality on Arabic academic text (§4.3, risk #3) — full statistical validation is deferred to M11's Golden Dataset.

**7. Security requirements**
Extracted file content is treated strictly as data and never concatenated into any system-instruction channel (§8.3) — the same separation principle that M5 hardens further for style profiles.

**8. Tests**
- End-to-end upload → `ready` path on Staging.
- Forced embedding-provider failure → fallback provider engages within the retry window.
- Duplicate file upload (same content hash) skips re-embedding.
- Embeddings carry the correct `embedding_model_version`.

**9. Dependencies**
M3.

**10. Definition of Done**
A course material reaches `status=ready` with real embeddings stored and retrievable by `course_id`; a simulated primary-provider failure proves fallback engagement.

---

## M5 — Instructor Intelligence Engine v1 — Style Profile

**1. Objective**
Stand up the Instructor Intelligence Engine as its own bounded context and deliver its first real signal, with stored-prompt-injection hardening built in from the start rather than retrofitted.

**2. Scope**
§29 (ADR-012), §16.2 (redesigned), §36.3 (ADR-025).

**3. Database changes**
`style_profiles` created with a **closed enum/numeric schema only from the first migration** — `tone` (enum), `complexity_level` (enum), `preferred_question_types[]` (enum), `avg_question_length_words` (numeric), `structural_patterns[]` (closed enum vocabulary), plus exactly one bounded `free_text_note varchar(300)` display-only field (ADR-025 applied at creation, not retrofitted) — versioned (no overwrite, §14.4) + RLS. Course Management is updated so it reads `StyleProfile` only through a defined Engine interface, never a direct table read (§14.3 gap identified in the redesign).

**4. Backend/API changes**
- Create `/modules/instructor-intelligence/` with `/signals`, `/contracts`, `/consumers-adapter` (§29.7).
- Implement `buildStyleProfile(courseId)`, reading past-exam samples through a **defined Course Management read interface** — not a raw cross-module SQL query (the §14.3 violation the redesign flagged).
- `POST /style-profiles`: Idempotency-Key, `background_jobs` row, retry (2 attempts) + automatic failover to the backup provider before failing the job (§6.2), Zod schema validation before persistence.
- Contract test proving `free_text_note` never appears in any AI Provider Gateway call payload — a structural exclusion, not a coding convention (ADR-025).

**5. Frontend changes**
"Build Style Profile" action; read-only display of the structured profile fields (no free-text ever echoed back into a generation prompt).

**6. AI changes**
First Claude Sonnet 5 call for real content analysis (versioned style-analysis prompt, §6.3).

**7. Security requirements**
Stored prompt-injection defense (ADR-025): closed schema at creation **and** a second injection-pattern check at consumption time (defense-in-depth, §36.3) — this is the reusable pattern for any future free-text professor input.

**8. Tests**
- Adversarial upload containing an injected instruction → the resulting `StyleProfile` contains no verbatim payload and passes the injection-pattern filter.
- Schema-rejection test for any out-of-enum value.
- Contract test confirming `free_text_note` never reaches a Gateway call.
- Failover test: primary fails twice → backup engages → job still succeeds.

**9. Dependencies**
M4, M1 (RBAC), M2.

**10. Definition of Done**
A professor builds a style profile from previously uploaded past exams; the stored profile is schema-constrained; an adversarial-content test proves no free text can reach a future AI call.

---

## M6 — Exam Generation — Core Value Slice

**1. Objective**
Deliver the actual product promise: a citation-backed, style-matched, difficulty-tagged question batch — the most safety-critical sequence in the whole architecture.

**2. Scope**
§16.3 (redesigned), §6.4, §29.3, ADR-008/ADR-013 fix (usage-limit race condition), ADR-028 (style-profile version pinning).

**3. Database changes**
- `generated_questions` (version int for optimistic locking, `bloom_level` nullable, `style_profile_version` FK to `style_profiles(course_id, version)` per ADR-028) + RLS.
- `question_banks`, `prompt_history`, `ai_usage` + RLS.
- `usage_limits.reserved` column now actively used.
- `background_jobs.style_profile_version_pinned` column (ADR-028).
- `exam_templates` present at minimum scope: it records the professor's requested distribution (chapter, MCQ/essay counts) for this generation request only — the full "Exam Blueprint Generation" feature (Layer 3, institutional, dormant) is **not** built here.
- **[ADR-031 — ACCEPTED]** `question_versions` يُدرَج صف v1 مع كل سؤال مولَّد (ADR-031 البند 3). [المصدر: قرار ADR-031 — البند 3]

**4. Backend/API changes**
`POST /exams/generate` implementing the full redesigned sequence:
- Idempotency-Key check.
- **Atomic reserve**: `UPDATE usage_limits SET reserved=reserved+1 WHERE used+reserved<limit` — a single SQL statement closing the race condition ADR-008 under-estimated.
- Enqueue → Worker retrieves chunks (hybrid retrieval).
- `Engine.getStyleProfile(courseId)` called **exactly once**; its version is pinned and reused for the entire batch (ADR-028) — no repeated mid-batch calls.
- PromptBuilder → AI Provider Gateway (Claude, retry + failover).
- Per-question loop: `Engine.scoreCitationConfidence`, `Engine.suggestDifficulty`; partial-failure isolation (one malformed question does not fail the batch, §4.6).
- Atomic commit: questions + `AIUsage` + `PromptHistory` + reserved→used transition.
- Publish `ExamGenerationCompleted`.
- **[ADR-031 — ACCEPTED]** الحفظ الذري يشمل INSERT question_versions v1. [المصدر: قرار ADR-031 — البند 3]

**5. Frontend changes**
Generation request form (chapter, MCQ/essay counts); results view showing per-question citation-confidence tier and suggested difficulty; explicit "needs careful manual review" flag on low-confidence citations (§6.4).

**6. AI changes**
First Claude Sonnet 5 generation calls; `scoreCitationConfidence` and `suggestDifficulty` implemented as the Engine's second and third active signals (§29.3).

**7. Security requirements**
- No auto-approval of any question at any confidence level, under any plan (§6.4 — non-negotiable product rule).
- Reserve-then-confirm closes the usage-limit race condition.
- Pinned style-profile version guarantees no mid-batch drift if the professor rebuilds their profile concurrently (ADR-028).

**8. Tests**
- Concurrent-request race test on `usage_limits` reserve — only the allowed count succeeds.
- Partial-failure test — one malformed question excluded, batch still returns the rest.
- Citation-mismatch → question flagged for manual review, never silently approved.
- Style-profile-rebuild-during-generation test (§36.6) — all questions in the batch carry the same pinned version.
- Idempotency conflict test — same key, different body → 422 (ADR-018).
- **[ADR-031 — ACCEPTED]** اختبار: كل سؤال مولَّد له صف question_versions v1. [المصدر: قرار ADR-031 — البند 3]

**9. Dependencies**
M5, M1.

**10. Definition of Done**
A professor requests an exam and receives a reviewable batch; every question carries a citation-confidence tier, a suggested difficulty, and a pinned style-profile version; the usage limit cannot be exceeded even under concurrent requests.

---

## M7 — Review, Approval & Optimistic Locking

**1. Objective**
Activate the human-in-the-loop gate the entire hallucination-mitigation strategy depends on — and make optimistic locking actually work, not just exist as a schema column.

**2. Scope**
§16.4 (redesigned), §5.4, §14.4.

**3. Database changes**
`question_versions` (already scaffolded in M6; this milestone activates its write path) + RLS.
- **[ADR-031 — ACCEPTED]** `edit_observations` (§38.3: org/instructor/course/question_type, original/final version FKs, `edit_type`, `diff_json`, `analysis_status`, `UNIQUE(final_version_id)`) + RLS **in the same migration commit**.

**4. Backend/API changes**
- `PATCH /questions/{id}` and `POST /questions/{id}/approve`, both implementing: explicit RBAC ownership/role check (not RLS alone — the §36 gap fix) → optimistic-lock check (`expectedVersion` vs current `version`, 409 on mismatch — the redesign's key finding: this was described in §5.4 text but never actually wired until now) → state-transition validity check (§14.4, e.g. reject approving an archived question) → atomic update + `question_versions` insert.
- **[ADR-031 — ACCEPTED]** The same atomic transaction also inserts `edit_observations` (`analysis_status = pending`) and an `outbox_events(QuestionEdited)` row, The original AI draft (`question_versions` v1) already exists from M6, so no draft insert happens in the review request (ADR-031 decision, item 3). **No AI call is made inside the review request.**

**5. Frontend changes**
Review UI carrying the currently displayed version number; conflict message ("this question was edited by someone else, please refresh") on 409; approve/reject controls. **[ADR-031 — ACCEPTED]** لا حقل `edit_reason` في واجهة المراجعة (ADR-031 البند 7). [المصدر: قرار ADR-031 — البند 7]

**6. AI changes**
None new. Approval decisions feed the AI Feedback Loop (§6.5) as pure data accumulation — `predictDifficulty` remains explicitly out of scope. **[ADR-031]** Edit classification is AI-assisted but runs only in the asynchronous Track PL worker, never in this milestone's request path.

**7. Security requirements**
RBAC enforced as an explicit application-layer check before any Domain call — never inferred from RLS alone (first real application of the §36 finding).

**8. Tests**
- Concurrent-edit test: two edits with the same stale version → the second is rejected 409.
- Invalid state transition (approving an archived question) → 409.
- Unauthorized professor (not course owner) → 403.
- `QuestionApproved` event reaches Analytics/Engine feedback consumers.
- **[ADR-031]** Atomicity: an injected failure on the observation/outbox insert rolls back the whole edit (no version without observation, none without version).
- **[ADR-031]** A spy on the AI Provider Gateway records zero calls during `PATCH`/`approve`.
- **[ADR-031]** RLS: another instructor/organization cannot read or write `edit_observations`.

**9. Dependencies**
M6.

**10. Definition of Done**
A real concurrent-edit test proves optimistic locking prevents silent overwrite (not just a column existing); unauthorized review attempts are rejected before reaching domain logic. **[ADR-031]** Every edit leaves a pending, RLS-protected `edit_observations` row atomically with its version, and the review path makes no AI call.

---

## M8 — Export (Word/PDF) — Vertical Slice Complete

**1. Objective**
Close the loop with a usable deliverable. **This milestone completes the first full end-to-end product slice.**

**2. Scope**
§16.5 (redesigned).

**3. Database changes**
None new.

**4. Backend/API changes**
`POST /exams/{id}/export` implementing the Domain invariant `assertAllApproved` (rejects export if any question isn't `approved` — enforced at the Domain layer, not just an API check, per the redesign's finding) → ExportService (Word + PDF) → signed download URL (1-hour expiry) → single automatic retry on export-template failure before surfacing an error.

**5. Frontend changes**
Export button (disabled with an explanation if unapproved questions remain); download link.

**6. AI changes**
None.

**7. Security requirements**
RBAC ownership check before export; signed URL expiry enforced.

**8. Tests**
- Export blocked with a clear reason if any question is unapproved.
- Export succeeds and produces a valid Word/PDF file.
- Expired download link is rejected.
- Explicit test confirming this endpoint intentionally has **no** Idempotency-Key (documented reasoning, §16.5) and that re-requesting produces a new valid link safely.

**9. Dependencies**
M7.

**10. Definition of Done**
**First full vertical slice demonstrable end-to-end on Staging:** sign up → create course → upload material → build style profile → generate exam → review/approve → export a real Word/PDF file. This is the milestone to demo to the first collaborating professor (§10).

---

## M9 — Capability Gate Infrastructure

**1. Objective**
Put the evolutionary-architecture safety net in place — required scaffolding mandated by the frozen §28 design, not a new feature — before any dormant capability's schema exists elsewhere.

**2. Scope**
§28.4–28.9, ADR-010, ADR-026 (fail-closed).

**3. Database changes**
- `plans` (code, is_active, config jsonb including `grace_period_days`) — single active row `PERSONAL` only.
- `capability_registry` (key, status **NOT NULL** with a CHECK constraint restricting to `active`/`dormant`/`future`/`rejected`, no default — ADR-026) — seeded with every row from the architecture's ledger (§28.2 + ADR-013's intra-org sharing row + ADR-017's electronic-gateway row); Marketplace explicitly `rejected` from the very first seed insert (§32.3). **[ADR-031 — ACCEPTED]** Also seed the four preference-learning rows (§38.7): evidence capture `active`; preference-aware generation `dormant`; Critic loop `future`; DPO/fine-tuning `future`.
- Add FK `organizations.plan_code → plans.code` as a non-breaking addition on top of the M2 text column.

**4. Backend/API changes**
Single `requireCapability(key)` middleware, wired ahead of rate limiting (§15.3). **Fail-closed by construction**: any exception, timeout, or missing registry row is treated identically to `dormant` → 404 — never 403, never a silent `active` fallback (ADR-026). **No caching** of `capability_registry` reads at this stage (deferred until a real need + a new ADR).

**5. Frontend changes**
None new — no dormant/future capability has any UI entry point anywhere (§28.8).

**6. AI changes**
None.

**7. Security requirements**
- Capability Absence Check (CI): no route exists at all for any `future`/`rejected` key.
- Capability Gate Tests: every `dormant` key returns 404 across every role.

**8. Tests**
- Known dormant key with a registry row present → 404.
- Registry row missing entirely for a code-referenced key → 404 (fail-closed, not 500).
- Simulated DB read failure during the gate check → 404, no stack trace leaked.
- `active` status alone without a matching `min_plan_code` → still 404 (dual check, not status-only).

**9. Dependencies**
M1, M2.

**10. Definition of Done**
Every capability in the architecture's ledger has exactly one `capability_registry` row with the correct status; the gate middleware demonstrably fails closed under every simulated failure mode; CI blocks any PR adding a route for a `future`/`rejected` key.

---

## M10 — Manual Billing (§16.6b) & Ops Isolation

**1. Objective**
Activate the only payment-collection path actually live at MVP — manual institutional invoicing — with the reduced-privilege Ops access model.

**2. Scope**
§9.4/ADR-007, §16.6b, ADR-023 (§36.1), ADR-024 (§36.2), ADR-027 (§36.5), ADR-020 (subscription lifecycle).

**3. Database changes**
- `subscriptions`, `payments` (invoiceRef, status including `pending_payment`/`past_due`/`suspended`/`cancelled` per ADR-020) + RLS.
- Unique partial indexes: `(organization_id, invoice_ref)` and `(organization_id) WHERE status <> 'cancelled'` (ADR-027).
- `organizations.is_internal_ops` singleton column activated (partial unique index already scaffolded in M1, §36.1).
- Two **separate** permissions — `billing.view_cross_org` and `billing.manage_cross_org` (never combined) — tied structurally to the single internal-ops organization via a DB trigger that rejects any grant to a non-ops org (§36.1).
- **Type-2 RLS exception** added to `subscriptions`/`payments`/`audit_logs` (audit_logs read restricted to billing-related `action` values only) via `fn_is_billing_ops(uid, is_write)` — registered as the second and *only other* entry in the closed Isolation Bypass Registry alongside M3's queue-consumer exception (ADR-024).
- `capability_registry` row for the electronic gateway remains `dormant` (already seeded in M9 per ADR-017) — its route returns 404 via the M9 gate; nothing further is built for it here.

**4. Backend/API changes**
`POST /admin/subscriptions` and `PATCH /admin/payments/{id}` implementing §16.6b exactly: create manual subscription → bank transfer happens out-of-band → Ops confirms → atomic activation + `audit_logs` insert.

**5. Frontend changes**
Internal admin panel (separate from the professor-facing app) for Ops to create/confirm manual subscriptions.

**6. AI changes**
None.

**7. Security requirements**
- 2FA enforced for every ops-org membership (extension of the existing admin-2FA rule, §8.1).
- No Service Role usage anywhere in `/admin/*` (CI-checked, extending the existing risk-#20 scan).
- RBAC trigger rejects granting either billing permission to a non-ops organization.
- Every confirmed payment produces an `audit_logs` row with actor + timestamp.
- Mandatory dual code review on any PR touching RLS policy on the three exception-bearing tables (§36.2 process gate).

**8. Tests**
- Duplicate `invoiceRef` for the same org → 409, no duplicate rows, even under simulated concurrency (constraint is the arbiter, not app logic).
- A second live (non-cancelled) subscription for an org already holding one → 409.
- Permission-grant-to-wrong-org attempt → rejected by trigger.
- Ops account without active 2FA attempting a cross-org action → 403 before reaching business logic.
- RLS test: Ops with view-only permission cannot call the write path.
- RLS test: Ops reading `audit_logs` for a non-billing academic action on another org → rejected (the `action` filter is real, not nominal).

**9. Dependencies**
M2, M9.

**10. Definition of Done**
A manual subscription can be created and confirmed end-to-end by the singleton internal-ops organization; duplicate-invoice and duplicate-live-subscription protection is enforced at the database level; the Isolation Bypass Registry stands at exactly **two** documented, tested exceptions — no more.

---

## M11 — Golden Dataset Bootstrap & AI Evaluation Framework

**1. Objective**
Give the promotion rule (§23.2) something real to evaluate against, correctly scoped to a single specialty from day one.

**2. Scope**
§32.4, §22.7, ADR-014, ADR-029 (§36.7).

**3. Database changes**
- `specialties` (single seeded row `MEDICINE_PHARMACY`, already attached to `courses` since M3 — this milestone activates its use in evaluation scoping).
- `golden_dataset_items` (course_id, source_material_id, question_text, reference_answer, expected_citation, difficulty_label, bloom_level nullable, evaluator_count, status draft/validated, dataset_version, specialty_code) + RLS.
- `prompt_evaluation_runs` (prompt_template_key, prompt_version, dataset_version_ref, metrics jsonb, decision, specialty_code) + RLS.

**4. Backend/API changes**
- Manual data-entry flow for the collaborating professor to submit ≥50 reference questions with correct citations (§32.4 step 3).
- Dual/triple-evaluator review recording with an explicit ≥80% agreement threshold (§22.7).
- Version-freeze operation: writes to a frozen `dataset_version` redirect to a new version row, never an overwrite (same pattern as `question_versions`).
- Source-drift check (monthly): compares stored `content_hash` to current material state.
- The promotion rule (§23.2) is wired to run **only** against a single `specialty_code` at a time — never generalized across specialties even though only one exists today (ADR-029: cheap now, prevents a silent generalization bug later).

**5. Frontend changes**
Internal-only review tooling for entering/comparing evaluator judgments.

**6. AI changes**
First `prompt_evaluation_run` executed as the baseline for the promotion rule — this milestone evaluates what M5/M6 already produce; no new generation logic.

**7. Security requirements**
- Same RLS model as `course_materials` (course_id → organization_id, no exception).
- No evaluation dataset item is ever eligible to appear as a real `generated_questions` row (separate lifecycle, ADR-014).

**8. Tests**
- Dataset-freeze attempt to edit a validated item → redirected to a new version, not overwritten.
- Attempt to freeze a `dataset_version` containing mixed `specialty_code` → rejected.
- Promotion-rule query contract test confirming a `specialty_code` filter is always present (fails if a future edit removes the filter).
- Source-drift test: content_hash mismatch reclassifies a validated item back to `draft`.

**9. Dependencies**
M6, M8 (needs real generated content to seed from).

**10. Definition of Done**
≥50 validated golden-dataset questions exist for the first specialty, reviewed by ≥2 evaluators at ≥80% agreement, with a frozen `dataset_version` and one completed baseline `prompt_evaluation_run` — or an explicit, documented decision to rely on pure manual review until that threshold is met (§32.4 gate).

---

## M12 — Observability & Resilience Hardening

**1. Objective**
Make failures visible and non-catastrophic before real load arrives.

**2. Scope**
§20, ADR-030 (§36.8).

**3. Database changes**
None new.

**4. Backend/API changes**
- Sentry wired across all environments.
- Dashboards: Audit, Usage, Business (§20).
- Engine-signal-failure logging kept separate from generation-failure logging (already tested in M5/M6, formalized here as its own dashboard).
- Redis failure-mode classification implemented explicitly (ADR-030): fail-closed (503) for auth-adjacent rate limits; fail-open with alert for general rate limits; cache fail-open transparently degrading to direct Postgres reads; explicit confirmation that `usage_limits` reserve/confirm (M6) is entirely Postgres-based and structurally unaffected by any Redis outage.
- Lightweight circuit breaker around Redis calls.
- **[ADR-031 — ACCEPTED]** Monitoring for the edit-analysis pipeline: pending/failed `analysis_status` backlog, `AnalyzeEditObservation` retries and DLQ depth — logged separately from generation failures (§20).

**5. Frontend changes**
None new.

**6. AI changes**
None new.

**7. Security requirements**
Redis outage must never fail open on login / 2FA / password-reset paths (§36.8 invariant).

**8. Tests**
- Simulated Sentry test-exception appears on Staging within minutes.
- Simulated Redis outage against each of the four path classes: auth → 503; general API → allowed + alerted; cache → degraded silently; exam generation → unaffected.
- Circuit breaker fast-fails after N consecutive failures and recovers automatically.
- **[ADR-031]** Simulated classifier/provider outage: the question stays approved, the observation is marked `failed`, and a later re-run succeeds.

**9. Dependencies**
M0 (Sentry/Redis provisioned), M6 (usage_limits independence to verify), M9/M10 (capability + billing dashboards to include).

**10. Definition of Done**
All monitoring dashboards show real (even if zero) data; every Redis failure-mode test passes exactly as classified; no monitoring gap discovered only after an incident.

---

## M13 — Disaster Recovery & Rollback Verification

**1. Objective**
Prove — not assume — that backup, restore, and rollback actually work, with numeric targets.

**2. Scope**
§8.5, §32.8, §32.9, ADR-015, ADR-016.

**3. Database changes**
None new.

**4. Backend/API changes**
None new — verification work, not feature work.

**5. Frontend changes**
None.

**6. AI changes**
None.

**7. Security requirements**
Restore drills run against a scratch/staging project — never production.

**8. Tests / drills**
- Backup verification: confirm the first automatic daily backup ran; run one full restore drill on a scratch Supabase project; measure RPO (target ≤24h, matching the existing daily cadence) and RTO (target ≤4h) — ADR-015.
- Rollback verification, three distinct paths (§32.9):
  (a) trivial app deploy + instant Vercel rollback;
  (b) backward-compatible migration deployed to Staging while the previous app version keeps running against the new schema without error;
  (c) Canary prompt-version rollout on Staging followed by immediate rollback to the previous prompt version.
- Explicit documentation (ADR-016) that no automatic Down-Migration is assumed anywhere — only forward-compatible Expand/Contract migrations; any broken migration is fixed forward, never reverted.

**9. Dependencies**
M1 (schema stable enough to drill against), M9/M10 (capability + billing tables included in restore scope), M11 (prompt versions to roll back).

**10. Definition of Done**
One successful, documented restore drill within RPO/RTO targets; all three rollback paths demonstrated on Staging with recorded results — not assumed.

---

## M14 — Go-Live Readiness

**1. Objective**
Final integrated gate — nothing skipped, nothing relying on memory of "it should work."

**2. Scope**
§32.10 Go-Live Gate, the full consolidated test table from the Testing Strategy Expansion Appendix, plus the eight blocker-closure tests from §36. **[ADR-031]** plus the Preference Learning tests (§22.11) once Track PL-1…PL-3 are in place.

**3. Database changes**
None new — verification only.

**4. Backend/API changes**
None new.

**5. Frontend changes**
None new.

**6. AI changes**
None new.

**7. Security requirements**
Full CI gate green: RLS Tests, Capability Gate Tests, Capability Absence Check, Service-Role scan (both registry exceptions), Idempotency conflict tests, Payment/Manual-Activation/Webhook/Subscription-Lifecycle tests, Golden Dataset validity tests, AI/Prompt/Instructor-Profile regression suites (Chaos Engineering explicitly still deferred).

**8. Tests**
- Run the entire consolidated test table from the Testing Strategy Expansion Appendix end to end on Staging.
- Execute the full onboarding flow once on Staging and once on Production with the real collaborating professor and a small real exam (§32.6).
- Verify every dashboard, backup drill, and rollback path from M12/M13 one final time in sequence.
- **[ADR-031]** Run the §22.11 suite on Staging; confirm no preference-learning table is reachable cross-tenant and the Service-Role scan still permits the queue-consumer exception only; cross-org billing is the separate RLS-policy exception registered by ADR-024.

**9. Dependencies**
M0 through M13, all complete.

**10. Definition of Done**
The full Go-Live Gate table (§32.10) is green; the real first professor has successfully completed upload → style profile → generation → review → export once on Production with a small real exam; no additional paying customer is onboarded until this gate is fully green.

---

## Track PL — Preference Evidence Pipeline (ADR-031 — ACCEPTED)

> **Conditional.** Everything in this track depends on ADR-031 being accepted (§38.13). It runs **in parallel with M8–M13**, never blocks the M8 vertical slice, and is verified at M14. It is Capture-only: no consumption of preferences in generation, no approval UI, no Critic loop, no DPO/fine-tuning.

**1. Objective**
Turn each captured edit (from M7) into structured, auditable evidence and candidate preferences — without changing generation behavior.

**2. Scope**
§38 (§38.3–38.6), §16.4, §29.3 (`recordEditObservation` active, `getActivePreferences` dormant), ADR-024/025/028.

**3. Steps**

| Step | Work | Notes |
| --- | --- | --- |
| PL-1 (after M7) | `AnalyzeEditObservation` worker: deterministic diff → `diff_json`; `analysis_status` transitions; idempotent on `final_version_id`; retries + DLQ | uses the existing queue-consumer (no third RLS exception) |
| PL-2 | Register `edit-classification-v1` in `prompt_history` (Seed rule §32.3); AI-assisted classification through the AI Provider Gateway only; aggregation; create `candidate_preferences` (+ RLS, same commit) with status `candidate` only | `SCIENTIFIC_CORRECTION`, `OTHER`, `UNCERTAIN` never become candidates; closed `parameter_*` vocabulary |
| PL-3 | Activation state machine + `audit_logs` on every transition; `getActivePreferences` stays a stub throwing `NotImplementedCapabilityError`; capability rows verified in registry | numeric thresholds are `UNSPECIFIED` (§38.12 item 8) — no hard-coded values **[ADR-031 — ACCEPTED]** العتبات تُقرأ من `plans.config.preference_thresholds` (jsonb) — لا hardcoded constants. القيم الافتراضية `null` في M9 Seed. [المصدر: قرار ADR-031 — البند 8] |
| PL-4 | Metrics queries/dashboards (acceptance rate, edit effort, time to approval, edit-type distribution) and an internal Before/After dataset export script (no UI) | export respects RLS and instructor/org scoping |

**4. Security requirements**
RLS on every new table in the same commit; no instructor's data used for another; `statement`/`diff_json` never reach any Gateway payload; no new Service-Role usage.

**5. Tests**
The full §22.11 suite.

**6. Dependencies**
M7 (capture), M4 (AI Provider Gateway), M9 (capability rows), M12 (dashboards).

**7. Definition of Done**
Every edit since M7 has a processed (or retriable-failed) observation; candidate preferences exist only with source evidence; the §22.11 suite is green; generation output is unchanged by this track.

**8. Exit criteria (MVP, §38.10)**
Every edit is traceable as Version + Observation; no isolation leak; a valid Before/After dataset can be extracted.

**9. After M14 (not an MVP gate)**
Controlled experiment with two instructors from two different fields, then the V1 decision report (§38.10). Introducing preference-aware generation requires a new decision — do not start it from this track.

---

## Sequencing Rationale (why this order, for a solo developer)

- **M0–M2** are pure prerequisites — nothing else can be built or tested without them.
- **M3–M8** are ordered to produce a demonstrable, real product loop (the vertical slice) as early as possible, deferring every cross-cutting concern (billing, capability gating, evaluation, observability, DR) that doesn't block the core loop from working end-to-end. This directly serves the instruction to prioritize the earliest vertical slice.
- **M9–M10** (capability gate, billing) come immediately after the slice works, because the architecture's own risk register treats an unbounded evolutionary-architecture surface (§28) and unmetered billing exceptions (§36.1–36.2) as high-severity if left unaddressed before real customers arrive — but they do not block the *demo* to the first collaborating professor (§10), which needs no payment and no dormant-capability infrastructure.
- **M11** (Golden Dataset) deliberately depends on M6/M8 producing real content first — the architecture itself specifies the dataset is built *from* real course content, not before it exists (§32.4).
- **M12–M13** (observability, DR/rollback) are hardening milestones that apply across everything built so far; doing them once, late, avoids re-verifying them after every earlier milestone.
- **M14** is a pure gate — no new code, only proof that every prior milestone's safety net actually works together.
- **Track PL (ADR-031, accepted)** starts right after M7 because edit data cannot be recovered retroactively, but is deliberately kept off the critical path: capture is atomic and cheap inside M7; analysis runs in parallel with M8–M13 and is only *verified* at M14. Anything that consumes preferences waits for evidence (§38.1: no evidence, no complexity).
