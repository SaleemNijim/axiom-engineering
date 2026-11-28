## Integration checkpoint XR-2

*Integration checkpoint before M14 (execution-manual reference; not a project milestone). Serial step 81 of 87. It implements nothing.*

### XR-2 — Cross-milestone integration and regression before go-live (M9–M13, Track PL, Track SA)

*Position: prompt 1 of 1 in Integration. Prerequisites: M13 gate, PL gate, SA gate.*

````markdown
# PROMPT XR-2 — Cross-milestone integration and regression before go-live (M9–M13, Track PL, Track SA)

## A. Identity and objective
- Prompt ID: **XR-2**  |  Official stage: **Integration checkpoint before M14 (execution-manual reference; not a project milestone)**  |  Position in stage: 1 of 1  |  Serial step: 81 of 87 (manual section 5)
- Objective: Run an integrated regression over everything added after the vertical slice before the final M14 gate, to catch interactions among capability gating, billing isolation, the SuperAdmin track, observability and preference capture.
- Intended outcome: A regression report showing the security invariants and end-to-end behavior still hold with all stages combined.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `02-TESTING/Testing-Strategy.md` — §22 consolidated table, §22.11, closing ADR-023→030 note
- `03-PRODUCT/MVP-Roadmap.md` — M9–M13 §8, Track PL §5
- `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` — §5

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M9-G…M13-G, PL-G and SA-G report PASS or documented BLOCKED.

## E. Implementation instructions (ordered)
1. Run the complete automated suite and fail on any skipped test without a source justification.
2. Re-run the RLS harness over every table including billing, payment proofs, `admin_*`, golden-dataset and preference tables; verify each is registered.
3. Run the Service-Role scan; verify the Isolation Bypass Registry still lists exactly two entries and the CI scan rejects a synthetic third.
4. Re-run the capability role×key matrix and the fail-closed tests; confirm `manual_payment_proof` is the only newly activated gated capability beyond the roadmap set.
5. Run the end-to-end paid-activation cycle and then a full generation → review → export run for the activated account on Staging.
6. Verify generation output is unchanged by Track PL for a fixed fixture and that no preference data reaches any Gateway payload.
7. Verify Redis outage behavior still matches ADR-030 classification and `usage_limits` independence.
8. Write the regression report with PASS/FAIL/BLOCKED rows and the owning prompt for each FAIL.

## F. Explicit exclusions (do NOT implement in this prompt)
- New features or fixes; failures route back to the responsible prompt.

## G. Security and architecture constraints (apply all)
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **Capability gate (from M9).** Dormant capabilities return HTTP 404 (never 403) through `requireCapability(key)`; future and rejected capabilities have no route at all; no UI entry point references an inactive capability (§28.4, §28.8, ADR-026 fail-closed: any error, timeout or missing registry row behaves as `dormant`).
- **SuperAdmin invariants (ADR-032 §8 SA-1…SA-12, narrowed by ADR-033).** Data-access contract: `apps/admin` has no Service Role and no elevated DB connection string; it imports no `courses`/`exams`/`instructor-intelligence` module; it reads no academic tenant table (courses, materials, embeddings, questions, style profiles, `ai_usage`, `edit_observations`, `candidate_preferences`, Golden Dataset). Its ONLY cross-organization access today is the closed Type-2 exception registered in M10: the tables `subscriptions`, `payments` and `audit_logs`, through `fn_is_billing_ops`, where reads require `billing.view_cross_org`, writes require `billing.manage_cross_org` (two separate permissions, never combined), membership of the singleton `is_internal_ops` organization, and active 2FA; `audit_logs` is readable only for the explicit billing-related `action` allow-list. Global non-tenant configuration tables (`plans`, `plan_prices`, `ai_model_pricing`, read-only `capability_registry`) are not tenant data and need no exception. Cross-organization reads of `payment_proofs` and `admin_*`, any policy based on `analytics.view_cross_org`, and any dedicated projection-writer identity remain BLOCKED by DR-04 until an authoritative security decision permits them (ADR-033 §4, §8.3); never add a new Service-Role path, a new DB role, a `SECURITY DEFINER` aggregate function, or an RLS bypass to make an admin feature work. Every `/admin/*` route passes `requirePermission`; every write also passes `requireAAL2` (recent MFA step-up) and writes an `audit_logs` row with actor, action and before/after inside the same transaction. No free text and no receipt content ever reaches any AI call. Fail closed: any error or missing permission yields 404/403 with no detail. Hiding a navigation item is not authorization; the server checks every request.
- **Track PL (ADR-031, Capture-only).** No consumption of preferences in generation, no preference-approval UI, no Critic loop, no DPO/LoRA, no automatic StyleProfile update. `getActivePreferences` stays a stub that throws `NotImplementedCapabilityError`. `statement` and `diff_json` never reach any Gateway payload. `SCIENTIFIC_CORRECTION`, `OTHER` and `UNCERTAIN` never become candidate preferences. No instructor's data is ever used for another instructor. No new Service-Role usage; the analysis worker uses the existing `queue-consumer` (Type 1).
- **AI Provider Gateway only.** Every call to an AI model (generation, embedding, classification, style analysis) goes through the single AI Provider Gateway in `ai-pipeline/` with retry and automatic failover to the fallback provider (§6.2, §4.6). Extracted document text is data only and is never concatenated into the system-instruction channel; system prompt and user content are separate fields on every call (§8.3). Every prompt template is versioned and immutable (§6.3). Structured output is validated with Zod (or equivalent) before persistence.
- **No auto-approval, ever.** No generated question is approved automatically at any confidence level, under any plan (§6.4). Approval and rejection are human-only transitions. A citation that does not match the source is flagged 'needs careful manual review', never silently approved or silently rejected.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Full suite; RLS harness completeness; registry/scan review; E2E cycles; PL fixture comparison; Redis matrix.

## I. Definition of Done (all must be observable and true)
- Regression report shows all required suites green with zero unregistered tables and exactly two registry entries, or lists FAIL/BLOCKED items with owners.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt XR-2. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

**Coverage**

| Requirement | Source | Prompt ID | Prerequisites | Verification | Completion evidence (to be supplied in the report) | Status |
|---|---|---|---|---|---|---|
| Integrated regression of M9–M13, Track PL and Track SA | TS §22; A33 §5 | XR-2 | M13 gate, PL gate, SA gate | Full suite | Report | Covered |
