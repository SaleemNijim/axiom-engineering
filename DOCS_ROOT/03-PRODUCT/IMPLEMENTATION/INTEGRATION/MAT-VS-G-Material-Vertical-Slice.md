### MAT-VS-G — M3–M4 integrated material vertical-slice acceptance gate

````markdown
# PROMPT MAT-VS-G — M3–M4 integrated material vertical-slice acceptance gate

## A. Identity and objective
- Prompt ID: **MAT-VS-G** | Type: verification-only cross-milestone gate | Serial step: 28 of 87.
- Objective: Independently verify the first complete professor material journey after both M3-G and M4-G have passed. This is not a new product milestone and must not expand the accepted MVP.

## B. Role and boundaries
You are the independent verifier. Do not implement or repair features. Use the current accepted source documents and canonical owner-decision register; historical discussion is not an execution prerequisite. Apply the accepted ADR-035 through ADR-039 requirements. If implementation evidence conflicts with an accepted ADR or a separate open prerequisite is genuinely required, report BLOCKED and name the relevant decision-register entry.

## C. Preconditions and references
- M3-G and M4-G have passed with evidence.
- All implementation cards `MAT-C0` through `MAT-C5` applicable to the approved first slice have independent QA reports.
- Relevant upload/security/format/quality decisions ADR-035 through ADR-039 are accepted and must be verified against implementation evidence.
- Read `DOCS_ROOT/03-PRODUCT/MVP-Roadmap.md` M3/M4, `DOCS_ROOT/00-CORE/Engineering-Document-v5.md` §§4.3–4.4, 5.2, 6.2, 8.3, 14.1–14.4, 16.1, 18, 19.1, `DOCS_ROOT/00-CORE/appendices/Sequence-Diagrams.md` §16.1, and the testing strategy's M3/M4 criteria.

## D. Verification procedure
1. Run the first approved PDF vertical-slice journey on Staging using a real professor test identity: open owned course → upload an approved text-based PDF → observe upload and job states → worker extracts pages → material becomes Ready → M4 read contract returns only eligible, provenance-linked material evidence.
2. Verify source-page provenance: every extracted page/block has a stable material/page reference and the expected source anchor.
3. Verify partial/unavailable pages are explicitly reported and never silently included in retrieval. Do not infer missing extraction results or source locations.
4. Verify the M4 material read contract never infers chapter/page boundaries with an LLM and returns only extracted, provenance-linked evidence. The generation-request coverage gate is owned and tested in M6-P2 under ADR-038; MAT-VS-G must not implement or duplicate that gate.
5. Exercise failure paths: invalid/corrupt file, scan rejection, antivirus detection, upload interruption, duplicate request, queue unavailable, worker termination and retry/recovery, extraction failure, duplicate delivery, stale worker/lease if approved, and failed material status.
6. Exercise authorization: cross-tenant course access, foreign storage path, forged client tenant ID, job replay under the wrong tenant, and restricted worker-role access.
7. Verify the AI boundary: no document content in system-instruction fields; no model tools or private application data in generation context; evidence is minimized and citations bind to eligible blocks/pages.
8. Verify CI and architecture fitness functions, module boundaries, migration/RLS coverage, secret scan, queue/outbox behavior, and independent QA evidence.
9. Run the human walkthrough with representative English scientific/engineering PDFs. Arabic files are tested only for the currently approved support/rejection gate; do not claim Arabic quality support without a dedicated accepted benchmark.

## E. Explicit exclusions
- No implementation or bug fixing.
- No OCR or Arabic quality module unless formally approved.
- No change to the frozen Engineering Document, Roadmap, Testing Strategy or accepted ADRs.
- The MVP format scope is PDF/DOCX/PPTX under ADR-037; this gate proves the first text-PDF vertical slice only. DOCX/PPTX must be separately covered by their M4-P2 format tests.

## F. Pass criteria
- The end-to-end professor journey is demonstrated with real Staging evidence.
- Material readiness is distinct from page/evidence coverage.
- M4 consumption exposes only approved/eligible evidence and retains provenance.
- Failure, idempotency, authorization, tenant isolation and worker recovery checks pass.
- Every applicable card has an independent QA PASS and commit-linked evidence pack.
- Every required numeric threshold and source conflict is formally resolved; unresolved dependent requirements yield BLOCKED, never a guessed PASS.

## G. Completion report
Provide a requirement-by-requirement table with test name, identity/role used, command, output/artifact, commit SHA, environment, and PASS/FAIL/BLOCKED. Include coverage counts, excluded-page list hash/reference, job traces, authorization matrix, mutation results, and any incidents. Do not include academic document contents or secrets in the report.

## H. Stop conditions
If the first-slice implementation conflicts with accepted ADR-035…ADR-039, if RLS/role identity cannot be independently verified, if the worker can access out-of-scope resources, or if any evidence/coverage invariant fails, report BLOCKED/FAIL. Do not fix defects in this gate.

## Execution boundary
Execute only MAT-VS-G. Do not begin M5 until this gate passes and the owner explicitly authorizes the next stage.
````
