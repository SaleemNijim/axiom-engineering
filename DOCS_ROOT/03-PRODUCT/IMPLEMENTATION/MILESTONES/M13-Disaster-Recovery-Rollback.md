## M13 — Disaster Recovery & Rollback Verification

**Objective.** Prove — not assume — backup, restore and rollback work, with numeric targets (Roadmap M13; ADR-015; ADR-016).

**Dependencies.** Prerequisites: M1, M9, M10, M11. Enables: M14.

**Prompts of this stage** (serial steps in section 5.1): `M13-P1` (step 77), `M13-P2` (step 78), `M13-P3` (step 79), `M13-G` (step 80).

### Requirements-to-prompts coverage (M13)

| Requirement | Source | Prompt ID | Prerequisites | Verification | Completion evidence (to be supplied in the report) | Status |
|---|---|---|---|---|---|---|
| Backup verification + one full restore drill on scratch project; RPO ≤24h, RTO ≤4h | RM M13 §8, §10; ADR-015 | M13-P1 | M12 gate passed | Drill | DR-DRILL.md | Covered (requires owner access) |
| Three rollback paths (app, migration, canary prompt) demonstrated on Staging | RM M13 §8; RB §32.9 | M13-P2 | M13-P1, M11 | Drills | ROLLBACK-DRILLS.md | Covered |
| No automatic Down-Migration assumed; forward-only policy documented | RM M13 §8; ADR-016 | M13-P3 | M13-P2 | CI check | CI log | Covered |

### M13-P1 — Backup verification and a measured restore drill

*Position: prompt 1 of 3 in M13. Prerequisites: M12 gate passed.*

````markdown
# PROMPT M13-P1 — Backup verification and a measured restore drill

## A. Identity and objective
- Prompt ID: **M13-P1**  |  Official stage: **M13 — Disaster Recovery & Rollback Verification**  |  Position in stage: 1 of 3  |  Serial step: 77 of 87 (manual section 5)
- Objective: Confirm automatic daily backups ran and perform one full restore drill on a scratch Supabase project, measuring RPO and RTO.
- Intended outcome: A documented drill with measured RPO ≤ 24 h and RTO ≤ 4 h (ADR-015); capability and billing tables included in the restored scope.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M13 §7, §8
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.8, §34 ADR-015
- `00-CORE/Engineering-Document-v5.md` — §8.5

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M12 gate passed; owner grants access to a scratch Supabase project (never production).

## E. Implementation instructions (ordered)
1. Verify through the Supabase backup interface/API that the first automatic daily backup ran; record evidence.
2. Restore into a **scratch** project (never production); record start and end times; run integrity queries including the capability registry, plans, subscriptions, payments and the Golden Dataset tables.
3. Compute the measured RPO and RTO and compare with the targets (RPO ≤ 24 h, RTO ≤ 4 h).
4. Document the drill in `docs/ops/DR-DRILL.md` with commands, timestamps and results; list any failure and the fix-forward action.

## F. Explicit exclusions (do NOT implement in this prompt)
- Any drill against production.
- Schema changes.

## G. Security and architecture constraints (apply all)
- **Secrets.** All secrets live in the per-environment secrets service, never in frontend-reachable environment variables, never in logs, and never shared across environments (§8.2, §26, Runbook §32.1).
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.
- **MVP scope.** Only the Personal Plan is active (Engineering Document §28). Dormant, future and rejected capabilities get at most the schema/interface scaffolding the roadmap names for the current milestone, never a working feature. The Question Marketplace is *rejected*: no table, route, module or UI, not even scaffolding. There are no students in the system (§15.1).

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Restore drill executed and measured; row-count/integrity checks on key tables match the source snapshot.

## I. Definition of Done (all must be observable and true)
- One successful, documented restore drill within the RPO/RTO targets, run against a scratch project.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M13-P1. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M13-P2 — Three rollback paths demonstrated on Staging

*Position: prompt 2 of 3 in M13. Prerequisites: M13-P1, M11.*

````markdown
# PROMPT M13-P2 — Three rollback paths demonstrated on Staging

## A. Identity and objective
- Prompt ID: **M13-P2**  |  Official stage: **M13 — Disaster Recovery & Rollback Verification**  |  Position in stage: 2 of 3  |  Serial step: 78 of 87 (manual section 5)
- Objective: Demonstrate the three rollback paths of Runbook §32.9 on Staging with recorded results.
- Intended outcome: (a) app rollback, (b) backward-compatible migration with the previous app version still running, (c) canary prompt-version rollout and rollback — all evidenced.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M13 §8
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.9
- `00-CORE/Engineering-Document-v5.md` — §26 (canary prompt rollout), §6.3

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M13-P1 complete; M11 baseline/prompt versions exist.

## E. Implementation instructions (ordered)
1. (a) Deploy a trivial app change to Staging and perform an instant Vercel rollback; record timing and verification.
2. (b) Deploy a backward-compatible (Expand) migration to Staging while the previous application version continues to run against the new schema without error; record the evidence (previous version request logs, no errors).
3. (c) Roll out a new prompt version as a canary on Staging, then immediately roll back to the previous prompt version; verify old versions remain immutable and unchanged in `prompt_history`.
4. Record results in `docs/ops/ROLLBACK-DRILLS.md`.

## F. Explicit exclusions (do NOT implement in this prompt)
- Production rollbacks.
- Down-migrations.

## G. Security and architecture constraints (apply all)
- **Migrations are forward-compatible.** Every migration must work with the previous application version still running (Expand/Contract). No automatic down-migration is assumed anywhere; a broken migration is fixed forward (§26, ADR-016).
- **AI Provider Gateway only.** Every call to an AI model (generation, embedding, classification, style analysis) goes through the single AI Provider Gateway in `ai-pipeline/` with retry and automatic failover to the fallback provider (§6.2, §4.6). Extracted document text is data only and is never concatenated into the system-instruction channel; system prompt and user content are separate fields on every call (§8.3). Every prompt template is versioned and immutable (§6.3). Structured output is validated with Zod (or equivalent) before persistence.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Each of the three paths executed and recorded.

## I. Definition of Done (all must be observable and true)
- All three rollback paths demonstrated on Staging with recorded results.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M13-P2. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M13-P3 — ADR-016 forward-only migration policy documentation and enforcement check

*Position: prompt 3 of 3 in M13. Prerequisites: M13-P2.*

````markdown
# PROMPT M13-P3 — ADR-016 forward-only migration policy documentation and enforcement check

## A. Identity and objective
- Prompt ID: **M13-P3**  |  Official stage: **M13 — Disaster Recovery & Rollback Verification**  |  Position in stage: 3 of 3  |  Serial step: 79 of 87 (manual section 5)
- Objective: Document, in the repository, that no automatic Down-Migration is assumed anywhere and add a CI check that enforces forward-compatible migrations.
- Intended outcome: A policy document and a CI check rejecting down-migrations.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M13 §8 last bullet
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §34 ADR-016

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M13-P2 complete.

## E. Implementation instructions (ordered)
1. Write `docs/ops/MIGRATION-POLICY.md`: Expand/Contract only; broken migrations are fixed forward, never reverted.
2. Add a CI check that fails if a migration contains a down/rollback script or destructive change without the documented Expand/Contract step.
3. Run the check on the existing migration history and report any finding.

## F. Explicit exclusions (do NOT implement in this prompt)
- Rewriting history of applied migrations.

## G. Security and architecture constraints (apply all)
- **Migrations are forward-compatible.** Every migration must work with the previous application version still running (Expand/Contract). No automatic down-migration is assumed anywhere; a broken migration is fixed forward (§26, ADR-016).
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- CI check fails on a synthetic down-migration and passes on the existing history.

## I. Definition of Done (all must be observable and true)
- Policy documented; CI enforcement present and verified.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M13-P3. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M13-G — M13 completion gate

````markdown
# PROMPT M13-G — M13 completion gate

## A. Identity and objective
- Prompt ID: **M13-G**  |  Stage: **M13 — Disaster Recovery & Rollback Verification** exit gate  |  Serial step: 80 of 87 (manual section 5)
- Objective: verify, against the complete source-defined scope, that M13 — Disaster Recovery & Rollback Verification is finished, integrated and safe. This is a verification-only prompt.

## B. Role and boundaries
You are the verifier. Do **not** implement features and do not fix defects here; a defect makes the affected requirement `FAIL` and names the prompt that must be re-run. You may run tests, queries and scans and add verification-only test files if a required test is missing from the repository. Do not weaken, skip or delete any test.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

- `03-PRODUCT/MVP-Roadmap.md` — M13 §8, §10

## D. Preconditions
- M13-P1…M13-P3 report DoD PASS.

## E. Verification procedure (ordered)
1. Inspect the drill documents and recorded measurements against the RPO/RTO targets.
2. Confirm the three rollback evidence records and the migration-policy check.
3. Confirm the restore scope included capability and billing tables.

## F. Explicit exclusions
- No new features, no scope expansion, no work belonging to a later stage, no edits to documentation under `DOCS_ROOT`.

## G. Constraints to re-verify
- **Migrations are forward-compatible.** Every migration must work with the previous application version still running (Expand/Contract). No automatic down-migration is assumed anywhere; a broken migration is fixed forward (§26, ADR-016).
- **Secrets.** All secrets live in the per-environment secrets service, never in frontend-reachable environment variables, never in logs, and never shared across environments (§8.2, §26, Runbook §32.1).

## H. Required checks
- Document and evidence review; CI check run.

## I. Pass criteria
- One successful documented restore drill within RPO/RTO targets; all three rollback paths demonstrated on Staging (Roadmap M13 DoD).

## J. Required completion report (milestone completion report)
Produce a table with one row per requirement in the stage's coverage table (requirement, source, prompt ID, verification actually performed, evidence such as command output/query result/test name, status). Use exactly these statuses: `PASS` (all required scope and exit criteria satisfied, supported by evidence), `FAIL` (required implementation or verification incomplete or failing), `BLOCKED` (an authoritative decision or prerequisite is missing; cite the Decision Register entry). Then give the overall stage status. Do not declare `PASS` while any required item is incomplete unless the sources explicitly allow it to remain unresolved.

## K. Stop conditions
Stop and report if verification would require an undocumented decision, an unauthorized security exception, or a change of scope. Never infer a pass from the existence of files.

## Execution boundary
Execute only M13-G. A new stage must not begin until this gate passes and the owner authorizes it. After the report, stop.
````
