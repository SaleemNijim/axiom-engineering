# Axiom — UX–Engineering Reconciliation Baseline

| Field | Value |
|---|---|
| Status | **Draft for owner review** — not yet an approved replacement for any current specification |
| Prepared | 2026-11-15 |
| Scope | Professor Workspace (`apps/web`) and the professor-facing generation → review → exam lifecycle |
| Architecture authority | `Engineering-Document-v5.md` plus accepted ADRs |
| UX authority | `ADR-034` and `Professor-Workspace-UI-Spec.md`, subject to the post-ADR-035…041 reconciliation recorded here |
| Prototype reviewed | `SaleemNijim/Axiom-UIUX-Prototype`, branch `main`, commit `b70154186970f84d9e132bfc5990e2056bf51018` |

> **Purpose and authority.** This document records a traceable comparison between the current UI prototype and the current Axiom source set. It is a reconciliation and work-planning artifact, not a new ADR, not an API/database specification, and not permission to change the frozen architecture. It does not supersede `Engineering-Document-v5.md`, accepted ADRs, the MVP Roadmap, M6–M8 contracts, or the current UI Specification. Where an implementation detail or decision is unclear, mark it `BLOCKED / decision required`; do not invent a value to complete a mockup.

## 1. Executive determination

The current `Professor-Workspace-UI-Spec.md` already defines most of the product experience that was previously thought to be missing: global/course navigation, a course-first dashboard, materials table and split workspace, guided generation, three-panel question review, the Hybrid Exam Builder, Preserve Snapshot, finalization, bilingual behavior, responsive behavior and two export artifacts.

Therefore, the correct next action is **not to create a second UI specification or redesign Axiom from zero**. The current UI Specification should remain the main UX authority and be reconciled with the accepted decisions added on 2026-11-13.

The most important current-document defect is that `Professor-Workspace-UI-Spec.md` §12 still describes DR-15…DR-20 as unresolved, and still labels the relevant upload, coverage, evidence and partial-generation decisions as pending. Those decisions were subsequently accepted through ADR-036…ADR-041. The archived `UI-ARCHITECTURE-RECONCILIATION-REPORT-2026-11-12.md` also predates those acceptances and must be treated as historical, not current instruction.

The prototype is a strong visual and interaction starting point, especially its guided generation setup, question list and calm academic visual direction. It is not yet a faithful UX implementation of the current contracts. Its largest product-flow gaps are the missing Exam Builder/finalization sequence and an evidence pane that does not yet exist in the review layout. It also displays several controls and data values that are not supported by the current M6 contract.

## 2. Source authority and interpretation order

Use this order when sources appear inconsistent:

1. **Frozen product/architecture:** `DOCS_ROOT/00-CORE/Engineering-Document-v5.md` and accepted ADRs. Architectural or product-scope changes require a new owner-approved ADR under the strict-freeze rules.
2. **Execution contracts:** current `MVP-Roadmap.md`, the relevant M6/M7/M8 milestone prompts, `Testing-Strategy.md`, and `Sequence-Diagrams.md`. These define what implementation must do and what must be verified.
3. **Professor UX direction:** `ADR-034` and `DOCS_ROOT/04-DESIGN/Professor-Workspace-UI-Spec.md`. These define information architecture and the expected user experience without replacing domain/API contracts.
4. **Prototype brief:** `Professor-Workspace-Prototype-Brief.md`. This defines what the design prototype should demonstrate, not a backend contract.
5. **Current UI prototype:** the GitHub source listed above. It is a visual/interaction reference only. Its mock data and local interactions are not proof of production behavior.
6. **Historical archive:** `DOCS_ROOT/99-ARCHIVE/`. Read only for historical provenance. Archived decisions/reports do not override later accepted ADRs or active documents.

`DOCS_ROOT/README.md` identifies the canonical source-of-truth locations. `DOCS_ROOT/_meta/OWNER-DECISIONS.md` is the canonical owner decision register. DR-14…DR-20 are now recorded as accepted via ADR-035…ADR-041. DR-01…DR-12 remain open; only dependent work is blocked by an open decision.

## 3. Reconciliation findings that must be carried forward

### 3.1 The current UI Specification is substantially complete

The following are already specified and should be retained rather than recreated:

- Two-level Professor navigation: Global Workspace and Current Course navigation.
- Course-first hybrid Dashboard with actionable attention items and concise recent activity.
- Course Overview with a context-aware Next Best Action and independent course/material/review/exam state dimensions.
- Materials data table, filters, server-side pagination, row drawer and split Material Workspace.
- Guided Wizard with Standard default and optional Advanced mode, constrained to the M6 request contract.
- Three-panel Question Review.
- Hybrid Exam Builder, question-version pinning, Finalize and immutable numbered snapshots.
- Separate Student Exam and Instructor Answer Key artifacts in PDF and DOCX.
- Arabic RTL and English LTR from first release, plus responsive desktop/tablet/mobile behavior.

The task is to reconcile and sharpen these sections against later ADRs, not duplicate them in another permanent UX source.

### 3.2 Stale text in the current specification

`Professor-Workspace-UI-Spec.md` §12 lines describing DR-15/DR-16 as unresolved and DR-17…DR-20 as pending must be replaced after owner review. The current decisions are:

| Decision | Current accepted rule | Primary source | UX consequence |
|---|---|---|---|
| DR-14 / ADR-035 | Retain the existing Type-1 Service Role exception, confined to the single `queue-consumer` file and tenant discovery. No new discovery/worker roles or `SECURITY DEFINER` function. | ADR-035 | No new UI behavior; preserve the existing authorization/data boundary. |
| DR-15 / ADR-036 | Multipart upload. Validate limits and Magic Bytes, scan before writing to durable storage, reject invalid/oversized/unsupported/infected files. | ADR-036 | Explain rejection and retryable failure distinctly; never show an unscanned or rejected upload as a stored, ready material. Do not design direct-to-final-bucket upload or quarantine promotion UI. |
| DR-16 / ADR-037 | MVP accepts PDF, DOCX and PPTX; the first end-to-end material slice is text-based PDF. OCR/Tesseract, scanned-image extraction and OCR-based Arabic processing are deferred. Basic Unicode preservation is required, but advanced Arabic academic-layout quality is not promised. | ADR-037 | Do not expose OCR controls. Explicitly show unsupported/unprocessed pages where supported. A material without usable extracted text cannot be `ready` for generation. DOCX/PPTX controls may be shown as supported-format intent, but their extraction activation must follow the actual milestone/test gate. |
| DR-17 / ADR-038 | Scope must come from verified TOC mapping or a professor-selected page range. 100%: exact scope proceeds. 80–99%: pause and require explicit confirmation of the supported narrower effective scope. Below 80%: block before job, quota reservation or provider call. Ambiguous TOC boundaries are not guessed. | ADR-038 | Add scope coverage status and an explicit confirmation state to the Generation Wizard. Persist/display requested scope separately from confirmed effective scope. |
| DR-18 / ADR-039 | Evidence blocks are `PROSE`, `CODE`, `TABLE`, `MATH`, each with `verified`, `suspect` or `unverified` quality. Generation v1 retrieves only `PROSE` + `verified`. Preserve exact provenance. | ADR-039 | Add an evidence/source inspector. Distinguish locator integrity from semantic support. Do not imply that a citation is valid merely because a page number or percentage is displayed. |
| DR-19 / ADR-040 | Per-question stable slots; persist valid results idempotently as `pending_review`; retain partial successes; retry only transient failed slots within bounded Gateway retry/failover; idempotent recovery. Job outcomes include `succeeded`, `partially_succeeded`, `failed`. | ADR-040 | Results UI must represent each slot independently, preserve successful questions and offer retry only for eligible failed transient slots. Never regenerate already-persisted successful slots as a retry side effect. |
| DR-20 / ADR-041 | Reserve requested slots after the scope gate; settle one quota unit for each valid question durably persisted as `pending_review`; release invalid/failed/unused slots; later instructor rejection does not refund. | ADR-041 | Show truthful request/result/quota messaging. Do not describe billing as a charge per batch or imply rejection refunds the unit. No monetary price should be inferred from quota units. |

### 3.3 Historical reconciliation report is superseded for current status

`99-ARCHIVE/UI-ARCHITECTURE-RECONCILIATION-REPORT-2026-11-12.md` was prepared before ADR-035…ADR-041 were accepted. Its references to DR-14…DR-20 as pending are historical. Do not use it as the active status source. Use `OWNER-DECISIONS.md`, `ADR-INDEX.md`, and ADR-035…ADR-041.

## 4. Generation Wizard — authoritative M6 behavior

The current prototype's generation screen is the strongest visual starting point. Preserve its progressive structure and live request summary, but change the fields and state behavior as follows.

### 4.1 Supported request configuration

M6-P1 and M6-P2 explicitly support a request distribution by **chapter, MCQ count and Essay count** for this generation request. The total request must not exceed 30 questions. M6-P5 defines the Standard Wizard fields as the existing scope/chapter field, MCQ count, Essay count and 30-question cap.

**Correction to the prior conversational assessment:** per-chapter MCQ/Essay distribution is supported by the current M6 source. Do not remove that feature merely because the initial comparison mistakenly treated it as unsupported. Keep it, but ensure chapter/scope identity comes from a verified TOC mapping or an explicit professor-selected page range; do not invent chapter boundaries or build an automatic chapter manager.

The request UI must not add:

- Short Answer or any other unsupported question type.
- A professor-selected difficulty control. `suggestDifficulty` is an output signal attached to each generated question, not a request input.
- A switch that disables mandatory citation/provenance requirements.
- A switch to disable the pinned Style Profile behavior where the M6 generation contract pins the active profile version.
- Unsupported duplicate-prevention, difficulty-balancing, topic-taxonomy, model or arbitrary prompt controls.
- A required free-text prompt. The professor must be able to use Axiom without prompt writing.

### 4.2 Standard and Advanced modes

Standard is the default. Advanced is an optional presentation mode from M6-P5, but it may only reorganize or expose fields already accepted by the same backend request contract. It must not introduce new request fields or behavior. Both modes use the same backend generation use case and the same security, scope, quota, evidence and approval gates.

If Advanced has no additional contract-backed fields to expose, it may provide a more detailed arrangement/summary of the same values. Do not fill it with invented controls simply to make it look advanced.

### 4.3 Scope and coverage gate

The Wizard must make the requested material/scope understandable before submission. Scope source is either a verified TOC mapping or an explicit professor-selected page range. The system measures coverage against the requested scope, not the whole uploaded file.

| Coverage | Required interaction |
|---|---|
| 100% | Proceed with the exact requested scope. |
| 80–99% | Pause. Present the actual narrower effective scope and require explicit professor confirmation. Do not silently narrow. |
| Below 80% | Block. Do not create a generation job, reserve quota or call an AI provider. |

Always distinguish the original requested scope from the effective scope confirmed by the professor. Do not let an LLM guess missing/ambiguous TOC mappings. Ask for an explicit page range or block the dependent request.

### 4.4 Question results and partial success

The M6 results view must preserve the fields explicitly required by M6-P5:

- Citation-confidence **tier**.
- Suggested difficulty.
- Manual-review flag.
- Per-question result/state.

It must also reflect ADR-040/041: valid questions persisted as `pending_review` remain available when another slot fails; only eligible failed transient slots may be retried; retries must be bounded and idempotent; no already-persisted successful slot is regenerated or charged again within the same logical request.

The UI may explain that one quota unit settles for each valid persisted question and failed/unused slots release reservations. It must not state that later rejection refunds a settled unit.

### 4.5 Confidence presentation constraint

Engineering §6.4 and M6-P3 define a three-tier citation-confidence result and say it must be calibrated against the Golden Dataset before first display. M6-P3 also states that numeric threshold values are not defined and must not be hard-coded; calibration is scheduled in M11.

Therefore:

- Do not display invented percentage values such as `94%` as though they were calibrated confidence.
- Display the actual contract tier only after its persisted enum/closed vocabulary is verified from source/code. Do not invent the tier labels.
- Keep citation-confidence advisory. It cannot override failed provenance, ineligible evidence, schema validation, safety or manual-review requirements.
- Keep the evidence/citation state separate from the question review state.

## 5. Evidence and Question Review — authoritative M7 behavior

The current UI Specification §7 already defines the correct three-panel structure:

1. **Left:** question list, filters and review statuses.
2. **Center:** selected question and its editing controls.
3. **Right:** source evidence, page/block reference and source preview.

The prototype currently uses its right panel for metadata and review actions. Reallocate the right panel to evidence/source inspection. Place actions in the central review/editor area or a clear action bar without removing the professor's ability to reach them.

The evidence inspector should show only source-backed information, such as material identity/version, page, paragraph/block locator, exact cited passage and its evidence type/quality when that data is available. It should allow inspection of the source page/passage where the approved material contract supports it.

Rules that must be represented:

- Evidence types: `PROSE`, `CODE`, `TABLE`, `MATH`.
- Quality states: `verified`, `suspect`, `unverified`.
- Generation v1 retrieval eligibility: only `PROSE` with `verified` quality.
- Citation locator integrity (does the cited block exist in the exact material version/page?) is distinct from semantic support (does it actually support the question claim?).
- Missing or invalid provenance, citation mismatch, ineligible evidence or invalid schema blocks bulk approval and must explain why.
- A question may remain `pending_review` while its evidence/citation needs attention; these are separate state dimensions.
- No automatic approval. Instructor decisions remain human-only.
- Editing creates a new immutable `question_versions` record; the original version remains. The new version follows the required revalidation/review path and optimistic-lock behavior.
- ADR-031 remains Capture Only in MVP: edits may be recorded as observations as specified, but preferences are not consumed to alter generation and the Style Profile is not automatically updated from those observations.

The prototype's fixed `94%` source-confidence display and its "verified" label should not conflate locator, semantic support and three-tier confidence. Bind every displayed value to its actual data contract.

## 6. Exam Builder, finalization and export

These are already required by ADR-034 and current UI Spec §§8–9. They are absent as a distinct stage in the current prototype and must be added before the prototype is accepted as an end-to-end design reference.

### 6.1 Hybrid Exam Builder

- Compose a Draft from selected approved question versions.
- Allow selecting/removing questions, reordering, grouping into sections and setting per-exam marks only where represented by the approved exam composition contract.
- The builder is not a second question editor. Edit question text/options/answers in Question Review only.
- Each item pins the exact selected approved `question_version_id`.
- If a newer Question Bank version exists, show a notice. Replacement is explicit and only allowed while the exam is Draft.

### 6.2 Finalization

The lifecycle is `Draft → Finalized`. Finalization creates an immutable numbered snapshot of the exact ordered question versions and composition metadata.

`Exported` is an artifact event, not an exam lifecycle state. Re-exporting the same finalized version does not mutate it. To change a finalized exam, create a new Draft revision derived from the prior snapshot; preserve the previous finalized version and its exports unchanged.

### 6.3 Export

Produce two separate artifacts from the same immutable finalized snapshot:

- **Student Exam:** student-facing instructions/questions only. No correct answers or instructor explanations.
- **Instructor Answer Key:** correct answers/model answers, explanations and marks.

Both artifacts support PDF and DOCX using one fixed Axiom academic layout. No custom template gallery, template editor, user Word-template upload, branding editor or visual document designer is in MVP.

Instructor Answer Key preview/download requires current course-instructor authorization checked server-side. Under the current Personal Plan MVP, this is the course owner unless an already-approved role explicitly permits more. SuperAdmin has no academic-content access. Do not add student accounts, delivery or exam-taking routes.

## 7. Screen-by-screen prototype assessment

| Prototype area | What is worth retaining | Gap / correction needed | Source alignment |
|---|---|---|---|
| App shell and navigation | Calm white/navy shell, clear header/sidebar, compact course identity, responsive treatment. | The prototype flattens course links into global navigation. Split Global Workspace from Current Course navigation; add Questions and keep course-specific items in course context. Build English LTR as well as Arabic RTL. | UI Spec §§2–3; ADR-034. |
| Dashboard | Course cards, restrained activity panel, clear entry to course work. | Current primary CTA is Create Exam; UI Spec says primary Create Course. Add Grid/List, search and sorting. Show Needs Your Attention only for real actionable items. Remove/replace hard-coded aggregate metrics and unsupported AI insight. | UI Spec §3; course query owned by `courses` module. |
| Courses / Course Overview | Course list and a course-specific overview with a Next Best Action concept. | Ensure stable layout and independent material/review/exam statuses. Avoid invented readiness percentages and course activity not backed by existing data. | UI Spec §4; ADR-034. |
| Materials | Upload drop-zone visual, file identity and explicit processing-state concept. | Replace decorative file-card grid as primary view with table, search, source-supported status filters, sort, server pagination, row drawer and full Split Material Workspace/PDF viewer. Show accepted format and extraction limits accurately. | UI Spec §5; ADR-036/037. |
| Style Profile | Profile summary, version display and calm visual treatment. | Remove unsupported "create sample version" or auto-refresh controls unless explicitly backed by M5. Do not imply edit observations are already consumed; ADR-031 is Capture Only. Mark all statistics as demo values in the prototype. | Engineering §38; ADR-031; M5. |
| Generation Wizard | Keep progressive setup, per-chapter allocation and live summary. Per-chapter MCQ/Essay counts are supported. | Remove Short Answer, user-selected difficulty and unsupported toggles. Make chapter/scope evidence-backed. Add requested/effective scope and ADR-038 gate/confirmation. Standard/Advanced cannot expand the request contract. | M6-P1/P2/P5; ADR-038/039/040/041; UI Spec §6. |
| Generation progress/results | Keep a dedicated processing/results experience and trust messaging. | Show per-slot outcomes, full/partial/failure states, persisted questions, bounded retry eligibility, 429/technical failure messages and quota semantics. Do not offer approve/edit/reject here; M7 owns review. | M6-P4/P5; ADR-040/041. |
| Question Review | Keep the question list and central question presentation; keep a three-panel desktop workspace. | Change right pane from actions/metadata to source evidence, locator and preview. Remove invented numeric confidence. Add evidence quality/eligibility and review-blocking states. Keep question and evidence statuses separate. | UI Spec §7; M7; ADR-039. |
| Question Editor | Keep a focused editor and version history. | The current demo persists only question text; answer option inputs use `defaultValue`, answer selector actions are inert, and explanation edits are not persisted. The final prototype should make interactions internally consistent or mark them explicitly as visual-only. Model immutable version creation and re-review. | M7; ADR-031; UI Spec §7. |
| Version History | Keep a chronological version timeline. | Link every displayed event to the selected question/version; avoid fabricated version descriptions/dates presented as actual state. Preserve original v1 and subsequent immutable versions. | M7; ADR-031. |
| Question Bank / Questions | Keep search/filter/list concepts. | Use real question lifecycle/evidence filters and course context. The current bank hard-codes totals and presents every displayed question as approved; all must be clearly demo data or driven by state. Prefer course navigation item `Questions` as specified rather than an unrelated global-only bank concept. | UI Spec §§2,7; M7. |
| Exams | Keep exam list as an entry point. | Add a distinct Exam Builder, pinned versions, newer-version notice, Draft/Finalized states and revision creation. The current sample cards jump from list to review/export and do not demonstrate composition. | ADR-034; UI Spec §8; M8. |
| Export | Keep a readiness summary and clear format choices. | Replace one generic Word/PDF export with separate Student Exam / Instructor Answer Key and per-artifact PDF/DOCX actions. Enforce the finalization and authorization gates; no hard-coded approval count of eight. | ADR-034; UI Spec §9; M8. |
| Empty/error states | Keep calm, helpful explanatory treatments. | Make each state correspond to accepted material/job/question/exam states; distinguish content rejection from retryable technical failure; avoid invented persistent states. | UI Spec §11; ADR-036/037/040. |
| Responsive | Retain the current mobile navigation and stacked-pane direction as a starting point. | Verify all relevant user journeys, filters, pagination, evidence readability and action placement on tablet/mobile; do not simply shrink desktop three-column views. Build and test LTR and RTL. | UI Spec §§2.2–2.3, 7, 11; ADR-034. |

## 8. Specific prototype implementation observations

The following are observations of the source code at the pinned GitHub commit, not claims about production behavior:

1. Most screens are implemented in one large React component: `artifacts/mockup-sandbox/src/components/mockups/axiom/AxiomPrototype.tsx`. This is acceptable for a disposable prototype, but it should not be mistaken for the future production component/module architecture.
2. The prototype labels itself a visual demo. Upload, generation, retry, export and several editor actions are notifications/local state only; no real AI, upload, authorization, database or export service is being exercised by this UI component.
3. The generation form contains MCQ, Essay and Short Answer; it includes a professor difficulty selector and four preference toggles. Only the per-chapter MCQ/Essay distribution, scope, and request limit align with the M6 request contract. Suggested difficulty is an output. The Materials upload hint also advertises TXT, while ADR-037 lists PDF, DOCX and PPTX as the MVP supported formats; do not retain TXT as an accepted upload format unless a current approved source explicitly adds it.
4. It displays fixed numeric confidence percentages and a single fixed source citation. M6 defines a three-tier confidence output, while calibration thresholds are not defined in M6-P3 and calibration is scheduled for M11.
5. Review's right rail currently presents decision actions and metadata instead of the source evidence pane required by the active UI Specification.
6. The eight-question fixture is static and does not track the requested number of questions. Export readiness is hard-coded to `approvalCount === 8`; the question list and exam cards also include fixed sample counts/dates. Prototype sample data must not imply actual product usage.
7. The editor visibly offers edits to options, correct answer and explanation, but the current local save path persists only the question text. Inert controls should not look production-functional in a final handoff prototype.
8. There is no distinct Exam Builder or immutable finalization screen in the current navigation/render switch.
9. The current layout is Arabic RTL. Responsive CSS exists, but the reviewed source does not provide a switchable, fully direction-aware English LTR presentation.
10. `renderCourses` checks `filteredQuestions.length` for its empty message rather than the filtered course list; this is a prototype-level empty-state bug to correct if that screen is retained.

The review was based on repository/source inspection. A live browser session, screenshot-based visual QA, accessibility audit and automated interaction test were **not** run as part of this reconciliation.

## 9. Proposed document reconciliation plan

Do not create another permanent Professor UI Spec. After owner review of this baseline, update the existing `Professor-Workspace-UI-Spec.md` in a controlled documentation-only pass:

| Existing UI Spec section | Proposed reconciliation |
|---|---|
| §2 Global navigation | Clarify the two-level navigation and map the prototype's global/course menus accordingly. |
| §3 Dashboard | Preserve course-first hybrid; make Create Course primary; document grid/list/search/sort and real-only attention items. |
| §5 Materials | Add explicit links to ADR-036/037 and state accepted formats, multipart scanning order, text-PDF-first implementation, OCR deferral and truthful unsupported-page reporting. Do not invent new material states. |
| §6 Generation | Clarify exact M6 request fields, per-chapter MCQ/Essay distribution, 30-question cap, Advanced restriction, ADR-038 scope confirmation, ADR-039 evidence eligibility, ADR-040 partial success and ADR-041 quota settlement. |
| §7 Review | Expand source evidence panel content and explicit separation of question status, evidence quality, locator integrity and semantic support. |
| §8 Exam Builder | Preserve existing approved content; add/clarify the exact pinned-version and newer-version behavior without creating new features. |
| §9 Export | Preserve separate artifacts, PDF/DOCX, fixed layout and server-side Answer Key authorization. |
| §11 UI states and QA | Replace generic conditional wording with accepted upload, extraction, scope-gate, partial-generation and retry states; map all QA cases to ADR-035…041. |
| §12 Out of scope / unresolved | Remove statements that DR-15…DR-20 remain open. Retain genuine exclusions: OCR, chapter manager/auto chapter discovery, multi-PDF chapter aggregation, unsupported question fields, custom templates, students/team workspace and future capabilities. |

Update `Professor-Workspace-Prototype-Brief.md` only where needed to explicitly test the current accepted ADR-035…041 behaviors. It already defines the prototype scope and should remain a brief, not a duplicate engineering contract.

Do not change `Engineering-Document-v5.md`, accepted ADRs, the MVP Roadmap, milestones, execution state or archived material as part of this UX reconciliation. If a true product/architecture conflict is found, raise a Decision Request and stop the affected change.

## 10. Recommended prototype revision sequence

After the reconciled UI Specification is owner-approved, update the current prototype in this order:

1. **Navigation and shell:** Global Workspace / Current Course split, Questions inside course context, course identity and locale switch.
2. **Materials:** table → row drawer → full split PDF workspace; reflect accepted upload/extraction behavior.
3. **Generation Wizard:** supported scope and per-chapter MCQ/Essay counts; coverage gate; requested/effective scope; Standard/Advanced without unsupported controls.
4. **Generation results:** per-slot success/partial/failure, bounded retry and M6 output fields.
5. **Question Review:** left question list, center selected question/edit controls, right evidence/source viewer.
6. **Question versioning:** consistent editable fields, immutable version event and re-review state.
7. **Exam Builder:** selected approved versions, reorder/group, newer-version warning and explicit replacement while Draft.
8. **Finalization and export:** immutable version number, new-draft-revision path, Student Exam and Instructor Answer Key, PDF/DOCX.
9. **Dashboard, Style Profile, empty/error states and bilingual responsive QA:** ensure all summary values are fixture-backed and all UI states are represented truthfully.

This is a design/prototype sequence only. It does not authorize production implementation, skip the execution card sequence, or change any M0–M14 milestone.

## 11. Acceptance criteria for this baseline

This reconciliation is ready for owner review when all of the following are true:

- [ ] No claim in this document conflicts with the current accepted ADR-034…ADR-041 or the M6/M7/M8 contracts.
- [ ] The owner agrees that the current `Professor-Workspace-UI-Spec.md` remains the main UX authority and should be amended rather than duplicated.
- [ ] The owner approves the listed changes to the Wizard, Evidence Review, results handling, Exam Builder, finalization and export as faithful presentations of existing decisions.
- [ ] Any item requiring a new product field, state, endpoint, role, permission, threshold or workflow is marked blocked and raised rather than invented.
- [ ] A later UI Spec amendment is reviewed against the ADR/contract traceability matrix before it is considered approved.

## 12. Next permitted action

**Next design task:** prepare a minimal, section-by-section patch proposal for the existing `Professor-Workspace-UI-Spec.md` using §9 of this baseline and accepted ADRs. Review the proposed diff before applying it. Do not edit the original UI Spec, prototype repository, frozen engineering documents or execution state until the owner authorizes that specific update.

**Implementation status remains separate:** the supplied workspace's `EXECUTION-STATE.md` and `.json` report `NOT_STARTED`, current card `M0-P1`, status `READY_FOR_OWNER_AUTHORIZATION`, with no next card authorized. UX reconciliation does not advance this state. Application implementation must follow `START-HERE-AR.md` and the active execution index, one card at a time, beginning with M0-P1 after explicit owner authorization; do not jump directly to M6/M8.

## 13. Files and sources reviewed

### Axiom source workspace

- `DOCS_ROOT/README.md`
- `DOCS_ROOT/00-CORE/Engineering-Document-v5.md` (including §§6.3–6.4, §26, §29 and §38 context)
- `DOCS_ROOT/00-CORE/ADR-INDEX.md`
- `DOCS_ROOT/00-CORE/appendices/ADR-034-Professor-Workspace-and-Exam-Lifecycle.md`
- `DOCS_ROOT/00-CORE/appendices/ADR-035-Worker-Security-Boundary.md`
- `DOCS_ROOT/00-CORE/appendices/ADR-036-Upload-Ingress-and-Scanning.md`
- `DOCS_ROOT/00-CORE/appendices/ADR-037-Material-Formats-and-Extraction.md`
- `DOCS_ROOT/00-CORE/appendices/ADR-038-Requested-Scope-Coverage-Gate.md`
- `DOCS_ROOT/00-CORE/appendices/ADR-039-Evidence-Quality-and-Eligibility.md`
- `DOCS_ROOT/00-CORE/appendices/ADR-040-Generation-Partial-Success-and-Recovery.md`
- `DOCS_ROOT/00-CORE/appendices/ADR-041-Per-Question-Quota-Settlement.md`
- `DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/MILESTONES/M6-Exam-Generation.md` (especially M6-P1/P2/P3/P4/P5)
- `DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/MILESTONES/M7-Review-Approval-Optimistic-Locking.md`
- `DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/MILESTONES/M8-Exam-Finalization-Export.md`
- `DOCS_ROOT/04-DESIGN/Professor-Workspace-UI-Spec.md`
- `DOCS_ROOT/04-DESIGN/Professor-Workspace-Prototype-Brief.md`
- `DOCS_ROOT/_meta/OWNER-DECISIONS.md`
- `DOCS_ROOT/_meta/STRUCTURAL-RULES.md`
- `DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/README.md`
- `DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/EXECUTION/EXECUTION-STATE.md` and `.json`
- `START-HERE-AR.md`

### Historical file checked only to identify stale statements

- `DOCS_ROOT/99-ARCHIVE/UI-ARCHITECTURE-RECONCILIATION-REPORT-2026-11-12.md` — historical; superseded for DR-14…DR-20 status by ADR-035…ADR-041 and the current Owner Decisions Register.

### UI prototype repository

- `SaleemNijim/Axiom-UIUX-Prototype`, branch `main`, commit `b70154186970f84d9e132bfc5990e2056bf51018`.
- Main UI source: `artifacts/mockup-sandbox/src/components/mockups/axiom/AxiomPrototype.tsx`.
- Prototype routing/sandbox: `artifacts/mockup-sandbox/src/App.tsx`.
- The reviewed UI component is a visual prototype; its local state and notification callbacks are not production integrations.
