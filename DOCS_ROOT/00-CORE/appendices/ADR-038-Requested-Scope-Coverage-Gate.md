# ADR-038 — Requested Scope Coverage Gate (DR-17)

- **Status:** ACCEPTED
- **Decision date:** 2026-11-13

## Context

Question generation is constrained to professor-requested chapters/pages. A model must not infer chapter boundaries or silently change the requested scope when extraction/TOC mapping is incomplete.

## Decision

1. The requested scope must come from a verified table of contents mapping or an explicit professor-selected page range.
2. Coverage is measured against the professor's requested scope, not the entire uploaded file. Numerator: requested pages/sections with usable, verifiable extraction and mapping. Denominator: pages/sections in the requested scope.
3. **100% coverage:** proceed with the exact requested scope.
4. **80%–99% coverage:** pause and require an explicit professor confirmation of the narrower effective scope that is actually supported. Do not silently narrow.
5. **Below 80% coverage:** block before creating a generation job, reserving quota, or calling any AI provider.
6. Missing/ambiguous TOC mappings cannot be guessed by an LLM; ask for an explicit page range or block.
7. Persist both the original requested scope and the effective confirmed scope using the generation request contract. Preserve an auditable record of the confirmation.

## Consequences and verification

- The gate runs before any generation side effect.
- Tests must cover 100%, 80%, 99%, below 80%, ambiguous boundaries, confirmation/no-confirmation, and no-job/no-quota/no-provider-call on block.
