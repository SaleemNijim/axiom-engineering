# ADR-037 — Material Formats and Extraction Lifecycle (DR-16)

- **Status:** ACCEPTED
- **Decision date:** 2026-11-13

## Context

The Roadmap lists Word/PDF/PowerPoint and a Tesseract scan fallback. The first product slice should prove a small, verifiable text-extraction path before broadening extraction complexity.

## Decision

1. The MVP's supported material formats are PDF, DOCX and PPTX.
2. The first end-to-end material vertical slice implements text-based PDF only.
3. DOCX and PPTX extraction may be implemented in the appropriate M4 work after the PDF slice passes; they must preserve document/page/paragraph provenance and pass format-specific tests before activation.
4. OCR, Tesseract, scanned-image extraction and OCR-based Arabic processing are deferred from the MVP. A scan-only page is not text evidence.
5. Unsupported or non-extractable pages must be reported as excluded/unprocessed; never silently fabricate page text or citations. A material with no usable extractable text cannot become `ready` for generation.
6. Do not introduce new material lifecycle states solely to represent this decision. Use the currently accepted lifecycle plus explicit failure/diagnostic metadata where supported; any new persistent state requires a separate schema decision.
7. Basic Unicode preservation is required. Advanced Arabic academic-layout/quality guarantees are not claimed until a separately approved and tested language-quality contract exists.

## Consequences and verification

- M4-P2 begins with text PDFs. DOCX/PPTX are later within the accepted MVP formats.
- Scanned-only input is rejected or marked unsupported; no OCR provider/tool is provisioned.
- Tests must cover page provenance, extraction failure, empty text and explicit reporting of unprocessed pages.
