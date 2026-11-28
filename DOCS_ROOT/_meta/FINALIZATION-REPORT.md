# Axiom Engineering Finalization Report

**Date:** 2026-11-13  
**Status:** Documentation and Claude Code preparation package created; application implementation not started.

## Owner decisions applied

1. Delete files proven redundant; preserve unique historical documents.
2. Hybrid documentation: concise index, focused specialist documents, separate implementation milestones and canonical source register.
3. Preserve historical decisions and versions in `DOCS_ROOT/99-ARCHIVE/`.
4. Claude Code only; no Codex or `AGENTS.md` setup.
5. Initial baseline: 4 Skills and 3 read-only Subagents; the later context-harness update adds two Skills (6 total).
6. Execution plan organized by milestone, with separate files for complex integrations.
7. `DOCS_ROOT/` is the single source of truth.
8. Strict Engineering Freeze.

## Main artifacts created/updated

- `CLAUDE.md` — concise root instructions (under 200 lines).
- `.claude/rules/` — twelve path-scoped rule files.
- `.claude/skills/` — initially four Skills (card preparation, vertical-slice implementation, independent QA, Decision Request); the context-harness update adds `axiom-start` and `axiom-handoff`, bringing the current total to six.
- `.claude/agents/` — three read-only review agents: code, QA, security.
- `.claude/settings.json` and `.claude/hooks/guard-destructive-commands.cjs` — protected documentation/archive paths, secret-read denials, approval prompts for high-risk operations, and deterministic blocking of selected high-risk destructive shell patterns.
- `DOCS_ROOT/_meta/OWNER-DECISIONS.md` — canonical owner decision register; DR-01…DR-12 remain open, DR-14…DR-20 are accepted.
- ADR-035…ADR-041 — seven accepted decisions for DR-14…DR-20.
- `DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/` — short execution index; 15 milestone files, 2 track files, 3 integration gates, Roadmap overrides and traceability audit.
- `START-HERE-AR.md` — progressive-disclosure launch instructions.
- `DOCS_ROOT/01-OPERATIONS/Claude-Code-Operating-Guide.md` — workspace launch and local CLI verification steps.
- `DOCS_ROOT/_meta/CLEANUP-REPORT.md` — backup/file cleanup details and SHA-256 preservation manifest.

## Important accepted implementation overlays

- Worker security: retain the existing `queue-consumer` Service Role boundary; no new roles/functions.
- Upload: multipart validation and antivirus before durable storage.
- Materials: PDF, DOCX, PPTX accepted in MVP; text PDF first slice; OCR deferred.
- Scope coverage: 100% proceed; 80–99% explicit narrower-scope confirmation; below 80% block before job/quota/provider.
- Evidence: typed blocks and verified PROSE only in generation v1.
- Generation: partial success, failed-slot-only bounded retries and idempotent recovery.
- Quota: one unit per valid question persisted as `pending_review`; release failed/unused slots; professor rejection does not refund.

## Validation performed in this container

- JSON parse: `.claude/settings.json` passed.
- Node.js hook tests: see `DOCS_ROOT/_meta/VALIDATION-REPORT.md`; Node v22 test run passed 12 command cases plus malformed-payload fail-closed case.
- Prompt split integrity (initial pass): all 15 milestones, 2 tracks and 3 integration gates were present. The subsequent canonical Card Manifest audit corrected the execution inventory to **87 unique cards** (67 implementation cards + 20 gates), serial positions 1–87; this supersedes the earlier 83-identifier count.
- Markdown link audit: all active Markdown relative links were checked; the validation report records the exact count and any missing links.
- ZIP integrity: `ZipFile.testzip()` returned `None` after the final package was built (PASS).
- Original uploaded ZIP remains untouched outside this output package.

## What could not be verified

- The supplied workspace archive contains no application source code, no migrations, no tests for the application, and no database snapshot. `CODE_REPO/` contains only the placeholder README. Therefore this work does not claim that the backend, frontend, PostgreSQL schema, RLS, workers or AI pipeline work.
- Claude Code CLI is not installed in this preparation container. The configuration is statically prepared and its Node hook is tested, but must be loaded on the owner's Windows machine and checked with `/status` and `/doctor` during M0-P5.
- DR-01…DR-12 remain open, with their precise scope and blocking behavior in `OWNER-DECISIONS.md`. This means the package is ready to begin **M0-P1**, not to skip owner prerequisites or declare the entire product implementation-ready.

## Final recommendation

Start Claude Code from the extracted workspace root. Read `CLAUDE.md`, `DOCS_ROOT/README.md` and `DOCS_ROOT/_meta/OWNER-DECISIONS.md`; execute M0-P1 only, then stop for owner review. Do not reopen architecture or reorganize documentation again unless a concrete defect/security issue is demonstrated and approved through a new ADR.


## Additional consistency correction

- Rewrote M0-P1 so it validates the existing canonical owner register, treats DR-14…DR-20 as closed, and produces only the pre-flight status and DR-02 tooling questionnaire. The previous P1 instruction to recreate the register and re-ask closed decisions was removed.
- Moved historical discussion, reconciliation, changelog and structural-change files into `DOCS_ROOT/99-ARCHIVE/`; current navigation now points to the canonical Owner Decisions register and active implementation traceability.
- Replaced the obsolete structural policy with a short current baseline aligned to `DOCS_ROOT` as the sole documentation source.


## Context-window and Graphify hardening addendum — 2026-11-13

- Added deterministic one-card extraction with byte-level SHA-256 verification. The active inventory contains 87 unique cards (67 implementation + 20 gates), 148 requirement-coverage rows, no implementation card without a coverage row, and sequential serial positions 1–87.
- Corrected the duplicated `MAT-VS-G` card by retaining the dedicated canonical integration card and replacing the duplicate embedded block with a reference. Added missing serial position 1 to M0-P1.
- Added `scripts/axiom-card.mjs` and tests for full-card extraction, hash equality, stale-manifest rejection, unknown IDs, and output-path traversal.
- Added durable execution state, append-only sanitized event log, handoff/evidence templates, and `axiom-state.mjs`. `DONE` is blocked unless commit, test evidence, independent QA report, owner approval record and zero blockers exist. A completed card may correctly leave no active WIP card while awaiting owner authorization for the next one.
- Added `axiom-start` and `axiom-handoff` Skills. The session start procedure restores one exact card; handoff persists local state before `/clear` or a fresh session.
- Added a small allowlisted Graphify pilot corpus builder and `Graphify-Obsidian-Integration.md`. Graphify remains an optional relationship-discovery layer; Git/DOCS_ROOT, manifest, execution ledger and evidence remain authoritative.
- Corrected conflicting launch instructions so START-HERE no longer asks Claude to read the whole M0 file when only M0-P1 is needed. Corrected the Graphify corpus-builder command in CLAUDE.md.
- No implementation card was started. `EXECUTION-STATE.json` remains `NOT_STARTED`, with M0-P1 awaiting explicit owner authorization.
- Graphify CLI is not installed in this preparation environment and no Obsidian vault is accessible here. The package prepares the allowlisted pilot corpus generator and instructions; installation, graph build, export, and real-vault acceptance checks must be run on the owner's Windows machine.
