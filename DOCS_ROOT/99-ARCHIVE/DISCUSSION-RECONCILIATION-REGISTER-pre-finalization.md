# Axiom Discussion-to-Source Reconciliation Register

**Version:** 2026-11-13  
**Purpose:** Map the owner/engineering discussion (2026-11-08 through 2026-11-12) to the existing Axiom source documents, execution prompts, and outstanding formal decisions. This register prevents chat decisions from silently changing an accepted architecture or expanding the MVP.

## 1. Authority and use

This is a **Category 2 metadata/reconciliation record**, not an ADR and not a replacement for any accepted Axiom source. Apply `DOCS_ROOT/_meta/STRUCTURAL-RULES.md`:

- `00-CORE/Engineering-Document-v5.md`, all accepted ADRs, and `99-ARCHIVE/` remain frozen (Category 1).
- `MVP-Roadmap.md`, `Testing-Strategy.md`, and `Day-0-Bootstrap-Runbook.md` remain unchanged (Category 3).
- This register, the root `README.md`, and other metadata/navigation files may be updated with a dated backup (Category 2).
- A discussion preference that conflicts with a frozen/operational source remains a **proposed change** until the owner resolves the relevant DR and the source amendment/ADR is formally accepted.

Read this register with `DOCS_ROOT/_meta/OWNER-DECISIONS.md` and the active implementation index. `OWNER-DECISIONS.md` is the canonical owner-decision record; never create a duplicate decision file in CODE_REPO.

### Status vocabulary

| Status | Meaning | Execution behavior |
|---|---|---|
| `SOURCE-BACKED` | Already determined by the current accepted source set. | Do not re-ask or reopen it. |
| `COMPATIBLE OPERATING RULE` | Adds a delivery/testing procedure without changing accepted product/architecture scope. | May be used in execution prompts. |
| `PENDING DR` | An owner decision is still missing. | Dependent work stays `BLOCKED` until formal resolution. |
| `DEFERRED` | Outside the current Personal Plan MVP or not yet needed. | Do not implement or scaffold unless the Roadmap/ADR activates it. |

## 2. Source-backed outcomes and prior reconciliation

| ID | Topic | Current result | Evidence / instruction |
|---|---|---|---|
| `R-01` | Repository topology | **SOURCE-BACKED.** One repository, `apps/web`, `apps/admin`, and the shared modules package; two separately deployable Next.js applications; modular monolith, not microservices. | Accepted ADR-032 D1 option (ب), ADR-032 §11, ADR-INDEX and MVP review report. Do not reopen the route-group alternative. Workspace tooling alone remains under DR-02. |
| `R-02` | ADR-023…ADR-030 / pre-freeze closure | **SOURCE-BACKED.** Their binding outcomes are recorded as recovered/verified and reflected in current v5, Roadmap, Testing, ADR-032/033 and metadata. The packaged archived file is a provenance note, not the full recovered addendum. | `KNOWN-GAPS.md` §1–2/§4 and `ADR-INDEX.md`. Do not claim ADR-023…ADR-030 are absent or block current work solely because the original stand-alone file is not bundled. ADR-013 remains dormant and outside MVP; restore its full detail only before any future activation. |
| `R-03` | Professor and SuperAdmin UX decisions | **OWNER-APPROVED BY ADR-034.** Course-first professor workspace, contextual navigation, bilingual UI, materials table/drawer/split workspace, guided generation, evidence-centered review, exam composition, finalization snapshots, separate Student Exam / Instructor Answer Key exports, and hybrid SuperAdmin P0 presentation. | `00-CORE/appendices/ADR-034-Professor-Workspace-and-Exam-Lifecycle.md`; `04-DESIGN/Professor-Workspace-UI-Spec.md`; updated `SuperAdmin-Panel-Spec.md`. Follow the ADR and keep its explicit exclusions; it does not resolve DR-14…DR-20. |
| `DR-13` | Universal `deleted_at` vs append-only/versioned rows | **RESOLVED BY SOURCE.** The nullable column is a schema invariant; it does not authorize mutation. Source-defined append-only and immutable/version behavior remains binding. | The existing resolution in `BUILD-PROMPTS-FINAL.md` §9.2 is authoritative for execution. |

### Narrowed `DR-01`

`DR-01` is **not** about ADR-023…ADR-030 or the original pre-freeze addendum. It is limited to the exact closed vocabulary values not enumerated in the packaged source set:

- `style_profiles.tone`, `complexity_level`, `preferred_question_types`, `structural_patterns` (Roadmap M5);
- `candidate_preferences.parameter_key` and `parameter_value` (Engineering Document v5 §38.3).

Do not invent enum values. ADR-013's standalone text is missing from this workspace but its capability remains dormant; it is not an MVP blocker.

## 3. Compatible operating decisions already integrated into execution guidance

These choices do not, by themselves, amend the accepted product architecture:

1. **Delivery workflow:** small vertical capabilities; Kanban states `Backlog → Ready → In Progress → Code Review → Independent QA → Owner Approval → Done`, with `Rework` and `Blocked`; WIP limit one major implementation card; card-level acceptance criteria and evidence.
2. **Independent QA:** separate QA role/session and read-only implementation access; security tests use real restricted database roles, not `postgres`/BYPASSRLS; QA independently executes tests and inspects catalogs, permissions, RLS and architecture boundaries. A subagent name alone does not create independent credentials or authority.
3. **Done evidence:** immutable commit SHA, changed-file list, source traceability, actual CI/test output, QA identity, migration/environment identifiers, applicable failure/concurrency/security evidence, limitations and owner approval. No secrets, signed URLs or unnecessary academic content in evidence.
4. **Claude Code configuration:** concise workspace-root `CLAUDE.md`; path-scoped `.claude/rules/` for meaningful module/technical paths; `.claude/skills/` for repeatable workflows; `.claude/agents/` for reviewer/QA/security roles; project settings/permissions/hooks; CI and repository protections as final merge authority. Do not add `CLAUDE.md` to every nested folder by default. Create module-specific rules for the six approved domains (`courses`, `exams`, `ai-pipeline`, `instructor-intelligence`, `billing`, `tenants`) only after the real repository paths are established.
5. **Environments:** local Supabase/Docker plus separate hosted Staging and Production projects. Credentials, region, provider, queue, migration and package-manager choices remain subject to the existing owner/tooling decision register.
6. **Application boundary:** Supabase is initial managed infrastructure; Axiom business rules remain in Axiom modules. Keep Supabase-specific types behind infrastructure adapters where useful. Do not introduce NestJS or microservices for the MVP.
7. **Background processing principles:** separate material-processing and exam-generation jobs; treat delivery as at-least-once; application job row is business source of truth and queue is delivery; idempotency, Outbox, checkpointing, bounded retries, lease epoch/fencing and durable finalization; never hold a DB transaction open across an external AI request; acknowledge only after durable commit. Exact queue/lease/state/schema choices still require the existing source/DR checks.
8. **AI security principle:** uploaded/extracted/retrieved/model-derived content is untrusted evidence, never authority. Generation should have no tools, database access, application secrets or unrelated tenant data. Deterministic validation and safe rendering remain required; classifiers are supplementary, not the security boundary.

These compatible execution rules are detailed in `ENGINEERING-DISCUSSION-ADDENDUM-2026-11.md` and the global operating contract in `BUILD-PROMPTS-FINAL.md`.

## 4. Open owner decisions and exact source constraints

The only currently open decision requests are DR-01…DR-12, listed in the canonical [`OWNER-DECISIONS.md`](OWNER-DECISIONS.md). DR-14…DR-20 were approved by the owner on 2026-11-13 and formalized by ADR-035…ADR-041; they are not blockers and must not be re-opened.

| DR | Status | Current execution rule |
|---|---|---|
| DR-01 | OPEN | Do not invent closed vocabulary values; block dependent fields only. |
| DR-02 | OPEN | Tool/vendor selections remain owner-controlled before dependent provisioning or implementation. |
| DR-03 | OPEN | Preserve ADR-032 scope; raise a precise sequencing request only if dependency order blocks work. |
| DR-04 | OPEN | Keep the closed ADR-024 cross-organization access boundary; no extra registry entry. |
| DR-05 | OPEN | Follow defined ADR-032 cost requirements; record only unresolved schema gaps as blockers. |
| DR-06 | OPEN | Do not invent production payment, receipt, FX, alert, or AAL2 values. |
| DR-07 | OPEN | Break-glass remains a Production readiness blocker until owner procedure and Staging verification. |
| DR-08 | OPEN | Do not invent subscription-gating placement. |
| DR-09 | OPEN | Respect dormant electronic gateway; report test applicability gap. |
| DR-10 | OPEN | Run currently source-listed blocker categories and report count/list mismatch. |
| DR-11 | OPEN | Do not invent capability keys/seed attributes. |
| DR-12 | OPEN / INFORMATIONAL | No product-code impact; no rewriting of frozen v5 during normal implementation. |

### Accepted discussion decisions — ADR-035…ADR-041

| DR | Accepted outcome | ADR |
|---|---|---|
| DR-14 | Existing Type-1 Service Role only in `queue-consumer`; no extra roles/functions. | ADR-035 |
| DR-15 | Multipart upload; antivirus before durable storage write. | ADR-036 |
| DR-16 | MVP PDF/DOCX/PPTX; first slice text PDF; no OCR. | ADR-037 |
| DR-17 | Coverage 100% pass, 80–99% explicit narrower confirmation, below 80% block before side effects. | ADR-038 |
| DR-18 | Typed evidence; verified PROSE only for generation v1. | ADR-039 |
| DR-19 | Partial success and bounded, targeted, idempotent retry. | ADR-040 |
| DR-20 | One quota unit per valid question persisted as `pending_review`. | ADR-041 |

## 5. Other choices explicitly kept out of the MVP

- Team Workspace, shared organizational pools, member caps, invitations and multi-member administration: deferred; Personal Organization remains the active Personal Plan model.
- NestJS backend extraction and microservices: not introduced now; reconsider only for measured operational need and a new architecture decision.
- OCR, scanned-page transcription and full Arabic quality support: deferred pending DR-16 and a measured benchmark.
- Formula/table-dependent question generation from blocks without a validated type-specific evidence procedure: not permitted in the first release.
- A comprehensive cross-agent prompt-injection persistence/incident subsystem: not added now. Keep the agreed boundary principle—model-derived text is untrusted and provenance follows it when a future downstream AI consumer is introduced—but revisit detailed lifecycle controls only when required by an approved feature.

## 6. File-by-file reconciliation map

| File / area | Current status | Required treatment |
|---|---|---|
| `00-CORE/Engineering-Document-v5.md` | Frozen, Category 1 | No direct edit. After relevant DR/ADR approval, make only the exact accepted amendment through the formal change process. |
| Accepted ADRs, including ADR-024/032/033 | Frozen, Category 1 | No direct edit. DR-14…DR-20 are formalized by ADR-035…ADR-041; do not revise existing accepted text in place. |
| `03-PRODUCT/MVP-Roadmap.md` | Operational, Category 3 | No direct edit now. DR-15/16/17/19/20 will identify exact M3/M4/M6 changes after approval. |
| `02-TESTING/Testing-Strategy.md` | Operational, Category 3 | No direct edit now. After DR-14/16/17/18/19/20 approval, add corresponding restricted-role, extraction, scope, partial-generation and quota tests through the accepted update process. |
| `00-CORE/appendices/Sequence-Diagrams.md` | Frozen architectural appendix | No direct edit now. Reconcile upload, worker claim, material readiness, scope validation, generation partial outcome and quota settlement only after relevant DR decisions. |
| `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` | Operational, Category 3 | No direct edit now. Update only after owner decisions about local/staging/prod setup, worker/database roles and provider/tooling are accepted. |
| `00-CORE/ADR-INDEX.md` | Category 2 navigation | Update only when a new ADR is accepted; do not add pending DRs as accepted ADRs. |
| `DOCS_ROOT/README.md` | Category 2 navigation | Add this reconciliation register as a navigation link; preserve source-of-truth links. A dated backup is retained. |
| `DOCS_ROOT/_meta/KNOWN-GAPS.md` | Category 2 metadata | No content change is needed for this reconciliation: it already records the recovered/verified pre-freeze closure and ADR-013 gap. |
| `BUILD-PROMPTS-FINAL.md` | Execution manual | Read this register, ADR-034 and the discussion addendum before implementation/QA. M0-P1 must copy open DR-01…DR-12 and DR-14…DR-20 as open, and R-01/R-02/R-03/DR-13/DR-21/DR-22 as resolved; never invent answers. |
| `ENGINEERING-DISCUSSION-ADDENDUM-2026-11.md` | Execution addendum | Detailed compatible guidance and pending conflicts. It never overrides frozen/operational source requirements. |
| `START-HERE-AR.md` | Workspace entry point | Must direct the owner/agent to this register before M0-P1 and state that unresolved DRs block dependent work. |

## 7. Execution order for reconciliation

1. Read the frozen sources and this register; do not amend source documents in this pass.
2. M0-P1 copies open DRs and resolved source-backed records into `OWNER-DECISIONS.md`.
3. The owner resolves DRs with explicit values/policies or approves a new ADR/amendment.
4. For each accepted resolution, update the relevant source and its tests/sequence/terminology/navigation in the order required by `STRUCTURAL-RULES.md`, with a before-change backup for editable files.
5. Update the affected execution prompts and traceability matrix only after the source amendment is accepted.
6. Re-run the source-to-prompt audit, link audit, code-fence audit, prompt serial-order audit and source immutability checks.

**Current boundary:** ADR-034 is accepted and governs the approved professor UX and M8 exam lifecycle/export decisions. DR-14…DR-20 are resolved by ADR-035…ADR-041; no application source code exists. The frozen/operational source documents remain unchanged in this pass; ADR-034 supplements their implementation prompts without silently rewriting their text.
