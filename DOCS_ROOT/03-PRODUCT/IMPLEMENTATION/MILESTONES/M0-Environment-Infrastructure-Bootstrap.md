## M0 — Environment & Infrastructure Bootstrap

**Objective.** Stand up every approved external service so no later milestone is blocked waiting on infrastructure (Roadmap M0; Runbook §32.0–32.1). No domain logic.

**Dependencies.** Prerequisites: none (first milestone). Enables: M1.

**Prompts of this stage** (serial steps in section 5.1): `M0-P1` (step 1), `M0-P2` (step 2), `M0-P3` (step 3), `M0-P4` (step 4), `M0-P5` (step 5), `M0-G` (step 6).

### Requirements-to-prompts coverage (M0)

| Requirement | Source | Prompt ID | Prerequisites | Verification | Completion evidence (to be supplied in the report) | Status |
|---|---|---|---|---|---|---|
| Pre-flight checklist: every external prerequisite owned before deployment | RB §32.0 | M0-P1 | none | Evidence table reviewed by owner | Pre-flight status table with owner evidence | Covered |
| Open decisions recorded instead of guessed (sources, tooling, values) | README rules; ADR-033 §6; KG | M0-P1 | none | Inspection of decision file | OWNER-DECISIONS.md | Covered |
| Modular-monolith skeleton: shared modules package with empty module folders consumed by apps/web and apps/admin | RM M0 §4; ED §4.1, §26; A32 §2 D1 | M0-P2 | M0-P1 (and recorded owner resolutions for DR-02 items: package manager/monorepo tooling, test runner) | Folder-tree check; CI | Tree listing; CI run | Covered |
| [SA hook] Repository structure apps/web + apps/admin + shared package; admin CI checks 1–2 | A32 §2 D1, §8, §11 M0 | M0-P2 | M0-P1 (and recorded owner resolutions for DR-02 items: package manager/monorepo tooling, test runner) | Temporary-violation CI test | CI failure/green logs | Covered (layout and shared module path fixed by ADR-032 D1; only workspace tooling comes from DR-02) |
| Three separate environments with separate Supabase projects | RM M0 §7; ED §26; RB §32.1.3 | M0-P3 | M0-P1, M0-P2; owner-held credentials for each external service | Scripts + owner evidence | Per-environment verification output | Covered |
| Region chosen deliberately; pgvector and pg_cron enabled | RM M0 §3, §7; RB §32.1.1–2 | M0-P3 | M0-P1, M0-P2; owner-held credentials for each external service | Extension queries | Query output | Covered |
| All secrets per environment, never frontend-reachable | RM M0 §7; RB §32.1 table; ED §8.2 | M0-P3 | M0-P1, M0-P2; owner-held credentials for each external service | Name-only verification; bundle scan | Script output; CI log | Covered |
| [SA hook] Second Vercel project for admin; Cloudflare Access | A32 §11 M0; A33 §1.1 | M0-P3 | M0-P1, M0-P2; owner-held credentials for each external service | Configuration evidence | Owner evidence / note | Covered |
| Staging deploy responds to a health check | RM M0 §8 | M0-P4 | M0-P3 | HTTP check | curl output | Covered |
| Secret retrieval smoke test per environment | RM M0 §8 | M0-P4 | M0-P3 | Script | Script output | Covered |
| Claude Code operating system: root instructions, path-scoped module rules, Skills, Subagents, project permissions/hooks, independent QA workflow | Current Claude Code official docs; accepted ED §§4.1, 14.3 and 26; owner-approved Engineering Finalization decisions (2026-11-13) | M0-P5 | M0-P1, M0-P2, M0-P4 | CLI/config validation; rule-loading and permission smoke tests; QA read-only check | CLI/docs baseline, loaded context output, hook/permission results, file tree | Covered when verified; otherwise BLOCKED with exact environment/doc issue |
| AV-scan service reachability | RM M0 §8; RB §32.0 | M0-P4 | M0-P3 | EICAR test | Script output | Covered |
| One test call each to primary and fallback AI providers | RM M0 §6 | M0-P4 | M0-P3 | Script | Status/latency output | Covered |

### M0-P1 — Owner prerequisites and decision checkpoint (no product code)

*Position: prompt 1 of 5 in M0. Prerequisites: none.*

````markdown
# PROMPT M0-P1 — Owner prerequisites and decision checkpoint (no product code)

## A. Identity and objective
- Prompt ID: **M0-P1** | Stage: **M0 — Environment & Infrastructure Bootstrap** | Position: 1 of 5. | Serial step: 1 of 87
- Objective: verify the canonical owner-decision register and the §32.0 pre-flight prerequisites, identify only the decisions that directly block M0, and produce evidence-based readiness artifacts.
- Intended outcome: the existing `DOCS_ROOT/_meta/OWNER-DECISIONS.md` is validated in place (never recreated or duplicated); a pre-flight status table and DR-02 tooling questionnaire exist under `DOCS_ROOT/_meta/`; no application, database, infrastructure or CI code is written.

## B. Role and boundaries
You are the implementation agent, not the architect. Preserve the strict Engineering Freeze and execute only this prompt. Do not create a second decision register, rewrite frozen product/architecture documents, choose vendors or tooling, or reopen accepted ADRs. The owner-decision register and accepted ADRs are authoritative.

## C. Authoritative references
Read only these current sources and cited sections: `DOCS_ROOT/_meta/OWNER-DECISIONS.md`; `DOCS_ROOT/00-CORE/ADR-INDEX.md`; `DOCS_ROOT/01-OPERATIONS/Day-0-Bootstrap-Runbook.md` §32.0–32.1; `DOCS_ROOT/03-PRODUCT/MVP-Roadmap.md` M0 and Ground Rules; `DOCS_ROOT/00-CORE/Engineering-Document-v5.md` §§4.1, 4.4, 6.2, 8.2, 15.2 and 26; ADR-032 through ADR-041 only where they affect M0. Do not load the historical discussion addendum, monolithic prompt book or `99-ARCHIVE/` unless a current source explicitly cites a specific historical fact.

## D. Preconditions
- Workspace root, `DOCS_ROOT/` and `CODE_REPO/` are present. `CODE_REPO/` may contain only its placeholder at this point.
- The existing canonical register lists DR-01…DR-12 as open and DR-14…DR-20 as accepted through ADR-035…ADR-041. If a mismatch is found, report it; do not silently rewrite a frozen decision.
- DR-01…DR-12 remain open unless the canonical register already records an owner-approved resolution. DR-14…DR-20 are closed and must never be asked again. R-01…R-03 and DR-13/21/22 are already resolved in the canonical register.

## E. Ordered instructions
1. Inspect `OWNER-DECISIONS.md` and `ADR-INDEX.md`. Confirm every DR appears once; confirm DR-01…DR-12 remain the only open DRs in that register; confirm DR-14…DR-20 link to ADR-035…ADR-041; confirm R-01…R-03 and DR-13/21/22 are not reintroduced as open questions. Do not recreate or paraphrase the register.
2. Produce `DOCS_ROOT/_meta/PREFLIGHT-STATUS.md` with exactly the ten Runbook §32.0 items: Supabase project, Vercel account linked to repository, primary AI key, fallback-provider key, Upstash Redis, Cloudflare, Sentry, antivirus service, domain/TLS and transactional email. Use columns `Item | Purpose | Owner evidence supplied? | Status | Evidence/reference`. Set status to `UNKNOWN` unless direct owner-provided evidence exists. Never mark `OWNED` based on inference. Do not request or copy secret values; evidence must be a sanitized account/resource identifier or owner confirmation.
3. Produce `DOCS_ROOT/_meta/DR-02-TOOLING-QUESTIONNAIRE.md`. Enumerate only unresolved DR-02 selections from the canonical register: package manager/monorepo tool compatible with the fixed `apps/web` + `apps/admin` + shared-modules topology; test runner; migration tool; embedding model/provider; fallback AI provider; Worker host; queue technology; antivirus service; secrets service; PDF extraction library; Word/PDF export libraries; transactional email provider; admin MFA/step-up mechanism; and M12 circuit-breaker threshold. For each, quote the source constraint, affected milestone, whether it blocks M0 or a later stage, and leave the answer blank. Do not recommend or prefill a choice.
4. Identify which DRs block the next M0 card. M0-P2 is blocked only by the DR-02 package-manager/monorepo and test-runner selections. Other DR-02 items block only their dependent work. Do not overstate all open DRs as blockers for M0.
5. Review Runbook §32.0 and classify each pre-flight item strictly as `OWNED`, `NOT OWNED`, or `UNKNOWN` from direct evidence. List the evidence gap and owner action for each non-owned/unknown item. §32.1 provisioning must not begin until every required resource is actually owned.
6. Return a concise completion report and stop. No owner decision is made in this prompt. The owner reviews the readiness artifacts and supplies missing evidence/resolutions separately.

## F. Explicit exclusions
- No source-code, application, database, migration, infrastructure, CI or deployment changes.
- No new or amended ADR; no rewriting `OWNER-DECISIONS.md`; no change to the accepted architecture, roadmap, security boundary or product scope.
- No secret values in files, logs, screenshots, reports or command output.

## G. Security and architecture constraints
- Preserve the accepted modular-monolith topology and existing Service Role boundary exactly.
- Never read, print, copy or log `.env*`, tokens, private keys, database URLs or secret values.
- Do not run provisioning, production changes, external paid operations or deploys.
- Historical documents are provenance only and do not override current accepted sources.

## H. Verification and Definition of Done
- DR-01…DR-12 are present exactly once in the existing canonical register; DR-14…DR-20 are closed through ADR-035…ADR-041; no resolved records are made open again.
- Pre-flight table contains exactly the ten Runbook §32.0 items and all statuses are evidence-based.
- DR-02 questionnaire covers all currently unresolved choices and contains no agent-selected answers.
- The report identifies the exact DR-02 selections that block M0-P2 and does not claim other open DRs block unrelated work.
- No code, migration, database, CI or infrastructure artifacts were changed.

## I. Required completion report and stop condition
Report: register validation; files created; ten pre-flight statuses and evidence; DR-02 questions and blockers; checks actually executed; limitations; and `Definition of Done: PASS | FAIL | BLOCKED`. Stop after M0-P1 and wait for the owner's explicit authorization before M0-P2.

## Execution boundary
Execute M0-P1 only. Do not start M0-P2, create application code or provision infrastructure.
````

### M0-P2 — Repository skeleton, module folders and CI scaffold

*Position: prompt 2 of 5 in M0. Prerequisites: M0-P1 (and recorded owner resolutions for DR-02 items: package manager/monorepo tooling, test runner).*

````markdown
# PROMPT M0-P2 — Repository skeleton, module folders and CI scaffold

## A. Identity and objective
- Prompt ID: **M0-P2**  |  Official stage: **M0 — Environment & Infrastructure Bootstrap**  |  Position in stage: 2 of 5  |  Serial step: 2 of 87 (manual section 5)
- Objective: Create the empty modular-monolith skeleton as accepted ADR-032 D1 option (ب) defines it — one shared modules package consumed by two separately deployable Next.js (App Router) applications, `apps/web` and `apps/admin` — and a CI scaffold on GitHub Actions. Roadmap M0's 'skeleton Next.js app' is read together with that ADR (DR-03); this is not microservices.
- Intended outcome: A buildable repository containing `apps/web`, `apps/admin` (empty shell, to be extended — never duplicated — by M10-P4 and Track SA) and one shared modules package; empty module folders; lint/type-check/unit-test CI running green on an empty suite; no route handlers with real logic.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M0 §4 Backend/API, §5 Frontend
- `00-CORE/Engineering-Document-v5.md` — §4.1, §4.2, §26 (strict TypeScript, ESLint+Prettier, GitHub Actions, trunk-based development, Architecture Fitness Functions), §29.7
- `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — §2 D1 (separate Next.js admin app in the same repository, separate Vercel deployment, shares `/modules/*`); §11 M0 hook; §8 CI checks 1–2
- `00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md` — §1.1 item 1

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M0-P1 completed and the owner has recorded resolutions for the DR-02 items 'package manager / monorepo tooling' and 'test runner' in `DOCS_ROOT/_meta/OWNER-DECISIONS.md`. If either is blank, STOP (BLOCKED: DR-02).
- Read access to the code repository and permission to open branches/PRs.

## E. Implementation instructions (ordered)
1. Initialize the repository per the recorded tooling decision with TypeScript in strict mode, ESLint and Prettier (§26).
2. Create the workspace layout required by ADR-032 D1: `apps/web` (professor application), `apps/admin` (SuperAdmin application shell only), and one shared package holding the `/modules/*` code. This layout is fixed by accepted ADR-032 D1 (ب) (record R-01): do not create or offer a `/admin` route group or any alternative. The directory name and workspace wiring of the shared package follow the owner-selected monorepo tooling (DR-02), provided the documented module folder names under `/modules/*` are preserved.
3. Create the module folders, empty except for a short README each (module purpose and owned entities per §14.1): `modules/courses`, `modules/exams`, `modules/ai-pipeline`, `modules/instructor-intelligence` (with empty `signals/`, `contracts/`, `consumers-adapter/` per §29.7), `modules/billing`, `modules/tenants`. Do NOT create `/modules/department`, `/modules/enterprise` or any other dormant-capability module (§28.6). Do not create `preference-learning/` yet (Track PL).
4. Add Tailwind to `apps/web` and an empty authenticated-shell placeholder only; `apps/admin` gets only a placeholder page. No page with real content, no route handler with real logic.
5. Add GitHub Actions workflows: lint, type-check, unit tests (the owner-selected runner, running an empty/smoke suite), and a placeholder job for the later fitness functions (RLS gate, Service-Role scan, capability checks) that currently passes vacuously and is clearly named so later prompts extend it rather than replace it.
6. Add CI fitness checks that exist already at this stage per ADR-032 §8: (a) fail if `apps/admin` contains the string `SERVICE_ROLE` or any database connection string variable; (b) fail if `apps/admin` imports from `modules/courses`, `modules/exams` or `modules/instructor-intelligence`. Implement as static file scans.
7. Document branch strategy (short-lived branches, trunk-based) and the rule that every migration PR needs an extra RLS-policy review (§26) in `CONTRIBUTING.md`.
8. Run the full CI locally or on a branch and capture the result.

## F. Explicit exclusions (do NOT implement in this prompt)
- Domain logic, migrations, database objects, Supabase wiring (M1+).
- Any dormant/future module folder.
- Cloudflare Access, Vercel projects, secrets (M0-P3).
- Any work belonging to a later milestone (see the roadmap milestone order M0→M14).

## G. Security and architecture constraints (apply all)
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **MVP scope.** Only the Personal Plan is active (Engineering Document §28). Dormant, future and rejected capabilities get at most the schema/interface scaffolding the roadmap names for the current milestone, never a working feature. The Question Marketplace is *rejected*: no table, route, module or UI, not even scaffolding. There are no students in the system (§15.1).
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.
- **SuperAdmin invariants (ADR-032 §8 SA-1…SA-12, narrowed by ADR-033).** Data-access contract: `apps/admin` has no Service Role and no elevated DB connection string; it imports no `courses`/`exams`/`instructor-intelligence` module; it reads no academic tenant table (courses, materials, embeddings, questions, style profiles, `ai_usage`, `edit_observations`, `candidate_preferences`, Golden Dataset). Its ONLY cross-organization access today is the closed Type-2 exception registered in M10: the tables `subscriptions`, `payments` and `audit_logs`, through `fn_is_billing_ops`, where reads require `billing.view_cross_org`, writes require `billing.manage_cross_org` (two separate permissions, never combined), membership of the singleton `is_internal_ops` organization, and active 2FA; `audit_logs` is readable only for the explicit billing-related `action` allow-list. Global non-tenant configuration tables (`plans`, `plan_prices`, `ai_model_pricing`, read-only `capability_registry`) are not tenant data and need no exception. Cross-organization reads of `payment_proofs` and `admin_*`, any policy based on `analytics.view_cross_org`, and any dedicated projection-writer identity remain BLOCKED by DR-04 until an authoritative security decision permits them (ADR-033 §4, §8.3); never add a new Service-Role path, a new DB role, a `SECURITY DEFINER` aggregate function, or an RLS bypass to make an admin feature work. Every `/admin/*` route passes `requirePermission`; every write also passes `requireAAL2` (recent MFA step-up) and writes an `audit_logs` row with actor, action and before/after inside the same transaction. No free text and no receipt content ever reaches any AI call. Fail closed: any error or missing permission yields 404/403 with no detail. Hiding a navigation item is not authorization; the server checks every request.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- CI runs lint, type-check and the empty/smoke unit suite green on a branch.
- Fitness check (a): add a temporary file in `apps/admin` containing `SERVICE_ROLE`; CI must fail; remove it and confirm green.
- Fitness check (b): add a temporary import from `modules/courses` into `apps/admin`; CI must fail; remove it and confirm green.
- Verify the folder tree equals the specified module list and contains no dormant-capability module.

## I. Definition of Done (all must be observable and true)
- The workspace builds; `apps/web` and `apps/admin` each start and render their placeholder.
- Module folders exist exactly as specified.
- CI is green and both admin fitness checks demonstrably fail on a violating change.
- No real logic or route handler exists.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M0-P2. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M0-P3 — Environments, services and secrets provisioning scripts and runbook

*Position: prompt 3 of 5 in M0. Prerequisites: M0-P1, M0-P2; owner-held credentials for each external service.*

````markdown
# PROMPT M0-P3 — Environments, services and secrets provisioning scripts and runbook

## A. Identity and objective
- Prompt ID: **M0-P3**  |  Official stage: **M0 — Environment & Infrastructure Bootstrap**  |  Position in stage: 3 of 5  |  Serial step: 3 of 87 (manual section 5)
- Objective: Configure three fully separate environments (Development, Staging, Production) with separate Supabase projects and every approved service and secret per environment, including the SuperAdmin hooks (second Vercel project for Staging, Cloudflare Access).
- Intended outcome: Each environment has its own Supabase project (region chosen deliberately), pgvector and pg_cron enabled and verified, Vercel projects wired, Cloudflare, Upstash and Sentry projects per environment, and every secret from the Runbook §32.1 table stored in the per-environment secrets service. Steps that need the owner's credentials are performed by the owner following a runbook you produce.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.1 steps 1–7 and secrets table; §32.0
- `03-PRODUCT/MVP-Roadmap.md` — M0 §3, §7
- `00-CORE/Engineering-Document-v5.md` — §8.2, §8.4, §8.5, §26 (environment strategy, secrets)
- `00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — §2 D1 consequences; §11 M0 hook (second Vercel project for Staging; Cloudflare Access in front of admin); §8

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M0-P1 pre-flight table shows every item owned, with evidence.
- DR-02 resolution for the secrets service and Worker host recorded in `DOCS_ROOT/_meta/OWNER-DECISIONS.md`; if blank, mark the corresponding step BLOCKED and continue with independent steps.
- Owner is present to enter credentials; you never receive plaintext secrets in chat or commit them.

## E. Implementation instructions (ordered)
1. Produce `docs/ops/ENVIRONMENT-PROVISIONING.md`: an exact, ordered runbook for the owner covering Runbook §32.1 steps 1–7. Step 1 must require choosing the Supabase hosting region **explicitly** for the target market (Palestine/region, §10) and recording the choice in the file (it cannot easily be changed later, §8.5). Never accept the implicit default.
2. Require three separate Supabase projects (Dev, Staging, Production); no project is shared between environments (§26, Runbook §32.1.3).
3. Require enabling `pgvector` and `pg_cron` on each project before any migration, and provide a verification query for each extension (verified, not used yet).
4. Vercel: one project for `apps/web` and a second, separate project for `apps/admin` for Staging (and Production at the same time), each with its own subdomain and host-only cookie scope; Preview/Staging/Production separated (§26, ADR-032 D1).
5. Cloudflare in front of Vercel: DNS, basic WAF and network-level rate limiting as first layer (§8.4); add Cloudflare Access in front of the admin application's hostname as defence in depth (ADR-033 §1.1 item 1: additional defence, not a substitute for in-app authentication). If Cloudflare Access is unavailable under the approved Cloudflare plan, record that as a note, do not substitute another product.
6. Upstash Redis: separate instances for Staging and Production; Sentry: separate project per environment (Runbook §32.1.5–6).
7. Secrets: list exactly the Runbook §32.1 table — `ANTHROPIC_API_KEY`, `FALLBACK_PROVIDER_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (referenced later only by the single `queue-consumer` file), `WEBHOOK_HMAC_SECRET`, `AV_SCAN_API_KEY`, `CLOUDFLARE_API_TOKEN` — per environment in the owner-selected secrets service. Add a typed server-side configuration loader in the shared package that reads them at runtime on the server only; no secret may be exposed through any `NEXT_PUBLIC_*` variable or frontend bundle.
8. Add a CI check that fails if any secret name appears in a client bundle or in a `NEXT_PUBLIC_*` variable.
9. Add scripts (owner-run) that verify each prerequisite and print PASS/FAIL without printing secret values.
10. Do not create any data. No production data exists after this prompt.

## F. Explicit exclusions (do NOT implement in this prompt)
- Any database migration or table (M1).
- Application logic or real pages.
- Connectivity calls to AI providers and AV service (M0-P4).
- Inventing a Cloudflare, Vercel or Supabase configuration that is not in the cited sources.

## G. Security and architecture constraints (apply all)
- **Secrets.** All secrets live in the per-environment secrets service, never in frontend-reachable environment variables, never in logs, and never shared across environments (§8.2, §26, Runbook §32.1).
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **SuperAdmin invariants (ADR-032 §8 SA-1…SA-12, narrowed by ADR-033).** Data-access contract: `apps/admin` has no Service Role and no elevated DB connection string; it imports no `courses`/`exams`/`instructor-intelligence` module; it reads no academic tenant table (courses, materials, embeddings, questions, style profiles, `ai_usage`, `edit_observations`, `candidate_preferences`, Golden Dataset). Its ONLY cross-organization access today is the closed Type-2 exception registered in M10: the tables `subscriptions`, `payments` and `audit_logs`, through `fn_is_billing_ops`, where reads require `billing.view_cross_org`, writes require `billing.manage_cross_org` (two separate permissions, never combined), membership of the singleton `is_internal_ops` organization, and active 2FA; `audit_logs` is readable only for the explicit billing-related `action` allow-list. Global non-tenant configuration tables (`plans`, `plan_prices`, `ai_model_pricing`, read-only `capability_registry`) are not tenant data and need no exception. Cross-organization reads of `payment_proofs` and `admin_*`, any policy based on `analytics.view_cross_org`, and any dedicated projection-writer identity remain BLOCKED by DR-04 until an authoritative security decision permits them (ADR-033 §4, §8.3); never add a new Service-Role path, a new DB role, a `SECURITY DEFINER` aggregate function, or an RLS bypass to make an admin feature work. Every `/admin/*` route passes `requirePermission`; every write also passes `requireAAL2` (recent MFA step-up) and writes an `audit_logs` row with actor, action and before/after inside the same transaction. No free text and no receipt content ever reaches any AI call. Fail closed: any error or missing permission yields 404/403 with no detail. Hiding a navigation item is not authorization; the server checks every request.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Run the verification scripts per environment against whatever the owner has provisioned and report PASS/FAIL per item.
- Run the client-bundle secret scan: it must pass on the current build and fail when a test `NEXT_PUBLIC_` secret is added (then remove it).
- Query `pg_extension` in each Supabase project and show `vector` and `pg_cron` present.

## I. Definition of Done (all must be observable and true)
- Three separate environments exist (or the runbook records exactly which items the owner has not yet done, each marked BLOCKED, not hidden).
- Region choice is recorded explicitly.
- Every secret from the Runbook table exists per environment (verified by name, never by value).
- Admin has its own Vercel project and subdomain, with Cloudflare Access in front or a recorded plan-availability note.
- Secret-exposure CI check passes and demonstrably fails on a violation.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.
- If the owner cannot provide an environment or credential, report it as BLOCKED with the exact missing item; do not fabricate a placeholder environment.

## Execution boundary
Execute only prompt M0-P3. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M0-P4 — Connectivity verification and Staging health check

*Position: prompt 4 of 5 in M0. Prerequisites: M0-P3.*

````markdown
# PROMPT M0-P4 — Connectivity verification and Staging health check

## A. Identity and objective
- Prompt ID: **M0-P4**  |  Official stage: **M0 — Environment & Infrastructure Bootstrap**  |  Position in stage: 4 of 5  |  Serial step: 4 of 87 (manual section 5)
- Objective: Prove that Staging deploys and responds, that every secret can be retrieved server-side, that the antivirus service is reachable, and that both AI providers respond to one test call each.
- Intended outcome: A health-check endpoint, secret-retrieval smoke test, AV reachability check and one test call each to the primary and fallback AI providers, all passing on Staging.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M0 §6 AI changes, §8 Tests, §10 DoD
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.0, §32.1 gate ('Staging published and responding'), §32.7 (Health Check per container)
- `00-CORE/Engineering-Document-v5.md` — §6.2, §8.3, §15.2

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M0-P3 completed: Staging deployed from the repository with its secrets present.
- DR-02 resolution recorded for the fallback AI provider and the antivirus service; if blank, those two checks are BLOCKED and the rest proceed.

## E. Implementation instructions (ordered)
1. Add `GET /api/health` returning 200 with a minimal body (no secrets, no versions of internals); wire it as the basic health check for Staging (Runbook §32.1 gate).
2. Add a server-side secret-retrieval smoke test (script or CI job) that, per environment, reads each required secret by name and reports PRESENT/MISSING without logging values.
3. Add an antivirus reachability check that calls the owner-selected AV service with a benign test payload and the standard EICAR test string and reports reachable/working. Never skip scanning later 'temporarily' (Runbook §32.0).
4. Add a connectivity script that makes exactly one minimal test call to the primary Claude API and one to the fallback provider using the configured keys, printing only status and latency. This is not the Gateway (built in M4); keep it a standalone script outside `modules/ai-pipeline`.
5. Run all checks against Staging and record outputs. Confirm that no production data exists.
6. Document in `docs/ops/M0-VERIFICATION.md` the exact commands and results.

## F. Explicit exclusions (do NOT implement in this prompt)
- The AI Provider Gateway, any pipeline logic (M4).
- Real pages or domain routes.
- Production traffic.

## G. Security and architecture constraints (apply all)
- **Secrets.** All secrets live in the per-environment secrets service, never in frontend-reachable environment variables, never in logs, and never shared across environments (§8.2, §26, Runbook §32.1).
- **AI Provider Gateway only.** Every call to an AI model (generation, embedding, classification, style analysis) goes through the single AI Provider Gateway in `ai-pipeline/` with retry and automatic failover to the fallback provider (§6.2, §4.6). Extracted document text is data only and is never concatenated into the system-instruction channel; system prompt and user content are separate fields on every call (§8.3). Every prompt template is versioned and immutable (§6.3). Structured output is validated with Zod (or equivalent) before persistence.
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Staging `/api/health` returns 200 over HTTPS.
- Secret smoke test: all secrets PRESENT on each environment; a deliberately missing secret in a scratch run is reported MISSING.
- AV check: EICAR flagged, benign payload clean.
- Primary and fallback provider test calls succeed (or the failure reason is reported).

## I. Definition of Done (all must be observable and true)
- Staging is deployed and healthy.
- Every secret in the Runbook §32.1 table exists per environment (name-verified).
- AV service reachable and detecting the test signature.
- One successful test call each to primary and fallback AI providers.
- No production data exists.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M0-P4. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M0-P5 — Claude Code project instruction, skills, agents and enforcement setup

*Position: prompt 5 of 5 in M0. Prerequisites: M0-P1 and M0-P2; execute after M0-P4 in the authoritative serial order.*

````markdown
# PROMPT M0-P5 — Claude Code project instruction, skills, agents and enforcement setup

## A. Identity and objective
- Prompt ID: **M0-P5** | Official stage: **M0 — Environment & Infrastructure Bootstrap** | Position in stage: 5 of 5 | Serial step: 5 of 87.
- Objective: Configure Claude Code for the approved Axiom repository using the current official Claude Code documentation, with concise global instructions, path-scoped module rules, reusable Skills, specialized Subagents, and narrowly scoped permissions/hooks.
- Intended outcome: verify and complete the workspace-root Claude Code operating system (`CLAUDE.md` and `.claude/`) prepared by Engineering Finalization. Do not create a duplicate setup under CODE_REPO. Runtime verification must use the owner’s installed CLI.

## B. Role and boundaries
You are the implementer, not the architect. Configure only the Claude Code workflow approved by the owner and described in `CLAUDE.md`, `.claude/`, and `DOCS_ROOT/01-OPERATIONS/Claude-Code-Operating-Guide.md`. Verify current official Claude Code documentation before changing configuration syntax. Do not create application features, change the approved repository topology, choose unapproved tools, invent unsupported configuration fields, or edit frozen product/architecture source documents.

## C. Authoritative references
Read only the current implementation index, the applicable milestone prompt, and the ADRs/rules cited by it. Historical discussion is on-demand provenance, not a startup read.
- `DOCS_ROOT/00-CORE/appendices/ADR-034-Professor-Workspace-and-Exam-Lifecycle.md` — accepted UX and domain decisions.
- `DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/README.md` and this M0 milestone file.
- `DOCS_ROOT/00-CORE/Engineering-Document-v5.md` — §4.1, §4.4, §14.1–§14.3, §26, §29.7.
- `DOCS_ROOT/00-CORE/appendices/ADR-032-SuperAdmin-Panel.md` — accepted D1 layout and CI constraints.
- `DOCS_ROOT/00-CORE/appendices/ADR-034-Professor-Workspace-and-Exam-Lifecycle.md` — professor/admin UX authority and bilingual behavior.
- `DOCS_ROOT/04-DESIGN/Professor-Workspace-UI-Spec.md` and `DOCS_ROOT/04-DESIGN/SuperAdmin-Panel-Spec.md` — scoped UI rules; SuperAdmin remains ADR-033 P0 only.
- Current official Claude Code documentation for Memory/CLAUDE.md, Rules, Skills, Subagents, Hooks, Permissions and settings. Verify the documentation against the installed CLI version; record URLs, access date and CLI version in `DOCS_ROOT/01-OPERATIONS/Claude-Code-Operating-Guide.md` or an owner-approved appendix.
## D. Preconditions
- M0-P1 and M0-P2 passed.
- The actual `CODE_REPO/` tree exists and its accepted module/application paths are known.
- The installed Claude Code CLI/version is available for configuration smoke tests. If it is not installed, report BLOCKED for runtime verification; do not invent behavior.

## E. Implementation instructions (ordered)
1. Inspect the real repository tree. Do not guess the shared package path or module paths.
2. Verify the existing concise workspace-root `CLAUDE.md` containing only durable project-wide instructions: source-of-truth hierarchy, modular-monolith boundaries, language conventions, no-invention/Decision Request rule, implementation-card workflow, independent QA requirement, and links to relevant Rules/Skills. Keep it preferably below 200 lines. Do not copy the full Engineering Document into this file.
3. Verify path-scoped files under workspace-root `.claude/rules/` (with `paths:` scoped to actual `CODE_REPO/` paths) for:
   - global architecture and module boundaries;
   - each approved module: `courses`, `exams`, `ai-pipeline`, `instructor-intelligence`, `billing`, `tenants`;
   - database/migrations/RLS;
   - security and secrets;
   - tests/QA;
   - `apps/web` and `apps/admin` where app-specific rules are needed.
   Use the documented `paths:` frontmatter supported by the installed Claude Code version, and match it to the actual repository paths. Do not create a Rules file for every nested folder. Do not create a separate `CLAUDE.md` in every directory by default; use a local `CLAUDE.md` only when a distinct always-loaded local context is genuinely justified.
4. Each module rule must state: module responsibility; owned data/writes; public interfaces/events; forbidden cross-module table access; relevant security rules; testing expectations; links to exact source sections/ADRs. Derive all module rules from authoritative Axiom sources. Do not invent new module responsibilities or contracts.
5. Verify the four reusable Skills already prepared at workspace-root `.claude/skills/`; improve only if a runtime/schema check exposes a defect:
   - `.claude/skills/prepare-kanban-card/SKILL.md` — source traceability, scope, dependencies, acceptance criteria and task readiness;
   - `.claude/skills/implement-vertical-slice/SKILL.md` — one bounded capability, plan, implementation, tests, evidence and stop;
   - `.claude/skills/run-independent-qa/SKILL.md` — spec-based, read-only independent audit and QA evidence pack;
   - `.claude/skills/raise-decision-request/SKILL.md` — detect source conflict, record minimum decision, mark dependent work BLOCKED.
   Keep each SKILL.md concise; place long checklists in separate reference files only when useful. Do not put global rules into Skills.
6. Verify the three specialized read-only Subagents already prepared at workspace-root `.claude/agents/`; improve only if a runtime/schema check exposes a defect:
   - `.claude/agents/code-reviewer.md` — read-only diff review against scope, architecture and code quality;
   - `.claude/agents/qa-auditor.md` — independent acceptance/security/integration verification; no implementation edits;
   - `.claude/agents/security-reviewer.md` — permissions, RLS, secrets, tenant isolation, threat and failure-path review.
   Define narrowly scoped tools/permissions using syntax confirmed by the current official documentation. All three reviewer Subagents must be read-only and must not have Write/Edit/Bash tools; the main session runs the approved tests and passes the resulting evidence to reviewers. It may run approved test/audit commands only with a restricted test identity; test output should be written to an approved temporary/evidence location. A separate agent prompt alone does not establish credential or environment independence.
7. Verify and refine workspace-root `.claude/settings.json` with only justified project-shared permissions and hooks. Keep user-specific settings in ignored `settings.local.json`. Do not put secrets in settings or Markdown.
8. Implement only hooks whose event names, input/output schemas and failure behavior are verified in the current official docs. Prefer external CI/branch protection for merge-critical rules. Do not claim a hook guarantees a property that it cannot enforce.
9. At minimum, protect `DOCS_ROOT/`, `SOURCE-ARCHIVE/`, `.env*`, private keys and credential files from accidental editing/reading where the Claude Code permission system supports it. Never weaken the existing instruction that `DOCS_ROOT/` is read-only for execution prompts.
10. Ensure Rules and agent instructions clearly state that accepted Engineering Document/ADR sources override agent suggestions. A conflict or missing threshold becomes a Decision Request and `BLOCKED`; Claude must not invent a compromise.
11. Verify the prepared Kanban card and QA evidence-pack templates under `DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/TEMPLATES/`; do not duplicate them under CODE_REPO. Keep the board tool-neutral; do not add a new SaaS/PM integration.
12. Record the actual configuration tree and how to verify which instructions/rules are loaded. Include the documented Claude Code diagnostic commands only after confirming them in the current docs.

## F. Explicit exclusions
- No Axiom product code, database migrations, routes or infrastructure changes.
- No new project architecture, framework or service.
- No automatic creation of module-local `CLAUDE.md` files in every folder.
- No arbitrary `SECURITY DEFINER` function, database role, Service Role exception, or permission expansion.
- No secrets, API keys, database URLs or real signed URLs in configuration files.

## G. Security and architecture constraints
- Preserve the accepted `apps/web` + `apps/admin` + shared modules topology.
- Preserve the closed Isolation Bypass Registry. ADR-035 confirms the existing Type-1 Service Role exception remains confined to queue-consumer for tenant discovery; do not add roles or SECURITY DEFINER functions.
- QA and reviewers are not authorized to approve architecture decisions or edit implementation files.
- Hooks and Claude instructions are not substitutes for CI, branch protection, runtime authorization or RLS.
- Project-wide instructions must remain concise. Prefer Rules for scoped instructions and Skills for procedures.

## H. Testing and verification
Actually run and record:
- Claude Code CLI version and official documentation baseline;
- parse/validation of every settings, hook, Skill and agent file using the supported tooling/documentation;
- root CLAUDE.md line count;
- path matching for each Rules file against real module files;
- a session/smoke test proving root instructions and the relevant module Rules are loaded;
- a smoke test proving unrelated module Rules are not unintentionally loaded;
- configuration inspection proving reviewer Subagents have no mutation or shell tools;
- hook/permission behavior test for each configured control;
- no secret values or sensitive configuration in tracked files;
- `DOCS_ROOT/` remains unchanged.
If runtime testing cannot be performed, report BLOCKED rather than inferring success from file existence.

## I. Definition of Done
- Workspace-root CLAUDE.md, path-scoped Rules, Skills, Subagents and settings exist outside CODE_REPO and match official documentation for the installed version.
- Module Rules cover exactly the six approved modules and use actual repository paths.
- Reviewer Subagents have no Edit/Write/Bash tools and are independent of the implementation session; the main session supplies reproducible test outputs for review.
- No frozen product/architecture source (Engineering Document v5, Roadmap, Testing Strategy, ADR-032/033/034, or accepted design specs) was modified by M0-P5. The owner-authorized Engineering Finalization package is the baseline for this card.
- All configured hooks/permissions have observed smoke-test evidence or are explicitly omitted with reason.
- Kanban and QA evidence templates exist.
- No new architectural decision was made silently.

## J. Required report
List the CLI version/docs baseline, created files, loaded-rule smoke tests, permission/hook tests, QA-agent restrictions, CI checks, deviations, unresolved DRs and actual PASS/FAIL/BLOCKED status. Include an evidence table; do not claim a check passed without actual output.

## K. Stop conditions
Stop and report BLOCKED if the official docs do not support a requested control, the installed CLI differs materially from the docs, a source conflict exists, or a required owner choice is missing. Do not invent configuration syntax or weaken permissions to make the setup pass.

## Execution boundary
Execute only M0-P5. Do not start M1 or any product-code task. Stop after the completion report and wait for owner authorization.
````

### M0-G — M0 completion gate

````markdown
# PROMPT M0-G — M0 completion gate

## A. Identity and objective
- Prompt ID: **M0-G**  |  Stage: **M0 — Environment & Infrastructure Bootstrap** exit gate  |  Serial step: 6 of 87 (manual section 5)
- Objective: verify, against the complete source-defined scope, that M0 — Environment & Infrastructure Bootstrap is finished, integrated and safe. This is a verification-only prompt.

## B. Role and boundaries
You are the verifier. Do **not** implement features and do not fix defects here; a defect makes the affected requirement `FAIL` and names the prompt that must be re-run. You may run tests, queries and scans and add verification-only test files if a required test is missing from the repository. Do not weaken, skip or delete any test.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

- `03-PRODUCT/MVP-Roadmap.md` — M0 §8, §10
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.0–§32.1 gates

## D. Preconditions
- M0-P1…M0-P5 report DoD PASS (or an explicit BLOCKED with a recorded Decision Register entry).

## E. Verification procedure (ordered)
1. Re-run every M0 check on Staging yourself: health check, secret smoke test per environment, AV reachability, one AI call each.
2. Inspect the repository tree against the M0 specification (module folders, apps layout) and run CI.
3. Confirm three separate Supabase projects exist and no data exists in Production.
4. Confirm Cloudflare/Redis/Sentry projects exist and are reachable per environment.
5. Confirm the secret-exposure scan and both admin fitness checks run in CI.
6. Confirm `DOCS_ROOT/_meta/OWNER-DECISIONS.md` contains DR-01…DR-12 as open; DR-14…DR-20 as accepted through ADR-035…ADR-041; and R-01…R-03/DR-13/DR-21/DR-22 as resolved. List only current blockers.
7. Verify the M0-P5 Claude Code baseline, actual instruction/rule loading, Skills and agent restrictions, and hook/permission smoke tests.

## F. Explicit exclusions
- No new features, no scope expansion, no work belonging to a later stage, no edits to documentation under `DOCS_ROOT`.

## G. Constraints to re-verify
- **Secrets.** All secrets live in the per-environment secrets service, never in frontend-reachable environment variables, never in logs, and never shared across environments (§8.2, §26, Runbook §32.1).
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **MVP scope.** Only the Personal Plan is active (Engineering Document §28). Dormant, future and rejected capabilities get at most the schema/interface scaffolding the roadmap names for the current milestone, never a working feature. The Question Marketplace is *rejected*: no table, route, module or UI, not even scaffolding. There are no students in the system (§15.1).

## H. Required checks
- Health check, secret smoke test, AV check, AI connectivity checks, CI run.
- Static check that no real route handlers or migrations exist.

## I. Pass criteria
- Staging deployed and healthy; every §32.1 secret exists per environment; Cloudflare/Redis/Sentry reachable; no production data exists (Roadmap M0 DoD).
- Claude Code operating files exist in CODE_REPO, match current official documentation, and pass the M0-P5 verification checks.
- All M0 coverage rows are PASS, or BLOCKED with a DR reference.

## J. Required completion report (milestone completion report)
Produce a table with one row per requirement in the stage's coverage table (requirement, source, prompt ID, verification actually performed, evidence such as command output/query result/test name, status). Use exactly these statuses: `PASS` (all required scope and exit criteria satisfied, supported by evidence), `FAIL` (required implementation or verification incomplete or failing), `BLOCKED` (an authoritative decision or prerequisite is missing; cite the Decision Register entry). Then give the overall stage status. Do not declare `PASS` while any required item is incomplete unless the sources explicitly allow it to remain unresolved.

## K. Stop conditions
Stop and report if verification would require an undocumented decision, an unauthorized security exception, or a change of scope. Never infer a pass from the existence of files.

## Execution boundary
Execute only M0-G. A new stage must not begin until this gate passes and the owner authorizes it. After the report, stop.
````
