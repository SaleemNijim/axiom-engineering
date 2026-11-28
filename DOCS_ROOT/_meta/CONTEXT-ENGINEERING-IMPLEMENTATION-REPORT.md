# Axiom Context Engineering and Graphify Integration — Implementation Report

**Date:** 2026-11-13  
**Scope:** Context-window safety, deterministic task-card extraction, durable execution memory, and a local Graphify/Obsidian pilot path.  
**Application implementation:** Not started.

## Executive decision

A context window cannot guarantee that an agent will never overlook information. The engineering goal is therefore to make context loss detectable and recoverable, and to keep authoritative requirements outside the conversation. Axiom now uses the following hierarchy:

1. Git-tracked `DOCS_ROOT/`, accepted ADRs, active prompt Markdown, code and test evidence are authoritative.
2. `CARD-MANIFEST.json` is a generated index and SHA-256 integrity map for active task cards.
3. `EXECUTION-STATE.json`, `EXECUTION-EVENTS.jsonl`, handoffs and evidence files preserve execution state across sessions.
4. Graphify is an optional relationship-discovery index; Obsidian is a human navigation/view layer. Neither can approve requirements or prove tests.
5. Claude Code receives one extracted card plus only its cited authoritative references and matching rules.

## Prompt audit and integrity

- Canonical inventory: 87 unique cards, with serial positions 1–87.
- Composition: 67 implementation cards and 20 gates.
- Combined prompt text: 136,829 words.
- Card range: 614–2,299 words; largest is `M6-P4`.
- 148 requirement-coverage rows exist across the implementation cards; all 67 implementation cards have at least one coverage row. This checks the presence of mapping rows, not semantic completeness against every sentence of the product specification.
- Duplicate `MAT-VS-G` occurrence removed from M4; the dedicated integration card remains canonical.
- M0-P1 now explicitly carries serial position 1 of 87.
- No card content was shortened to save tokens.

## Deterministic tooling added

### Card manifest and extractor

`node scripts/axiom-card.mjs` supports `validate`, `manifest`, `list` and `extract <CARD_ID>`. It:

- scans only active Milestone, Track and Integration folders (not Archive);
- verifies unique IDs and serial positions;
- requires exactly one inner `Prompt ID` per card;
- verifies the generated manifest against source hashes before extraction;
- extracts the complete prompt block without summarizing it;
- rejects unknown card IDs and output paths outside the workspace.

Example:

```powershell
node scripts/axiom-card.mjs validate
node scripts/axiom-card.mjs extract M0-P1 --out .axiom/current-card.md
```

The extracted file is ephemeral and ignored by Git. Its hash must match `CARD-MANIFEST.json`.

### Durable execution memory

`DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/EXECUTION/` now contains machine-readable state, a line-oriented event log, handoff/evidence/owner-approval templates, and operating instructions. `scripts/axiom-state.mjs` validates and records sanitized events. It rejects DONE unless a real commit SHA, passing test evidence files, an independent QA report, written owner approval and zero blockers are provided. It also validates the state after a card is completed and no next card has yet been authorized.

`axiom-start` restores one authorized card from files; `axiom-handoff` records a checkpoint before `/clear`, compaction or changing sessions. This is a deliberate, curated engineering record—not a raw transcript recorder. It avoids storing secrets and academic content in logs.

## Graphify + Obsidian integration

`DOCS_ROOT/01-OPERATIONS/Graphify-Obsidian-Integration.md` defines the pilot and authority boundaries. `scripts/axiom-graphify-corpus.mjs` builds a manually allowlisted pilot corpus from five active navigation/decision documents plus the exact extracted M0-P1 prompt. The corpus contains no historical archive, secrets, real academic source files, database dumps or user data.

The documented local Windows setup uses the official Graphify Labs distribution (`graphifyy`, CLI `graphify`) and the project-scoped Claude Code skill. The Graphify-generated Obsidian vault is separate from the canonical repository. Graphify `INFERRED` edges are hypotheses for navigation; even `EXTRACTED` edges must be checked against their source. Rebuild/query is optional and must not block execution.

**Runtime limitation:** Graphify CLI, Claude Code CLI and Obsidian were not installed/available in this preparation environment. The corpus-builder dry-run was tested, but no live graph or Obsidian vault is claimed to have been generated. The actual install, skill discovery, graph generation, export and visual link inspection must be carried out on the owner's Windows machine.

## Context protocol

A fresh implementation session should:

1. Read root `CLAUDE.md`, workspace index, execution state and owner decisions.
2. Confirm there is exactly one owner-authorized card.
3. Extract that single card and verify its SHA-256.
4. Read only the ADRs/source sections/rules cited by the card.
5. Query Graphify only for a material cross-document relationship, with a small answer budget; verify all relied-upon facts in the source.
6. Implement one card, run and record the actual tests, obtain independent review, then persist a handoff.
7. Start the next session only after the local handoff/state/evidence are durable.

Do not load a whole Milestone or graph JSON by default. Do not assume `/compact` is a substitute for saving progress. If context is nearly exhausted, checkpoint and stop rather than beginning another card.

## Validation performed

See `EXECUTION/EVIDENCE/ENGINEERING-CONTEXT-SETUP/validation-results.txt` for exact command outputs. Results include:

- 87-card manifest and serial validation;
- byte-identical M0-P1 extraction SHA-256 test;
- fail-closed stale-manifest test;
- unknown-card and path-traversal tests;
- DONE-without-evidence rejection and completed-state validation;
- existing destructive-command hook tests;
- Graphify six-source corpus dry run (76,547 bytes);
- Node syntax checks, JSON parse checks and 102 relative Markdown-link checks with no missing targets.

No application-level test was possible because `CODE_REPO/` contains only its placeholder README.

## Remaining owner-side steps

1. On Windows, install Graphify from the official Graphify Labs instructions using `uv tool install graphifyy` (or documented `pipx` path).
2. Run `graphify --help` and `graphify install --project`; inspect the resulting `.claude/` diff before accepting it.
3. Reopen Claude Code, verify `/graphify` skill discovery and run `/status` and `/doctor`.
4. Run the six-source pilot using the documented command and an external, separate Obsidian vault; inspect the generated notes and source links.
5. Record the Graphify version and pilot acceptance checklist. Do not enable Graphify Cloud or index private academic/user content without a separate security and data-residency review.
6. Explicitly authorize M0-P1. Current durable state remains `NOT_STARTED` and `M0-P1` is awaiting owner authorization; this setup work did not start application implementation.

## Research basis

- Anthropic, *Effective harnesses for long-running agents* (Nov 2025): https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents
- Anthropic, *Effective context engineering for AI agents*: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- Anthropic Claude Code documentation: https://code.claude.com/docs/en/memory ; https://code.claude.com/docs/en/skills ; https://code.claude.com/docs/en/sub-agents
- Graphify Labs project: https://github.com/Graphify-Labs/graphify
- Obsidian: https://obsidian.md/
