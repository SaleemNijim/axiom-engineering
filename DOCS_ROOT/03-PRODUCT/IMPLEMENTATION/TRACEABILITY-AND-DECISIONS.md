# Traceability and Decision Register

> This is an on-demand audit reference split from the original execution manual. Its inherited coverage counts are a documentation snapshot, not evidence that code or tests have run. The canonical owner decision source is [`OWNER-DECISIONS.md`](../../_meta/OWNER-DECISIONS.md).

## 8. Final MVP acceptance and go-live verification


The final acceptance prompts are `XR-2` (integrated regression), `M14-P1…M14-P5` (consolidated test table, preference-learning verification, Staging onboarding, pre-production operational conditions incl. break-glass/payment configuration/alert drill, Production first-professor run) and the final acceptance gate `M14-G`. The final security, recovery and operational-readiness checks are covered by `M10-G`, `M12-G`, `M13-G`, `SA-G` and `M14-P1/P4`. The MVP is accepted only when `M14-G` returns `PASS`; real payments in Production additionally require DR-04, DR-06 and DR-07 to be resolved.


## 9. Decision register

### 9.1 Open decisions (genuine gaps and conflicts established by inspection)

Only issues established from the actual sources are listed. None is resolved by assumption. Each row names why safe implementation cannot proceed as specified, which independent work continues, and the minimum decision required. `DOCS_ROOT/_meta/OWNER-DECISIONS.md` is the canonical register; this traceability file is an execution audit view and must stay aligned with it.

| ID | Issue | Exact gap / conflict | Verified sources | Affected prompts | Why it blocks | Independent work that continues | Minimum decision required |
|---|---|---|---|---|---|---|---|
| DR-01 | Closed vocabulary values not enumerated | Roadmap M5 requires closed `style_profiles` vocabularies (`tone`, `complexity_level`, `preferred_question_types`, `structural_patterns`); Engineering Document v5 §38.3 requires closed `candidate_preferences.parameter_key` / `parameter_value` vocabularies, but the exact allowed values are not enumerated in the packaged source set. ADR-013's standalone text is not bundled, but its capability is dormant and must not be implemented in the MVP; restore/review it only before any future activation. ADR-023…ADR-030 binding outcomes are source-backed (R-02), not missing. | Roadmap M5/Track PL; ED §38.3; `_meta/KNOWN-GAPS.md` §1–2; `00-CORE/ADR-INDEX.md`; R-02 | M5-P1, PL-2; future ADR-013 activation only | Closed enums must not be invented; wrong values would silently create an unsupported schema/behavior. | All work that does not require the missing vocabulary; current ADR-013 dormant scope remains unimplemented. | Owner supplies the authoritative closed vocabularies or identifies the recovered Library source and exact version. No other pre-freeze ADR text restoration is required to execute current source-defined scope. |
| DR-02 | Undefined tooling and vendor choices | Test runner; migration tool; package manager/monorepo tooling that realizes the fixed `apps/web` + `apps/admin` + shared-package layout (the layout itself is not open: see R-01); embedding model and provider (the roadmap routes embeddings through the Gateway but names no model); fallback AI provider identity; Background Worker host (Node process vs Edge Functions, ED §15.2); queue technology (ED §4.4 'or equivalent'); antivirus service; secrets service; PDF extraction library; Word/PDF export libraries; email provider; MFA/step-up mechanism. | ED §4.4, §6.2, §15.2, §18; Roadmap M0–M4, M8; RB §32.0–32.1 | M0-P2, M0-P3, M1-P1, M3-P2/P4, M4-P1/P2, M8-P1, SA-P1 | The manual must not invent a vendor, model or tool. | Everything not touching the undecided item. | Owner records the choice for each item in `OWNER-DECISIONS.md` (M0-P1 produces the questionnaire). |
| DR-03 | SuperAdmin placement vs roadmap | ADR-032 §11 (ACCEPTED) specifies hooks in M0/M1/M2/M4/M6/M9/M10/M12/M14 and a stage 'M10b' after M10; `MVP-Roadmap.md` contains none of them (ADR-033 §7: roadmap content not updated), and its M0 describes a single 'skeleton Next.js app' while ADR-032 D1 requires `apps/web` plus a separately deployed `apps/admin`. The repository layout `apps/web` + `apps/admin` + shared package is NOT part of this question (resolved: R-01, section 9.2); M0-P2 builds it regardless of the answer. Admin boundary (settled by ADR-032 D1 and §7 'existing from M10', not a blocker): one `apps/admin` application — shell in M0-P2, first screens in M10-P4, extended by Track SA; no second admin app or duplicate screen. | `ADR-032` §11, §13; `ADR-033` §7; `03-PRODUCT/MVP-Roadmap.md` | All `[SA hook]` prompts; Track SA | The roadmap and the ADR disagree on scope per stage; the manual must not silently edit the roadmap. | All core roadmap work. Hooks are separate, labelled prompts so they can be authorized or skipped explicitly. | Owner confirms that the ADR-032 §11 hooks and the Track SA stage are executed as placed in this manual. |
| DR-04 | Cross-organization read scope and projection write identity | ADR-032 §9 proposes generalizing `fn_is_billing_ops` over `payments`, `subscriptions`, `payment_proofs`, `audit_logs`, `admin_*` plus a new permission `analytics.view_cross_org`; README, KNOWN-GAPS §4 and ADR-033 §4/§8 limit cross-org access to the closed ADR-024 registry (two billing permissions, singleton internal org, three tables). ADR-033 §4 also asks for a 'narrow-privilege database identity' for projection writes while forbidding a new Service-Role path. ADR-033 §8.3 blocks implementing the read path until the policy is matched against the full ADR-024 text, which is not in the repository. | `ADR-032` §9; `ADR-033` §4, §8.2–8.3; `README.md`; `_meta/KNOWN-GAPS.md` §4 | M1-P4, M4-P4, SA-P2, SA-P4, SA-P6, SA-P8, M12-P1 | Reading `payment_proofs` and `admin_*` across organizations, granting `analytics.view_cross_org`, and any dedicated projection-writer identity may be a third isolation exception, which is forbidden without a new ADR. (ADR-032 SA-2 lists `payment_proofs` and `admin_*` as readable by the admin; README/KNOWN-GAPS/ADR-033 limit cross-org access to the three-table ADR-024 registry.) | Tenant-side receipt submission; domain logic and tests for approval; `payments`/`subscriptions`/`audit_logs` admin commands within the Type-2 exception (which stays valid); cost-ledger writes via the existing tenant-scoped `queue-consumer` pattern; UI built against implemented endpoints with 'unavailable' states. | A written owner/security decision: either confirm that the full ADR-024 text covers these tables and permission (quote it), or issue a new security ADR; and confirm which DB identity writes projections. |
| DR-05 | `ai_usage` timing and cost-column integration | Roadmap creates `ai_usage` in M6; ADR-032 §11 wants cost columns/`AIUsageRecorded` from the first Gateway call in M4; the Engineering Document does not yet define cost columns (KNOWN-GAPS §4). | `MVP-Roadmap.md` M6 §3; `ADR-032` §4.2, §11 M4; `_meta/KNOWN-GAPS.md` §4 | M4-P4, M6-P1 | Two sources place the table creation differently. | M4 records cost through the event into `admin_cost_ledger`; M6 creates `ai_usage` with the ADR-032 §4.2 columns. | Owner confirms this treatment or instructs earlier creation of `ai_usage`. |
| DR-06 | Production payment configuration values | ADR-033 §6: payment methods/currencies and instructions; price version values/periods/effective dates; receipt file limits, types, retention, attempts; financial time zone and manual FX procedure; >24 h alert destination and DLQ review; also the AAL2 recency window (ADR-032 SA-7 'configured window'). | `ADR-033` §6; `ADR-032` §8 SA-7, §12 O4–O6 | SA-P1, SA-P2, SA-P3, SA-P8, M12-P3, M14-P4 | ADR-033 forbids inventing financial values and blocks opening the payment path in Production until they exist. | All code and tests using clearly labelled test-only configuration on Staging. | Owner supplies the values in the approved configuration/seeds. |
| DR-07 | Break-glass recovery procedure | ADR-032 O7 requires a documented break-glass recovery procedure for the single-owner Ops account before M14; it is not defined anywhere. | `ADR-032` §12 O7 | M14-P4 | An undefined security-critical procedure cannot be written by the agent. | Everything else. | Owner provides the procedure; it is then tested on Staging. |
| DR-08 | Subscription gating and registration policy | ADR-032 §0 asserts a new account without an active subscription has no generation capability ('existing behavior, §22.6'); the roadmap's M6/M10 define no such gate and its first-professor demo (§10) needs no payment; Runbook §32.5 creates the first account manually while ADR-032 O2 allows open registration gated by subscription state. | `ADR-032` §0, §12 O2; `02-TESTING/Testing-Strategy.md` §22.6; `03-PRODUCT/MVP-Roadmap.md` (Sequencing Rationale); Runbook §32.5 | M2-P1, M6-P2, M10, SA-P8 | Where the gate is enforced (and for which plans/states) is undefined. | All generation and billing mechanics. | Owner states when and where 'no active subscription ⇒ no generation' applies and whether public sign-up is open. |
| DR-09 | Webhook tests without a webhook handler | M14 CI gate lists Webhook tests, but the roadmap builds no inbound payment-provider handler (electronic gateway stays dormant, returns 404). | `MVP-Roadmap.md` M9 §6, M10 out-of-scope, M14 §7 | M10-P1, M14-P1 | Tests cannot exist for a handler that is not built. | All other CI gate rows. | Owner decides: build a dormant handler with tests, or mark Webhook tests not-applicable until activation. |
| DR-10 | Count/list of §36 blocker-closure tests | M14 refers to 'eight blocker-closure tests from §36'; Testing Strategy's closing note lists ten categories; §36 is absent. | `MVP-Roadmap.md` M14 §2; `02-TESTING/Testing-Strategy.md` closing note | M14-P1 | The authoritative list is unknown. | M14-P1 runs all ten listed categories. | Owner confirms the authoritative list. |
| DR-11 | Capability registry keys and two rows' attributes | The ledger (ED §28.2) names capabilities but defines no machine keys; ADR-013 (intra-org bank sharing, dormant) and ADR-017 (electronic gateway, dormant) rows' attributes are not defined in the repository; only `manual_payment_proof` is named. | ED §28.2, §28.4; Roadmap M9 §3; ADR-032 §4.2 | M9-P1, SA-P2 | Seed keys and attributes would be invented. | Registry schema, middleware, tests with fixtures. | Owner supplies key naming and the row attributes. |
| DR-12 | Document integrity notes (informational) | Table bodies of ED §0–§30 detached from headings; §31–§37 not in the file; ADR-032 §12/§13 mis-reference Runbook §32.4 (correct §32.5, per ADR-033 §8). | `Engineering-Document-v5.md`; `ADR-033` §8.1 | — | Navigation only; no implementation impact. | All. | None required. |

### 9.2 Resolved by authoritative source text (not open; never re-ask the owner)

These six items were checked against the current authoritative source set or explicitly owner-approved through ADR-034 and are settled. R-02 records the recovered/verified pre-freeze decisions reflected in the current sources; it does not claim that the original standalone addendum file is physically packaged.

| ID | Issue | Authoritative text | Verified sources | Resulting rule | Affected prompts |
|---|---|---|---|---|---|
| R-01 | Repository and application layout (not a decision to re-open) | ADR-032 header: status `ACCEPTED`, owner approval 2026-10-11 (also `00-CORE/ADR-INDEX.md`; `_meta/MVP-REVIEW-REPORT.md`: the owner approved ADR-032 and ADR-033). D1 lists the alternatives (أ) a `/admin` route inside the same app, (ب) a second Next.js app in the same repository with a separate Vercel deployment, (ج) a low-code tool, (د) a separate service, and decides: 'القرار: (ب)'. D1 consequences: 'المستودع يحوي `apps/web` و`apps/admin` وحزمة وحدات مشتركة' plus a second Vercel project; ADR-032 §11 M0 hook: 'بنية المستودع (`apps/web` + `apps/admin` + حزمة مشتركة)'. The sentence 'إن رُفض (ب) يبقى (أ) بديلاً مقبولاً' is conditional on a rejection of (ب), and no source records one. `_meta/KNOWN-GAPS.md` ('بنية المستودع غير محددة ... قرار صغير في M0') records only that the roadmap's M0 is silent about the structure; M0-P2 executes the ADR. | `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` header, §2 D1, §11; `00-CORE/ADR-INDEX.md`; `_meta/MVP-REVIEW-REPORT.md`; `_meta/KNOWN-GAPS.md` | The layout `apps/web` + `apps/admin` + one shared modules package, two separately deployable Next.js applications, one repository, modular-monolith boundaries (not microservices) is fixed. No route-group or other alternative is offered or permitted without a new ADR. Only the workspace tooling that realizes the fixed layout (package manager and monorepo tool) remains open under DR-02; the shared module path and application topology are not owner choices. | M0-P1, M0-P2, M0-P3, M10-P3/P4, SA-P1…SA-P8 and the global MODULES constraint |
| R-02 | Pre-freeze decisions ADR-023…ADR-030 are recovered/verified for current execution (not an open request) | `_meta/KNOWN-GAPS.md` §1–2 and §4 explicitly mark the recovered pre-freeze closure as verified and the ADR-023…ADR-030 rules as closed; `00-CORE/ADR-INDEX.md` records accepted status and current references; Engineering Document v5 and supporting Roadmap/Testing/ADR-032/033 reflect the binding rules. The packaged recovered file is a provenance note, not the full original source. | `_meta/KNOWN-GAPS.md`; `00-CORE/ADR-INDEX.md`; Engineering Document v5; Roadmap; Testing Strategy; ADR-032/033; `99-ARCHIVE/Pre-Freeze-Blocker-Closure-Addendum-Recovered.md` | The closed two-entry Isolation Bypass Registry and ADR-023…ADR-030 constraints remain authoritative as reflected in the current source set. The original standalone addendum need not block current MVP execution. ADR-013 remains dormant; restore its full text before any future activation. | M0-P1, M1-P1, M3-P4, M5-P1/P3, M6-P4, M10-P1/P2, M11-P3, M12-P2, M14-P1 | Do not reopen ADR-023…ADR-030 as missing and do not add a security exception; resolve only genuinely unlisted values through the relevant DRs. |
| DR-13 | Universal `deleted_at` versus append-only/immutable tables (resolved by authoritative source text) | ED §5.1 (heading 'المبادئ الإلزامية على كل جدول' = mandatory principles on every table): 'Soft Delete عبر عمود deleted_at'. ADR-032 D2 rule 3: `admin_*` tables are 'إلحاقية (Append-only): لا UPDATE/DELETE؛ التصحيح بصف عكسي'; rule 4 restricts column TYPES only ('معرّفات، enums، أرقام، طوابع زمنية'); ADR-032 header: 'لا يعدّل Engineering-Document-v5.md'; ADR-032 §4.1 lists `deleted_at` explicitly on `payment_proofs`. ED §6.3: 'أي تعديل ينشئ إصداراً جديداً لا يستبدل القديم'. ED §5.1 / ADR-031 item 9 define actual soft deletion for `edit_observations` on course/account deletion. No source forbids the column on append-only tables, and no source requires `deleted_at` to be written on them. Searching the Engineering Document, Roadmap, Testing Strategy, Runbook, Sequence Diagrams, ADR-032 and ADR-033 found no other source that defines deletion behavior for other entities, so no deletion feature is built. | `Engineering-Document-v5.md` §5.1, §6.3; `ADR-032` header, §2 D2 rules 3–4, §4.1, §8 SA-3/SA-4; ADR-031 item 9 as restated in ED §5.1 | Three separate rules: (1) every table has a nullable `deleted_at` column, with no exemption or allow-list; ED §5.1 establishes the universal column requirement but does not state a universal SQL type, so per-table authoritative type definitions govern where present; (2) soft deletion is used only where a source defines an entity's deletion, and the column never makes a table soft-deletable; (3) the `admin_*` tables are append-only: no UPDATE/DELETE by any role, including setting `deleted_at`, which stays unwritten (ADR-032 D2 rule 3); prompt versions are never replaced (ED §6.3) and version rows (`question_versions`, `style_profiles`) are written as new rows and never overwritten (ED §14.4, Roadmap M5/M6), so no flow updates or soft-deletes them. A never-written column violates neither rule, so there is no conflict and no owner decision. ADR-032's type-based CI check does not require `deleted_at` to be written on append-only rows; any contrary interpretation would need an ADR, not a preference. | M1-P1 (catalog check), M1-P3, M1-P4, M4-P4, M6-P1 and the global RLS constraint |

| R-03 | Owner-approved Professor and SuperAdmin UX | ADR-034 is accepted on 2026-11-12; it records the course-first Professor Dashboard, contextual navigation, bilingual EN/AR behavior, materials table and split workspace, Guided Wizard, evidence-centred review, Hybrid Exam Builder, Preserve Snapshot, exam finalization, two export artifacts and hybrid SuperAdmin P0 boundary. | `ADR-034-Professor-Workspace-and-Exam-Lifecycle.md`; `Professor-Workspace-UI-Spec.md`; `SuperAdmin-Panel-Spec.md` | Implement only the accepted decisions and explicit exclusions; exact visual tokens remain prototype-level; DR-14…DR-20 are separately closed by ADR-035…ADR-041. | M2-P3, M3-P5, M4-P5, M6-P5, M7-P2, M8-P1/P2/G, SA-P7 |
| DR-21 | Separate Student Exam and Instructor Answer Key artifacts plus access policy | Explicit owner approval recorded in ADR-034 D8. Student Exam excludes answers; Instructor Answer Key includes answers/explanations/marks; both PDF/DOCX; answer key restricted by current course-instructor RBAC; no SuperAdmin academic-content access. | ADR-034 D8; Professor UI Spec §9 | Resolved; M8 implements separate artifacts, content separation, format parity and authorization tests. | M8-P1/P2/G |
| DR-22 | Exam finalization, immutable snapshots and revision behavior | Explicit owner approval recorded in ADR-034 D6–D7. Draft → Finalized; items pin exact `question_version_id`; finalization creates immutable numbered snapshot; changes after finalization create a new Draft revision; `Exported` is artifact history, not an exam state. | ADR-034 D6–D7; Professor UI Spec §8 | Resolved; M8 implements finalization idempotency, snapshot immutability, revision isolation and repeatable export. | M8-P1/P2/G |

### 9.3 Accepted owner decisions (DR-14…DR-20)

These seven items were explicitly approved by the owner on 2026-11-13 and formalized as ADR-035 through ADR-041. They are closed and must not be re-asked; the accepted ADRs control implementation.

| DR | Accepted decision | Controlling ADR |
|---|---|---|
| DR-14 | Retain the current Type-1 Service Role exception in `queue-consumer`; no new discovery/worker roles or SECURITY DEFINER functions. | ADR-035 |
| DR-15 | Multipart upload; Magic Bytes/limits and antivirus before durable storage write. | ADR-036 |
| DR-16 | MVP formats PDF/DOCX/PPTX; first slice text PDF; OCR deferred. | ADR-037 |
| DR-17 | 100% scope coverage passes; 80–99% requires explicit narrower-scope confirmation; below 80% blocks before side effects. | ADR-038 |
| DR-18 | Typed evidence; only verified PROSE eligible for generation v1. | ADR-039 |
| DR-19 | Partial success; retry failed transient slots only; idempotent recovery. | ADR-040 |
| DR-20 | One quota unit per valid question persisted as `pending_review`; release unused/failed slots. | ADR-041 |

## 10. Global requirements-to-prompts coverage audit

### 10.1 Official stages

| Official stage | Source | Prompts | Gate | Status of coverage |
|---|---|---|---|---|
| M0 | RM M0 + Claude Code execution setup | M0-P1, M0-P2, M0-P3, M0-P4, M0-P5 | M0-G | 13 requirements: 13 covered (1 of them with a recorded decision dependency), 0 BLOCKED |
| M1 | RM M1 | M1-P1, M1-P2, M1-P3, M1-P4 | M1-G | 12 requirements: 11 covered (2 of them with a recorded decision dependency), 1 BLOCKED |
| M2 | RM M2 | M2-P1, M2-P2, M2-P3 | M2-G | 6 requirements: 6 covered (0 of them with a recorded decision dependency), 0 BLOCKED |
| M3 | RM M3 + ADR-034 | M3-P1, M3-P2, M3-P3, M3-P4, M3-P5 | M3-G | 9 requirements: 9 covered (1 of them with a recorded decision dependency), 0 BLOCKED |
| M4 | RM M4 + ADR-034 | M4-P1, M4-P2, M4-P3, M4-P4, M4-P5 | M4-G | 10 requirements: 8 covered (1 of them with a recorded decision dependency), 2 BLOCKED |
| M5 | RM M5 | M5-P1, M5-P2, M5-P3, M5-P4 | M5-G | 8 requirements: 8 covered (2 of them with a recorded decision dependency), 0 BLOCKED |
| M6 | RM M6 | M6-P1, M6-P2, M6-P3, M6-P4, M6-P5 | M6-G | 11 requirements: 9 covered (2 of them with a recorded decision dependency), 2 BLOCKED |
| M7 | RM M7 + ADR-034 | M7-P1, M7-P2 | M7-G | 4 requirements: 4 covered (0 of them with a recorded decision dependency), 0 BLOCKED |
| M8 | RM M8 + ADR-034 | M8-P1, M8-P2 | M8-G | 9 requirements: 9 covered (0 of them with a recorded decision dependency), 0 BLOCKED |
| M9 | RM M9 | M9-P1, M9-P2 | M9-G | 5 requirements: 4 covered (0 of them with a recorded decision dependency), 1 BLOCKED |
| M10 | RM M10 | M10-P1, M10-P2, M10-P3, M10-P4 | M10-G | 11 requirements: 11 covered (3 of them with a recorded decision dependency), 0 BLOCKED |
| Track SA | ADR-032 §11 / ADR-033 (see DR-03) | SA-P1, SA-P2, SA-P3, SA-P4, SA-P5, SA-P6, SA-P7, SA-P8 | SA-G | 22 requirements: 14 covered (1 of them with a recorded decision dependency), 8 BLOCKED |
| M11 | RM M11 | M11-P1, M11-P2, M11-P3 | M11-G | 6 requirements: 6 covered (1 of them with a recorded decision dependency), 0 BLOCKED |
| M12 | RM M12 | M12-P1, M12-P2, M12-P3 | M12-G | 8 requirements: 7 covered (1 of them with a recorded decision dependency), 1 BLOCKED |
| M13 | RM M13 | M13-P1, M13-P2, M13-P3 | M13-G | 3 requirements: 3 covered (0 of them with a recorded decision dependency), 0 BLOCKED |
| Track PL | RM Track PL (PL-1…PL-4) | PL-1, PL-2, PL-3, PL-4 | PL-G | 7 requirements: 6 covered (0 of them with a recorded decision dependency), 1 BLOCKED |
| M14 | RM M14 | M14-P1, M14-P2, M14-P3, M14-P4, M14-P5 | M14-G | 10 requirements: 6 covered (0 of them with a recorded decision dependency), 4 BLOCKED |
| Integration checkpoints (not project milestones) | manual reference | XR-1, XR-2, MAT-VS-G | — | XR-1/XR-2 retain their coverage; MAT-VS-G verifies the M3–M4 material vertical slice |

### 10.2 Every mapped requirement

| Stage | Requirement | Source | Prompt ID | Status |
|---|---|---|---|---|
| M0 | Pre-flight checklist: every external prerequisite owned before deployment | RB §32.0 | M0-P1 | Covered |
| M0 | Open decisions recorded instead of guessed (sources, tooling, values) | README rules; ADR-033 §6; KG | M0-P1 | Covered |
| M0 | Modular-monolith skeleton: shared modules package with empty module folders consumed by apps/web and apps/admin | RM M0 §4; ED §4.1, §26; A32 §2 D1 | M0-P2 | Covered |
| M0 | [SA hook] Repository structure apps/web + apps/admin + shared package; admin CI checks 1–2 | A32 §2 D1, §8, §11 M0 | M0-P2 | Covered (layout and shared module path fixed by ADR-032 D1; only workspace tooling comes from DR-02) |
| M0 | Three separate environments with separate Supabase projects | RM M0 §7; ED §26; RB §32.1.3 | M0-P3 | Covered |
| M0 | Region chosen deliberately; pgvector and pg_cron enabled | RM M0 §3, §7; RB §32.1.1–2 | M0-P3 | Covered |
| M0 | All secrets per environment, never frontend-reachable | RM M0 §7; RB §32.1 table; ED §8.2 | M0-P3 | Covered |
| M0 | [SA hook] Second Vercel project for admin; Cloudflare Access | A32 §11 M0; A33 §1.1 | M0-P3 | Covered |
| M0 | Staging deploy responds to a health check | RM M0 §8 | M0-P4 | Covered |
| M0 | Secret retrieval smoke test per environment | RM M0 §8 | M0-P4 | Covered |
| M0 | AV-scan service reachability | RM M0 §8; RB §32.0 | M0-P4 | Covered |
| M0 | One test call each to primary and fallback AI providers | RM M0 §6 | M0-P4 | Covered |
| M1 | CI fitness function rejecting migrations lacking matching RLS | RM M1 §7; ED §8.1 | M1-P1 | Covered |
| M1 | `deleted_at` column on every table (ED §5.1), no exemptions, verified by catalog check | ED §5.1; A32 §2 D2 (resolved: DR-13) | M1-P1 | Covered |
| M1 | Isolation Bypass Registry opened with zero entries | RM M1 §7; RB; ED §8.1 | M1-P1 | Covered (ADR-024 registry reflected in v5/KNOWN-GAPS; R-02) |
| M1 | organizations/users/memberships + RLS; is_internal_ops partial unique index reserved | RM M1 §3 | M1-P2 | Covered |
| M1 | roles/permissions/membership_permissions seeded catalog + default Owner role + RLS | RM M1 §3; RB §32.3 | M1-P2 | Covered |
| M1 | audit_logs partitioned monthly + RLS | RM M1 §3; ED §5.3 | M1-P3 | Covered |
| M1 | idempotency_keys with request_hash + RLS | RM M1 §3; TS ADR-018 | M1-P3 | Covered |
| M1 | outbox_events + RLS | RM M1 §3 | M1-P3 | Covered |
| M1 | usage_limits(used, reserved, limit, period) + RLS | RM M1 §3; SQ §16.3 | M1-P3 | Covered |
| M1 | [SA hook] seed analytics.view_cross_org only; no finance/config keys | A33 §1.2, §4; A32 §3, §11 M1 | M1-P4 | Covered (interpretation of ADR-033 §4 recorded in DR-03/04 context) |
| M1 | [SA hook] admin_cost_ledger insert-only, append-only, unique source_event_id, no free text | A32 §2 D2, §4.1, §8; A33 §4 | M1-P4 | Covered |
| M1 | Ops cross-org read of admin_* (analytics.view_cross_org) | A32 §9; A33 §4, §8.3 | M1-P4 | BLOCKED: DR-04 |
| M2 | Supabase Auth email/password wired | RM M2 §4 | M2-P1 | Covered |
| M2 | First login creates Personal Organization + Owner membership | RM M2 §4; ED §28.3; RB §32.5 | M2-P1 | Covered |
| M2 | OrganizationCreated reaches stub consumers; audit row | RM M2 §7, §8; ED §17 | M2-P1 | Covered |
| M2 | [SA hook] email-confirmation state available | A32 §11 M2 | M2-P1 | Covered (funnel projection excluded by A33 §1.2) |
| M2 | RBAC middleware skeleton: action-level authorization separate from RLS | RM M2 §4; ED §8.1 | M2-P2 | Covered |
| M2 | Bilingual sign-in/sign-up and authenticated shell (English LTR + Arabic RTL) | RM M2 §5, §10; ADR-034 D2 | M2-P3 | Covered |
| M3 | courses (specialty_code default) + specialties single row; course_materials, storage_metadata, background_jobs + RLS | RM M3 §3 | M3-P1 | Covered |
| M3 | Magic Bytes, size/page limits, AV scan before any storage write; 422 on rejection | RM M3 §4, §7, §8 | M3-P2 | Covered |
| M3 | POST /courses | RM M3 §4 | M3-P3 | Covered |
| M3 | Professor Dashboard/All Courses public read-query contract owned by `courses` (search, supported sorting, source-bounded summary fields, current authorization/RLS; no dashboard projection table) | ADR-034 D1/§3.9; ED §14.3; Professor UI Spec §3 | M3-P5; M3-G | Covered |
| M3 | POST /materials full §16.1 sequence with Idempotency-Key and transactional Outbox + pg_cron relay | RM M3 §4; SQ §16.1 | M3-P3 | Covered |
| M3 | Duplicate Idempotency-Key → same materialId; conflict → 422 | RM M3 §8; TS ADR-018 | M3-P3 | Covered |
| M3 | Background Worker + queue-consumer as sole Service-Role file; registry entry #1 | RM M3 §4, §7; ED §4.4 | M3-P4 | Covered under ADR-035; preserve the existing ADR-024 Type-1 boundary. |
| M3 | CI Service-Role scan (incl. /admin/* and apps/admin) | RM M3 §8; A32 §8 | M3-P4 | Covered |
| M3 | Course-first hybrid professor Dashboard, course cards Grid/List, course creation form and bilingual upload widget with progress/localized rejection messages | RM M3 §5; ADR-034 D1/D2; Professor UI Spec §§2–4 | M3-P5 | Covered |
| M4 | AI Provider Gateway wrapping Claude + fallback; embedding calls through the same Gateway | RM M4 §4; ED §6.2 | M4-P1 | Covered |
| M4 | embeddings table with embedding_model_version and content_hash + RLS, per-course index | RM M4 §3; ED §5.3, §6.6 | M4-P1 | Covered |
| M4 | Extractor (mammoth, PDF lib, PPTX XML, Tesseract) and paragraph/heading-aware Chunker with page/paragraph numbers | RM M4 §4; ED §4.3 | M4-P2 | Covered |
| M4 | Atomic transaction: embeddings + status ready + job succeeded; content-hash dedup; 3 retries; failure path + notification | RM M4 §4, §8; SQ §16.1 | M4-P3 | Covered |
| M4 | Extracted content treated as data, never in system channel | RM M4 §7; ED §8.3 | M4-P3 | Covered |
| M4 | [SA hook] ai_model_pricing seeded from documented prices; cost snapshot at call time; every attempt recorded | A32 §2 D5, §11 M4; A33 §2.2 | M4-P4 | Covered (embedding/cache prices not documented → BLOCKED where absent) |
| M4 | [SA hook] AIUsageRecorded via Outbox; trusted handler idempotent; DLQ + alert | A32 §5.1; A33 §4, §5 | M4-P4 | Covered (DR-04 identity question) |
| M4 | ai_usage cost columns in M4 | A32 §11 M4 | M4-P4 | BLOCKED: DR-05 (roadmap creates ai_usage in M6) |
| M4 | Course-scoped Materials Library read/query contract (search, supported status filters, sorting, server pagination) plus table, drawer, split Material Workspace and re-upload | RM M4 §5; ED §14.4; ADR-034 D3; Professor UI Spec §5 | M4-P5; M4-G | Covered; implement coverage and evidence behavior only as defined by ADR-038/ADR-039, without new material lifecycle states or inferred chapter mappings. |
| M5 | style_profiles closed enum/numeric schema + one bounded free_text_note, versioned, RLS | RM M5 §3; ED §14.4 | M5-P1 | Covered (enum vocabularies per owner — DR-01/02) |
| M5 | Engine module structure; contract with explicit NotImplementedCapabilityError | RM M5 §4; ED §29.3, §29.7 | M5-P1 | Covered |
| M5 | Course Management read interface (no raw cross-module SQL) | RM M5 §3–§4; ED §14.3 | M5-P1 | Covered |
| M5 | POST /style-profiles with Idempotency-Key, background_jobs, 2 retries + failover, Zod validation | RM M5 §4; SQ §16.2 | M5-P2 | Covered |
| M5 | Versioned save (no overwrite) + StyleProfileBuilt | ED §14.4, §17 | M5-P2 | Covered |
| M5 | Consumption-time injection-pattern check (defense in depth) | RM M5 §7; ED §8.3 | M5-P3 | Covered by Roadmap M5 §7 and Engineering Document §8.3 (R-02) |
| M5 | Contract test: free_text_note never in any Gateway payload | RM M5 §4, §8 | M5-P3 | Covered |
| M5 | 'Build Style Profile' action; read-only structured fields in English LTR and Arabic RTL | RM M5 §5; ADR-034 D2; Professor UI Spec | M5-P4; M5-G | Covered |
| M6 | generated_questions (version, nullable bloom_level, style_profile_version FK), question_banks, prompt_history, ai_usage + RLS | RM M6 §3; ED §5.2; A32 §4.2 | M6-P1 | Covered (DR-05 noted) |
| M6 | exam_templates at minimum scope; question_versions; background_jobs.style_profile_version_pinned | RM M6 §3 | M6-P1 | Covered |
| M6 | Atomic reserve closing the usage-limit race (single SQL statement) | RM M6 §4, §8; SQ §16.3 | M6-P2 | Covered |
| M6 | Idempotency-Key conflict → 422 | RM M6 §8; TS ADR-018 | M6-P2 | Covered |
| M6 | 'Active subscription required' gating | A32 §0; TS §22.6 | M6-P2 | BLOCKED: DR-08 (placement undefined) |
| M6 | scoreCitationConfidence and suggestDifficulty as Engine signals 2 and 3 | RM M6 §6; ED §29.3 | M6-P3 | Covered (threshold values: BLOCKED until owner/calibration) |
| M6 | Single getStyleProfile call; version pinned for the batch (ADR-028) | RM M6 §4, §7, §8 | M6-P4 | Covered by Roadmap M6 and Engineering Document version-pinning requirements (R-02) |
| M6 | Per-question loop with partial-failure isolation; low-confidence flag; no auto-approval | RM M6 §4, §7; ED §4.6, §6.4 | M6-P4 | Covered |
| M6 | Idempotent per-question persistence/finalization; question_versions v1, AIUsage, PromptHistory and per-slot quota settlement/release | ADR-040/041; RM M6 §4; SQ §16.3 as amended | M6-P4 | Covered |
| M6 | ExamGenerationCompleted published | RM M6 §4; ED §17 | M6-P4 | Covered |
| M6 | Guided generation Wizard (Standard default / Advanced optional) using only existing M6 request fields; results view with tiers, difficulty and manual-review flag | RM M6 §5; ADR-034 D4; Professor UI Spec §6 | M6-P5 | Covered |
| M7 | PATCH/approve: RBAC → optimistic lock (409) → transition validity → atomic update + question_versions | RM M7 §4, §8; SQ §16.4 | M7-P1 | Covered |
| M7 | [ADR-031] edit_observations + RLS same commit; atomic insert with outbox QuestionEdited; no AI call | RM M7 §3, §4, §8; ED §38.3–38.4 | M7-P1 | Covered |
| M7 | QuestionApproved event reaches Analytics/Engine feedback | RM M7 §8; ED §17 | M7-P1 | Covered |
| M7 | Three-panel evidence-centered review, version/409 handling, individual and eligible bulk approval via existing per-question guard; no edit_reason field | RM M7 §5; ED §38.12; ADR-034 D5 | M7-P2 | Covered |
| M8 | Domain invariant assertAllApproved + export of Word and PDF | RM M8 §4, §8; SQ §16.5 | M8-P1 | Covered |
| M8 | Signed URL 1-hour expiry enforced; single automatic retry | RM M8 §4, §7 | M8-P1 | Covered |
| M8 | No Idempotency-Key by design; re-request safe | RM M8 §8; SQ §16.5 | M8-P1 | Covered |
| M8 | Export button disabled with explanation until all approved; download link | RM M8 §5 | M8-P2 | Covered |
| M8 | Full vertical slice demonstrable on Staging | RM M8 §10 | M8-P2 | Covered |
| M8 | Hybrid Exam Builder: add/remove/reorder approved questions, sections/marks where supported, and pin the exact approved question_version_id | ADR-034 D6; Professor UI Spec §8 | M8-P1/P2 | Covered |
| M8 | Finalize command creates idempotent immutable numbered exam snapshot; new Draft revision preserves earlier snapshots; Exported is artifact history, not lifecycle state | ADR-034 D7; DR-22 resolved | M8-P1/P2 | Covered |
| M8 | Separate Student Exam (no answers) and Instructor Answer Key (answers/explanations/marks), each PDF and DOCX from the same finalized snapshot; fixed Axiom layout only | ADR-034 D8; DR-21 resolved | M8-P1/P2 | Covered |
| M8 | Answer Key access restricted to authorized course instructors under current RBAC; no SuperAdmin academic-content access | ADR-034 D8/D9; ADR-032/033 | M8-P1/P2/G | Covered |
| XR1 | Integrated regression of M0–M8 | TS §22; ED §26 | XR-1 | Covered |
| M9 | plans (single PERSONAL row; grace_period_days; preference_thresholds null) + FK from organizations | RM M9 §3; ED §28.4; TS ADR-020 | M9-P1 | Covered |
| M9 | capability_registry NOT NULL status CHECK no default; seeded rows with correct statuses incl. 4 ADR-031 rows and manual_payment_proof | RM M9 §3; ED §38.7; A32 §4.2 | M9-P1 | Covered for schema; production seed BLOCKED: DR-11 |
| M9 | requireCapability fail-closed (404), no caching, dual check | RM M9 §4, §8; ED §28.4 | M9-P1 | Covered |
| M9 | Capability Gate Tests and Capability Absence Check in CI | RM M9 §7; ED §28.7 | M9-P1 | Covered |
| M9 | No UI entry point for dormant/future capability (§28.8); 404 across all roles | ED §28.8; RM M9 §5, §7 | M9-P2 | Covered |
| M10 | subscriptions/payments + ADR-020 statuses + RLS | RM M10 §3; TS §22.6 | M10-P1 | Covered |
| M10 | Unique partial indexes (organization_id, invoice_ref) and one live subscription per organization | RM M10 §3, §8 | M10-P1 | Covered by Roadmap M10 and pre-freeze rules reflected in current sources (R-02) |
| M10 | is_internal_ops singleton; two separate permissions; DB trigger rejecting non-ops grants | RM M10 §3, §8 | M10-P1 | Covered by current source set and closed pre-freeze decisions (R-02) |
| M10 | 14-day grace past_due→suspended via pg_cron + SubscriptionSuspended | TS ADR-020, §22.6 | M10-P1 | Covered |
| M10 | fn_is_billing_ops Type-2 RLS on subscriptions/payments/audit_logs; audit_logs billing-action filter | RM M10 §3, §8 | M10-P2 | Covered (current ADR-024 rules are source-backed: R-02) |
| M10 | Registry exactly two entries; dual code review on RLS PRs | RM M10 §7, §10 | M10-P2 | Covered |
| M10 | POST /admin/subscriptions and PATCH /admin/payments/{id} per §16.6b with atomic activation + audit | RM M10 §4; SQ §16.6b | M10-P3 | Covered |
| M10 | 2FA enforced for every ops-org membership; 403 before business logic | RM M10 §7, §8 | M10-P3 | Covered |
| M10 | No Service Role in /admin/* (CI) | RM M10 §7 | M10-P3 | Covered |
| M10 | 24-hour pending reconciliation alert | TS §22.1 | M10-P3 | Covered |
| M10 | Internal admin panel (separate from professor app) for manual subscriptions | RM M10 §5 | M10-P4 | Covered |
| SA | [SA] Server-side authorization on every request; AAL2 for every write; strict CSP/host-only cookies | A33 §1.1, §4, §5; A32 §8 SA-5, SA-7, SA-11 | SA-P1 | Covered (window length: BLOCKED until DR-06) |
| SA | [SA] CI checks 4 and 5 | A32 §8 | SA-P1 | Covered |
| SA | payment_proofs + plan_prices + immutable price snapshot + FX fields + attempts | A32 §4; A33 §3.1–3.2, §3.5 | SA-P2 | Covered (price values: BLOCKED until DR-06) |
| SA | Duplicate protection by reference and file hash at database level | A32 §4.1; A33 §3.7 | SA-P2 | Covered |
| SA | Ops cross-org read of payment_proofs | A32 §9; A33 §4, §8.3 | SA-P2 | BLOCKED: DR-04 |
| SA | POST /subscriptions/manual-requests gated by capability, confirmed email, attempt limit, idempotency | A32 §5.3, §11 M2/M9 | SA-P3 | Covered (limit values: BLOCKED until DR-06) |
| SA | Receipt file safety: Magic Bytes, AV, re-encoding, private bucket | A32 §8 SA-9; ED §8.3 | SA-P3 | Covered |
| SA | Withdrawal before review; resubmission creates a new attempt | A33 §3.5–3.6 | SA-P3 | Covered |
| SA | No receipt content to AI/logs | A33 §3.8; A32 §8 SA-8 | SA-P3 | Covered |
| SA | Atomic approval; concurrency 409; rejection ends only current attempt | A33 §3.3–3.5, §5 | SA-P4 | Covered at domain level |
| SA | proof_viewed audit before ≤60s signed URL | A32 §8 SA-6, SA-9 | SA-P4 | Covered at domain level |
| SA | Ops RLS read/write path for payment_proofs | A32 §9; A33 §4, §8.3 | SA-P4 | BLOCKED: DR-04 |
| SA | Limited subscription/payment list; cancel per valid transition; comp with mandatory reason | A33 §1.1 item 3 | SA-P5 | Covered |
| SA | comp not counted as cash revenue | A33 §2.1 | SA-P5 | Covered |
| SA | confirmed_cash_revenue_usd semantics; comp excluded | A33 §2.1 | SA-P6 | Covered |
| SA | recorded_ai_cost_usd semantics; revenue-after-recorded-cost with fixed note; no 'net profit' | A33 §2.2–2.3 | SA-P6 | Covered (read path BLOCKED: DR-04) |
| SA | last_updated_at / delayed state; no misleading zero | A33 §4 | SA-P6 | Covered |
| SA | Hybrid SuperAdmin P0 overview and five P0 screens, bilingual EN/LTR + AR/RTL, with required states and ADR-033 limits | A33 §1.1/§1.2; ADR-034 D9; SP | SA-P7 | Covered (blocked data shown as unavailable until DR-04; no full operations console) |
| SA | Billing-only audit view; proof_viewed and decisions auditable | A33 §1.1 item 6, §5 | SA-P8 | Covered |
| SA | 24h unreviewed-receipt alert with last-updated | A33 §1.1 item 7 | SA-P8 | Covered (destination: BLOCKED until DR-06) |
| SA | ADR-033 §5 acceptance tests (all) | A33 §5 | SA-P8 | Covered; Ops-RLS-dependent tests BLOCKED until DR-04 |
| SA | [SA hook] End-to-end paid-activation cycle | A32 §11 M14 | SA-P8 | Covered |
| M11 | golden_dataset_items and prompt_evaluation_runs with specialty_code + RLS | RM M11 §3, §7 | M11-P1 | Covered |
| M11 | Manual data-entry flow for ≥50 reference questions; evaluator agreement ≥80%; version-freeze redirect | RM M11 §4, §8 | M11-P2 | Covered |
| M11 | Mixed specialty freeze rejected | RM M11 §8 | M11-P2 | Covered |
| M11 | Source-drift check reclassifies validated→draft | RM M11 §4, §8 | M11-P3 | Covered |
| M11 | Promotion rule bound to one specialty_code; contract test | RM M11 §4, §8; ADR-029 | M11-P3 | Covered by Roadmap M11 and current source set (R-02) |
| M11 | First baseline prompt_evaluation_run | RM M11 §6, §10 | M11-P3 | Covered if ≥50 items exist, else documented decision |
| M12 | Sentry wired across all environments | RM M12 §4, §8 | M12-P1 | Covered |
| M12 | Audit, Usage, Business dashboards; separate Engine-signal-failure view | RM M12 §4; ED §20 | M12-P1 | Covered |
| M12 | [ADR-031] edit-analysis pipeline monitoring | RM M12 §4 | M12-P1 | Covered |
| M12 | [SA hook] dashboards are the panel screens, not parallel tools | A32 §11 M12 | M12-P1 | Covered |
| M12 | Redis failure-mode classification (4 classes) + circuit breaker | RM M12 §4, §7, §8 | M12-P2 | Covered by current source set (R-02); circuit-breaker N remains owner-configurable under DR-02 |
| M12 | usage_limits reserve/confirm independent of Redis | RM M12 §4 | M12-P2 | Covered |
| M12 | [ADR-031] classifier/provider outage: question stays approved, observation failed, later re-run succeeds | RM M12 §8 | M12-P3 | Covered |
| M12 | [SA hook] projection lag/DLQ visible; alert destination | A33 §4; A33 §6 | M12-P3 | Covered; alert destination BLOCKED: DR-06 |
| M13 | Backup verification + one full restore drill on scratch project; RPO ≤24h, RTO ≤4h | RM M13 §8, §10; ADR-015 | M13-P1 | Covered (requires owner access) |
| M13 | Three rollback paths (app, migration, canary prompt) demonstrated on Staging | RM M13 §8; RB §32.9 | M13-P2 | Covered |
| M13 | No automatic Down-Migration assumed; forward-only policy documented | RM M13 §8; ADR-016 | M13-P3 | Covered |
| PL | AnalyzeEditObservation: deterministic diff, analysis_status, idempotent on final_version_id, retries + DLQ, existing queue-consumer | RM PL §3 | PL-1 | Covered |
| PL | edit-classification-v1 registered; classification via Gateway only; aggregation | RM PL §3 | PL-2 | Covered |
| PL | candidate_preferences + RLS; status candidate only; excluded categories; closed vocabulary | RM PL §3; ED §38.3 | PL-2 | Covered for structure; vocabulary values BLOCKED until owner (DR-01/02) |
| PL | Classification cost recorded with counted_against_limits=false | ED §38.12 item 10 (as restated); A32 §4.2 | PL-2 | Covered |
| PL | Activation state machine with audit_logs on every transition | RM PL §3 | PL-3 | Covered |
| PL | Thresholds from plans.config.preference_thresholds, no hard-coding; getActivePreferences stub | RM PL §3; ED §38.12 | PL-3 | Covered (threshold values unspecified by design) |
| PL | Metrics queries/dashboards and internal Before/After export script (RLS scoped, no UI) | RM PL §3 PL-4 | PL-4 | Covered |
| XR2 | Integrated regression of M9–M13, Track PL and Track SA | TS §22; A33 §5 | XR-2 | Covered |
| M14 | Run the full consolidated test table end to end on Staging | RM M14 §8 | M14-P1 | Covered |
| M14 | Full CI gate green (incl. both registry exceptions; Chaos deferred) | RM M14 §7 | M14-P1 | Covered |
| M14 | Webhook tests | RM M14 §7 | M14-P1 | BLOCKED/N-A: DR-09 |
| M14 | Blocker-closure tests (§36) | RM M14 §2; TS closing note | M14-P1 | Covered; authoritative list BLOCKED: DR-10 |
| M14 | §22.11 suite on Staging; isolation of preference tables; registry unchanged | RM M14 §8 | M14-P2 | Covered |
| M14 | Onboarding flow executed once on Staging with the real professor | RM M14 §8; RB §32.6 | M14-P3 | Covered (human step) |
| M14 | [SA hook] Break-glass procedure before M14 | A32 §12 O7 | M14-P4 | BLOCKED until DR-07 |
| M14 | [SA hook] Payment configuration values fixed before real payments | A33 §6 | M14-P4 | BLOCKED until DR-06 |
| M14 | [SA hook] End-to-end paid-activation cycle and 24h alert drill | A32 §11 M14; A33 §5 | M14-P4 | Covered (depends on SA track) |
| M14 | First real professor completes full flow on Production; Go-Live Gate green | RM M14 §10; RB §32.10 | M14-P5 | Covered (human step; depends on all prior gates) |

### 10.3 Items that are BLOCKED (20) or covered with a recorded decision dependency (15)

| Stage | Requirement | Prompt | Status / Decision |
|---|---|---|---|
| M1 | Ops cross-org read of admin_* (analytics.view_cross_org) | M1-P4 | BLOCKED: DR-04 |
| M4 | [SA hook] ai_model_pricing seeded from documented prices; cost snapshot at call time; every attempt recorded | M4-P4 | Covered (embedding/cache prices not documented → BLOCKED where absent) |
| M4 | ai_usage cost columns in M4 | M4-P4 | BLOCKED: DR-05 (roadmap creates ai_usage in M6) |
| M6 | 'Active subscription required' gating | M6-P2 | BLOCKED: DR-08 (placement undefined) |
| M6 | scoreCitationConfidence and suggestDifficulty as Engine signals 2 and 3 | M6-P3 | Covered (threshold values: BLOCKED until owner/calibration) |
| M9 | capability_registry NOT NULL status CHECK no default; seeded rows with correct statuses incl. 4 ADR-031 rows and manual_payment_proof | M9-P1 | Covered for schema; production seed BLOCKED: DR-11 |
| SA | [SA] Server-side authorization on every request; AAL2 for every write; strict CSP/host-only cookies | SA-P1 | Covered (window length: BLOCKED until DR-06) |
| SA | payment_proofs + plan_prices + immutable price snapshot + FX fields + attempts | SA-P2 | Covered (price values: BLOCKED until DR-06) |
| SA | Ops cross-org read of payment_proofs | SA-P2 | BLOCKED: DR-04 |
| SA | POST /subscriptions/manual-requests gated by capability, confirmed email, attempt limit, idempotency | SA-P3 | Covered (limit values: BLOCKED until DR-06) |
| SA | Ops RLS read/write path for payment_proofs | SA-P4 | BLOCKED: DR-04 |
| SA | recorded_ai_cost_usd semantics; revenue-after-recorded-cost with fixed note; no 'net profit' | SA-P6 | Covered (read path BLOCKED: DR-04) |
| SA | 24h unreviewed-receipt alert with last-updated | SA-P8 | Covered (destination: BLOCKED until DR-06) |
| SA | ADR-033 §5 acceptance tests (all) | SA-P8 | Covered; Ops-RLS-dependent tests BLOCKED until DR-04 |
| M12 | [SA hook] projection lag/DLQ visible; alert destination | M12-P3 | Covered; alert destination BLOCKED: DR-06 |
| PL | candidate_preferences + RLS; status candidate only; excluded categories; closed vocabulary | PL-2 | Covered for structure; vocabulary values BLOCKED until owner (DR-01/02) |
| M14 | Webhook tests | M14-P1 | BLOCKED/N-A: DR-09 |
| M14 | Blocker-closure tests (§36) | M14-P1 | Covered; authoritative list BLOCKED: DR-10 |
| M14 | [SA hook] Break-glass procedure before M14 | M14-P4 | BLOCKED until DR-07 |
| M14 | [SA hook] Payment configuration values fixed before real payments | M14-P4 | BLOCKED until DR-06 |
| M0 | [SA hook] Repository structure apps/web + apps/admin + shared package; admin CI checks 1–2 | M0-P2 | Covered (layout and shared module path fixed by ADR-032 D1; only workspace tooling comes from DR-02) |
| M1 | Isolation Bypass Registry opened with zero entries | M1-P1 | Covered (ADR-024 registry reflected in v5/KNOWN-GAPS; R-02) |
| M1 | [SA hook] seed analytics.view_cross_org only; no finance/config keys | M1-P4 | Covered (interpretation of ADR-033 §4 recorded in DR-03/04 context) |
| M3 | Background Worker + queue-consumer as sole Service-Role file; registry entry #1 | M3-P4 | Covered under ADR-035; preserve the existing ADR-024 Type-1 boundary. |
| M4 | [SA hook] AIUsageRecorded via Outbox; trusted handler idempotent; DLQ + alert | M4-P4 | Covered (DR-04 identity question) |
| M5 | style_profiles closed enum/numeric schema + one bounded free_text_note, versioned, RLS | M5-P1 | Covered (enum vocabularies per owner — DR-01/02) |
| M5 | Consumption-time injection-pattern check (defense in depth) | M5-P3 | Covered by Roadmap M5 §7 and Engineering Document §8.3 (R-02) |
| M6 | generated_questions (version, nullable bloom_level, style_profile_version FK), question_banks, prompt_history, ai_usage + RLS | M6-P1 | Covered (DR-05 noted) |
| M6 | Single getStyleProfile call; version pinned for the batch (ADR-028) | M6-P4 | Covered by Roadmap M6 and Engineering Document version-pinning requirements (R-02) |
| M10 | Unique partial indexes (organization_id, invoice_ref) and one live subscription per organization | M10-P1 | Covered by Roadmap M10 and pre-freeze rules reflected in current sources (R-02) |
| M10 | is_internal_ops singleton; two separate permissions; DB trigger rejecting non-ops grants | M10-P1 | Covered by current source set and closed pre-freeze decisions (R-02) |
| M10 | fn_is_billing_ops Type-2 RLS on subscriptions/payments/audit_logs; audit_logs billing-action filter | M10-P2 | Covered (current ADR-024 rules are source-backed: R-02) |
| SA | Hybrid SuperAdmin P0 overview and five P0 screens in English LTR + Arabic RTL with required states; ADR-033 P0 only | SA-P7 | Covered (blocked data shown as unavailable until DR-04) |
| M11 | Promotion rule bound to one specialty_code; contract test | M11-P3 | Covered by Roadmap M11 and current source set (R-02) |
| M12 | Redis failure-mode classification (4 classes) + circuit breaker | M12-P2 | Covered by current source set (R-02); circuit-breaker N remains owner-configurable under DR-02 |

### 10.4 Totals (recomputed at build time)

- Execution prompts: **69** (67 stage prompts + 2 original integration checkpoints); completion/integration gates: **18** (17 official stage/track gates plus the cross-milestone `MAT-VS-G` gate); serial steps: **87** (= prompts + gates); mapped requirements: **156** (150 prior mapped requirements plus six ADR-034 implementation requirements: course-list query contract, materials library workspace, exam composition/version pinning, immutable finalization/revisions, separated Student/Instructor artifacts, and artifact authorization); Decision Register: **12** open entries (DR-01…DR-12), **7** accepted owner decisions (DR-14…DR-20, ADR-035…ADR-041), and **6** other resolved records (R-01, R-02, R-03, DR-13, DR-21 and DR-22). DR-01 is limited to closed vocabulary values; ADR-023…ADR-030 are no longer treated as missing.
- Official stages M0–M14: all present, each with its own section, ordered prompts, coverage table and gate. Track PL: PL-1…PL-4 + gate. Track SA: SA-P1…SA-P8 + gate.
- No milestone, submilestone or dependency was invented: Track SA is labelled with ADR-032 §11's own term and placed per ADR-032/033 (DR-03); the interleaving of Track PL and M12 is a serialization of the roadmap's own dependencies.
