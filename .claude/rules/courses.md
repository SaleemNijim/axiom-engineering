---
paths:
  - "CODE_REPO/modules/courses/**"
---
# Course Management module
- Course Management owns Course and CourseMaterial lifecycle.
- Course owns CourseMaterial; preserve the source-defined material states and relationships.
- The course module owns the public course/material library query contract; other modules must not read its tables directly.
- Use explicit module contracts/events for cross-module interaction; no direct writes to another module’s tables.
- Do not move StyleProfile ownership back into Course Management; it belongs to Instructor Intelligence.
