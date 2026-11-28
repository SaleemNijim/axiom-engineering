# Graphify + Obsidian — Axiom Knowledge Graph Integration

**Status:** Approved integration design; local installation and pilot build are still owner-run.  
**Scope:** Local/project-scoped Graphify CLI + generated external Obsidian vault. Graphify Cloud is not part of this baseline.

## 1. Authority model — never change this

| Information | Authoritative location | Graphify/Obsidian role |
|---|---|---|
| Product requirements and scope | `DOCS_ROOT/00-CORE/Engineering-Document-v5.md`, product specifications and roadmap | Discover relationships and show navigation paths only |
| Architecture decisions | Accepted ADRs and `DOCS_ROOT/_meta/OWNER-DECISIONS.md` | Help find linked decisions; never approve or supersede one |
| Implementation prompts | Active prompt Markdown + `CARD-MANIFEST.json` | Discover dependency relationships; prompt source remains authoritative |
| Execution status | `IMPLEMENTATION/EXECUTION/EXECUTION-STATE.json`, event log and handoffs | Display a generated view if desired; never become the sole status store |
| Test/QA evidence | Git-tracked evidence files and commit history | Link to evidence; a graph edge is not a test result |
| Code | `CODE_REPO/` | Graphify may map code locally when implementation exists |

Graphify edges labeled `EXTRACTED` are source-derived but still require opening the cited source for implementation-critical facts. Edges labeled `INFERRED` or `AMBIGUOUS` are discovery leads only. Never convert a graph inference into an ADR, requirement, schema, permission or PASS status.

## 2. Why the pilot is deliberately small

The current package has no application source code under `CODE_REPO/`. A graph build now is a documentation/architecture pilot, not a code dependency graph. Semantic extraction of Markdown/docs invokes the configured assistant/model and can consume substantial tokens; Graphify's own documentation warns that large semantic passes can run for minutes and tens of thousands of tokens.

Start with the allowlisted pilot corpus, not the full archive or every milestone:

```powershell
node scripts/axiom-graphify-corpus.mjs --dry-run
node scripts/axiom-graphify-corpus.mjs
```

The generated corpus is `.axiom/graphify/pilot-corpus/`. It contains only the active navigation, owner decisions, ADR index, Day-0 runbook, implementation index and an exact extraction of M0-P1. It excludes `99-ARCHIVE`, `SOURCE-ARCHIVE`, backup folders, ZIPs, PDFs, office files, database dumps, secrets and academic source material.

To recreate the exact allowlisted corpus after reviewing changes:

```powershell
node scripts/axiom-graphify-corpus.mjs --refresh
```

`--refresh` replaces only `.axiom/graphify/pilot-corpus/`; it does not modify canonical sources.

## 3. Install Graphify project-locally on Windows

Use the official Graphify-Labs package, whose PyPI distribution is `graphifyy` and CLI command is `graphify`. It requires Python 3.10+ and recommends `uv` or `pipx`.

```powershell
uv tool install graphifyy
graphify --help
graphify install --project
```

If `uv` is not installed, use the official documented `pipx install graphifyy` path instead. Do not install similarly named packages. `graphify install --project` registers a project-scoped Claude Code Skill and may create/update `.claude/CLAUDE.md`; inspect the diff and ensure no duplicate or unrelated instructions were added. Do not install globally for this project.

After installation, close and reopen Claude Code so the project skill is discovered. Verify `/graphify` appears as a skill and that the installed skill path is inside this workspace. Do not manually copy a third-party skill into the root `CLAUDE.md`.

## 4. Build the pilot graph and export to Obsidian

Create a **separate Obsidian vault**, not your personal vault and not a folder inside the canonical repository. Example PowerShell path:

```powershell
$Vault = Join-Path $env:USERPROFILE 'Documents\Obsidian\Axiom-Engineering-Generated'
```

From the workspace root, ask Claude Code to run the Graphify skill on the curated corpus only:

```text
/graphify .axiom/graphify/pilot-corpus --obsidian --obsidian-dir <absolute-vault-path>
```

Replace `<absolute-vault-path>` with the value of `$Vault` (for example, `C:\Users\<you>\Documents\Obsidian\Axiom-Engineering-Generated`). The generated graph artifacts remain in the pilot corpus under its `graphify-out/` directory; Obsidian export is written to the external vault.

If the graph already exists and only the Obsidian export needs refreshing:

```powershell
graphify export obsidian --dir $Vault
```

Open the resulting folder as a separate vault in Obsidian. Inspect several notes and source links; generated node notes may be lightweight connection stubs rather than full copies of source documents. Keep the canonical Markdown in Git and navigate back to it from Obsidian.

## 5. Querying rules for Claude Code

Use Graphify for cross-document questions such as:

- Which ADRs and milestone cards relate to upload scanning?
- What path connects a requirement to its implementation card and acceptance gate?
- Which documents mention a particular domain boundary?

Prefer a bounded query:

```powershell
graphify query "Trace the sources and implementation cards for the M0-P1 owner preflight requirements" --budget 1200
```

Do not query Graphify for a simple known file/term lookup; use the card manifest, `rg`, or direct file reads. Do not rebuild the graph on every session. Rebuild/update it only after meaningful source/architecture changes or when a needed relationship is missing.

## 6. Data protection and model use

- Code AST parsing is local. Semantic extraction of documents uses the configured assistant/model backend; it is not the same as local-only code parsing. Treat Graphify document indexing as model processing and obtain owner approval for any corpus expansion beyond the pilot.
- Never include uploaded academic materials, student data, real exams, production database exports, receipts, `.env*`, keys, secrets, private URLs or tokens in the corpus.
- Do not add `SOURCE-ARCHIVE/`, `DOCS_ROOT/99-ARCHIVE/`, backups, `graphify-out/` or generated Obsidian output to the corpus.
- Graphify query logs may be kept locally by the tool. Do not place sensitive query text into Graphify queries.
- Do not enable Graphify Cloud or remote graph/database push as part of this integration without a separate owner decision and data-residency/security review.
- If Graphify is unavailable, continue using Git, the card manifest and direct source reads. Graphify is optional and must never block development.
- Graphify is a knowledge-graph/index tool, not an automatic Claude Code conversation or terminal recorder. It does not replace the explicit `/axiom-handoff` and local event/evidence ledger. Do not promise that every message/tool call is captured; record only sanitized engineering events and evidence.

## 7. Context-window policy

- A fresh implementation session loads one extracted card, execution state, owner decisions, and only the exact cited sources/rules.
- Graphify is queried only when a cross-file relationship is useful. Keep query output bounded (normally <= 1,200 tokens) and summarize only the source paths/edges needed for the current card.
- Do not feed full `graph.json`, `graph.html`, `GRAPH_REPORT.md`, the complete Obsidian vault or every graph node into the implementation session.
- Treat Obsidian as a human navigation/visualization surface, not an always-loaded context source.
- Persist execution progress and evidence locally before `/clear` or compaction; external graph synchronization is best-effort.

## 8. Pilot acceptance checklist

- [ ] Graphify CLI version and `graphify --help` recorded locally.
- [ ] `graphify install --project` adds only the expected project-scoped skill/config reference.
- [ ] Corpus manifest contains only the six allowlisted pilot sources and hashes.
- [ ] Graph reports source provenance and distinguishes extracted/inferred relationships.
- [ ] A query about M0-P1 returns relevant source paths within the requested budget.
- [ ] Obsidian vault opens and its generated links navigate to the intended source notes.
- [ ] No archive, secret, academic file, database dump or production data was indexed.
- [ ] A missing/unavailable graph does not prevent card preparation or execution.

Only after the pilot passes should the owner authorize adding more active documents or later CODE_REPO source to the corpus.

## Official references

- Graphify repository and install instructions: https://github.com/Graphify-Labs/graphify
- Graphify skill usage/query/export: https://github.com/Graphify-Labs/graphify/blob/v8/graphify/skill-vscode.md
- Obsidian: https://obsidian.md/
- Claude Code instruction/skills/hooks/subagents guidance: https://claude.com/resources/articles/steering-claude-code-skills-hooks-rules-subagents-and-more
