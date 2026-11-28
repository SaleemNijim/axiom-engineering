## Track SA — SuperAdmin P0 (ADR-032 / ADR-033)

**Objective.** Give one authorized operator a safe way to review manual payment receipts, activate Personal Plan subscriptions, see recorded AI cost and revenue, and audit sensitive actions — nothing more (ADR-033 §1). Executed after M10 as the stage ADR-032 §11 calls 'M10b'; this label is an execution-manual reference to that ADR, and the roadmap itself does not define it (DR-03). The early hooks of ADR-032 §11 appear as `[SA hook]` prompts inside M0, M1, M2, M4, M6, M9, M10, M12 and M14. **Application boundary:** Track SA extends the single `apps/admin` application created in M0-P2 and given its first screens in M10-P4; it creates no second admin application, no second subscription/payment screen and no parallel guard code. **Data-access boundary:** only the Type-2 exception (`subscriptions`, `payments`, `audit_logs`, with `billing.view_cross_org`/`billing.manage_cross_org`) is usable now; everything needing `payment_proofs`/`admin_*`/`analytics.view_cross_org` cross-organization reads waits for DR-04.

**Dependencies.** Prerequisites: M10 gate (billing + Type-2 exception + admin shell), M4 (cost ledger), M9 (`manual_payment_proof` row). Enables: M12 panel dashboards, M14-P4. Real payments in Production additionally require DR-06 and DR-07.

**Prompts of this stage** (serial steps in section 5.1): `SA-P1` (step 58), `SA-P2` (step 59), `SA-P3` (step 60), `SA-P4` (step 61), `SA-P5` (step 62), `SA-P6` (step 63), `SA-P7` (step 64), `SA-P8` (step 65), `SA-G` (step 66).

### Requirements-to-prompts coverage (SA)

| Requirement | Source | Prompt ID | Prerequisites | Verification | Completion evidence (to be supplied in the report) | Status |
|---|---|---|---|---|---|---|
| [SA] Server-side authorization on every request; AAL2 for every write; strict CSP/host-only cookies | A33 §1.1, §4, §5; A32 §8 SA-5, SA-7, SA-11 | SA-P1 | M10 gate passed; DR-02 MFA mechanism; DR-06 step-up window | Matrix + guard tests | Test output | Covered (window length: BLOCKED until DR-06) |
| [SA] CI checks 4 and 5 | A32 §8 | SA-P1 | M10 gate passed; DR-02 MFA mechanism; DR-06 step-up window | CI negative tests | CI log | Covered |
| payment_proofs + plan_prices + immutable price snapshot + FX fields + attempts | A32 §4; A33 §3.1–3.2, §3.5 | SA-P2 | SA-P1, M10 gate, M9 gate; DR-06 price-version values | Schema + constraint tests | Test output | Covered (price values: BLOCKED until DR-06) |
| Duplicate protection by reference and file hash at database level | A32 §4.1; A33 §3.7 | SA-P2 | SA-P1, M10 gate, M9 gate; DR-06 price-version values | Constraint tests | Test output | Covered |
| Ops cross-org read of payment_proofs | A32 §9; A33 §4, §8.3 | SA-P2 | SA-P1, M10 gate, M9 gate; DR-06 price-version values | — | — | BLOCKED: DR-04 |
| POST /subscriptions/manual-requests gated by capability, confirmed email, attempt limit, idempotency | A32 §5.3, §11 M2/M9 | SA-P3 | SA-P2, M3-P2, M9-P1, M2-P1 | API tests | Test output | Covered (limit values: BLOCKED until DR-06) |
| Receipt file safety: Magic Bytes, AV, re-encoding, private bucket | A32 §8 SA-9; ED §8.3 | SA-P3 | SA-P2, M3-P2, M9-P1, M2-P1 | File tests | Test output | Covered |
| Withdrawal before review; resubmission creates a new attempt | A33 §3.5–3.6 | SA-P3 | SA-P2, M3-P2, M9-P1, M2-P1 | Tests | Test output | Covered |
| No receipt content to AI/logs | A33 §3.8; A32 §8 SA-8 | SA-P3 | SA-P2, M3-P2, M9-P1, M2-P1 | Recorder + log scan | Test output | Covered |
| Atomic approval; concurrency 409; rejection ends only current attempt | A33 §3.3–3.5, §5 | SA-P4 | SA-P1, SA-P2, SA-P3, M10-P3; DR-04 resolution for the read path | Concurrency/atomicity tests | Test output | Covered at domain level |
| proof_viewed audit before ≤60s signed URL | A32 §8 SA-6, SA-9 | SA-P4 | SA-P1, SA-P2, SA-P3, M10-P3; DR-04 resolution for the read path | Test | Test output | Covered at domain level |
| Ops RLS read/write path for payment_proofs | A32 §9; A33 §4, §8.3 | SA-P4 | SA-P1, SA-P2, SA-P3, M10-P3; DR-04 resolution for the read path | — | — | BLOCKED: DR-04 |
| Limited subscription/payment list; cancel per valid transition; comp with mandatory reason | A33 §1.1 item 3 | SA-P5 | SA-P1, SA-P2, M10-P2 | API tests | Test output | Covered |
| comp not counted as cash revenue | A33 §2.1 | SA-P5 | SA-P1, SA-P2, M10-P2 | Fixture test | Test output | Covered |
| confirmed_cash_revenue_usd semantics; comp excluded | A33 §2.1 | SA-P6 | SA-P2, M4-P4 (which exposes the projection lag/DLQ state); DR-04 for admin_* reads | Fixture tests | Test output | Covered |
| recorded_ai_cost_usd semantics; revenue-after-recorded-cost with fixed note; no 'net profit' | A33 §2.2–2.3 | SA-P6 | SA-P2, M4-P4 (which exposes the projection lag/DLQ state); DR-04 for admin_* reads | Fixture + string scan | Test output | Covered (read path BLOCKED: DR-04) |
| last_updated_at / delayed state; no misleading zero | A33 §4 | SA-P6 | SA-P2, M4-P4 (which exposes the projection lag/DLQ state); DR-04 for admin_* reads | Failure test | Test output | Covered |
| Admin P0 screens (overview, receipts, subscriptions/payments, AI cost totals) in Arabic RTL with required states | A33 §1.1; SP | SA-P7 | SA-P1, SA-P4, SA-P5, SA-P6 | E2E + scans | Test output | Covered (blocked data shown as unavailable until DR-04) |
| Billing-only audit view; proof_viewed and decisions auditable | A33 §1.1 item 6, §5 | SA-P8 | SA-P4…SA-P7; DR-06 alert destination | Tests | Test output | Covered |
| 24h unreviewed-receipt alert with last-updated | A33 §1.1 item 7 | SA-P8 | SA-P4…SA-P7; DR-06 alert destination | Synthetic-age test | Test output | Covered (destination: BLOCKED until DR-06) |
| ADR-033 §5 acceptance tests (all) | A33 §5 | SA-P8 | SA-P4…SA-P7; DR-06 alert destination | CI/E2E suite | Test output | Covered; Ops-RLS-dependent tests BLOCKED until DR-04 |
| [SA hook] End-to-end paid-activation cycle | A32 §11 M14 | SA-P8 | SA-P4…SA-P7; DR-06 alert destination | E2E | Test output | Covered |

### SA-P1 — Admin application security layer: authentication, requirePermission, requireAAL2, CSP, CI checks

*Position: prompt 1 of 8 in Track SA. Prerequisites: M10 gate passed; DR-02 MFA mechanism; DR-06 step-up window.*

````markdown
# PROMPT SA-P1 — Admin application security layer: authentication, requirePermission, requireAAL2, CSP, CI checks

## A. Identity and objective
- Prompt ID: **SA-P1**  |  Official stage: **Track SA — SuperAdmin P0 (ADR-032 §11 stage 'M10b', narrowed by ADR-033)**  |  Position in stage: 1 of 8  |  Serial step: 58 of 87 (manual section 5)
- Objective: Extend and harden the existing `apps/admin` application (shell from M0-P2, first screens and guards from M10) with server-side authentication, per-endpoint permission checks, a recent-MFA (AAL2) guard for writes, strict browser security and the ADR-032 CI fitness checks 4 and 5.
- Intended outcome: Every `/admin/*` route requires `requirePermission`; every write route requires `requireAAL2`; failures are 404/403 with no detail; CI proves the invariants.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — §2 D1, §7 (API table), §8 SA-1, SA-5, SA-7, SA-11 and CI checks 1–5
- `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` — §1.1 item 1, §4 (hiding navigation is not authorization), §5 tests 1–3
- `04-DESIGN/SuperAdmin-Panel-Spec.md` — §2 design principles; §3 navigation and permissions
- `03-PRODUCT/MVP-Roadmap.md` — M10 §7 (2FA mandatory for Ops)

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M10 gate passed; admin shell and `/admin/*` billing routes exist (M10-P3/P4).
- The step-up recency window length is DR-06 (not defined); read it from `DOCS_ROOT/_meta/OWNER-DECISIONS.md`; with no value the AAL2-recency check is BLOCKED — implement the guard with the window as a configuration value and do not choose a number.

## E. Implementation instructions (ordered)
1. Verify the admin authentication already used by the M10 screens and extend it in the same application (same Supabase Auth, host-only cookies, `httpOnly`, `Secure`, strict CSP, no third-party scripts, no `dangerouslySetInnerHTML`).
2. Generalize the guard code written in M10-P3 into one shared admin guard layer — `requirePermission(key)` using the membership/permission catalog and the singleton ops organization; deny with 404/403 and no detail (SA-11) — and migrate the existing M10 routes onto it; do not keep two parallel guards. M10's rule (2FA active on the ops membership) stays; this prompt adds the SA-7 recency window for writes on top of it.
3. Implement `requireAAL2` for every write route: the session must carry a recent second-factor authentication within the configured window; otherwise 403 with the step-up-required indicator the UI can act on.
4. Create the route-permission matrix (documented table: route → permission key → read/write) from ADR-032 §7 limited to the P0 routes of ADR-033 §1.1 (overview, payment-proofs, subscriptions/payments, ai-costs, audit-logs). Do not add `/admin/config`, `/admin/finance/expenses`, `/provider-invoices`, `/admin/capabilities`. Mark in the matrix which routes depend on the DR-04-blocked access (`payment-proofs`, `overview`, `ai-costs`) so no guard is configured to grant `analytics.view_cross_org` before DR-04 is resolved.
5. Add CI fitness check 4 (every `/admin/*` route passes `requirePermission`; every write route also passes `requireAAL2`) as a route-registry scan, and check 5 (a test fails if an admin write path does not insert an `audit_logs` row).
6. Re-confirm CI checks 1–3 exist and pass.
7. Make navigation render only permitted items, while the server independently authorizes every request.

## F. Explicit exclusions (do NOT implement in this prompt)
- Payment-proof, cost or overview logic (SA-P2…P6).
- Team management, session revocation across devices, impersonation (ADR-033 §1.2).
- Choosing an MFA mechanism that DR-02 has not resolved.

## G. Security and architecture constraints (apply all)
- **SuperAdmin invariants (ADR-032 §8 SA-1…SA-12, narrowed by ADR-033).** Data-access contract: `apps/admin` has no Service Role and no elevated DB connection string; it imports no `courses`/`exams`/`instructor-intelligence` module; it reads no academic tenant table (courses, materials, embeddings, questions, style profiles, `ai_usage`, `edit_observations`, `candidate_preferences`, Golden Dataset). Its ONLY cross-organization access today is the closed Type-2 exception registered in M10: the tables `subscriptions`, `payments` and `audit_logs`, through `fn_is_billing_ops`, where reads require `billing.view_cross_org`, writes require `billing.manage_cross_org` (two separate permissions, never combined), membership of the singleton `is_internal_ops` organization, and active 2FA; `audit_logs` is readable only for the explicit billing-related `action` allow-list. Global non-tenant configuration tables (`plans`, `plan_prices`, `ai_model_pricing`, read-only `capability_registry`) are not tenant data and need no exception. Cross-organization reads of `payment_proofs` and `admin_*`, any policy based on `analytics.view_cross_org`, and any dedicated projection-writer identity remain BLOCKED by DR-04 until an authoritative security decision permits them (ADR-033 §4, §8.3); never add a new Service-Role path, a new DB role, a `SECURITY DEFINER` aggregate function, or an RLS bypass to make an admin feature work. Every `/admin/*` route passes `requirePermission`; every write also passes `requireAAL2` (recent MFA step-up) and writes an `audit_logs` row with actor, action and before/after inside the same transaction. No free text and no receipt content ever reaches any AI call. Fail closed: any error or missing permission yields 404/403 with no detail. Hiding a navigation item is not authorization; the server checks every request.
- **ADR-033 scope limit.** The MVP admin surface is exactly: overview, payment-proof queue and review, subscriptions/payments (limited commands), recorded-AI-cost totals, and a billing-only audit view. Out of scope: plan/price/limit editing UI, expenses, provider invoices, 'net profit', team management, organization directory, funnel/retention, CSV export, advanced cost explorer, capabilities screen, operational health screen, electronic payment gateway, automatic refunds, OCR/LLM on receipts, impersonation. The UI must never use the phrase 'net profit'; the three permitted figures are 'Confirmed cash revenue', 'Recorded AI cost', and 'Revenue after recorded AI cost' with the fixed note that the last one does not deduct fixed expenses, fees, taxes or unrecorded adjustments.
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Ordinary professor session → 403/404 on every `/admin/*` route (matrix test).
- Admin user lacking the route's permission → denied by the server even on direct call.
- Write with a non-recent MFA session → rejected.
- Registry scan fails when a test route omits `requirePermission` or a write route omits `requireAAL2`; the audit-row test fails for a write without `audit_logs`.
- CSP and cookie attributes verified.
- Bundle scan: no Service Role, no tenant data.

## I. Definition of Done (all must be observable and true)
- All admin routes are permission-guarded and writes are AAL2-guarded; CI checks 1–5 pass and fail on violations; denial responses leak no detail.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt SA-P1. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### SA-P2 — Payment-proof data model, price versions and billing table extensions

*Position: prompt 2 of 8 in Track SA. Prerequisites: SA-P1, M10 gate, M9 gate; DR-06 price-version values.*

````markdown
# PROMPT SA-P2 — Payment-proof data model, price versions and billing table extensions

## A. Identity and objective
- Prompt ID: **SA-P2**  |  Official stage: **Track SA — SuperAdmin P0 (ADR-032 §11 stage 'M10b', narrowed by ADR-033)**  |  Position in stage: 2 of 8  |  Serial step: 59 of 87 (manual section 5)
- Objective: Create `payment_proofs` and `plan_prices` and extend `payments`/`subscriptions` as in ADR-032 §4, with immutable price snapshots, duplicate protection and tenant RLS.
- Intended outcome: A schema that records receipt attempts (attempt number, status, reject codes), price version references and FX fields, with database-level duplicate rules; no Ops cross-org policy yet.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — §4.1 `payment_proofs` columns and constraints, `plan_prices`; §4.2 `payments`/`subscriptions` extensions
- `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` — §3 (price snapshot `plan_price_id`, expected amount/currency/period; FX meaning; attempts; withdrawal; duplicates)
- `02-TESTING/Testing-Strategy.md` — §22.6 lifecycle matrix (new `proof_submitted`/`rejected` payment states must not break it)
- `04-DESIGN/SuperAdmin-Panel-Spec.md` — §5

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M10 gate passed; `capability_registry` contains `manual_payment_proof` (M9; if DR-11 left it unseeded, seed this single documented row now).
- Price versions (values, periods, effective dates) are owner configuration (DR-06): this prompt creates the table and the versioned-seed mechanism only; it must not invent prices.

## E. Implementation instructions (ordered)
1. `plan_prices` (plan code, currency, amount, period days, effective_from, effective_to) managed only by migrations/versioned seeds (no admin editing, ADR-033 §1.2); prevent deleting a price version referenced by any receipt.
2. `payment_proofs` with the ADR-032 §4.1 columns: ids, `submitted_by`, `payer_name_snapshot`, `payer_email_snapshot`, `method` (configured enum, no free text), `reference_number` (sanitized, length-limited), `claimed_amount`/`claimed_currency`, `paid_at`, `file_path`, `file_sha256`, `file_mime`, `status` (`submitted`/`approved`/`rejected`/`withdrawn`), `reject_reason_code` (`UNREADABLE`/`AMOUNT_MISMATCH`/`REFERENCE_NOT_FOUND`/`DUPLICATE`/`OTHER`), `reject_message`, `attempt_no`, `reviewed_by`, `reviewed_at`, `created_at`, `deleted_at`, plus the ADR-033 §3.1 snapshot columns `plan_price_id`, `expected_amount`, `expected_currency`, `expected_period_days` (immutable after creation).
3. Constraints: `UNIQUE(method, reference_number) WHERE status IN ('submitted','approved')` and `UNIQUE(file_sha256) WHERE status IN ('submitted','approved')`; empty reference values are not treated as a unique reference (ADR-033 §3.7); a rejected proof's data is never overwritten and resubmission creates a new row with a new `attempt_no` linked to the same subscription (ADR-033 §3.5).
4. Extend `payments`: `source` (`manual_invoice`/`manual_proof`/`comp`/`gateway`), `currency`, `amount`, `amount_usd`, `fx_rate_to_usd` (dollars per unit of original currency; 1 for USD), `fees_usd` nullable, `proof_id`; add payment states `proof_submitted` and `rejected`. Extend `subscriptions`: `source`, `current_period_end` if absent. Update the lifecycle matrix and tests so the new states are valid only along documented paths.
5. Tenant RLS on `payment_proofs`: a professor reads/writes only their own organization's rows; no UPDATE of status by tenants except the withdrawal path defined in SA-P3. Add the file-storage bucket policy making the receipts bucket private.
6. Do NOT add any Ops cross-org policy on `payment_proofs`. DR-04: the cross-organization read policy for `payment_proofs` and `admin_*`, any use of `analytics.view_cross_org` (including granting it to a membership) and any dedicated projection-writer identity are not implemented until the owner/security resolution is recorded in `DOCS_ROOT/_meta/OWNER-DECISIONS.md` (ADR-033 §4 and §8.3). Without it, write only the Domain/Application logic and tests that use the test harness's privileged setup; add no Ops SELECT/UPDATE policy on those tables. The Type-2 exception for `subscriptions`, `payments` and `audit_logs` (M10-P2) is NOT blocked and stays exactly as registered.
7. Register tables in the RLS harness and write RLS tests.

## F. Explicit exclusions (do NOT implement in this prompt)
- Endpoints (SA-P3/P4).
- Plan/price editing UI.
- `finance.manage`/`config.manage_global` permissions and tables `platform_expenses`, `provider_invoices`.
- Ops cross-org policies (DR-04).

## G. Security and architecture constraints (apply all)
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Migrations are forward-compatible.** Every migration must work with the previous application version still running (Expand/Contract). No automatic down-migration is assumed anywhere; a broken migration is fixed forward (§26, ADR-016).
- **SuperAdmin invariants (ADR-032 §8 SA-1…SA-12, narrowed by ADR-033).** Data-access contract: `apps/admin` has no Service Role and no elevated DB connection string; it imports no `courses`/`exams`/`instructor-intelligence` module; it reads no academic tenant table (courses, materials, embeddings, questions, style profiles, `ai_usage`, `edit_observations`, `candidate_preferences`, Golden Dataset). Its ONLY cross-organization access today is the closed Type-2 exception registered in M10: the tables `subscriptions`, `payments` and `audit_logs`, through `fn_is_billing_ops`, where reads require `billing.view_cross_org`, writes require `billing.manage_cross_org` (two separate permissions, never combined), membership of the singleton `is_internal_ops` organization, and active 2FA; `audit_logs` is readable only for the explicit billing-related `action` allow-list. Global non-tenant configuration tables (`plans`, `plan_prices`, `ai_model_pricing`, read-only `capability_registry`) are not tenant data and need no exception. Cross-organization reads of `payment_proofs` and `admin_*`, any policy based on `analytics.view_cross_org`, and any dedicated projection-writer identity remain BLOCKED by DR-04 until an authoritative security decision permits them (ADR-033 §4, §8.3); never add a new Service-Role path, a new DB role, a `SECURITY DEFINER` aggregate function, or an RLS bypass to make an admin feature work. Every `/admin/*` route passes `requirePermission`; every write also passes `requireAAL2` (recent MFA step-up) and writes an `audit_logs` row with actor, action and before/after inside the same transaction. No free text and no receipt content ever reaches any AI call. Fail closed: any error or missing permission yields 404/403 with no detail. Hiding a navigation item is not authorization; the server checks every request.
- **ADR-033 scope limit.** The MVP admin surface is exactly: overview, payment-proof queue and review, subscriptions/payments (limited commands), recorded-AI-cost totals, and a billing-only audit view. Out of scope: plan/price/limit editing UI, expenses, provider invoices, 'net profit', team management, organization directory, funnel/retention, CSV export, advanced cost explorer, capabilities screen, operational health screen, electronic payment gateway, automatic refunds, OCR/LLM on receipts, impersonation. The UI must never use the phrase 'net profit'; the three permitted figures are 'Confirmed cash revenue', 'Recorded AI cost', and 'Revenue after recorded AI cost' with the fixed note that the last one does not deduct fixed expenses, fees, taxes or unrecorded adjustments.
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Duplicate active `(method, reference_number)` or `file_sha256` → rejected by the database; same values on a `rejected`/`withdrawn` row → allowed.
- Deleting a `plan_prices` row referenced by a receipt → rejected.
- `expected_*` columns immutable: UPDATE rejected.
- Existing lifecycle matrix tests remain green; new states follow only documented transitions.
- RLS: another organization's professor cannot read or write a proof; the receipts bucket is private (anonymous fetch fails).

## I. Definition of Done (all must be observable and true)
- Schema in place with RLS and database-level duplicate and snapshot protections; lifecycle tests updated and green; no Ops cross-org policy exists on `payment_proofs`.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.
- If the schema cannot be made consistent with the existing M10 lifecycle without changing a documented transition, STOP (report the sources).

## Execution boundary
Execute only prompt SA-P2. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### SA-P3 — Professor submission of payment proof: POST /subscriptions/manual-requests and withdrawal

*Position: prompt 3 of 8 in Track SA. Prerequisites: SA-P2, M3-P2, M9-P1, M2-P1.*

````markdown
# PROMPT SA-P3 — Professor submission of payment proof: POST /subscriptions/manual-requests and withdrawal

## A. Identity and objective
- Prompt ID: **SA-P3**  |  Official stage: **Track SA — SuperAdmin P0 (ADR-032 §11 stage 'M10b', narrowed by ADR-033)**  |  Position in stage: 3 of 8  |  Serial step: 60 of 87 (manual section 5)
- Objective: Implement the professor-side flow of ADR-032 §5.3: a gated, idempotent, secure receipt submission that creates a `submitted` proof, a `pending_payment` subscription and a `proof_submitted` payment atomically, plus withdrawal before review.
- Intended outcome: A professor with a confirmed email can submit a receipt within the attempt limit; duplicates return 409; the receipt file is sanitized and stored privately; Ops and the professor are notified through the existing notification mechanism.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — §5.3 sequence (steps up to the COMMIT and notifications), §8 SA-8, SA-9
- `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` — §3 (3.1 snapshot, 3.5 resubmission, 3.6 withdrawal, 3.7 duplicates, 3.8 no content to AI), §6 values
- `04-DESIGN/SuperAdmin-Panel-Spec.md` — §5 professor payment journey
- `00-CORE/Engineering-Document-v5.md` — §8.3 file rules, §16.1 upload gate

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- SA-P2 complete; upload validation component exists (M3-P2); the `manual_payment_proof` capability is `active`.
- DR-06 values (accepted file types/size, attempt limit, methods/currencies, retention) must be present in `DOCS_ROOT/_meta/OWNER-DECISIONS.md`; with no value, the corresponding validation is BLOCKED (never a silent default); in tests use clearly named test-only configuration.

## E. Implementation instructions (ordered)
1. `POST /subscriptions/manual-requests` (professor application; `Idempotency-Key` required): middleware order Auth → `requireCapability('manual_payment_proof')` → rate limit → controller; require a **confirmed email** and enforce the attempt limit (value from configuration, DR-06).
2. Reuse the M3-P2 validation gate (Magic Bytes, size, AV, fail-closed) with the receipt-specific rules: re-encode images to strip metadata (SA-9); accept only the configured file types.
3. Compute `file_sha256`; reject confirmed duplicate reference or file hash with 409 (database constraints arbitrate); weak amount/date similarity is only a reviewer hint stored, never a decision.
4. Resolve the effective `plan_price_id` for the plan, snapshot `expected_amount/currency/period_days` immutably; if no effective price version exists, refuse the submission (BLOCKED: DR-06) rather than inventing one.
5. In **one transaction**: insert `payment_proofs(status=submitted, attempt_no)`, create or reuse the `Subscription(pending_payment)` (resubmission links to the same subscription with a new `attempt_no`), insert `Payment(status=proof_submitted, source=manual_proof)`, insert `outbox_events(PaymentProofSubmitted)` (5 retries; idempotency proofId); then notify Ops and send an acknowledgement to the professor through the existing notification mechanism.
6. Withdrawal endpoint: allowed only while the proof is `submitted` and before review started; sets `withdrawn`, keeps the attempt data, does not activate the subscription, permits a new attempt within the limit; writes `audit_logs`.
7. Never send receipt content, reference text or any free text to any AI call (SA-8); never log receipt content or file names to application logs or Sentry.

## F. Explicit exclusions (do NOT implement in this prompt)
- Admin review (SA-P4).
- Electronic gateway, OCR, LLM analysis of receipts.
- Refunds.

## G. Security and architecture constraints (apply all)
- **File safety.** Magic Bytes are checked (not the extension), an antivirus scan runs before any storage write, and size/page limits are enforced (50 MB / 300 pages, §18). Rejected files return 422 and nothing is persisted (§8.3, risk #9).
- **Idempotency and reliability.** Every POST that creates a resource or deducts credit requires an `Idempotency-Key` header (UUID); the first result is stored for 24 hours in `idempotency_keys` together with `request_hash`; the same key with a different body returns 422 `Idempotency-Key Conflict`, and the same key with the same body returns the stored result without re-execution (§4.7, ADR-018). Job creation uses the Outbox pattern (`outbox_events` inserted in the same transaction as the business row, relayed by pg_cron) so that no job is silently lost (Sequence-Diagrams §16.1).
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **Capability gate (from M9).** Dormant capabilities return HTTP 404 (never 403) through `requireCapability(key)`; future and rejected capabilities have no route at all; no UI entry point references an inactive capability (§28.4, §28.8, ADR-026 fail-closed: any error, timeout or missing registry row behaves as `dormant`).
- **SuperAdmin invariants (ADR-032 §8 SA-1…SA-12, narrowed by ADR-033).** Data-access contract: `apps/admin` has no Service Role and no elevated DB connection string; it imports no `courses`/`exams`/`instructor-intelligence` module; it reads no academic tenant table (courses, materials, embeddings, questions, style profiles, `ai_usage`, `edit_observations`, `candidate_preferences`, Golden Dataset). Its ONLY cross-organization access today is the closed Type-2 exception registered in M10: the tables `subscriptions`, `payments` and `audit_logs`, through `fn_is_billing_ops`, where reads require `billing.view_cross_org`, writes require `billing.manage_cross_org` (two separate permissions, never combined), membership of the singleton `is_internal_ops` organization, and active 2FA; `audit_logs` is readable only for the explicit billing-related `action` allow-list. Global non-tenant configuration tables (`plans`, `plan_prices`, `ai_model_pricing`, read-only `capability_registry`) are not tenant data and need no exception. Cross-organization reads of `payment_proofs` and `admin_*`, any policy based on `analytics.view_cross_org`, and any dedicated projection-writer identity remain BLOCKED by DR-04 until an authoritative security decision permits them (ADR-033 §4, §8.3); never add a new Service-Role path, a new DB role, a `SECURITY DEFINER` aggregate function, or an RLS bypass to make an admin feature work. Every `/admin/*` route passes `requirePermission`; every write also passes `requireAAL2` (recent MFA step-up) and writes an `audit_logs` row with actor, action and before/after inside the same transaction. No free text and no receipt content ever reaches any AI call. Fail closed: any error or missing permission yields 404/403 with no detail. Hiding a navigation item is not authorization; the server checks every request.
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **AI Provider Gateway only.** Every call to an AI model (generation, embedding, classification, style analysis) goes through the single AI Provider Gateway in `ai-pipeline/` with retry and automatic failover to the fallback provider (§6.2, §4.6). Extracted document text is data only and is never concatenated into the system-instruction channel; system prompt and user content are separate fields on every call (§8.3). Every prompt template is versioned and immutable (§6.3). Structured output is validated with Zod (or equivalent) before persistence.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Capability inactive or missing registry row → 404 (fail closed).
- Unconfirmed email → rejected; attempt limit exceeded → rejected.
- Infected/oversized/wrong-type receipt → 422 and nothing persisted; image metadata is stripped on a fixture.
- Duplicate reference or hash against an active proof → 409; against a rejected one → accepted as a new attempt.
- Same `Idempotency-Key` returns the same proof; conflicting body → 422.
- Atomicity: an injected failure rolls back proof, subscription, payment and outbox together.
- Withdrawal after review began → 409; before → allowed and a new attempt is possible.
- No receipt content reaches Gateway payloads or logs (recorder + log scan).

## I. Definition of Done (all must be observable and true)
- A professor can submit and withdraw receipts exactly as specified, with atomic creation, duplicate protection, sanitized private storage and notifications; no receipt content reaches AI or logs.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt SA-P3. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### SA-P4 — Admin receipt review: queue, signed file link, approve/reject atomic commands

*Position: prompt 4 of 8 in Track SA. Prerequisites: SA-P1, SA-P2, SA-P3, M10-P3; DR-04 resolution for the read path.*

````markdown
# PROMPT SA-P4 — Admin receipt review: queue, signed file link, approve/reject atomic commands

## A. Identity and objective
- Prompt ID: **SA-P4**  |  Official stage: **Track SA — SuperAdmin P0 (ADR-032 §11 stage 'M10b', narrowed by ADR-033)**  |  Position in stage: 4 of 8  |  Serial step: 61 of 87 (manual section 5)
- Objective: Implement the Ops-side review commands: list/detail, a ≤60-second signed file link preceded by a `proof_viewed` audit row, and `PATCH /admin/payment-proofs/{id}` for approve and reject with atomic transactions and concurrency protection.
- Intended outcome: Approval atomically confirms payment and activates the subscription; rejection ends only the current attempt; concurrent decisions yield one success and one 409.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` — §3.3 atomic approval, §3.4 concurrency 409, §3.5 rejection/resubmission, §3.2 FX, §4 (authorization), §5 acceptance tests
- `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — §5.3 admin half, §7 API table, §8 SA-5, SA-6, SA-9
- `04-DESIGN/SuperAdmin-Panel-Spec.md` — §4.2 receipt queue, §4.3 receipt review screen, §5 professor payment journey
- `00-CORE/appendices/Sequence-Diagrams.md` — §16.6b (ConfirmManualPaymentCommand reuse)

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- SA-P1…SA-P3 complete.
- DR-04: the cross-organization read policy for `payment_proofs` and `admin_*`, any use of `analytics.view_cross_org` (including granting it to a membership) and any dedicated projection-writer identity are not implemented until the owner/security resolution is recorded in `DOCS_ROOT/_meta/OWNER-DECISIONS.md` (ADR-033 §4 and §8.3). Without it, write only the Domain/Application logic and tests that use the test harness's privileged setup; add no Ops SELECT/UPDATE policy on those tables. The Type-2 exception for `subscriptions`, `payments` and `audit_logs` (M10-P2) is NOT blocked and stays exactly as registered.

## E. Implementation instructions (ordered)
1. Implement the Domain commands `ReviewPaymentProofCommand` (which reuses `ConfirmManualPaymentCommand` from M10) as pure application/domain logic with the database access behind repository interfaces.
2. `GET /admin/payment-proofs` (queue with count and age), `GET /admin/payment-proofs/{id}`, `GET /admin/payment-proofs/{id}/file`: the file endpoint **writes the `proof_viewed` audit row first**, then issues a signed URL valid ≤ 60 seconds; permanent URLs never exist; academic content is never displayed.
3. `PATCH /admin/payment-proofs/{id}`: permission `billing.manage_cross_org` + `requireAAL2`. Approval input: confirmed amount, currency and `fx_rate_to_usd` (rate meaning: dollars per unit; 1 for USD; the audit row records the source of the manually entered rate or the reason; no automatic external FX call). Accept only if the proof is still `submitted`, else 409.
4. Approval transaction (one commit): proof `approved`, payment `confirmed` with `amount_usd` and `fx_rate_to_usd`, subscription `active` with `current_period_end` from the snapshotted `expected_period_days`, `audit_logs` row (actor, action `proof_reviewed`, before/after), outbox `SubscriptionActivated`. If any part fails, nothing remains (no confirmed payment with an inactive subscription).
5. Rejection transaction: proof `rejected` with `reject_reason_code` from the closed list and a `reject_message` shown only to the professor (never to any AI), audit row, outbox `PaymentProofReviewed`; the subscription stays `pending_payment`; the old attempt remains stored.
6. If the claimed or confirmed amount differs from `expected_amount`, surface the mismatch to the reviewer; apply no override rule beyond what `04-DESIGN/SuperAdmin-Panel-Spec.md` §4.3 defines — read it and implement only what it states; do not auto-reject.
7. Notify the professor (confirmation or reason) via the existing notification mechanism.

## F. Explicit exclusions (do NOT implement in this prompt)
- Any Ops SELECT/UPDATE RLS policy on `payment_proofs` before DR-04 is resolved.
- OCR or LLM review, automatic refunds, impersonation.
- Subscription cancel/comp commands (SA-P5).

## G. Security and architecture constraints (apply all)
- **SuperAdmin invariants (ADR-032 §8 SA-1…SA-12, narrowed by ADR-033).** Data-access contract: `apps/admin` has no Service Role and no elevated DB connection string; it imports no `courses`/`exams`/`instructor-intelligence` module; it reads no academic tenant table (courses, materials, embeddings, questions, style profiles, `ai_usage`, `edit_observations`, `candidate_preferences`, Golden Dataset). Its ONLY cross-organization access today is the closed Type-2 exception registered in M10: the tables `subscriptions`, `payments` and `audit_logs`, through `fn_is_billing_ops`, where reads require `billing.view_cross_org`, writes require `billing.manage_cross_org` (two separate permissions, never combined), membership of the singleton `is_internal_ops` organization, and active 2FA; `audit_logs` is readable only for the explicit billing-related `action` allow-list. Global non-tenant configuration tables (`plans`, `plan_prices`, `ai_model_pricing`, read-only `capability_registry`) are not tenant data and need no exception. Cross-organization reads of `payment_proofs` and `admin_*`, any policy based on `analytics.view_cross_org`, and any dedicated projection-writer identity remain BLOCKED by DR-04 until an authoritative security decision permits them (ADR-033 §4, §8.3); never add a new Service-Role path, a new DB role, a `SECURITY DEFINER` aggregate function, or an RLS bypass to make an admin feature work. Every `/admin/*` route passes `requirePermission`; every write also passes `requireAAL2` (recent MFA step-up) and writes an `audit_logs` row with actor, action and before/after inside the same transaction. No free text and no receipt content ever reaches any AI call. Fail closed: any error or missing permission yields 404/403 with no detail. Hiding a navigation item is not authorization; the server checks every request.
- **ADR-033 scope limit.** The MVP admin surface is exactly: overview, payment-proof queue and review, subscriptions/payments (limited commands), recorded-AI-cost totals, and a billing-only audit view. Out of scope: plan/price/limit editing UI, expenses, provider invoices, 'net profit', team management, organization directory, funnel/retention, CSV export, advanced cost explorer, capabilities screen, operational health screen, electronic payment gateway, automatic refunds, OCR/LLM on receipts, impersonation. The UI must never use the phrase 'net profit'; the three permitted figures are 'Confirmed cash revenue', 'Recorded AI cost', and 'Revenue after recorded AI cost' with the fixed note that the last one does not deduct fixed expenses, fees, taxes or unrecorded adjustments.
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **Idempotency and reliability.** Every POST that creates a resource or deducts credit requires an `Idempotency-Key` header (UUID); the first result is stored for 24 hours in `idempotency_keys` together with `request_hash`; the same key with a different body returns 422 `Idempotency-Key Conflict`, and the same key with the same body returns the stored result without re-execution (§4.7, ADR-018). Job creation uses the Outbox pattern (`outbox_events` inserted in the same transaction as the business row, relayed by pg_cron) so that no job is silently lost (Sequence-Diagrams §16.1).
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Two concurrent approvals of one proof → exactly one succeeds, the other 409.
- Failure injected at each step of approval → complete rollback.
- Rejection does not activate the subscription; resubmission keeps the old attempt and creates a new `attempt_no`.
- A plan price change after submission does not change the stored `expected_*` of an old attempt.
- `proof_viewed` row exists before the signed URL is returned; the URL expires within 60 seconds.
- Admin without `billing.manage_cross_org`, or with stale MFA → denied before business logic.
- Every decision writes an `audit_logs` row; academic tables are not readable by the admin session.
- Ops-RLS integration tests run only after DR-04 is resolved; until then record BLOCKED.

## I. Definition of Done (all must be observable and true)
- Atomic approve/reject with concurrency protection and audit are proven at the domain/service level; the Ops read/write RLS path is implemented only after DR-04 resolution, otherwise reported BLOCKED.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.
- If activating the read path appears to require any new exception, a new DB role, `SECURITY DEFINER` aggregates or Service Role, STOP (DR-04).

## Execution boundary
Execute only prompt SA-P4. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### SA-P5 — Subscriptions and payments admin: limited list and cancel/comp commands

*Position: prompt 5 of 8 in Track SA. Prerequisites: SA-P1, SA-P2, M10-P2.*

````markdown
# PROMPT SA-P5 — Subscriptions and payments admin: limited list and cancel/comp commands

## A. Identity and objective
- Prompt ID: **SA-P5**  |  Official stage: **Track SA — SuperAdmin P0 (ADR-032 §11 stage 'M10b', narrowed by ADR-033)**  |  Position in stage: 5 of 8  |  Serial step: 62 of 87 (manual section 5)
- Objective: Extend the existing M10 routes `GET/PATCH /admin/subscriptions` and `/admin/payments` (ADR-032 §7: 'existing from M10') with the limited read list and the only allowed commands: cancel per a valid transition and grant `comp` with a mandatory reason — no direct row editing.
- Intended outcome: Ops can list and perform the two commands within the existing three-table Type-2 exception; `comp` is never counted as revenue.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` — §1.1 item 3, §2.1 (comp not revenue)
- `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — §7 (`GET/PATCH /admin/subscriptions` and `/admin/payments`)
- `02-TESTING/Testing-Strategy.md` — §22.6 lifecycle matrix

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- SA-P1/P2 complete; Type-2 exception (M10-P2) covers `subscriptions`/`payments` only.

## E. Implementation instructions (ordered)
1. Read endpoints (cursor pagination, limited fields) for subscriptions and payments under `billing.view_cross_org`.
2. `PATCH` cancel: allowed only along a valid transition of the lifecycle matrix; `cancelled` terminal; audit row; `AAL2`.
3. `comp` grant: creates a subscription/payment with `source=comp`, mandatory reason recorded in `audit_logs`, `amount_usd = 0`, excluded from `confirmed_cash_revenue_usd`; AAL2 + `billing.manage_cross_org`.
4. Reject any attempt at free-form editing of rows; no endpoint updates arbitrary columns.
5. Keep every operation inside the three-table exception; no read of any other table.

## F. Explicit exclusions (do NOT implement in this prompt)
- Plan/price/limit editing.
- Refund handling.
- Other cross-org reads.

## G. Security and architecture constraints (apply all)
- **SuperAdmin invariants (ADR-032 §8 SA-1…SA-12, narrowed by ADR-033).** Data-access contract: `apps/admin` has no Service Role and no elevated DB connection string; it imports no `courses`/`exams`/`instructor-intelligence` module; it reads no academic tenant table (courses, materials, embeddings, questions, style profiles, `ai_usage`, `edit_observations`, `candidate_preferences`, Golden Dataset). Its ONLY cross-organization access today is the closed Type-2 exception registered in M10: the tables `subscriptions`, `payments` and `audit_logs`, through `fn_is_billing_ops`, where reads require `billing.view_cross_org`, writes require `billing.manage_cross_org` (two separate permissions, never combined), membership of the singleton `is_internal_ops` organization, and active 2FA; `audit_logs` is readable only for the explicit billing-related `action` allow-list. Global non-tenant configuration tables (`plans`, `plan_prices`, `ai_model_pricing`, read-only `capability_registry`) are not tenant data and need no exception. Cross-organization reads of `payment_proofs` and `admin_*`, any policy based on `analytics.view_cross_org`, and any dedicated projection-writer identity remain BLOCKED by DR-04 until an authoritative security decision permits them (ADR-033 §4, §8.3); never add a new Service-Role path, a new DB role, a `SECURITY DEFINER` aggregate function, or an RLS bypass to make an admin feature work. Every `/admin/*` route passes `requirePermission`; every write also passes `requireAAL2` (recent MFA step-up) and writes an `audit_logs` row with actor, action and before/after inside the same transaction. No free text and no receipt content ever reaches any AI call. Fail closed: any error or missing permission yields 404/403 with no detail. Hiding a navigation item is not authorization; the server checks every request.
- **ADR-033 scope limit.** The MVP admin surface is exactly: overview, payment-proof queue and review, subscriptions/payments (limited commands), recorded-AI-cost totals, and a billing-only audit view. Out of scope: plan/price/limit editing UI, expenses, provider invoices, 'net profit', team management, organization directory, funnel/retention, CSV export, advanced cost explorer, capabilities screen, operational health screen, electronic payment gateway, automatic refunds, OCR/LLM on receipts, impersonation. The UI must never use the phrase 'net profit'; the three permitted figures are 'Confirmed cash revenue', 'Recorded AI cost', and 'Revenue after recorded AI cost' with the fixed note that the last one does not deduct fixed expenses, fees, taxes or unrecorded adjustments.
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Invalid cancel transition → 409.
- `comp` without reason → 422; `comp` is excluded from revenue totals (fixture).
- Free-form update attempt → no such endpoint (404/405).
- Every command writes an audit row; stale MFA → denied.
- Admin session cannot read any table outside the three-table scope.

## I. Definition of Done (all must be observable and true)
- List and the two commands work with audit and AAL2; `comp` never counts as revenue.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt SA-P5. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### SA-P6 — Overview and AI-cost read model with delay states and honest accounting semantics

*Position: prompt 6 of 8 in Track SA. Prerequisites: SA-P2, M4-P4 (which exposes the projection lag/DLQ state); DR-04 for admin_* reads.*

````markdown
# PROMPT SA-P6 — Overview and AI-cost read model with delay states and honest accounting semantics

## A. Identity and objective
- Prompt ID: **SA-P6**  |  Official stage: **Track SA — SuperAdmin P0 (ADR-032 §11 stage 'M10b', narrowed by ADR-033)**  |  Position in stage: 6 of 8  |  Serial step: 63 of 87 (manual section 5)
- Objective: Implement `GET /admin/overview` and `GET /admin/finance/ai-costs` with the exact ADR-033 §2 semantics, `last_updated_at`/delayed states and no misleading zeros.
- Intended outcome: The computation and service layer are built and tested; the endpoints (guarded by `analytics.view_cross_org`, ADR-032 §7) cannot be activated until DR-04 allows that permission and the `admin_*`/`payment_proofs` reads. Overview shows confirmed cash revenue, recorded AI cost, revenue after recorded AI cost (with the fixed note), active subscriptions, and pending receipt count/age; AI cost totals by purpose/model; any unavailable source is shown as unavailable, never as zero.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` — §2.1–2.3 semantics, §4 last bullets (last_updated_at; no zero on failure)
- `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — §6 (KPI catalog: only the P0 subset), §5.2
- `04-DESIGN/SuperAdmin-Panel-Spec.md` — §4.1 overview screen, §4.5 AI cost screen

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- SA-P2 and M4-P4 complete (M4-P4 already exposes the projection lag and DLQ state that this prompt turns into delay states).
- DR-04: the cross-organization read policy for `payment_proofs` and `admin_*`, any use of `analytics.view_cross_org` (including granting it to a membership) and any dedicated projection-writer identity are not implemented until the owner/security resolution is recorded in `DOCS_ROOT/_meta/OWNER-DECISIONS.md` (ADR-033 §4 and §8.3). Without it, write only the Domain/Application logic and tests that use the test harness's privileged setup; add no Ops SELECT/UPDATE policy on those tables. The Type-2 exception for `subscriptions`, `payments` and `audit_logs` (M10-P2) is NOT blocked and stays exactly as registered.

## E. Implementation instructions (ordered)
1. `confirmed_cash_revenue_usd` = Σ `payments.amount_usd` for confirmed payments in the period by confirmation time; exclude rejected, pending and `comp`; no automatic refund adjustments (source: `payments`, inside the existing exception).
2. `recorded_ai_cost_usd` = Σ `cost_usd` from `admin_cost_ledger` (call-time price snapshot); label it 'Recorded AI cost', never 'provider invoice'. Source read is subject to DR-04.
3. `revenue_after_recorded_ai_cost_usd = confirmed_cash_revenue_usd − recorded_ai_cost_usd`, shown with the fixed note that fixed expenses, fees, taxes and unrecorded adjustments are not deducted. Never show 'net profit' or a margin.
4. Active subscriptions count from `subscriptions`; pending receipts count/oldest age from `payment_proofs` (DR-04).
5. Each figure returns `last_updated_at` or a `delayed`/`unavailable` state when its source is stale or its handler is failing (DLQ > 0); do not return zero when a source failed.
6. Use `security_invoker` views or equivalent queries under the caller's identity; no materialized views (A32 §6).
7. The trusted handler writes `admin_*` only (M4-P4); this prompt adds no write path.

## F. Explicit exclusions (do NOT implement in this prompt)
- Funnel, retention, MRR, plan P&L, expenses, provider invoice variance, cost per question explorer (ADR-033 §1.2).
- Any use of the phrase 'net profit'.

## G. Security and architecture constraints (apply all)
- **SuperAdmin invariants (ADR-032 §8 SA-1…SA-12, narrowed by ADR-033).** Data-access contract: `apps/admin` has no Service Role and no elevated DB connection string; it imports no `courses`/`exams`/`instructor-intelligence` module; it reads no academic tenant table (courses, materials, embeddings, questions, style profiles, `ai_usage`, `edit_observations`, `candidate_preferences`, Golden Dataset). Its ONLY cross-organization access today is the closed Type-2 exception registered in M10: the tables `subscriptions`, `payments` and `audit_logs`, through `fn_is_billing_ops`, where reads require `billing.view_cross_org`, writes require `billing.manage_cross_org` (two separate permissions, never combined), membership of the singleton `is_internal_ops` organization, and active 2FA; `audit_logs` is readable only for the explicit billing-related `action` allow-list. Global non-tenant configuration tables (`plans`, `plan_prices`, `ai_model_pricing`, read-only `capability_registry`) are not tenant data and need no exception. Cross-organization reads of `payment_proofs` and `admin_*`, any policy based on `analytics.view_cross_org`, and any dedicated projection-writer identity remain BLOCKED by DR-04 until an authoritative security decision permits them (ADR-033 §4, §8.3); never add a new Service-Role path, a new DB role, a `SECURITY DEFINER` aggregate function, or an RLS bypass to make an admin feature work. Every `/admin/*` route passes `requirePermission`; every write also passes `requireAAL2` (recent MFA step-up) and writes an `audit_logs` row with actor, action and before/after inside the same transaction. No free text and no receipt content ever reaches any AI call. Fail closed: any error or missing permission yields 404/403 with no detail. Hiding a navigation item is not authorization; the server checks every request.
- **ADR-033 scope limit.** The MVP admin surface is exactly: overview, payment-proof queue and review, subscriptions/payments (limited commands), recorded-AI-cost totals, and a billing-only audit view. Out of scope: plan/price/limit editing UI, expenses, provider invoices, 'net profit', team management, organization directory, funnel/retention, CSV export, advanced cost explorer, capabilities screen, operational health screen, electronic payment gateway, automatic refunds, OCR/LLM on receipts, impersonation. The UI must never use the phrase 'net profit'; the three permitted figures are 'Confirmed cash revenue', 'Recorded AI cost', and 'Revenue after recorded AI cost' with the fixed note that the last one does not deduct fixed expenses, fees, taxes or unrecorded adjustments.
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Revenue excludes rejected/pending/comp payments (fixtures).
- Cost totals unaffected by event redelivery and by later price changes.
- Handler failure → response marked delayed/unavailable, never zero or complete.
- UI/API strings contain neither 'net profit' nor a margin figure (scan).
- Read-path RLS tests are executed only after DR-04 resolution; until then BLOCKED.

## I. Definition of Done (all must be observable and true)
- Metrics follow the ADR-033 semantics with delay states; the endpoints are BLOCKED for activation until DR-04 permits `analytics.view_cross_org` and the `admin_*`/`payment_proofs` reads, while the revenue/subscription computation is built and tested at service level.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt SA-P6. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### SA-P7 — Admin P0 user interface: five screens in Arabic RTL

*Position: prompt 7 of 8 in Track SA. Prerequisites: SA-P1, SA-P4, SA-P5, SA-P6.*

````markdown
# PROMPT SA-P7 — Admin P0 user interface: five screens, bilingual EN/LTR + AR/RTL

## A. Identity and objective
- Prompt ID: **SA-P7**  |  Official stage: **Track SA — SuperAdmin P0 (ADR-032 §11 stage 'M10b', narrowed by ADR-033)**  |  Position in stage: 7 of 8  |  Serial step: 64 of 87 (manual section 5)
- Objective: Build the P0 admin UI: overview, receipt queue and detail, subscriptions/payments, AI cost totals, and the audit view entry, following the SuperAdmin Panel Spec within the ADR-033 limits.
- Intended outcome: A usable bilingual English LTR / Arabic RTL admin application with loading/empty/error/conflict/expired states and step-up modals, with no out-of-scope screen.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `04-DESIGN/SuperAdmin-Panel-Spec.md` — entire document, read fully: §1 MVP limits, §3 navigation/permissions, §4.1–4.6 P0 screens, §6 states; build only the P0 subset
- `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` — §1.1, §1.2, §2.3, §3, §4
- `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — §8 SA-6, SA-7, SA-11
- `03-PRODUCT/MVP-Roadmap.md` — M10 §5 (admin UI is separate)
- `00-CORE/appendices/ADR-034-Professor-Workspace-and-Exam-Lifecycle.md` — D2/D9 (bilingual hybrid P0 direction)
## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- SA-P1, SA-P4, SA-P5, SA-P6 complete. If DR-04 is unresolved, build the screens against the implemented endpoints and show explicit 'unavailable' states for blocked data; do not use fake data in shipped code (the HTML prototype in `04-DESIGN/UI-Prototype-Brief.md` uses fake data for design review only).

## E. Implementation instructions (ordered)
1. Overview screen: present the ADR-033-permitted financial figures with the fixed note, active subscriptions, pending receipt count/age, recorded AI-cost totals, last-updated indicator and honest delayed/unavailable states. The owner-approved Hybrid direction may combine these P0 business overview elements with the receipt-ageing attention items; it does not authorize a general system-operations dashboard.
2. Receipt queue (oldest first, age badges, >24h highlight) and receipt detail: file opened through the signed-link endpoint (opening records `proof_viewed`), approve (confirmed amount, currency, FX rate/reason) and reject (code + message) with a confirmation dialog and a step-up MFA prompt; show 409 conflict and link-expired states.
3. Subscriptions/payments screen: EXTEND the screen created in M10-P4 (do not build a second one) with the limited list and the cancel and comp (reason required) commands, each with confirmation and step-up.
4. AI cost totals screen: total recorded cost and a simple breakdown by purpose and model, with data-delay state.
5. Audit view entry (the screen is completed in SA-P8).
6. No screen or navigation for out-of-scope features (ADR-033 §1.2). Never use 'net profit'. Strict CSP; no third-party scripts; no content from receipts rendered as HTML.

## F. Explicit exclusions (do NOT implement in this prompt)
- Out-of-scope screens listed in ADR-033 §1.2.
- Team management, impersonation, CSV export, charts beyond the specified simple breakdown.

## G. Security and architecture constraints (apply all)
- **SuperAdmin invariants (ADR-032 §8 SA-1…SA-12, narrowed by ADR-033).** Data-access contract: `apps/admin` has no Service Role and no elevated DB connection string; it imports no `courses`/`exams`/`instructor-intelligence` module; it reads no academic tenant table (courses, materials, embeddings, questions, style profiles, `ai_usage`, `edit_observations`, `candidate_preferences`, Golden Dataset). Its ONLY cross-organization access today is the closed Type-2 exception registered in M10: the tables `subscriptions`, `payments` and `audit_logs`, through `fn_is_billing_ops`, where reads require `billing.view_cross_org`, writes require `billing.manage_cross_org` (two separate permissions, never combined), membership of the singleton `is_internal_ops` organization, and active 2FA; `audit_logs` is readable only for the explicit billing-related `action` allow-list. Global non-tenant configuration tables (`plans`, `plan_prices`, `ai_model_pricing`, read-only `capability_registry`) are not tenant data and need no exception. Cross-organization reads of `payment_proofs` and `admin_*`, any policy based on `analytics.view_cross_org`, and any dedicated projection-writer identity remain BLOCKED by DR-04 until an authoritative security decision permits them (ADR-033 §4, §8.3); never add a new Service-Role path, a new DB role, a `SECURITY DEFINER` aggregate function, or an RLS bypass to make an admin feature work. Every `/admin/*` route passes `requirePermission`; every write also passes `requireAAL2` (recent MFA step-up) and writes an `audit_logs` row with actor, action and before/after inside the same transaction. No free text and no receipt content ever reaches any AI call. Fail closed: any error or missing permission yields 404/403 with no detail. Hiding a navigation item is not authorization; the server checks every request.
- **ADR-033 scope limit.** The MVP admin surface is exactly: overview, payment-proof queue and review, subscriptions/payments (limited commands), recorded-AI-cost totals, and a billing-only audit view. Out of scope: plan/price/limit editing UI, expenses, provider invoices, 'net profit', team management, organization directory, funnel/retention, CSV export, advanced cost explorer, capabilities screen, operational health screen, electronic payment gateway, automatic refunds, OCR/LLM on receipts, impersonation. The UI must never use the phrase 'net profit'; the three permitted figures are 'Confirmed cash revenue', 'Recorded AI cost', and 'Revenue after recorded AI cost' with the fixed note that the last one does not deduct fixed expenses, fees, taxes or unrecorded adjustments.
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- E2E: Ops approves a test receipt and rejects another; conflict and expired-link states render.
- Static scan: no 'net profit' string, no out-of-scope navigation items, no Service Role and no academic tenant data in the admin bundle; exactly one admin application and one subscription/payment screen exist.
- English LTR and Arabic RTL rendering verified, including direction-aware tables/navigation; server authorization still enforced when navigation is bypassed by direct URL.
- Step-up prompt appears for every write.

## I. Definition of Done (all must be observable and true)
- All P0 screens work end to end against the implemented APIs, show honest unavailable/delayed states, and expose nothing out of scope.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt SA-P7. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### SA-P8 — Billing-only audit view, 24-hour alert and the ADR-033 acceptance suite

*Position: prompt 8 of 8 in Track SA. Prerequisites: SA-P4…SA-P7; DR-06 alert destination.*

````markdown
# PROMPT SA-P8 — Billing-only audit view, 24-hour alert and the ADR-033 acceptance suite

## A. Identity and objective
- Prompt ID: **SA-P8**  |  Official stage: **Track SA — SuperAdmin P0 (ADR-032 §11 stage 'M10b', narrowed by ADR-033)**  |  Position in stage: 8 of 8  |  Serial step: 65 of 87 (manual section 5)
- Objective: Finish the P0 with the read-only billing audit view, the >24 h unreviewed-receipt operational alert, and the complete ADR-033 §5 acceptance tests plus the end-to-end paid-activation cycle.
- Intended outcome: Every financial decision and receipt view is auditable in a restricted view; the alert fires and shows last update; all acceptance tests pass or are BLOCKED with their DR.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` — §1.1 items 6–7, §5 (all eleven tests)
- `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — §3 (audit action allow-list), §6 alerts, §10 tests (isolation, insert-only, etc.)
- `02-TESTING/Testing-Strategy.md` — §22.2

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- SA-P1…SA-P7 complete.
- Alert destination and DLQ review procedure are DR-06 values; without them the alert delivery is BLOCKED (the alert logic and in-panel indicator still ship).

## E. Implementation instructions (ordered)
1. `GET /admin/audit-logs`: read-only; restricted to the explicit `action` allow-list limited to billing/receipt actions needed by `billing.view_cross_org` (existing billing actions plus `proof_viewed` and `proof_reviewed`; `finance.*`/`config.*` are out of MVP); no general platform-wide search. Extending the `audit_logs` allow-list beyond what M10-P2 registered requires confirming DR-04 first.
2. Operational alert: any receipt in `submitted` older than 24 hours raises an alert with the last-updated time shown in the panel; do not rely on optional email for path safety.
3. Write the ADR-033 §5 acceptance suite (CI/E2E): ordinary professor reads no cross-org or `admin_*` data; unauthorized admin denied by the server on direct calls; non-recent MFA write rejected; concurrent approvals → one success and one 409; mid-approval failure rolls back all changes; rejection does not activate and resubmission keeps the old attempt with a new number; price change leaves stored expected price intact; `AIUsageRecorded` redelivery does not double cost and price change does not recompute old events; handler failure shows delayed/DLQ and no misleading total; every financial decision and file view is in `audit_logs`; no Service Role or receipt content in the browser bundle or application logs.
4. Write the end-to-end cycle test on Staging: register → submit receipt → Ops approves → first generation succeeds; and reject → resubmit → approve.
5. Run ADR-032 §10 tests that fall inside the P0 scope (Ops isolation; insert-only on `admin_*`) as part of the suite.

## F. Explicit exclusions (do NOT implement in this prompt)
- Any out-of-scope capability.
- Opening the payment path in Production (requires DR-06/DR-07).

## G. Security and architecture constraints (apply all)
- **SuperAdmin invariants (ADR-032 §8 SA-1…SA-12, narrowed by ADR-033).** Data-access contract: `apps/admin` has no Service Role and no elevated DB connection string; it imports no `courses`/`exams`/`instructor-intelligence` module; it reads no academic tenant table (courses, materials, embeddings, questions, style profiles, `ai_usage`, `edit_observations`, `candidate_preferences`, Golden Dataset). Its ONLY cross-organization access today is the closed Type-2 exception registered in M10: the tables `subscriptions`, `payments` and `audit_logs`, through `fn_is_billing_ops`, where reads require `billing.view_cross_org`, writes require `billing.manage_cross_org` (two separate permissions, never combined), membership of the singleton `is_internal_ops` organization, and active 2FA; `audit_logs` is readable only for the explicit billing-related `action` allow-list. Global non-tenant configuration tables (`plans`, `plan_prices`, `ai_model_pricing`, read-only `capability_registry`) are not tenant data and need no exception. Cross-organization reads of `payment_proofs` and `admin_*`, any policy based on `analytics.view_cross_org`, and any dedicated projection-writer identity remain BLOCKED by DR-04 until an authoritative security decision permits them (ADR-033 §4, §8.3); never add a new Service-Role path, a new DB role, a `SECURITY DEFINER` aggregate function, or an RLS bypass to make an admin feature work. Every `/admin/*` route passes `requirePermission`; every write also passes `requireAAL2` (recent MFA step-up) and writes an `audit_logs` row with actor, action and before/after inside the same transaction. No free text and no receipt content ever reaches any AI call. Fail closed: any error or missing permission yields 404/403 with no detail. Hiding a navigation item is not authorization; the server checks every request.
- **ADR-033 scope limit.** The MVP admin surface is exactly: overview, payment-proof queue and review, subscriptions/payments (limited commands), recorded-AI-cost totals, and a billing-only audit view. Out of scope: plan/price/limit editing UI, expenses, provider invoices, 'net profit', team management, organization directory, funnel/retention, CSV export, advanced cost explorer, capabilities screen, operational health screen, electronic payment gateway, automatic refunds, OCR/LLM on receipts, impersonation. The UI must never use the phrase 'net profit'; the three permitted figures are 'Confirmed cash revenue', 'Recorded AI cost', and 'Revenue after recorded AI cost' with the fixed note that the last one does not deduct fixed expenses, fees, taxes or unrecorded adjustments.
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **Idempotency and reliability.** Every POST that creates a resource or deducts credit requires an `Idempotency-Key` header (UUID); the first result is stored for 24 hours in `idempotency_keys` together with `request_hash`; the same key with a different body returns 422 `Idempotency-Key Conflict`, and the same key with the same body returns the stored result without re-execution (§4.7, ADR-018). Job creation uses the Outbox pattern (`outbox_events` inserted in the same transaction as the business row, relayed by pg_cron) so that no job is silently lost (Sequence-Diagrams §16.1).
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- The full ADR-033 §5 list plus the end-to-end cycle.
- Audit view restricted to the allow-list (a non-billing action row is not returned).
- Alert fires for a synthetic receipt aged 25 hours.

## I. Definition of Done (all must be observable and true)
- The ADR-033 §5 acceptance suite passes (items blocked by DR-04/DR-06 are explicitly BLOCKED, not skipped); the audit view and alert exist.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt SA-P8. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### SA-G — Track SA completion gate

````markdown
# PROMPT SA-G — Track SA completion gate

## A. Identity and objective
- Prompt ID: **SA-G**  |  Stage: **Track SA — SuperAdmin P0 (ADR-032 §11 stage 'M10b', narrowed by ADR-033)** exit gate  |  Serial step: 66 of 87 (manual section 5)
- Objective: verify, against the complete source-defined scope, that Track SA — SuperAdmin P0 (ADR-032 §11 stage 'M10b', narrowed by ADR-033) is finished, integrated and safe. This is a verification-only prompt.

## B. Role and boundaries
You are the verifier. Do **not** implement features and do not fix defects here; a defect makes the affected requirement `FAIL` and names the prompt that must be re-run. You may run tests, queries and scans and add verification-only test files if a required test is missing from the repository. Do not weaken, skip or delete any test.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

- `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` — §1, §2, §3, §4, §5, §6
- `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — §8 SA-1…SA-12, §11
- `04-DESIGN/SuperAdmin-Panel-Spec.md` — all

## D. Preconditions
- SA-P1…SA-P8 report DoD PASS or documented BLOCKED.

## E. Verification procedure (ordered)
1. Verify each SA-1…SA-12 invariant by test or scan and record the evidence.
2. Run the full ADR-033 §5 acceptance list and the end-to-end cycle.
3. Verify the admin surface contains only the ADR-033 §1.1 P0 features and none of §1.2; scan strings for 'net profit'.
4. Verify the registry still lists exactly two entries and that no policy beyond the three-table scope exists unless DR-04 was resolved by the owner; if it was resolved, verify the resolution text is quoted in the code comment and the dual-review rule applies.
5. Verify the application boundary: exactly one admin application exists, the M10 screens/routes were extended and not duplicated, and a single shared guard layer is used.
6. Verify the data-access contract: the admin session reads only `subscriptions`, `payments`, `audit_logs` (billing action allow-list) cross-organization, no academic tenant table, no `payment_proofs`/`admin_*` read unless DR-04 was resolved by a recorded authoritative decision.
7. List all DR-04/DR-06/DR-07 dependent items still BLOCKED and state that real payments in Production remain disallowed until they are resolved.

## F. Explicit exclusions
- No new features, no scope expansion, no work belonging to a later stage, no edits to documentation under `DOCS_ROOT`.

## G. Constraints to re-verify
- **SuperAdmin invariants (ADR-032 §8 SA-1…SA-12, narrowed by ADR-033).** Data-access contract: `apps/admin` has no Service Role and no elevated DB connection string; it imports no `courses`/`exams`/`instructor-intelligence` module; it reads no academic tenant table (courses, materials, embeddings, questions, style profiles, `ai_usage`, `edit_observations`, `candidate_preferences`, Golden Dataset). Its ONLY cross-organization access today is the closed Type-2 exception registered in M10: the tables `subscriptions`, `payments` and `audit_logs`, through `fn_is_billing_ops`, where reads require `billing.view_cross_org`, writes require `billing.manage_cross_org` (two separate permissions, never combined), membership of the singleton `is_internal_ops` organization, and active 2FA; `audit_logs` is readable only for the explicit billing-related `action` allow-list. Global non-tenant configuration tables (`plans`, `plan_prices`, `ai_model_pricing`, read-only `capability_registry`) are not tenant data and need no exception. Cross-organization reads of `payment_proofs` and `admin_*`, any policy based on `analytics.view_cross_org`, and any dedicated projection-writer identity remain BLOCKED by DR-04 until an authoritative security decision permits them (ADR-033 §4, §8.3); never add a new Service-Role path, a new DB role, a `SECURITY DEFINER` aggregate function, or an RLS bypass to make an admin feature work. Every `/admin/*` route passes `requirePermission`; every write also passes `requireAAL2` (recent MFA step-up) and writes an `audit_logs` row with actor, action and before/after inside the same transaction. No free text and no receipt content ever reaches any AI call. Fail closed: any error or missing permission yields 404/403 with no detail. Hiding a navigation item is not authorization; the server checks every request.
- **ADR-033 scope limit.** The MVP admin surface is exactly: overview, payment-proof queue and review, subscriptions/payments (limited commands), recorded-AI-cost totals, and a billing-only audit view. Out of scope: plan/price/limit editing UI, expenses, provider invoices, 'net profit', team management, organization directory, funnel/retention, CSV export, advanced cost explorer, capabilities screen, operational health screen, electronic payment gateway, automatic refunds, OCR/LLM on receipts, impersonation. The UI must never use the phrase 'net profit'; the three permitted figures are 'Confirmed cash revenue', 'Recorded AI cost', and 'Revenue after recorded AI cost' with the fixed note that the last one does not deduct fixed expenses, fees, taxes or unrecorded adjustments.
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).

## H. Required checks
- Invariant tests/scans, acceptance suite, scope audit, registry review.

## I. Pass criteria
- P0 is ready only when the ADR-033 §5 tests pass; otherwise FAIL/BLOCKED with the exact list (ADR-033 §5).

## J. Required completion report (milestone completion report)
Produce a table with one row per requirement in the stage's coverage table (requirement, source, prompt ID, verification actually performed, evidence such as command output/query result/test name, status). Use exactly these statuses: `PASS` (all required scope and exit criteria satisfied, supported by evidence), `FAIL` (required implementation or verification incomplete or failing), `BLOCKED` (an authoritative decision or prerequisite is missing; cite the Decision Register entry). Then give the overall stage status. Do not declare `PASS` while any required item is incomplete unless the sources explicitly allow it to remain unresolved.

## K. Stop conditions
Stop and report if verification would require an undocumented decision, an unauthorized security exception, or a change of scope. Never infer a pass from the existence of files.

## Execution boundary
Execute only SA-G. A new stage must not begin until this gate passes and the owner authorizes it. After the report, stop.
````
