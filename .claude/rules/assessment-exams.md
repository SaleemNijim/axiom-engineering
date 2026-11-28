---
paths:
  - "CODE_REPO/modules/exams/**"
---
# Assessment & Exams module
- Assessment owns ExamTemplate, QuestionBank, GeneratedQuestion and QuestionVersion lifecycle.
- Question versions are immutable history; edits create a new version.
- Consume Instructor Intelligence through its public contract; do not query its tables directly.
- Exam finalization pins exact question versions and creates immutable snapshots according to ADR-034.
- Student Exam and Instructor Answer Key remain separate artifacts with server-side authorization.
