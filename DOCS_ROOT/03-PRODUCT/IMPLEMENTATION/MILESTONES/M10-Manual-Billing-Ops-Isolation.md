## M10 — Manual Billing (§16.6b) & Ops Isolation

**Objective.** Activate the only payment path live at MVP — manual institutional invoicing — with the reduced-privilege Ops access model and a closed registry of exactly two bypass entries (Roadmap M10; §16.6b). **Admin boundary:** M10 owns the manual-invoice billing routes with their `requirePermission`/2FA guard and the FIRST admin screens (create and confirm a manual subscription) inside the single `apps/admin` application created in M0-P2 (ADR-032 D1; ADR-032 §7 calls these routes 'existing from M10'). Track SA later extends that same application and refactors these guards into the shared admin guard layer; it never creates a second admin application or a second subscription/payment screen.

**Dependencies.** Prerequisites: M2, M9. Enables: Track SA, M12, M13, M14.

**Prompts of this stage** (serial steps in section 5.1): `M10-P1` (step 53), `M10-P2` (step 54), `M10-P3` (step 55), `M10-P4` (step 56), `M10-G` (step 57).

### Requirements-to-prompts coverage (M10)

| Requirement | Source | Prompt ID | Prerequisites | Verification | Completion evidence (to be supplied in the report) | Status |
|---|---|---|---|---|---|---|
| subscriptions/payments + ADR-020 statuses + RLS | RM M10 §3; TS §22.6 | M10-P1 | M9 gate passed | RLS + matrix tests | Test output | Covered |
| Unique partial indexes (organization_id, invoice_ref) and one live subscription per organization | RM M10 §3, §8 | M10-P1 | M9 gate passed | Concurrency tests | Test output | Covered by Roadmap M10 and pre-freeze rules reflected in current sources (R-02) |
| is_internal_ops singleton; two separate permissions; DB trigger rejecting non-ops grants | RM M10 §3, §8 | M10-P1 | M9 gate passed | Trigger tests | Test output | Covered by current source set and closed pre-freeze decisions (R-02) |
| 14-day grace past_due→suspended via pg_cron + SubscriptionSuspended | TS ADR-020, §22.6 | M10-P1 | M9 gate passed | Synthetic-date tests | Test output | Covered |
| fn_is_billing_ops Type-2 RLS on subscriptions/payments/audit_logs; audit_logs billing-action filter | RM M10 §3, §8 | M10-P2 | M10-P1; DR-01 and DR-04 awareness | RLS tests | Test output | Covered (current ADR-024 rules are source-backed: R-02) |
| Registry exactly two entries; dual code review on RLS PRs | RM M10 §7, §10 | M10-P2 | M10-P1; DR-01 and DR-04 awareness | Document + CI | File + CI log | Covered |
| POST /admin/subscriptions and PATCH /admin/payments/{id} per §16.6b with atomic activation + audit | RM M10 §4; SQ §16.6b | M10-P3 | M10-P1, M10-P2, M2-P2, M9-P1 | API + atomicity tests | Test output | Covered |
| 2FA enforced for every ops-org membership; 403 before business logic | RM M10 §7, §8 | M10-P3 | M10-P1, M10-P2, M2-P2, M9-P1 | Test | Test output | Covered |
| No Service Role in /admin/* (CI) | RM M10 §7 | M10-P3 | M10-P1, M10-P2, M2-P2, M9-P1 | CI scan | CI log | Covered |
| 24-hour pending reconciliation alert | TS §22.1 | M10-P3 | M10-P1, M10-P2, M2-P2, M9-P1 | Synthetic-date test | Test output | Covered |
| Internal admin panel (separate from professor app) for manual subscriptions | RM M10 §5 | M10-P4 | M10-P3 | E2E | Test output | Covered |

### M10-P1 — Billing tables, uniqueness indexes, lifecycle matrix and ops-organization constraints

*Position: prompt 1 of 4 in M10. Prerequisites: M9 gate passed.*

````markdown
# PROMPT M10-P1 — Billing tables, uniqueness indexes, lifecycle matrix and ops-organization constraints

## A. Identity and objective
- Prompt ID: **M10-P1**  |  Official stage: **M10 — Manual Billing (§16.6b) & Ops Isolation**  |  Position in stage: 1 of 4  |  Serial step: 53 of 87 (manual section 5)
- Objective: Create `subscriptions` and `payments` with the ADR-020 lifecycle and ADR-027 unique indexes, activate the `is_internal_ops` singleton, create the two separate billing permissions with the DB trigger that rejects grants to non-ops organizations, and add the pg_cron grace-period job.
- Intended outcome: Billing schema with database-level duplicate protection; Ops permissions structurally tied to the single internal-ops organization; lifecycle matrix enforced by the Subscription aggregate; past_due → suspended after the configured grace period.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M10 §3, §7, §8, §10
- `02-TESTING/Testing-Strategy.md` — §22.6 (state machine and transition matrix), ADR-020 (14-day grace via pg_cron, `plans.config`), §22.2 (Manual Activation tests), ADR-021
- `00-CORE/Engineering-Document-v5.md` — §14.2 (Subscription owned by Organization), §14.4 (+ `pending_payment`), §17 (`SubscriptionActivated` 5 retries; `SubscriptionSuspended` per ADR-020), §5.2
- `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — §4.2 (`payments` extensions: source, currency, amount, amount_usd, fx_rate_to_usd, fees_usd, proof_id; states `proof_submitted`, `rejected`; `subscriptions.source`, `current_period_end`) — these columns arrive in the SA track, not here

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M9 gate passed; DR-01 acknowledged: ADR-023/027 texts are absent, so only the roadmap's restatements are used.

## E. Implementation instructions (ordered)
1. `subscriptions` and `payments` with RLS: statuses exactly as in the ADR-020 lifecycle matrix of TS §22.6 (`pending_payment`, `active`, `past_due`, `suspended`, `cancelled`; add a `trial` state only if ED §14.4 defines it for the MVP), and `payments` with `invoice_ref` and status values per ADR-020 including `invoiced` and `confirmed`. Subscription is owned by Organization.
2. Unique partial indexes (ADR-027): `UNIQUE (organization_id, invoice_ref)` and `UNIQUE (organization_id) WHERE status <> 'cancelled'` — the constraint is the arbiter, not application logic.
3. Activate `organizations.is_internal_ops` (singleton; the partial unique index exists from M1). Create the two **separate** permissions `billing.view_cross_org` and `billing.manage_cross_org` (never combined) in the catalog and a database trigger that rejects granting either to any membership of a non-ops organization (§36.1 as restated by the roadmap).
4. Implement the Subscription aggregate with the valid-transition matrix of TS §22.6: invalid transitions → 409; `cancelled` is terminal; duplicate activation of an `active` subscription is rejected; a payment-succeeded on a cancelled subscription is rejected with an operational alert, never silently re-activated.
5. pg_cron job moving `past_due` → `suspended` after `plans.config.grace_period_days` (14), publishing `SubscriptionSuspended` (3 attempts); test with synthetic dates (13 days: no change; 15 days: transition).
6. Do NOT implement the electronic gateway or any webhook handler (DR-09; the capability stays dormant behind the M9 gate); the `PaymentProvider` remains an unimplemented interface.

## F. Explicit exclusions (do NOT implement in this prompt)
- Type 2 RLS exception (M10-P2).
- Admin endpoints and UI (M10-P3/P4).
- Payment-proof tables/columns (SA track).
- Electronic gateway.

## G. Security and architecture constraints (apply all)
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Migrations are forward-compatible.** Every migration must work with the previous application version still running (Expand/Contract). No automatic down-migration is assumed anywhere; a broken migration is fixed forward (§26, ADR-016).
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **Capability gate (from M9).** Dormant capabilities return HTTP 404 (never 403) through `requireCapability(key)`; future and rejected capabilities have no route at all; no UI entry point references an inactive capability (§28.4, §28.8, ADR-026 fail-closed: any error, timeout or missing registry row behaves as `dormant`).
- **MVP scope.** Only the Personal Plan is active (Engineering Document §28). Dormant, future and rejected capabilities get at most the schema/interface scaffolding the roadmap names for the current milestone, never a working feature. The Question Marketplace is *rejected*: no table, route, module or UI, not even scaffolding. There are no students in the system (§15.1).
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Duplicate `invoice_ref` for the same organization → 409, no duplicate rows, even under concurrent inserts.
- Second live (non-cancelled) subscription for an organization that has one → 409.
- Granting either billing permission to a non-ops organization membership → rejected by the trigger; second `is_internal_ops=true` row rejected.
- Full transition matrix unit tests (each valid transition succeeds; each invalid returns 409).
- Grace-period job: 13 days no transition; 15 days transition + event.
- RLS tests for both tables.

## I. Definition of Done (all must be observable and true)
- Duplicate-invoice and duplicate-live-subscription protection is enforced at the database level; permission grant to wrong organization rejected by trigger; lifecycle matrix and grace-period job proven.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M10-P1. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M10-P2 — Type-2 RLS exception for billing ops (fn_is_billing_ops) and registry entry #2

*Position: prompt 2 of 4 in M10. Prerequisites: M10-P1; DR-01 and DR-04 awareness.*

````markdown
# PROMPT M10-P2 — Type-2 RLS exception for billing ops (fn_is_billing_ops) and registry entry #2

## A. Identity and objective
- Prompt ID: **M10-P2**  |  Official stage: **M10 — Manual Billing (§16.6b) & Ops Isolation**  |  Position in stage: 2 of 4  |  Serial step: 54 of 87 (manual section 5)
- Objective: Add the permission-conditional RLS exception on exactly `subscriptions`, `payments`, `audit_logs` via `fn_is_billing_ops(uid, is_write)`, with `audit_logs` read restricted to billing-related `action` values, and register it as the second and only other entry in the closed Isolation Bypass Registry.
- Intended outcome: Ops with the right permission, in the singleton ops organization, can read/write only the three tables as specified; every other table stays isolated; the registry holds exactly two entries.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M10 §3 (Type-2 RLS exception), §7, §8
- `02-TESTING/Testing-Strategy.md` — ADR-021 text, §22.2, closing note on ADR-023→030 test coverage
- `00-CORE/Engineering-Document-v5.md` — §8.1 (closed registry; no third exception), §4.4
- `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` — §4, §8.2–8.3 (cross-org read confined to ADR-024's closed registry; two Ops permissions; singleton internal org; the three specified tables)

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M10-P1 complete.
- The action allow-list for `audit_logs` is described only as 'billing-related'. Check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` for the owner's enumeration; if absent, use exactly the existing billing action names the code creates in this milestone (e.g., `manual_payment_confirmed`) and keep the list in one reviewed constant; do not add SuperAdmin/receipt actions here (SA track, DR-04).

## E. Implementation instructions (ordered)
1. Implement `fn_is_billing_ops(uid, is_write)` as a SECURITY INVOKER-compatible RLS predicate checking: the user's membership is in the singleton `is_internal_ops` organization, the required permission is held (`billing.view_cross_org` for reads; `billing.manage_cross_org` for writes — separate, never combined), and 2FA (AAL2) is active.
2. Add Type-2 policies to `subscriptions`, `payments`, `audit_logs` only. `audit_logs` read is limited to the explicit billing-related `action` allow-list; non-billing academic actions on other organizations are not readable.
3. Do not create any policy on any other table and no `SECURITY DEFINER` aggregate function (ADR-032 D2 rejects option (ب) as a third exception).
4. Register entry #2 in `docs/security/ISOLATION-BYPASS-REGISTRY.md`: Type 2, scope (three tables), predicate function, permissions, owner, tests, and the mandatory dual code review for any PR touching RLS on these tables (§36.2 process gate, restated by the roadmap). The registry now lists exactly two entries.
5. Enforce dual review through repository configuration (CODEOWNERS/branch protection) where the platform allows, and document the rule; report if it cannot be enforced technically.
6. Extend the CI Service-Role scan: Type 1 stays confined to `queue-consumer`; the CI check must distinguish Type 1 from Type 2 and reject any third pattern.

## F. Explicit exclusions (do NOT implement in this prompt)
- Extending the function or policies to `payment_proofs` or `admin_*` (DR-04 — requires the owner/ADR resolution).
- `analytics.view_cross_org` policies.
- Admin endpoints (M10-P3).

## G. Security and architecture constraints (apply all)
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **SuperAdmin invariants (ADR-032 §8 SA-1…SA-12, narrowed by ADR-033).** Data-access contract: `apps/admin` has no Service Role and no elevated DB connection string; it imports no `courses`/`exams`/`instructor-intelligence` module; it reads no academic tenant table (courses, materials, embeddings, questions, style profiles, `ai_usage`, `edit_observations`, `candidate_preferences`, Golden Dataset). Its ONLY cross-organization access today is the closed Type-2 exception registered in M10: the tables `subscriptions`, `payments` and `audit_logs`, through `fn_is_billing_ops`, where reads require `billing.view_cross_org`, writes require `billing.manage_cross_org` (two separate permissions, never combined), membership of the singleton `is_internal_ops` organization, and active 2FA; `audit_logs` is readable only for the explicit billing-related `action` allow-list. Global non-tenant configuration tables (`plans`, `plan_prices`, `ai_model_pricing`, read-only `capability_registry`) are not tenant data and need no exception. Cross-organization reads of `payment_proofs` and `admin_*`, any policy based on `analytics.view_cross_org`, and any dedicated projection-writer identity remain BLOCKED by DR-04 until an authoritative security decision permits them (ADR-033 §4, §8.3); never add a new Service-Role path, a new DB role, a `SECURITY DEFINER` aggregate function, or an RLS bypass to make an admin feature work. Every `/admin/*` route passes `requirePermission`; every write also passes `requireAAL2` (recent MFA step-up) and writes an `audit_logs` row with actor, action and before/after inside the same transaction. No free text and no receipt content ever reaches any AI call. Fail closed: any error or missing permission yields 404/403 with no detail. Hiding a navigation item is not authorization; the server checks every request.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Ops with `billing.view_cross_org` only cannot call a write path (RLS write rejected).
- Ops account without active 2FA attempting a cross-org action → denied.
- Ops reading `audit_logs` for a non-billing academic action on another organization → rejected (the `action` filter is real).
- Ops cannot read `courses`, `generated_questions`, `ai_usage` or any other table.
- Ordinary professor cannot read another organization's billing rows.
- Registry document has exactly two entries; CI rejects a synthetic third pattern.

## I. Definition of Done (all must be observable and true)
- The Isolation Bypass Registry stands at exactly two documented, tested exceptions — no more.
- All tests above pass; dual-review rule configured or its limitation reported.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.
- If implementing the predicate seems to require a third exception, SECURITY DEFINER aggregate functions or the Service Role, STOP.

## Execution boundary
Execute only prompt M10-P2. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M10-P3 — Admin API: POST /admin/subscriptions and PATCH /admin/payments/{id} with 2FA and audit

*Position: prompt 3 of 4 in M10. Prerequisites: M10-P1, M10-P2, M2-P2, M9-P1.*

````markdown
# PROMPT M10-P3 — Admin API: POST /admin/subscriptions and PATCH /admin/payments/{id} with 2FA and audit

## A. Identity and objective
- Prompt ID: **M10-P3**  |  Official stage: **M10 — Manual Billing (§16.6b) & Ops Isolation**  |  Position in stage: 3 of 4  |  Serial step: 55 of 87 (manual section 5)
- Objective: Implement the §16.6b manual flow exactly: create a manual subscription (`pending_payment` + invoiced payment) and, after out-of-band bank transfer, confirm it with an atomic activation and audit row.
- Intended outcome: Ops creates and confirms manual subscriptions; invalid states return 409; double confirmation is safe; no Service Role is used in `/admin/*`.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `00-CORE/appendices/Sequence-Diagrams.md` — §16.6b manual institutional billing sequence
- `03-PRODUCT/MVP-Roadmap.md` — M10 §4, §7, §8
- `02-TESTING/Testing-Strategy.md` — §22.2 table (RBAC, no Service Role in admin, audit row, invalid state → 409, idempotent confirm, exam-data isolation)
- `00-CORE/Engineering-Document-v5.md` — §8.1, §9.4, §17, §8.5

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M10-P1 and M10-P2 complete; the admin application shell exists (M0-P2).

## E. Implementation instructions (ordered)
1. `POST /admin/subscriptions {orgId, planCode, invoiceRef}`: `requireCapability` (if applicable), `requirePermission('billing.manage_cross_org')`, 2FA check → Domain `initiate(orgId, plan, source='manual_invoice')` → `Subscription(pending_payment)` + `Payment(status='invoiced', invoiceRef, amount)` in one transaction; 201.
2. `PATCH /admin/payments/{id} {status:'confirmed'}`: permission + 2FA → `ConfirmManualPaymentCommand`: invalid state → 409; valid → **one transaction**: update payment (`confirmed`, `confirmedBy`, `confirmedAt`), update subscription `active`, insert `audit_logs(action='manual_payment_confirmed', actor=Ops)`, publish `SubscriptionActivated` (5 retries); then notify the professor/organization and activate the plan's usage limits.
3. Double confirmation (same `invoiceRef`) produces one payment result and one activation event — safe second call.
4. Route handlers live under `/admin/*` served by the existing `apps/admin` application; no Service Role, and no read beyond the three Type-2 tables `subscriptions`, `payments`, `audit_logs` (CI-checked). Keep the guard code (`requirePermission`, the 2FA check) in a module that SA-P1 will generalize into the shared admin guard layer instead of duplicating it.
5. Return RFC 7807 errors; fail closed (404/403 without detail) per SA-11 semantics already required for admin routes.
6. The 24-hour pending-payment reconciliation: a pg_cron query flags any `Payment` pending/invoiced beyond 24 hours and raises an operational alert (TS §22.1 row).

## F. Explicit exclusions (do NOT implement in this prompt)
- Payment-proof receipt flow (SA track).
- Admin UI (M10-P4).
- Electronic gateway.
- Any non-billing cross-org read.

## G. Security and architecture constraints (apply all)
- **SuperAdmin invariants (ADR-032 §8 SA-1…SA-12, narrowed by ADR-033).** Data-access contract: `apps/admin` has no Service Role and no elevated DB connection string; it imports no `courses`/`exams`/`instructor-intelligence` module; it reads no academic tenant table (courses, materials, embeddings, questions, style profiles, `ai_usage`, `edit_observations`, `candidate_preferences`, Golden Dataset). Its ONLY cross-organization access today is the closed Type-2 exception registered in M10: the tables `subscriptions`, `payments` and `audit_logs`, through `fn_is_billing_ops`, where reads require `billing.view_cross_org`, writes require `billing.manage_cross_org` (two separate permissions, never combined), membership of the singleton `is_internal_ops` organization, and active 2FA; `audit_logs` is readable only for the explicit billing-related `action` allow-list. Global non-tenant configuration tables (`plans`, `plan_prices`, `ai_model_pricing`, read-only `capability_registry`) are not tenant data and need no exception. Cross-organization reads of `payment_proofs` and `admin_*`, any policy based on `analytics.view_cross_org`, and any dedicated projection-writer identity remain BLOCKED by DR-04 until an authoritative security decision permits them (ADR-033 §4, §8.3); never add a new Service-Role path, a new DB role, a `SECURITY DEFINER` aggregate function, or an RLS bypass to make an admin feature work. Every `/admin/*` route passes `requirePermission`; every write also passes `requireAAL2` (recent MFA step-up) and writes an `audit_logs` row with actor, action and before/after inside the same transaction. No free text and no receipt content ever reaches any AI call. Fail closed: any error or missing permission yields 404/403 with no detail. Hiding a navigation item is not authorization; the server checks every request.
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Idempotency and reliability.** Every POST that creates a resource or deducts credit requires an `Idempotency-Key` header (UUID); the first result is stored for 24 hours in `idempotency_keys` together with `request_hash`; the same key with a different body returns 422 `Idempotency-Key Conflict`, and the same key with the same body returns the stored result without re-execution (§4.7, ADR-018). Job creation uses the Outbox pattern (`outbox_events` inserted in the same transaction as the business row, relayed by pg_cron) so that no job is silently lost (Sequence-Diagrams §16.1).
- **Capability gate (from M9).** Dormant capabilities return HTTP 404 (never 403) through `requireCapability(key)`; future and rejected capabilities have no route at all; no UI entry point references an inactive capability (§28.4, §28.8, ADR-026 fail-closed: any error, timeout or missing registry row behaves as `dormant`).
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Ops account without active 2FA → 403 before business logic.
- Ordinary Owner/Professor membership → 403 on both endpoints.
- Confirming a subscription not in `pending_payment` → 409, no state change.
- Confirming twice → one payment confirmation, one `SubscriptionActivated`.
- Confirmation writes an `audit_logs` row with actor, action, timestamp; failure injected mid-transaction rolls everything back.
- Static check: no Service-Role reference under `/admin/*`.
- Isolation test: Ops session cannot query `courses` or `generated_questions`.
- Synthetic >24h pending payment raises an alert.

## I. Definition of Done (all must be observable and true)
- A manual subscription can be created and confirmed end to end by the singleton internal-ops organization; every confirmed payment produces an `audit_logs` row; no Service Role exists in `/admin/*`.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M10-P3. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M10-P4 — Internal admin panel for manual subscriptions (separate from the professor app)

*Position: prompt 4 of 4 in M10. Prerequisites: M10-P3.*

````markdown
# PROMPT M10-P4 — Internal admin panel for manual subscriptions (separate from the professor app)

## A. Identity and objective
- Prompt ID: **M10-P4**  |  Official stage: **M10 — Manual Billing (§16.6b) & Ops Isolation**  |  Position in stage: 4 of 4  |  Serial step: 56 of 87 (manual section 5)
- Objective: Build the FIRST admin screens — create and confirm a manual subscription — inside the existing `apps/admin` application (created as a shell in M0-P2).
- Intended outcome: Ops can create a manual subscription and confirm payment through the separate, authenticated `apps/admin` application; these screens are the base that Track SA extends (SA-P5, SA-P7), not something it replaces.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M10 §5
- `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — §2 D1 (separate app, host-only cookies, strict CSP)
- `04-DESIGN/SuperAdmin-Panel-Spec.md` — §2 design principles; §3 navigation and permissions

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M10-P3 complete.

## E. Implementation instructions (ordered)
1. In the existing `apps/admin` application (do not create another admin app), add Arabic RTL screens: create manual subscription (organization id, plan `PERSONAL`, invoice reference) and a payments list with a confirm action requiring a confirmation dialog and fresh MFA.
2. Show loading, empty, error and 409 states; navigation only shows items the user may use, but the server remains the authority.
3. Strict CSP and host-only cookies for the admin hostname; the admin bundle must contain no Service Role and no tenant data.
4. Nothing beyond create/confirm is built here; Track SA later extends these same screens (list, cancel, comp) and adds the other P0 screens inside this same application, so name and structure the screens as extendable pages.

## F. Explicit exclusions (do NOT implement in this prompt)
- Overview, receipt queue, cost totals, audit screen (SA track).
- Plan/price editing.

## G. Security and architecture constraints (apply all)
- **SuperAdmin invariants (ADR-032 §8 SA-1…SA-12, narrowed by ADR-033).** Data-access contract: `apps/admin` has no Service Role and no elevated DB connection string; it imports no `courses`/`exams`/`instructor-intelligence` module; it reads no academic tenant table (courses, materials, embeddings, questions, style profiles, `ai_usage`, `edit_observations`, `candidate_preferences`, Golden Dataset). Its ONLY cross-organization access today is the closed Type-2 exception registered in M10: the tables `subscriptions`, `payments` and `audit_logs`, through `fn_is_billing_ops`, where reads require `billing.view_cross_org`, writes require `billing.manage_cross_org` (two separate permissions, never combined), membership of the singleton `is_internal_ops` organization, and active 2FA; `audit_logs` is readable only for the explicit billing-related `action` allow-list. Global non-tenant configuration tables (`plans`, `plan_prices`, `ai_model_pricing`, read-only `capability_registry`) are not tenant data and need no exception. Cross-organization reads of `payment_proofs` and `admin_*`, any policy based on `analytics.view_cross_org`, and any dedicated projection-writer identity remain BLOCKED by DR-04 until an authoritative security decision permits them (ADR-033 §4, §8.3); never add a new Service-Role path, a new DB role, a `SECURITY DEFINER` aggregate function, or an RLS bypass to make an admin feature work. Every `/admin/*` route passes `requirePermission`; every write also passes `requireAAL2` (recent MFA step-up) and writes an `audit_logs` row with actor, action and before/after inside the same transaction. No free text and no receipt content ever reaches any AI call. Fail closed: any error or missing permission yields 404/403 with no detail. Hiding a navigation item is not authorization; the server checks every request.
- **ADR-033 scope limit.** The MVP admin surface is exactly: overview, payment-proof queue and review, subscriptions/payments (limited commands), recorded-AI-cost totals, and a billing-only audit view. Out of scope: plan/price/limit editing UI, expenses, provider invoices, 'net profit', team management, organization directory, funnel/retention, CSV export, advanced cost explorer, capabilities screen, operational health screen, electronic payment gateway, automatic refunds, OCR/LLM on receipts, impersonation. The UI must never use the phrase 'net profit'; the three permitted figures are 'Confirmed cash revenue', 'Recorded AI cost', and 'Revenue after recorded AI cost' with the fixed note that the last one does not deduct fixed expenses, fees, taxes or unrecorded adjustments.
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- E2E: Ops creates a manual subscription and confirms it; ordinary professor cannot open the admin hostname.
- Bundle scan: no Service Role and no academic tenant data in the admin bundle.
- 409 and error states render.

## I. Definition of Done (all must be observable and true)
- A manual subscription can be created and confirmed end to end through the admin UI by the internal-ops organization; the admin application is separate from the professor app and is the only admin application.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M10-P4. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M10-G — M10 completion gate

````markdown
# PROMPT M10-G — M10 completion gate

## A. Identity and objective
- Prompt ID: **M10-G**  |  Stage: **M10 — Manual Billing (§16.6b) & Ops Isolation** exit gate  |  Serial step: 57 of 87 (manual section 5)
- Objective: verify, against the complete source-defined scope, that M10 — Manual Billing (§16.6b) & Ops Isolation is finished, integrated and safe. This is a verification-only prompt.

## B. Role and boundaries
You are the verifier. Do **not** implement features and do not fix defects here; a defect makes the affected requirement `FAIL` and names the prompt that must be re-run. You may run tests, queries and scans and add verification-only test files if a required test is missing from the repository. Do not weaken, skip or delete any test.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

- `03-PRODUCT/MVP-Roadmap.md` — M10 §8, §10
- `02-TESTING/Testing-Strategy.md` — §22.2, §22.6, closing ADR-023→030 note
- `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` — §4 (read confined to ADR-024)

## D. Preconditions
- M10-P1…M10-P4 report DoD PASS or documented BLOCKED.

## E. Verification procedure (ordered)
1. Run all M10 tests listed in the roadmap: duplicate invoice (incl. concurrency), second live subscription, wrong-organization permission grant, Ops without 2FA, view-only Ops write attempt, non-billing audit read.
2. Run the lifecycle matrix and grace-period tests.
3. Review `ISOLATION-BYPASS-REGISTRY.md`: exactly two entries (Type 1 queue-consumer, Type 2 billing ops) and run the CI scan to prove no third pattern.
4. Verify no Service-Role reference in `/admin/*` or `apps/admin`.
5. Verify the electronic gateway route returns 404 for every role and no adapter exists.
6. Run the RLS suite for all tables.

## F. Explicit exclusions
- No new features, no scope expansion, no work belonging to a later stage, no edits to documentation under `DOCS_ROOT`.

## G. Constraints to re-verify
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **SuperAdmin invariants (ADR-032 §8 SA-1…SA-12, narrowed by ADR-033).** Data-access contract: `apps/admin` has no Service Role and no elevated DB connection string; it imports no `courses`/`exams`/`instructor-intelligence` module; it reads no academic tenant table (courses, materials, embeddings, questions, style profiles, `ai_usage`, `edit_observations`, `candidate_preferences`, Golden Dataset). Its ONLY cross-organization access today is the closed Type-2 exception registered in M10: the tables `subscriptions`, `payments` and `audit_logs`, through `fn_is_billing_ops`, where reads require `billing.view_cross_org`, writes require `billing.manage_cross_org` (two separate permissions, never combined), membership of the singleton `is_internal_ops` organization, and active 2FA; `audit_logs` is readable only for the explicit billing-related `action` allow-list. Global non-tenant configuration tables (`plans`, `plan_prices`, `ai_model_pricing`, read-only `capability_registry`) are not tenant data and need no exception. Cross-organization reads of `payment_proofs` and `admin_*`, any policy based on `analytics.view_cross_org`, and any dedicated projection-writer identity remain BLOCKED by DR-04 until an authoritative security decision permits them (ADR-033 §4, §8.3); never add a new Service-Role path, a new DB role, a `SECURITY DEFINER` aggregate function, or an RLS bypass to make an admin feature work. Every `/admin/*` route passes `requirePermission`; every write also passes `requireAAL2` (recent MFA step-up) and writes an `audit_logs` row with actor, action and before/after inside the same transaction. No free text and no receipt content ever reaches any AI call. Fail closed: any error or missing permission yields 404/403 with no detail. Hiding a navigation item is not authorization; the server checks every request.
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **Capability gate (from M9).** Dormant capabilities return HTTP 404 (never 403) through `requireCapability(key)`; future and rejected capabilities have no route at all; no UI entry point references an inactive capability (§28.4, §28.8, ADR-026 fail-closed: any error, timeout or missing registry row behaves as `dormant`).

## H. Required checks
- All M10 roadmap tests, lifecycle tests, registry/scan checks, RLS suite.

## I. Pass criteria
- A manual subscription can be created and confirmed end to end; duplicate-invoice and duplicate-live-subscription protection is enforced at the database level; the Isolation Bypass Registry stands at exactly two documented, tested exceptions (Roadmap M10 DoD).

## J. Required completion report (milestone completion report)
Produce a table with one row per requirement in the stage's coverage table (requirement, source, prompt ID, verification actually performed, evidence such as command output/query result/test name, status). Use exactly these statuses: `PASS` (all required scope and exit criteria satisfied, supported by evidence), `FAIL` (required implementation or verification incomplete or failing), `BLOCKED` (an authoritative decision or prerequisite is missing; cite the Decision Register entry). Then give the overall stage status. Do not declare `PASS` while any required item is incomplete unless the sources explicitly allow it to remain unresolved.

## K. Stop conditions
Stop and report if verification would require an undocumented decision, an unauthorized security exception, or a change of scope. Never infer a pass from the existence of files.

## Execution boundary
Execute only M10-G. A new stage must not begin until this gate passes and the owner authorizes it. After the report, stop.
````
