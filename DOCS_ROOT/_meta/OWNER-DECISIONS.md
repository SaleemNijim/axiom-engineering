# Axiom — Owner Decisions Register

**Version:** 1.0  
**Owner approval date:** 2026-11-13  
**Status:** Canonical owner-decision register. `DOCS_ROOT` is the single documentation source of truth.

## Authority

- Accepted ADRs are the normative technical decisions. This file records owner approvals and points to their ADRs; it does not replace them.
- The open items below remain open. The agent must not invent missing values or resolve them by convenience.
- Historical discussion and backup files are provenance only. They must not be loaded automatically during normal implementation.
- Engineering Freeze is **STRICT**: do not reopen architecture, stack, scope, lifecycle or UX decisions without reproducible evidence of a defect, security risk, regulatory need, or a new owner-approved ADR.

## Open decisions — do not guess

| ID | Open question | Affected area | Execution rule |
|---|---|---|---|
| DR-01 | Closed vocabulary values for StyleProfile and CandidatePreference fields. | M5, Track PL | Do not invent enum values; block only dependent fields. |
| DR-02 | Tooling/vendor values left open by sources (package manager/monorepo, test runner, migration tool, model/provider/embedding, worker host/queue, etc.). | M0 onward | Record alternatives and owner selection before dependent provisioning or code. Do not alter the accepted repository topology. |
| DR-03 | Reconcile ADR-032 SuperAdmin milestone hooks and the M10b sequencing label against execution dependencies. | M0/M10/Track SA | Preserve the accepted ADR scope; do not invent new milestone scope. Raise a precise DR if ordering blocks work. |
| DR-04 | Exact cross-organization read scope and identity for SuperAdmin projections. | M1/M10/Track SA | Keep the closed ADR-024 registry; no extra cross-tenant access. |
| DR-05 | Timing and schema placement of AI usage/cost recording across M4/M6. | M4/M6/Track SA | Follow existing accepted ADR-032 minimum cost fields where defined; block only undefined schema detail. |
| DR-06 | Production payment configuration, financial time zone/FX procedure, receipt constraints, alerts, and AAL2 recency value. | Track SA/M12/M14 | No invented financial values or payment instructions; real Production payments stay blocked. |
| DR-07 | Single-owner Ops break-glass recovery procedure. | Track SA/M14 | Production readiness remains blocked until owner supplies and Staging verifies it. |
| DR-08 | Subscription gating and registration policy placement. | M6/M10 | Do not invent enforcement placement; keep the approved unpaid pilot path isolated from real payment activation. |
| DR-09 | Webhook tests while the electronic payment gateway is dormant. | M14 | Treat as not applicable only when the accepted activation contract confirms; otherwise report the exact ambiguity. |
| DR-10 | Authoritative list for blocker-closure tests referenced by M14. | M14 | Run the current source-listed categories and report the mismatch; do not silently choose a count. |
| DR-11 | Machine keys/attributes for undefined capability-registry rows. | M9/Track SA | Do not invent capability identifiers or seed data. |
| DR-12 | Informational document-integrity notes about old source layout and cross-reference numbering. | Documentation maintenance | No product implementation impact; do not rewrite frozen v5 as part of ordinary implementation. |

## Accepted owner decisions — DR-14 through DR-20

| DR | Accepted result | ADR |
|---|---|---|
| DR-14 | Retain the existing ADR-024 Type-1 Service Role exception, confined to the single `queue-consumer` file and tenant-discovery purpose. Do not introduce new worker/discovery roles or SECURITY DEFINER functions. | [ADR-035](../00-CORE/appendices/ADR-035-Worker-Security-Boundary.md) |
| DR-15 | Retain multipart ingress. Validate Magic Bytes and limits, then antivirus scan before any storage write. | [ADR-036](../00-CORE/appendices/ADR-036-Upload-Ingress-and-Scanning.md) |
| DR-16 | MVP supports PDF, DOCX and PPTX; the first end-to-end slice implements text-based PDF only. OCR/scanned-image extraction is deferred. | [ADR-037](../00-CORE/appendices/ADR-037-Material-Formats-and-Extraction.md) |
| DR-17 | Coverage gate: 100% proceed; 80–99% requires explicit professor confirmation of narrower effective scope; below 80% blocks before job, quota or provider call. | [ADR-038](../00-CORE/appendices/ADR-038-Requested-Scope-Coverage-Gate.md) |
| DR-18 | Evidence blocks are PROSE/CODE/TABLE/MATH with verified/suspect/unverified quality. Only verified PROSE is eligible for generation v1. | [ADR-039](../00-CORE/appendices/ADR-039-Evidence-Quality-and-Eligibility.md) |
| DR-19 | Generation permits partial success; retain valid questions, retry only failed transient slots within bounded Gateway retry/failover, and make recovery idempotent. | [ADR-040](../00-CORE/appendices/ADR-040-Generation-Partial-Success-and-Recovery.md) |
| DR-20 | One quota unit per valid question persisted as `pending_review`. Failed/unused slots release their reservation; later professor rejection does not refund. | [ADR-041](../00-CORE/appendices/ADR-041-Per-Question-Quota-Settlement.md) |

## Other resolved records

| ID | Resolution | Source |
|---|---|---|
| R-01 | Repository topology: one repository, `apps/web`, `apps/admin`, shared modules; modular monolith. | ADR-032 D1 |
| R-02 | Pre-freeze ADR-023…ADR-030 outcomes recovered/verified and reflected in source set. | KNOWN-GAPS and current source set |
| R-03 | Professor and SuperAdmin UX decisions accepted. | ADR-034 |
| DR-13 | Universal `deleted_at` column requirement does not override append-only/versioned entity behavior. | Engineering Document v5 §5.1; ADR-032 D2 |
| DR-21 | Student Exam and Instructor Answer Key remain separate artifacts with the approved access policy. | ADR-034 D8 |
| DR-22 | Exam finalization snapshots are immutable; post-finalization edits create a new draft revision. | ADR-034 D6–D7 |

## Update protocol

1. The owner must explicitly approve any new or changed product/architecture decision.
2. Add or amend an ADR first, then update this register and relevant index/implementation overlay.
3. Never change a closed ADR in place. Use a superseding ADR with a clear relationship to the prior one.
4. Do not use archive files as current instructions.
