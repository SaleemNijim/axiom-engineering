---
paths:
  - "CODE_REPO/modules/instructor-intelligence/**"
---
# Instructor Intelligence module
- This module owns StyleProfile, CitationConfidence/Difficulty signals, EditObservation and CandidatePreference per Engineering Document v5 §§14.1/29 and ADR-031.
- Expose the documented IInstructorIntelligenceEngine contract; other modules must not read or write its tables directly.
- Do not move semantic pedagogical logic into the mechanical AI Pipeline.
- MVP preference learning is capture-only; no preference consumption in generation, auto-approval or automatic StyleProfile mutation.
- Evidence quality and generation eligibility follow ADR-039; only verified PROSE is eligible for generation v1.
