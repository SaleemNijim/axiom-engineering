## M12 — Observability & Resilience Hardening

**Objective.** Make failures visible and non-catastrophic before real load arrives (Roadmap M12; §20; ADR-030).

**Dependencies.** Official prerequisites: M0, M6, M9, M10. Serial-order prerequisites added by this manual: Track SA gate (ADR-032 §11 M12 hook: the dashboards are the panel screens), PL-1 (before M12-P1, for the edit-analysis monitoring) and PL-2 (before M12-P3, for the classifier-outage check). PL-4 runs after M12-P1 (Roadmap Track PL dependency on M12). Enables: M13, M14.

**Serial-order note.** M12 is interleaved with Track PL: `M12-P1` (needs PL-1 and the Track SA gate) → `PL-4` → `PL-G` → `M12-P2` → `M12-P3` (needs PL-2) → `M12-G`. This serialization adds no new official dependency; it follows the roadmap's own Track PL dependencies (M12 dashboards) and its M12 [ADR-031] monitoring and outage-test items.

**Prompts of this stage** (serial steps in section 5.1): `M12-P1` (step 71), `M12-P2` (step 74), `M12-P3` (step 75), `M12-G` (step 76).

### Requirements-to-prompts coverage (M12)

| Requirement | Source | Prompt ID | Prerequisites | Verification | Completion evidence (to be supplied in the report) | Status |
|---|---|---|---|---|---|---|
| Sentry wired across all environments | RM M12 §4, §8 | M12-P1 | M10 gate, SA gate, PL-1 | Test exception | Sentry event | Covered |
| Audit, Usage, Business dashboards; separate Engine-signal-failure view | RM M12 §4; ED §20 | M12-P1 | M10 gate, SA gate, PL-1 | Dashboard checks | Screens | Covered |
| [ADR-031] edit-analysis pipeline monitoring | RM M12 §4 | M12-P1 | M10 gate, SA gate, PL-1 | Dashboard check | Screens | Covered |
| [SA hook] dashboards are the panel screens, not parallel tools | A32 §11 M12 | M12-P1 | M10 gate, SA gate, PL-1 | Review | Review notes | Covered |
| Redis failure-mode classification (4 classes) + circuit breaker | RM M12 §4, §7, §8 | M12-P2 | M12-P1; Upstash Redis provisioned (M0) | Outage simulation | Test output | Covered by current source set (R-02); circuit-breaker N remains owner-configurable under DR-02 |
| usage_limits reserve/confirm independent of Redis | RM M12 §4 | M12-P2 | M12-P1; Upstash Redis provisioned (M0) | Static + outage test | Check output | Covered |
| [ADR-031] classifier/provider outage: question stays approved, observation failed, later re-run succeeds | RM M12 §8 | M12-P3 | M12-P1, M4-P4, PL-2 (the classifier exists) | Outage test | Test output | Covered |
| [SA hook] projection lag/DLQ visible; alert destination | A33 §4; A33 §6 | M12-P3 | M12-P1, M4-P4, PL-2 (the classifier exists) | Test | Test output | Covered; alert destination BLOCKED: DR-06 |

### M12-P1 — Sentry across environments and the Audit, Usage, Business dashboards

*Position: prompt 1 of 3 in M12. Prerequisites: M10 gate, SA gate, PL-1.*

````markdown
# PROMPT M12-P1 — Sentry across environments and the Audit, Usage, Business dashboards

## A. Identity and objective
- Prompt ID: **M12-P1**  |  Official stage: **M12 — Observability & Resilience Hardening**  |  Position in stage: 1 of 3  |  Serial step: 71 of 87 (manual section 5)
- Objective: Wire Sentry in every environment and build the three dashboards plus the separate Engine-signal-failure and (when present) edit-analysis views.
- Intended outcome: A simulated test exception appears in Staging Sentry within minutes; dashboards show real (even if zero) data.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M12 §4 bullets 1–3 and 6, §8, §10
- `00-CORE/Engineering-Document-v5.md` — §20 (observability: Audit, Usage, Business dashboards), §29 signal-failure logging
- `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — §11 M12 hook: Audit/Usage/Business dashboards become the SuperAdmin panel screens, not parallel tools
- `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` — §5 acceptance (panel shows data-delayed state)
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.7 Monitoring Verification table: Sentry test exception; the three dashboards show zero rather than 'missing'; synthetic error-rate alert actually arrives; health check per container; engine-signal failure logged separately

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M10 gate and Track SA gate passed (the panel screens exist); PL-1 passed (the `AnalyzeEditObservation` pipeline exists); Sentry projects exist (M0).

## E. Implementation instructions (ordered)
1. Wire Sentry (server and client) in Dev/Staging/Production with separate projects; scrub tokens, PII and academic content from events.
2. Implement the Audit dashboard (read from `audit_logs` within the caller's authorization), Usage dashboard and Business dashboard per §20, reusing the SuperAdmin screens built by Track SA (executed before M12) rather than creating a second parallel tool (ADR-032 §11 M12 hook).
3. Engine-signal-failure logging shown as its own dashboard, separate from generation failures.
4. Add monitoring of the `analysis_status` pending/failed backlog and of `AnalyzeEditObservation` retries and DLQ depth, logged separately from generation failures (PL-1 is complete at this point of the serial order).
5. Configure the error-rate threshold alert and verify it with a synthetic test that deliberately raises the error rate on Staging: the alert must actually arrive, not merely be configured (Runbook §32.7). The error-rate threshold value is not defined in the sources: take it from `DOCS_ROOT/_meta/OWNER-DECISIONS.md`; with no resolution, record BLOCKED for the threshold value only.
6. Dashboards must show real data or an explicit zero/empty state (zero, not 'does not exist'), never fabricated values.

## F. Explicit exclusions (do NOT implement in this prompt)
- New domain features.
- Any cross-organization read beyond what ADR-024/DR-04 allows.

## G. Security and architecture constraints (apply all)
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **SuperAdmin invariants (ADR-032 §8 SA-1…SA-12, narrowed by ADR-033).** Data-access contract: `apps/admin` has no Service Role and no elevated DB connection string; it imports no `courses`/`exams`/`instructor-intelligence` module; it reads no academic tenant table (courses, materials, embeddings, questions, style profiles, `ai_usage`, `edit_observations`, `candidate_preferences`, Golden Dataset). Its ONLY cross-organization access today is the closed Type-2 exception registered in M10: the tables `subscriptions`, `payments` and `audit_logs`, through `fn_is_billing_ops`, where reads require `billing.view_cross_org`, writes require `billing.manage_cross_org` (two separate permissions, never combined), membership of the singleton `is_internal_ops` organization, and active 2FA; `audit_logs` is readable only for the explicit billing-related `action` allow-list. Global non-tenant configuration tables (`plans`, `plan_prices`, `ai_model_pricing`, read-only `capability_registry`) are not tenant data and need no exception. Cross-organization reads of `payment_proofs` and `admin_*`, any policy based on `analytics.view_cross_org`, and any dedicated projection-writer identity remain BLOCKED by DR-04 until an authoritative security decision permits them (ADR-033 §4, §8.3); never add a new Service-Role path, a new DB role, a `SECURITY DEFINER` aggregate function, or an RLS bypass to make an admin feature work. Every `/admin/*` route passes `requirePermission`; every write also passes `requireAAL2` (recent MFA step-up) and writes an `audit_logs` row with actor, action and before/after inside the same transaction. No free text and no receipt content ever reaches any AI call. Fail closed: any error or missing permission yields 404/403 with no detail. Hiding a navigation item is not authorization; the server checks every request.
- **ADR-033 scope limit.** The MVP admin surface is exactly: overview, payment-proof queue and review, subscriptions/payments (limited commands), recorded-AI-cost totals, and a billing-only audit view. Out of scope: plan/price/limit editing UI, expenses, provider invoices, 'net profit', team management, organization directory, funnel/retention, CSV export, advanced cost explorer, capabilities screen, operational health screen, electronic payment gateway, automatic refunds, OCR/LLM on receipts, impersonation. The UI must never use the phrase 'net profit'; the three permitted figures are 'Confirmed cash revenue', 'Recorded AI cost', and 'Revenue after recorded AI cost' with the fixed note that the last one does not deduct fixed expenses, fees, taxes or unrecorded adjustments.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Raise a synthetic exception on Staging; it appears in Sentry within minutes.
- Each dashboard loads with real or explicit-empty data; the Engine-signal view is separate.
- Synthetic error-rate test on Staging: the alert is delivered.
- Forced failure of `scoreCitationConfidence` is logged separately from generation failure.
- Sentry payload scrub test: no token or professor content appears in a captured event.

## I. Definition of Done (all must be observable and true)
- All monitoring dashboards show real (even if zero) data; the Sentry test exception appears on Staging within minutes.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M12-P1. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M12-P2 — Redis failure-mode classification and circuit breaker

*Position: prompt 2 of 3 in M12. Prerequisites: M12-P1; Upstash Redis provisioned (M0).*

````markdown
# PROMPT M12-P2 — Redis failure-mode classification and circuit breaker

## A. Identity and objective
- Prompt ID: **M12-P2**  |  Official stage: **M12 — Observability & Resilience Hardening**  |  Position in stage: 2 of 3  |  Serial step: 74 of 87 (manual section 5)
- Objective: Implement explicit Redis failure-mode classification (ADR-030) and a lightweight circuit breaker, and prove `usage_limits` is Redis-independent.
- Intended outcome: Four path classes behave exactly as classified under a simulated Redis outage.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M12 §4 bullets 4–5, §7, §8
- `00-CORE/Engineering-Document-v5.md` — §4.5 (rate limiting via Upstash Redis), §8.1
- `02-TESTING/Testing-Strategy.md` — closing note: Redis failure behavior is part of the ADR-023→030 tests

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M12-P1 complete; ADR-030 binding behavior is reflected in the current source set (R-02); the circuit-breaker threshold N remains owner-configurable under DR-02.

## E. Implementation instructions (ordered)
1. Classify every Redis use into four path classes and implement: auth-adjacent rate limits (login, 2FA, password reset) **fail closed** with 503; general API rate limits **fail open with an alert**; cache **fails open transparently**, degrading to direct Postgres reads; exam generation/`usage_limits` reserve-confirm is entirely Postgres-based and structurally unaffected.
2. Add a lightweight circuit breaker around Redis calls: fast-fail after N consecutive failures and recover automatically (N is not defined in the sources: obtain it from `DOCS_ROOT/_meta/OWNER-DECISIONS.md` under DR-02; with no resolution, make it a documented configuration value and report it as unresolved rather than choosing a number silently).
3. Add a static/architectural check that no code path under `usage_limits` reserve/confirm imports the Redis client.
4. Verify the invariant: a Redis outage must never fail open on login, 2FA or password-reset paths.

## F. Explicit exclusions (do NOT implement in this prompt)
- New rate-limit policies beyond those documented (§4.5 limits).
- Using Redis for billing or usage accounting.

## G. Security and architecture constraints (apply all)
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Simulated Redis outage: auth-adjacent → 503; general API → allowed + alert; cache → silent degradation; exam generation → unaffected.
- Circuit breaker opens after N consecutive failures and recovers automatically.
- Static check on `usage_limits` independence.

## I. Definition of Done (all must be observable and true)
- Every Redis failure-mode test passes exactly as classified; no login/2FA/password-reset path can fail open.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M12-P2. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M12-P3 — [SA hook] Panel data-delay states and classifier-outage resilience check

*Position: prompt 3 of 3 in M12. Prerequisites: M12-P1, M4-P4, PL-2 (the classifier exists).*

````markdown
# PROMPT M12-P3 — [SA hook] Panel data-delay states and classifier-outage resilience check

## A. Identity and objective
- Prompt ID: **M12-P3**  |  Official stage: **M12 — Observability & Resilience Hardening (ADR-032 hook)**  |  Position in stage: 3 of 3  |  Serial step: 75 of 87 (manual section 5)
- Objective: Confirm the observability layer exposes the read-model delay/DLQ states required by ADR-033 and verify the ADR-031 classifier-outage behavior.
- Intended outcome: A documented, tested monitoring surface for projection lag/DLQ and for classifier outage with no question state change.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` — §4 (lag, DLQ, retry, alert; no misleading zeros), §5
- `03-PRODUCT/MVP-Roadmap.md` — M12 §8 [ADR-031] test
- `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — §5.1 (AIUsageRecorded 5 retries + DLQ)

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M12-P1 complete; M4-P4 projection handler exists; PL-2 passed (classification through the Gateway exists).

## E. Implementation instructions (ordered)
1. Expose projection lag, retry count and DLQ depth for the `AIUsageRecorded` handler to the dashboards (as operational metrics, no tenant content).
2. Add an alert when the cost projection lags beyond the owner-recorded threshold (DR-06 destination/threshold); with no owner value, record BLOCKED instead of choosing one.
3. Simulate a classifier/provider outage: the question stays approved, the observation is marked `failed`, and a later re-run succeeds.
4. Document runbook steps for DLQ replay without touching tenant tables outside the trusted handler.

## F. Explicit exclusions (do NOT implement in this prompt)
- New admin screens beyond the SA track.
- Any new bypass path.

## G. Security and architecture constraints (apply all)
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **SuperAdmin invariants (ADR-032 §8 SA-1…SA-12, narrowed by ADR-033).** Data-access contract: `apps/admin` has no Service Role and no elevated DB connection string; it imports no `courses`/`exams`/`instructor-intelligence` module; it reads no academic tenant table (courses, materials, embeddings, questions, style profiles, `ai_usage`, `edit_observations`, `candidate_preferences`, Golden Dataset). Its ONLY cross-organization access today is the closed Type-2 exception registered in M10: the tables `subscriptions`, `payments` and `audit_logs`, through `fn_is_billing_ops`, where reads require `billing.view_cross_org`, writes require `billing.manage_cross_org` (two separate permissions, never combined), membership of the singleton `is_internal_ops` organization, and active 2FA; `audit_logs` is readable only for the explicit billing-related `action` allow-list. Global non-tenant configuration tables (`plans`, `plan_prices`, `ai_model_pricing`, read-only `capability_registry`) are not tenant data and need no exception. Cross-organization reads of `payment_proofs` and `admin_*`, any policy based on `analytics.view_cross_org`, and any dedicated projection-writer identity remain BLOCKED by DR-04 until an authoritative security decision permits them (ADR-033 §4, §8.3); never add a new Service-Role path, a new DB role, a `SECURITY DEFINER` aggregate function, or an RLS bypass to make an admin feature work. Every `/admin/*` route passes `requirePermission`; every write also passes `requireAAL2` (recent MFA step-up) and writes an `audit_logs` row with actor, action and before/after inside the same transaction. No free text and no receipt content ever reaches any AI call. Fail closed: any error or missing permission yields 404/403 with no detail. Hiding a navigation item is not authorization; the server checks every request.
- **Track PL (ADR-031, Capture-only).** No consumption of preferences in generation, no preference-approval UI, no Critic loop, no DPO/LoRA, no automatic StyleProfile update. `getActivePreferences` stays a stub that throws `NotImplementedCapabilityError`. `statement` and `diff_json` never reach any Gateway payload. `SCIENTIFIC_CORRECTION`, `OTHER` and `UNCERTAIN` never become candidate preferences. No instructor's data is ever used for another instructor. No new Service-Role usage; the analysis worker uses the existing `queue-consumer` (Type 1).
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Handler failure → DLQ depth rises and an alert fires; replay succeeds idempotently.
- Classifier outage test.

## I. Definition of Done (all must be observable and true)
- Projection lag/DLQ visible; classifier outage leaves approvals intact and re-run succeeds.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M12-P3. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M12-G — M12 completion gate

````markdown
# PROMPT M12-G — M12 completion gate

## A. Identity and objective
- Prompt ID: **M12-G**  |  Stage: **M12 — Observability & Resilience Hardening** exit gate  |  Serial step: 76 of 87 (manual section 5)
- Objective: verify, against the complete source-defined scope, that M12 — Observability & Resilience Hardening is finished, integrated and safe. This is a verification-only prompt.

## B. Role and boundaries
You are the verifier. Do **not** implement features and do not fix defects here; a defect makes the affected requirement `FAIL` and names the prompt that must be re-run. You may run tests, queries and scans and add verification-only test files if a required test is missing from the repository. Do not weaken, skip or delete any test.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

- `03-PRODUCT/MVP-Roadmap.md` — M12 §8, §10

## D. Preconditions
- M12-P1…M12-P3 report DoD PASS or documented BLOCKED. (PL-4 is executed between M12-P1 and M12-P2 in the serial order; its result is verified by PL-G, not by this gate.)

## E. Verification procedure (ordered)
1. Raise the Sentry test exception; confirm arrival.
2. Run the Redis outage matrix and the breaker test; confirm `usage_limits` independence.
3. Open every dashboard and confirm real or explicit-empty data.
4. Confirm the classifier-outage test.
5. Run the RLS suite and Service-Role scan.

## F. Explicit exclusions
- No new features, no scope expansion, no work belonging to a later stage, no edits to documentation under `DOCS_ROOT`.

## G. Constraints to re-verify
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.

## H. Required checks
- Sentry test, Redis matrix, breaker test, dashboards review, RLS suite.

## I. Pass criteria
- All monitoring dashboards show real (even if zero) data; every Redis failure-mode test passes exactly as classified; no monitoring gap exists (Roadmap M12 DoD).

## J. Required completion report (milestone completion report)
Produce a table with one row per requirement in the stage's coverage table (requirement, source, prompt ID, verification actually performed, evidence such as command output/query result/test name, status). Use exactly these statuses: `PASS` (all required scope and exit criteria satisfied, supported by evidence), `FAIL` (required implementation or verification incomplete or failing), `BLOCKED` (an authoritative decision or prerequisite is missing; cite the Decision Register entry). Then give the overall stage status. Do not declare `PASS` while any required item is incomplete unless the sources explicitly allow it to remain unresolved.

## K. Stop conditions
Stop and report if verification would require an undocumented decision, an unauthorized security exception, or a change of scope. Never infer a pass from the existence of files.

## Execution boundary
Execute only M12-G. A new stage must not begin until this gate passes and the owner authorizes it. After the report, stop.
````
