# Axiom MVP — Execution Index

**Status:** Frozen documentation baseline · **Owner approval:** 2026-11-13 · **Execution entry:** `M0-P1` only

This folder is the controlled implementation plan. `DOCS_ROOT/` is the single source of truth for project documentation. The original 87-step execution manual is preserved for provenance at [`DOCS_ROOT/99-ARCHIVE/BUILD-PROMPTS-FINAL-original-2026-11-12.md`](../../99-ARCHIVE/BUILD-PROMPTS-FINAL-original-2026-11-12.md); do not load it during ordinary implementation.

## Start here

- Validate and index the 87 unique active cards: `node scripts/axiom-card.mjs validate` and `node scripts/axiom-card.mjs manifest`.
- Extract exactly one card before execution: `node scripts/axiom-card.mjs extract <CARD_ID> --out .axiom/current-card.md`.
- Check durable execution status in [`EXECUTION/EXECUTION-STATE.md`](EXECUTION/EXECUTION-STATE.md); update it only through the documented handoff/checkpoint process.
- The canonical active card manifest is [`CARD-MANIFEST.md`](CARD-MANIFEST.md), with machine-readable checksums in `CARD-MANIFEST.json`. After a deliberate prompt change, review it and regenerate via `node scripts/axiom-card.mjs manifest`; extraction fails closed if the manifest is stale.

1. From workspace root, read [`CLAUDE.md`](../../../CLAUDE.md).
2. Read [`DOCS_ROOT/README.md`](../../README.md) and [`DOCS_ROOT/_meta/OWNER-DECISIONS.md`](../../_meta/OWNER-DECISIONS.md).
3. Extract and execute **M0-P1 only** using `node scripts/axiom-card.mjs extract M0-P1 --out .axiom/current-card.md`. Do not load the complete M0 file. Stop for owner review before M0-P2.
4. For each later card, load only that card, its cited authoritative sources, applicable `.claude/rules/`, and the Skill needed for the task.
5. Keep WIP=1. Each card follows Backlog → Ready → In Progress → Code Review → Independent QA → Owner Approval → Done.

## Serial implementation roadmap

| Order | Milestone | Active file |
|---:|---|---|
| 1 | M0 — Environment & infrastructure bootstrap | [`M0`](MILESTONES/M0-Environment-Infrastructure-Bootstrap.md) |
| 2 | M1 — Database & RLS foundation | [`M1`](MILESTONES/M1-Database-RLS-Foundation.md) |
| 3 | M2 — Identity, Auth & Personal Organization | [`M2`](MILESTONES/M2-Identity-Auth-Personal-Organization.md) |
| 4 | M3 — Course material upload | [`M3`](MILESTONES/M3-Course-Material-Upload.md) |
| 5 | M4 — AI Gateway & embedding | [`M4`](MILESTONES/M4-AI-Gateway-Embedding.md) |
| 6 | M5 — Instructor Intelligence Engine | [`M5`](MILESTONES/M5-Instructor-Intelligence-Style-Profile.md) |
| 7 | M6 — Exam generation | [`M6`](MILESTONES/M6-Exam-Generation.md) |
| 8 | M7 — Review, Approval & Optimistic Locking | [`M7`](MILESTONES/M7-Review-Approval-Optimistic-Locking.md) |
| 9 | M8 — Exam Composition, Finalization & Export | [`M8`](MILESTONES/M8-Exam-Finalization-Export.md) |
| 10 | M9 — Capability Gate Infrastructure | [`M9`](MILESTONES/M9-Capability-Gates.md) |
| 11 | M10 — Manual Billing & Ops Isolation | [`M10`](MILESTONES/M10-Manual-Billing-Ops-Isolation.md) |
| 12 | M11 — Golden Dataset & AI Evaluation | [`M11`](MILESTONES/M11-Golden-Dataset-AI-Evaluation.md) |
| 13 | M12 — Observability & Resilience | [`M12`](MILESTONES/M12-Observability-Resilience.md) |
| 14 | M13 — Disaster Recovery & Rollback | [`M13`](MILESTONES/M13-Disaster-Recovery-Rollback.md) |
| 15 | M14 — Go-live readiness | [`M14`](MILESTONES/M14-Go-Live-Readiness.md) |

## Controlled additional tracks and gates

- [Track SA — SuperAdmin](TRACKS/Track-SA-SuperAdmin.md)
- [Track PL — Preference Learning](TRACKS/Track-PL-Preference-Learning.md)
- [MAT-VS-G — material vertical slice gate](INTEGRATION/MAT-VS-G-Material-Vertical-Slice.md)
- [XR-1 — vertical slice regression](INTEGRATION/XR-1-Vertical-Slice-Regression.md)
- [XR-2 — pre-go-live regression](INTEGRATION/XR-2-Pre-Go-Live-Regression.md)
- [Owner-approved roadmap overlays](OWNER-APPROVED-ROADMAP-OVERRIDES.md)
- [Prompt and decision traceability](TRACEABILITY-AND-DECISIONS.md)

## Source-of-truth and status rules

- Product/architecture: [`Engineering-Document-v5.md`](../../00-CORE/Engineering-Document-v5.md), accepted ADRs, and [`MVP-Roadmap.md`](../MVP-Roadmap.md) within their stated authority.
- Owner decisions: [`OWNER-DECISIONS.md`](../../_meta/OWNER-DECISIONS.md). Accepted DR-14…DR-20 are ADR-035…ADR-041; DR-01…DR-12 remain open.
- UX: accepted ADR-034 plus the linked design specifications.
- `99-ARCHIVE/` is historical provenance only; never an active instruction source unless a current prompt explicitly asks for historical research.
- `PASS` requires observable evidence; `FAIL` means a required check failed; `BLOCKED` means an authoritative prerequisite/decision is missing. Never fabricate a PASS.
- Engineering Freeze is **STRICT**. Change scope or architecture only for reproducible defect/security/regulatory evidence and a new owner-approved superseding ADR.

## Durable execution memory

- Execution state is tracked under `EXECUTION/`; the event log is append-only and must not contain secrets or academic source content.
- Evidence is stored under `EXECUTION/EVIDENCE/<CARD_ID>/` and linked by relative path from the state/handoff record.
- A card is not `DONE` unless its acceptance criteria, required tests, independent QA, commit and owner approval are evidenced. A model assertion is not evidence.
