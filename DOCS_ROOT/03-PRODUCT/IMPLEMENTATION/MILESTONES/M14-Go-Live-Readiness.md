## M14 — Go-Live Readiness

**Objective.** Final integrated gate — nothing skipped, nothing relying on memory of 'it should work' (Roadmap M14; Runbook §32.10). No new code.

**Dependencies.** Prerequisites: M0–M13, Track PL, Track SA, all complete. Enables: onboarding of any paying customer (only after the Go-Live Gate is green).

**Prompts of this stage** (serial steps in section 5.1): `M14-P1` (step 82), `M14-P2` (step 83), `M14-P3` (step 84), `M14-P4` (step 85), `M14-P5` (step 86), `M14-G` (step 87).

### Requirements-to-prompts coverage (M14)

| Requirement | Source | Prompt ID | Prerequisites | Verification | Completion evidence (to be supplied in the report) | Status |
|---|---|---|---|---|---|---|
| Run the full consolidated test table end to end on Staging | RM M14 §8 | M14-P1 | M13 gate, PL gate, SA gate | Evidence table | GO-LIVE-EVIDENCE.md | Covered |
| Full CI gate green (incl. both registry exceptions; Chaos deferred) | RM M14 §7 | M14-P1 | M13 gate, PL gate, SA gate | CI run | CI log | Covered |
| Webhook tests | RM M14 §7 | M14-P1 | M13 gate, PL gate, SA gate | — | — | BLOCKED/N-A: DR-09 |
| Blocker-closure tests (§36) | RM M14 §2; TS closing note | M14-P1 | M13 gate, PL gate, SA gate | Ten-category run | Evidence rows | Covered; authoritative list BLOCKED: DR-10 |
| §22.11 suite on Staging; isolation of preference tables; registry unchanged | RM M14 §8 | M14-P2 | M14-P1, PL gate | Suite run | Evidence rows | Covered |
| Onboarding flow executed once on Staging with the real professor | RM M14 §8; RB §32.6 | M14-P3 | M14-P1, M14-P2 | Session record | Evidence | Covered (human step) |
| [SA hook] Break-glass procedure before M14 | A32 §12 O7 | M14-P4 | M14-P1, SA gate; owner resolutions DR-06, DR-07 | Drill | Evidence | BLOCKED until DR-07 |
| [SA hook] Payment configuration values fixed before real payments | A33 §6 | M14-P4 | M14-P1, SA gate; owner resolutions DR-06, DR-07 | Config check | Config listing | BLOCKED until DR-06 |
| [SA hook] End-to-end paid-activation cycle and 24h alert drill | A32 §11 M14; A33 §5 | M14-P4 | M14-P1, SA gate; owner resolutions DR-06, DR-07 | Cycle + drill | Evidence | Covered (depends on SA track) |
| First real professor completes full flow on Production; Go-Live Gate green | RM M14 §10; RB §32.10 | M14-P5 | M14-P1…M14-P4 all green; owner authorization | Production run | Evidence + table | Covered (human step; depends on all prior gates) |

### M14-P1 — Full consolidated test table and CI gate on Staging

*Position: prompt 1 of 5 in M14. Prerequisites: M13 gate, PL gate, SA gate.*

````markdown
# PROMPT M14-P1 — Full consolidated test table and CI gate on Staging

## A. Identity and objective
- Prompt ID: **M14-P1**  |  Official stage: **M14 — Go-Live Readiness**  |  Position in stage: 1 of 5  |  Serial step: 82 of 87 (manual section 5)
- Objective: Run the entire consolidated test table of the Testing Strategy and the full CI gate end to end on Staging, with evidence per test row.
- Intended outcome: A signed evidence table: every row of Testing Strategy §22 (and the ADR-023→030 blocker-closure tests) green on Staging or explicitly BLOCKED with a DR reference.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M14 §2, §7, §8
- `02-TESTING/Testing-Strategy.md` — §22 consolidated table (all rows), §22.1–§22.11, ADR-017…ADR-022, closing ADR-023→030 note
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.10 Go-Live Gate

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- All milestone gates and the Track PL and Track SA gates report PASS or documented BLOCKED.

## E. Implementation instructions (ordered)
1. Create `docs/ops/GO-LIVE-EVIDENCE.md` with one row per Testing Strategy test category and per Runbook §32.10 gate item; run each on Staging and record command, result and artifact.
2. CI gate must be fully green: RLS Tests, Capability Gate Tests, Capability Absence Check, Service-Role scan (both registry exceptions), Idempotency conflict tests, Payment/Manual-Activation/Subscription-Lifecycle tests, Golden Dataset validity tests, AI/Prompt/Instructor-Profile regression suites. Chaos Engineering stays explicitly deferred (do not add it).
3. Webhook tests: DR-09 is open. Check `DOCS_ROOT/_meta/OWNER-DECISIONS.md`; if the owner resolved it as 'build a dormant handler and tests', verify them; if resolved as 'not applicable until activation', record not-applicable with the resolution reference; with no resolution record BLOCKED: DR-09.
4. Blocker-closure tests: DR-10 is open (roadmap says eight tests from §36; the Testing Strategy lists ten categories). Run **all ten** listed categories (singleton internal org; separation of the two billing permissions; Ops 2FA; closed two-exception registry; stored StyleProfile injection; fail-closed capability gate; manual-billing uniqueness; StyleProfile version pinning; Golden Dataset specialty scoping; Redis failure behavior) and report which belong to the owner's authoritative eight.
5. Run every dashboard, backup drill and rollback path from M12/M13 one final time in sequence and record evidence.
6. Do not mark any row PASS without a recorded result.

## F. Explicit exclusions (do NOT implement in this prompt)
- New code or features; failures are reported, not fixed.
- Production actions.

## G. Security and architecture constraints (apply all)
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **Capability gate (from M9).** Dormant capabilities return HTTP 404 (never 403) through `requireCapability(key)`; future and rejected capabilities have no route at all; no UI entry point references an inactive capability (§28.4, §28.8, ADR-026 fail-closed: any error, timeout or missing registry row behaves as `dormant`).
- **Idempotency and reliability.** Every POST that creates a resource or deducts credit requires an `Idempotency-Key` header (UUID); the first result is stored for 24 hours in `idempotency_keys` together with `request_hash`; the same key with a different body returns 422 `Idempotency-Key Conflict`, and the same key with the same body returns the stored result without re-execution (§4.7, ADR-018). Job creation uses the Outbox pattern (`outbox_events` inserted in the same transaction as the business row, relayed by pg_cron) so that no job is silently lost (Sequence-Diagrams §16.1).
- **AI Provider Gateway only.** Every call to an AI model (generation, embedding, classification, style analysis) goes through the single AI Provider Gateway in `ai-pipeline/` with retry and automatic failover to the fallback provider (§6.2, §4.6). Extracted document text is data only and is never concatenated into the system-instruction channel; system prompt and user content are separate fields on every call (§8.3). Every prompt template is versioned and immutable (§6.3). Structured output is validated with Zod (or equivalent) before persistence.
- **No auto-approval, ever.** No generated question is approved automatically at any confidence level, under any plan (§6.4). Approval and rejection are human-only transitions. A citation that does not match the source is flagged 'needs careful manual review', never silently approved or silently rejected.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Every consolidated-table row executed on Staging with recorded evidence.
- Final-sequence verification of dashboards, backup drill record and rollback paths.

## I. Definition of Done (all must be observable and true)
- `GO-LIVE-EVIDENCE.md` shows every row PASS, or BLOCKED with a Decision Register reference; no row is marked PASS without evidence.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M14-P1. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M14-P2 — Preference Learning §22.11 suite and isolation verification

*Position: prompt 2 of 5 in M14. Prerequisites: M14-P1, PL gate.*

````markdown
# PROMPT M14-P2 — Preference Learning §22.11 suite and isolation verification

## A. Identity and objective
- Prompt ID: **M14-P2**  |  Official stage: **M14 — Go-Live Readiness (ADR-031 verification)**  |  Position in stage: 2 of 5  |  Serial step: 83 of 87 (manual section 5)
- Objective: Run the §22.11 suite on Staging and confirm no preference-learning table is reachable cross-tenant and the isolation registry is unchanged.
- Intended outcome: Recorded evidence for the Preference Learning tests and the isolation invariants.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M14 §8 [ADR-031] bullet
- `02-TESTING/Testing-Strategy.md` — §22.11
- `00-CORE/Engineering-Document-v5.md` — §38.8, §38.10

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- PL gate passed or documented BLOCKED.

## E. Implementation instructions (ordered)
1. Run the full §22.11 suite on Staging.
2. Confirm `edit_observations` and `candidate_preferences` are not readable across tenants (RLS tests) and not readable by any billing-ops session.
3. Confirm the Service-Role scan still permits only the `queue-consumer` exception and that cross-org billing is the separate RLS-policy exception registered in the Isolation Bypass Registry (exactly two entries).
4. Record results in `GO-LIVE-EVIDENCE.md`.

## F. Explicit exclusions (do NOT implement in this prompt)
- Any change to preference code.

## G. Security and architecture constraints (apply all)
- **Track PL (ADR-031, Capture-only).** No consumption of preferences in generation, no preference-approval UI, no Critic loop, no DPO/LoRA, no automatic StyleProfile update. `getActivePreferences` stays a stub that throws `NotImplementedCapabilityError`. `statement` and `diff_json` never reach any Gateway payload. `SCIENTIFIC_CORRECTION`, `OTHER` and `UNCERTAIN` never become candidate preferences. No instructor's data is ever used for another instructor. No new Service-Role usage; the analysis worker uses the existing `queue-consumer` (Type 1).
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- §22.11 suite; RLS tests on preference tables; Service-Role scan; registry review.

## I. Definition of Done (all must be observable and true)
- §22.11 suite is green on Staging; no cross-tenant reach; registry still exactly two entries.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M14-P2. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M14-P3 — Staging onboarding flow with the first collaborating professor

*Position: prompt 3 of 5 in M14. Prerequisites: M14-P1, M14-P2.*

````markdown
# PROMPT M14-P3 — Staging onboarding flow with the first collaborating professor

## A. Identity and objective
- Prompt ID: **M14-P3**  |  Official stage: **M14 — Go-Live Readiness**  |  Position in stage: 3 of 5  |  Serial step: 84 of 87 (manual section 5)
- Objective: Execute the full onboarding flow once on Staging with the real collaborating professor and a small real exam (Runbook §32.6).
- Intended outcome: A recorded run-through: sign-up → course → upload → style profile → generation → review → export, with defects logged.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M14 §8
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.6 steps and gate, §32.5

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M14-P1/P2 complete; the professor has agreed to participate; consent for the use of their material is recorded by the owner.

## E. Implementation instructions (ordered)
1. Prepare a small real exam scope with the professor; the owner conducts the session; you provide the checklist and capture evidence.
2. Walk the whole flow on Staging and record timestamps, screenshots and logs; list defects with the prompt responsible.
3. Verify the generation limit (reserve/confirm) and usage figures after the run.
4. Record whether the flow completed and what remains.

## F. Explicit exclusions (do NOT implement in this prompt)
- Production actions.
- Billing of the professor.

## G. Security and architecture constraints (apply all)
- **No auto-approval, ever.** No generated question is approved automatically at any confidence level, under any plan (§6.4). Approval and rejection are human-only transitions. A citation that does not match the source is flagged 'needs careful manual review', never silently approved or silently rejected.
- **MVP scope.** Only the Personal Plan is active (Engineering Document §28). Dormant, future and rejected capabilities get at most the schema/interface scaffolding the roadmap names for the current milestone, never a working feature. The Question Marketplace is *rejected*: no table, route, module or UI, not even scaffolding. There are no students in the system (§15.1).
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Full flow completed once on Staging with evidence.

## I. Definition of Done (all must be observable and true)
- The full onboarding flow completes on Staging with real content and evidence is recorded; defects (if any) are routed to responsible prompts.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.
- If the professor cannot take part, report BLOCKED; do not simulate the human step.

## Execution boundary
Execute only prompt M14-P3. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M14-P4 — Pre-production readiness: break-glass procedure, payment configuration and alert drill

*Position: prompt 4 of 5 in M14. Prerequisites: M14-P1, SA gate; owner resolutions DR-06, DR-07.*

````markdown
# PROMPT M14-P4 — Pre-production readiness: break-glass procedure, payment configuration and alert drill

## A. Identity and objective
- Prompt ID: **M14-P4**  |  Official stage: **M14 — Go-Live Readiness (ADR-032/033 operational conditions)**  |  Position in stage: 4 of 5  |  Serial step: 85 of 87 (manual section 5)
- Objective: Verify the operational conditions that ADR-032/033 attach to go-live: break-glass procedure, fixed payment configuration, alert delivery and a drilled end-to-end paid-activation cycle.
- Intended outcome: Evidence that each precondition exists or an explicit BLOCKED status naming the owner decision.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — §12 O7 (break-glass before M14), §11 M14 hook
- `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` — §6 (values required before real payments), §5 acceptance
- `04-DESIGN/SuperAdmin-Panel-Spec.md` — §4.2–4.3 receipt queue and review, §5 professor payment journey

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- DR-06 and DR-07 resolutions recorded in `DOCS_ROOT/_meta/OWNER-DECISIONS.md`; if blank, the corresponding items are BLOCKED and Production real payments stay blocked.

## E. Implementation instructions (ordered)
1. Confirm the documented break-glass recovery procedure for the single-owner Ops account exists and has been tested on Staging (DR-07). Do not write the procedure yourself if it is undefined.
2. Confirm the payment configuration values of ADR-033 §6 exist in the approved config/versioned seeds: payment methods/currencies and instructions, plan price versions, receipt limits and retention, attempt limit, time zone, manual FX procedure, alert destination (DR-06).
3. Run the full cycle on Staging with a test professor and the Ops account: register → submit proof → Ops approves → first generation succeeds; also reject → resubmit.
4. Run the 24-hour unreviewed-receipt alert drill and confirm delivery to the owner-configured destination.
5. Verify no capability the sources keep dormant is active (electronic gateway returns 404).

## F. Explicit exclusions (do NOT implement in this prompt)
- Inventing config values or the break-glass procedure.
- Production real payments until all DR-06/DR-07 items are resolved.

## G. Security and architecture constraints (apply all)
- **SuperAdmin invariants (ADR-032 §8 SA-1…SA-12, narrowed by ADR-033).** Data-access contract: `apps/admin` has no Service Role and no elevated DB connection string; it imports no `courses`/`exams`/`instructor-intelligence` module; it reads no academic tenant table (courses, materials, embeddings, questions, style profiles, `ai_usage`, `edit_observations`, `candidate_preferences`, Golden Dataset). Its ONLY cross-organization access today is the closed Type-2 exception registered in M10: the tables `subscriptions`, `payments` and `audit_logs`, through `fn_is_billing_ops`, where reads require `billing.view_cross_org`, writes require `billing.manage_cross_org` (two separate permissions, never combined), membership of the singleton `is_internal_ops` organization, and active 2FA; `audit_logs` is readable only for the explicit billing-related `action` allow-list. Global non-tenant configuration tables (`plans`, `plan_prices`, `ai_model_pricing`, read-only `capability_registry`) are not tenant data and need no exception. Cross-organization reads of `payment_proofs` and `admin_*`, any policy based on `analytics.view_cross_org`, and any dedicated projection-writer identity remain BLOCKED by DR-04 until an authoritative security decision permits them (ADR-033 §4, §8.3); never add a new Service-Role path, a new DB role, a `SECURITY DEFINER` aggregate function, or an RLS bypass to make an admin feature work. Every `/admin/*` route passes `requirePermission`; every write also passes `requireAAL2` (recent MFA step-up) and writes an `audit_logs` row with actor, action and before/after inside the same transaction. No free text and no receipt content ever reaches any AI call. Fail closed: any error or missing permission yields 404/403 with no detail. Hiding a navigation item is not authorization; the server checks every request.
- **ADR-033 scope limit.** The MVP admin surface is exactly: overview, payment-proof queue and review, subscriptions/payments (limited commands), recorded-AI-cost totals, and a billing-only audit view. Out of scope: plan/price/limit editing UI, expenses, provider invoices, 'net profit', team management, organization directory, funnel/retention, CSV export, advanced cost explorer, capabilities screen, operational health screen, electronic payment gateway, automatic refunds, OCR/LLM on receipts, impersonation. The UI must never use the phrase 'net profit'; the three permitted figures are 'Confirmed cash revenue', 'Recorded AI cost', and 'Revenue after recorded AI cost' with the fixed note that the last one does not deduct fixed expenses, fees, taxes or unrecorded adjustments.
- **Capability gate (from M9).** Dormant capabilities return HTTP 404 (never 403) through `requireCapability(key)`; future and rejected capabilities have no route at all; no UI entry point references an inactive capability (§28.4, §28.8, ADR-026 fail-closed: any error, timeout or missing registry row behaves as `dormant`).
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Break-glass drill (when procedure exists); config presence check; paid-activation cycle; reject-resubmit cycle; alert drill.

## I. Definition of Done (all must be observable and true)
- Each ADR-032/033 precondition has evidence, or is BLOCKED with the owner decision named.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M14-P4. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M14-P5 — Production first-professor run and final Go-Live Gate

*Position: prompt 5 of 5 in M14. Prerequisites: M14-P1…M14-P4 all green; owner authorization.*

````markdown
# PROMPT M14-P5 — Production first-professor run and final Go-Live Gate

## A. Identity and objective
- Prompt ID: **M14-P5**  |  Official stage: **M14 — Go-Live Readiness**  |  Position in stage: 5 of 5  |  Serial step: 86 of 87 (manual section 5)
- Objective: Execute the Production onboarding with the real collaborating professor and record the final Go-Live Gate table (Runbook §32.10).
- Intended outcome: The real first professor completes upload → style profile → generation → review → export once on Production with a small real exam; the Go-Live Gate table is complete.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M14 §8, §10
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.6 (first course/full path on Production with a small real exam), §32.7, §32.10

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- All previous M14 prompts report PASS; the owner explicitly authorizes the Production run in writing; Production secrets, backups and monitoring verified (M12/M13).
- No additional paying customer is onboarded before this gate is fully green.

## E. Implementation instructions (ordered)
1. Confirm the owner's written authorization and that Production data starts empty except for the documented seeds (Runbook §32.3).
2. Walk the real professor through the full flow on Production; capture evidence and observe dashboards and alerts live.
3. Run the non-destructive checks of Runbook §32.7 on Production (health check per container, the three dashboards showing data or zero, a test exception reaching Sentry); fault-injection checks (invalid provider key failover, synthetic error-rate spike) are performed on Staging only and must not be injected into Production.
4. Complete the Go-Live Gate table (§32.10): each row PASS/FAIL/BLOCKED with evidence.
5. If any row is not green, do not declare go-live; list the blockers.

## F. Explicit exclusions (do NOT implement in this prompt)
- Onboarding any paying customer.
- Any code change during the run.

## G. Security and architecture constraints (apply all)
- **Secrets.** All secrets live in the per-environment secrets service, never in frontend-reachable environment variables, never in logs, and never shared across environments (§8.2, §26, Runbook §32.1).
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **No auto-approval, ever.** No generated question is approved automatically at any confidence level, under any plan (§6.4). Approval and rejection are human-only transitions. A citation that does not match the source is flagged 'needs careful manual review', never silently approved or silently rejected.
- **MVP scope.** Only the Personal Plan is active (Engineering Document §28). Dormant, future and rejected capabilities get at most the schema/interface scaffolding the roadmap names for the current milestone, never a working feature. The Question Marketplace is *rejected*: no table, route, module or UI, not even scaffolding. There are no students in the system (§15.1).
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Production flow completed once; smoke checks; Go-Live Gate table.

## I. Definition of Done (all must be observable and true)
- The full Go-Live Gate table (§32.10) is green; the real first professor has completed upload → style profile → generation → review → export on Production with a small real exam.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.
- If any gate row is red or the owner has not authorized, stop; do not proceed to Production.

## Execution boundary
Execute only prompt M14-P5. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M14-G — M14 final MVP acceptance gate

````markdown
# PROMPT M14-G — M14 final MVP acceptance gate

## A. Identity and objective
- Prompt ID: **M14-G**  |  Stage: **M14 — Go-Live Readiness (final MVP acceptance)** exit gate  |  Serial step: 87 of 87 (manual section 5)
- Objective: verify, against the complete source-defined scope, that M14 — Go-Live Readiness (final MVP acceptance) is finished, integrated and safe. This is a verification-only prompt.

## B. Role and boundaries
You are the verifier. Do **not** implement features and do not fix defects here; a defect makes the affected requirement `FAIL` and names the prompt that must be re-run. You may run tests, queries and scans and add verification-only test files if a required test is missing from the repository. Do not weaken, skip or delete any test.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

- `03-PRODUCT/MVP-Roadmap.md` — M14 §10
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.10
- `02-TESTING/Testing-Strategy.md` — §22
- `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` — §5

## D. Preconditions
- M14-P1…M14-P5 report DoD PASS or documented BLOCKED.

## E. Verification procedure (ordered)
1. Re-verify `GO-LIVE-EVIDENCE.md`: every row has evidence; count PASS/FAIL/BLOCKED.
2. Confirm the Isolation Bypass Registry holds exactly two entries and all scans pass.
3. Confirm every Decision Register item's status; list any that block real payments or go-live.
4. Confirm no dormant/future/rejected capability is reachable and no scope expansion occurred (compare against the Roadmap 'Explicitly Out of Scope').
5. Confirm Production first-professor evidence exists.
6. Issue the final MVP acceptance verdict: PASS only if every requirement in the global coverage audit is PASS; otherwise FAIL/BLOCKED with the exact list.

## F. Explicit exclusions
- No new features, no scope expansion, no work belonging to a later stage, no edits to documentation under `DOCS_ROOT`.

## G. Constraints to re-verify
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Capability gate (from M9).** Dormant capabilities return HTTP 404 (never 403) through `requireCapability(key)`; future and rejected capabilities have no route at all; no UI entry point references an inactive capability (§28.4, §28.8, ADR-026 fail-closed: any error, timeout or missing registry row behaves as `dormant`).
- **MVP scope.** Only the Personal Plan is active (Engineering Document §28). Dormant, future and rejected capabilities get at most the schema/interface scaffolding the roadmap names for the current milestone, never a working feature. The Question Marketplace is *rejected*: no table, route, module or UI, not even scaffolding. There are no students in the system (§15.1).
- **ADR-033 scope limit.** The MVP admin surface is exactly: overview, payment-proof queue and review, subscriptions/payments (limited commands), recorded-AI-cost totals, and a billing-only audit view. Out of scope: plan/price/limit editing UI, expenses, provider invoices, 'net profit', team management, organization directory, funnel/retention, CSV export, advanced cost explorer, capabilities screen, operational health screen, electronic payment gateway, automatic refunds, OCR/LLM on receipts, impersonation. The UI must never use the phrase 'net profit'; the three permitted figures are 'Confirmed cash revenue', 'Recorded AI cost', and 'Revenue after recorded AI cost' with the fixed note that the last one does not deduct fixed expenses, fees, taxes or unrecorded adjustments.

## H. Required checks
- Evidence audit, registry/scan review, decision-register review, scope comparison.

## I. Pass criteria
- The full Go-Live Gate table is green; the real first professor has completed the flow on Production; no additional paying customer is onboarded before this (Roadmap M14 DoD).

## J. Required completion report (milestone completion report)
Produce a table with one row per requirement in the stage's coverage table (requirement, source, prompt ID, verification actually performed, evidence such as command output/query result/test name, status). Use exactly these statuses: `PASS` (all required scope and exit criteria satisfied, supported by evidence), `FAIL` (required implementation or verification incomplete or failing), `BLOCKED` (an authoritative decision or prerequisite is missing; cite the Decision Register entry). Then give the overall stage status. Do not declare `PASS` while any required item is incomplete unless the sources explicitly allow it to remain unresolved.

## K. Stop conditions
Stop and report if verification would require an undocumented decision, an unauthorized security exception, or a change of scope. Never infer a pass from the existence of files.

## Execution boundary
Execute only M14-G. A new stage must not begin until this gate passes and the owner authorizes it. After the report, stop.
````
