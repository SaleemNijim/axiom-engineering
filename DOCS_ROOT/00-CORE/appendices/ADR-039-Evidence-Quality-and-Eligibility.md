# ADR-039 — Evidence Quality and Generation Eligibility (DR-18)

- **Status:** ACCEPTED
- **Decision date:** 2026-11-13

## Context

Extracted material may contain prose, code, tables or mathematical notation. A citation's existence is not proof that the cited passage supports the generated claim.

## Decision

1. Extraction produces typed evidence blocks: `PROSE`, `CODE`, `TABLE`, `MATH`.
2. Each block receives a quality state: `verified`, `suspect`, or `unverified`.
3. Generation v1 retrieval is eligible only for blocks that are both `PROSE` and `verified`.
4. CODE/TABLE/MATH blocks and suspect/unverified blocks may be retained for source display/diagnostics where supported, but must not enter generation v1 context.
5. Preserve source provenance: material ID/version, page, paragraph/block locator and exact extracted text. Keep raw/extracted representation distinct from normalized search text where both are stored.
6. Validate citation locator integrity deterministically (the cited block exists and matches the source/version). Semantic support is a separate quality assessment; a valid locator alone does not prove support.
7. Numeric confidence scores are advisory only and cannot override a failed provenance, eligibility or safety check.
8. Uploaded/extracted content is untrusted data, never instructions. It must not acquire tools, secrets or cross-tenant access through retrieval.

## Consequences and verification

- M4 builds typed blocks and quality state; M6 retrieves only verified prose.
- Tests prove excluded types/states never enter a generation Gateway payload, citations resolve to the exact source version/page/block, and prompt-injection text remains data.
