# Axiom — Structural Rules (Current Baseline)

**Effective:** 2026-11-13 · **Owner-approved:** Yes · **Engineering Freeze:** Strict

## Source of truth

1. `DOCS_ROOT/` is the only canonical documentation root. `DOCS_ROOT/README.md` is its navigation map.
2. `DOCS_ROOT/_meta/OWNER-DECISIONS.md` is the canonical owner decision register. Accepted ADRs are the normative technical decisions.
3. `DOCS_ROOT/00-CORE/Engineering-Document-v5.md` and accepted ADRs define the frozen product and architecture baseline. A change requires reproducible defect/security evidence and an owner-approved new or superseding ADR.
4. `DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/README.md` is the active implementation index. Execute one current card at a time; do not load all Milestones at session start.
5. Root `CLAUDE.md` is a concise operating map, not a second documentation source. `.claude/` contains Claude Code runtime configuration, rules, Skills, Subagents and hooks.

## File classification

- **Active authoritative:** `00-CORE/`, current Operations/Testing/Product/Design/Glossary sources and `_meta/OWNER-DECISIONS.md`. Modify frozen product/architecture sources only through an approved ADR and scoped owner authorization.
- **Navigation/metadata:** `DOCS_ROOT/README.md`, `00-CORE/ADR-INDEX.md`, `05-GLOSSARY/Terminology.md` and this file. Update only to maintain accurate navigation and traceability; do not duplicate normative decisions.
- **Historical:** `99-ARCHIVE/`, including original prompt manuals, past discussion records and unique backup snapshots. These files are read-only provenance and must not be loaded automatically or used to override current sources.
- **Implementation:** application code belongs under `CODE_REPO/`; generated build artifacts, local settings and secrets do not belong in the documentation tree or version control.

## Cleanup and preservation

1. Before deleting a file, search all active sources for links/references, compare content and hashes, and identify any unique information.
2. Preserve unique historical records in `99-ARCHIVE/`; do not leave retired instructions beside active instructions.
3. Exact byte-identical duplicate backups may be removed only after hash comparison and must be listed in `DOCS_ROOT/_meta/CLEANUP-REPORT.md`.
4. Do not create backup folders that Claude Code loads as active context. The historical backup set is `99-ARCHIVE/WORKSPACE-BACKUPS/`.
5. Keep generated manifests and reports current after any final package change.

## AI-agent context policy

- At session start read `CLAUDE.md`, `DOCS_ROOT/README.md` and `DOCS_ROOT/_meta/OWNER-DECISIONS.md`, then only the assigned card and its cited sources.
- Load matching `.claude/rules/` by path and invoke Skills only when their procedure is needed.
- Review Subagents are read-only. The main session runs commands/tests and supplies actual output; reviewers must not claim command execution.
- Do not load `99-ARCHIVE/`, old monolithic prompts or historical discussion files unless a current source explicitly requires provenance lookup.
