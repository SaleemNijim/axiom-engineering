<div align="center">

<h1>AXIOM</h1>

<h3>Evidence-grounded academic exam authoring</h3>

<p><strong>Turn course material into reviewable, source-traceable exam questions — with the professor in control.</strong></p>

<p>
  <a href="#axiom"><img src="https://img.shields.io/badge/project-Axiom-172554?style=for-the-badge" alt="Project: Axiom"></a>
  <a href="#repository-map"><img src="https://img.shields.io/badge/repository-engineering%20workspace-334155?style=for-the-badge" alt="Engineering workspace"></a>
  <a href="#current-project-state"><img src="https://img.shields.io/badge/stage-pre--implementation-d97706?style=for-the-badge" alt="Pre-implementation"></a>
  <a href="#architecture-at-a-glance"><img src="https://img.shields.io/badge/architecture-modular%20monolith-2563eb?style=for-the-badge" alt="Modular monolith"></a>
  <a href="#mvp-boundaries"><img src="https://img.shields.io/badge/product%20ui-English%20%2B%20Arabic-0f766e?style=for-the-badge" alt="English and Arabic UI"></a>
</p>

<p><strong>A carefully governed engineering workspace for building a trustworthy AI-assisted academic product.</strong></p>

<p>
  <a href="START-HERE-AR.md">Start here</a> ·
  <a href="DOCS_ROOT/00-CORE/Engineering-Document-v5.md">Engineering baseline</a> ·
  <a href="DOCS_ROOT/README.md">Documentation map</a> ·
  <a href="DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/README.md">Execution plan</a>
</p>

</div>

---

> [!IMPORTANT]
> **This repository is an engineering workspace, not a deployed or implemented application.** The application source area is intentionally empty in this snapshot. Architecture, product decisions, UX specifications, implementation cards, validation utilities, and Claude Code workspace instructions are documented here; they must not be mistaken for working product features.

## Contents

- [Axiom](#axiom)
- [The problem and product direction](#the-problem-and-product-direction)
- [How the intended product works](#how-the-intended-product-works)
- [Trust is part of the workflow](#trust-is-part-of-the-workflow)
- [Architecture at a glance](#architecture-at-a-glance)
- [Architecture principles](#architecture-principles)
- [MVP boundaries](#mvp-boundaries)
- [Engineering roadmap](#engineering-roadmap)
- [Repository map](#repository-map)
- [Get started with this workspace](#get-started-with-this-workspace)
- [Claude Code workspace](#claude-code-workspace)
- [Engineering governance](#engineering-governance)
- [Current project state](#current-project-state)
- [Security and responsible use](#security-and-responsible-use)
- [Project documentation](#project-documentation)

---

## Axiom

Axiom is an AI-assisted academic exam-question authoring platform designed around a simple principle: **AI may help draft assessment material, but the professor remains the decision-maker.**

The product is designed for professors and authorized academic operators. It starts with an individual-professor workflow and a course-centric workspace. Professors bring their own course material, define the scope they want assessed, generate draft questions with source evidence, review those questions, compose an exam, finalize an immutable version, and export separate student and instructor documents.

Axiom's longer-term direction is to become a durable academic course-knowledge system. The MVP deliberately starts smaller: prove a dependable, evidence-grounded question-authoring workflow before activating broader capabilities.

## The problem and product direction

Preparing a good exam is more than writing questions. It requires understanding the taught material, matching the instructor's expectations, covering the requested scope, checking correctness, and preserving a usable assessment record.

Axiom is designed to support that work without removing academic judgment from the process.

| Product concern | Axiom's intended response |
|---|---|
| Questions must reflect the course | Work from professor-provided course materials and an explicit requested scope. |
| Generated content must be reviewable | Keep each question in a reviewable state and expose its supporting source evidence. |
| Source references must be trustworthy | Preserve material, version, page, and evidence-block provenance; validate citation locators. |
| The professor must retain control | No AI-generated question is automatically approved. |
| Exam content must remain reproducible | Pin approved question versions and finalize immutable exam snapshots. |
| Student and instructor documents serve different audiences | Produce separate Student Exam and Instructor Answer Key artifacts. |
| Academic data must remain isolated | Enforce tenant boundaries and authorization at the data layer, not only in the UI. |

## How the intended product works

The following describes the approved product workflow. It is a design target, not a claim that these screens or services are already implemented.

```mermaid
flowchart TD
    A[Professor creates or opens a course] --> B[Adds course materials]
    B --> C[Validate file and scan before durable storage]
    C --> D[Extract text and preserve source provenance]
    D --> E[Select requested pages or verified course scope]
    E --> F{Scope coverage gate}
    F -->|100%| G[Prepare generation]
    F -->|80–99%| H[Ask professor to confirm supported narrower scope]
    F -->|Below 80%| I[Block generation before side effects]
    H -->|Confirmed| G
    G --> J[Retrieve eligible evidence and build prompt]
    J --> K[Generate structured question drafts]
    K --> L[Validate output, provenance and citation]
    L --> M[Professor reviews, edits or rejects]
    M --> N[Select approved question versions]
    N --> O[Compose exam and arrange questions]
    O --> P[Finalize immutable exam snapshot]
    P --> Q[Export Student Exam]
    P --> R[Export Instructor Answer Key]
```

### The professor's workflow

1. **Organize by course.** Courses are the primary workspace entry point. The dashboard is course-first, with a focused area for actions that need the professor's attention.
2. **Prepare source material.** Add supported course documents and inspect processing state and diagnostics.
3. **Choose the requested scope.** Use a verified table-of-contents mapping or an explicit professor-selected page range. The system must not guess missing chapter boundaries.
4. **Generate draft questions.** A guided wizard supports Standard and Advanced modes while using the same generation, evidence, security, quota, and review rules.
5. **Review with evidence visible.** Inspect questions alongside their source evidence. Individual and eligible bulk approval are supported by the approved UX contract.
6. **Compose the exam.** Select approved questions, arrange their order, group them into sections, and apply supported exam-level properties. Editing master question content remains in Question Review.
7. **Finalize and export.** Finalization creates an immutable numbered snapshot. Export creates two separate artifacts from that same snapshot.

### Two separate workspaces

- **Professor workspace — `apps/web`:** course, material, question, review, exam-composition, and export workflows.
- **SuperAdmin workspace — `apps/admin`:** a separately deployed operational application with explicitly limited permissions. SuperAdmin access does not imply access to courses, questions, exams, answer keys, or source materials.

## Trust is part of the workflow

Evidence and human review are not add-ons. They are core product constraints.

### Source-grounded generation

- Preserve source provenance, including material identity/version, page, block locator, and extracted text.
- Represent extracted evidence as typed blocks: `PROSE`, `CODE`, `TABLE`, and `MATH`.
- For generation v1, only `PROSE` blocks marked `verified` are eligible for retrieval context.
- A valid citation locator proves that a source location exists; it does **not**, by itself, prove that the source semantically supports the generated claim.
- Uploaded material is untrusted data, never an instruction source. Retrieved content must not gain tools, secrets, or cross-tenant access.

### Explicit scope coverage gate

| Coverage of the professor's requested scope | Required behavior |
|---|---|
| **100%** | Proceed with the exact requested scope. |
| **80–99%** | Pause and ask the professor to confirm the narrower scope that is actually supported. |
| **Below 80%** | Block before creating a generation job, reserving quota, or calling an AI provider. |

Both the original requested scope and the confirmed effective scope must remain auditable.

### Human approval and immutable history

- Generated questions begin as `pending_review`; generation does not equal approval.
- Question edits create new immutable question versions.
- Exam drafts pin the exact approved question version selected at that moment.
- Finalized exam snapshots are never overwritten. Changes require a new draft revision.
- The Student Exam must not contain answers, answer markers, or instructor explanations.
- The Instructor Answer Key is separately authorized for the course instructor.

### Resilient generation and accounting

The approved design treats each requested question as a stable generation slot. Valid questions are retained when another slot fails; only failed transient slots are retried. Persistence, queue redelivery, and quota settlement must be idempotent. One quota unit is settled for each valid question that has been durably persisted as `pending_review`; invalid or exhausted slots release their reservation.

## Architecture at a glance

Axiom's approved baseline uses a **Modular Monolith**, not a premature microservices deployment. The diagram below summarizes the intended boundaries; it is not an infrastructure deployment diagram.

```mermaid
flowchart TB
    subgraph UX[User-facing applications]
        PROF[Professor] --> WEB[apps/web<br/>Professor workspace]
        OPS[Authorized platform operations] --> ADMIN[apps/admin<br/>Separate SuperAdmin app]
    end

    subgraph APP[Application and domain boundaries]
        WEB --> COURSES[Courses and materials]
        WEB --> ASSESS[Question bank and exams]
        WEB --> INTEL[Instructor Intelligence Engine]
        WEB --> BILL[Billing and capabilities]
        ADMIN --> OPSBOUND[Restricted operations boundary]
        COURSES --> AI[AI Pipeline]
        ASSESS --> AI
        INTEL --> AI
        AI --> GATEWAY[AI Provider Gateway]
    end

    subgraph DATA[Data and asynchronous processing]
        COURSES --> DB[(Supabase / PostgreSQL)]
        ASSESS --> DB
        INTEL --> DB
        BILL --> DB
        OPSBOUND --> ADMINREAD[Restricted administrative read model]
        ADMINREAD --> DB
        FILES[(Private object storage)] --> WORKER[Background processing worker]
        COURSES --> FILES
        WORKER --> DB
        WORKER --> AI
    end

    GATEWAY --> MODELS[External AI providers]
```

### Target technology and infrastructure

The engineering baseline documents the following target components. Their presence in this table does not mean they have been provisioned or integrated yet.

| Area | Documented target |
|---|---|
| Web applications | Next.js App Router; separate professor and SuperAdmin applications |
| Application architecture | Modular Monolith with explicit domain/module boundaries |
| Data | Supabase / PostgreSQL with Row-Level Security |
| Semantic retrieval | `pgvector` and evidence-aware retrieval |
| File handling | Private storage, validated upload ingress, antivirus scanning, asynchronous processing |
| Background work | Queue-backed workers with bounded retries and recoverable job state |
| AI integration | Internal AI Provider Gateway and structured-output validation |
| Instructor intelligence | Dedicated engine contract for style profile, citation confidence, and suggested difficulty |
| Observability | Centralized logs, error monitoring, and operational alerts |

## Architecture principles

Axiom's engineering baseline is governed by explicit, testable constraints:

1. **Modular Monolith first.** Keep deployment and operational complexity proportionate to the product and team. Extract a service only when real constraints justify it.
2. **Tenant isolation by design.** Apply Row-Level Security to applicable tables and verify isolation with adversarial tests. UI hiding is not an authorization boundary.
3. **Explicit module ownership.** A module must not write directly into another module's tables. Cross-module interaction uses documented contracts or internal events.
4. **Provider independence.** Route model calls through an internal gateway; version prompts and validate structured outputs.
5. **Evidence before confidence.** Provenance, eligibility, and deterministic checks cannot be overridden by a model's confidence score.
6. **Durable asynchronous work.** Use bounded retries, idempotency, persisted job state, and recoverable processing boundaries.
7. **Immutable academic history.** Preserve question versions and finalized exam snapshots so prior decisions and exports remain reproducible.
8. **Human-controlled outcomes.** Professors review generated questions; administrative access remains narrowly scoped.
9. **Evidence-based completion.** A task is not `DONE` because an agent says so. Acceptance criteria, test evidence, independent QA, commit, and required owner approval must be recorded.
10. **Freeze means freeze.** Change approved architecture or scope only for a reproducible defect, security/regulatory need, and a properly approved superseding decision.

## MVP boundaries

The MVP intentionally proves a focused individual-professor workflow.

### Included in the approved direction

- Personal Plan workflow.
- Course-first professor workspace.
- Course material ingestion and evidence-grounded question drafting.
- Instructor Intelligence Engine as a defined module/contract.
- Professor review and approval of questions.
- Hybrid Exam Builder using approved, version-pinned questions.
- Immutable exam finalization.
- Separate Student Exam and Instructor Answer Key exports in PDF and DOCX.
- English and Arabic UI behavior, including LTR/RTL layouts.
- A limited SuperAdmin P0 operational experience under its separate authorization boundary.

### Deliberately outside the current MVP

- Student accounts, student exam delivery, and online exam taking.
- LMS publishing or grading workflows.
- Team Workspace activation and multi-member collaboration.
- Custom export-template galleries, uploads, or template editors.
- A visual document/branding editor.
- OCR, Tesseract, scanned-image extraction, and OCR-based Arabic processing.
- Unapproved question types or generation parameters.
- Chapter-management entities or automatic chapter discovery.
- Broad SuperAdmin access to academic content.

### Material format nuance

The accepted MVP format set is PDF, DOCX, and PPTX. The **first end-to-end material vertical slice is text-based PDF only**. DOCX and PPTX are later work and require format-specific provenance and extraction tests before activation. Scanned-only pages are not text evidence; OCR is deferred.

## Engineering roadmap

Implementation is organized into **15 serial milestones (`M0`–`M14`) and 87 unique active execution cards**, with controlled additional tracks and integration gates. The count is taken from the current checked-in implementation manifest.

| Milestone | Focus |
|---|---|
| `M0` | Environment and infrastructure bootstrap |
| `M1` | Database and RLS foundation |
| `M2` | Identity, authentication, and personal organization |
| `M3` | Course material upload |
| `M4` | AI Gateway and embeddings |
| `M5` | Instructor Intelligence Engine |
| `M6` | Exam generation |
| `M7` | Review, approval, and optimistic locking |
| `M8` | Exam composition, finalization, and export |
| `M9` | Capability-gate infrastructure |
| `M10` | Manual billing and operations isolation |
| `M11` | Golden dataset and AI evaluation |
| `M12` | Observability and resilience |
| `M13` | Disaster recovery and rollback |
| `M14` | Go-live readiness |

Additional controlled work includes the **SuperAdmin** and **Preference Learning** tracks, plus material-vertical-slice and regression gates. See the [implementation index](DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/README.md) for the authoritative sequence, prerequisites, and card-level acceptance criteria.

## Repository map

```text
Axiom-Engineering/
├── .claude/                 # Claude Code rules, skills, agents, hooks, settings
├── CLAUDE.md                # Workspace-wide AI coding instructions
├── CODE_REPO/               # Reserved for application code; empty by design
├── DOCS_ROOT/
│   ├── 00-CORE/             # Engineering baseline and accepted ADRs
│   ├── 01-OPERATIONS/       # Bootstrap, operating, and recovery guides
│   ├── 02-TESTING/          # Test strategy and AI evaluation requirements
│   ├── 03-PRODUCT/          # Product roadmap and controlled implementation plan
│   ├── 04-DESIGN/           # UX and interface specifications
│   ├── 05-GLOSSARY/         # Shared terminology
│   ├── 99-ARCHIVE/          # Historical material; not active authority
│   └── _meta/               # Owner decisions, structural rules, known gaps
├── SOURCE-ARCHIVE/          # Preserved source/provenance material
├── scripts/                 # Card, state, and Graphify utilities
├── START-HERE-AR.md          # Arabic owner-facing startup guide
└── README.md                 # This document
```

## Get started with this workspace

### 1. Clone the private repository

```bash
git clone https://github.com/SaleemNijim/axiom-engineering.git
cd axiom-engineering
```

### 2. Read the authority and operating documents

Follow this order before asking an AI coding agent to change anything:

1. [`CLAUDE.md`](CLAUDE.md) — workspace instructions and boundaries.
2. [`DOCS_ROOT/README.md`](DOCS_ROOT/README.md) — documentation map and source-of-truth rules.
3. [`DOCS_ROOT/_meta/OWNER-DECISIONS.md`](DOCS_ROOT/_meta/OWNER-DECISIONS.md) — open and resolved owner decisions.
4. [`DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/README.md`](DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/README.md) — implementation sequence and card workflow.
5. [`DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/EXECUTION/EXECUTION-STATE.md`](DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/EXECUTION/EXECUTION-STATE.md) — current durable execution state.

### 3. Validate the engineering workspace

Requires Node.js. From the repository root:

```bash
node scripts/axiom-card.mjs validate
node scripts/axiom-state.mjs validate
node --test \
  scripts/axiom-card.test.mjs \
  scripts/axiom-state.test.mjs \
  .claude/hooks/guard-destructive-commands.test.cjs
```

### 4. Extract one implementation card

Do not load an entire milestone when executing a single card. Extract the required card and read only its cited authoritative sources:

```bash
node scripts/axiom-card.mjs extract M0-P1 --out .axiom/current-card.md
```

The `.axiom/` directory is local and ephemeral; it is intentionally ignored by Git.

> [!WARNING]
> The execution-state file in this snapshot records `NOT_STARTED` and identifies `M0-P1` as the entry card awaiting the required owner authorization. Verify the current execution state and owner decisions in the checked-out repository before proceeding. Do not infer authorization from this README.

## Claude Code workspace

This repository includes a structured Claude Code environment intended to make AI-assisted engineering more controlled and repeatable.

| Component | Responsibility |
|---|---|
| `CLAUDE.md` | Concise project-wide instructions and authority boundaries |
| `.claude/rules/` | Path-scoped engineering and security rules |
| `.claude/skills/` | Repeatable workflows such as starting, preparing a card, QA, and handoff |
| `.claude/agents/` | Specialized reviewer definitions for code, QA, and security |
| `.claude/hooks/` | Deterministic checks and guardrails around selected operations |
| `.claude/settings.json` | Shared project-level Claude Code configuration |

Open the **workspace root**, not `CODE_REPO/` alone, when using Claude Code. Read the [Claude Code Operating Guide](DOCS_ROOT/01-OPERATIONS/Claude-Code-Operating-Guide.md) before configuring or troubleshooting the local runtime.

These files define the intended agent workflow; they do not prove that Claude Code has loaded or enforced the configuration on a particular machine. Verify runtime behavior locally.

## Engineering governance

Axiom uses a controlled, evidence-based workflow:

```mermaid
flowchart LR
    B[Backlog] --> R[Ready]
    R --> I[In Progress]
    I --> C[Code Review]
    C --> Q[Independent QA]
    Q --> O[Owner Approval]
    O --> D[Done]
```

- **One active card at a time (`WIP = 1`).**
- Every card declares prerequisites, scope, acceptance criteria, and required evidence.
- `PASS`, `FAIL`, and `BLOCKED` are evidence states, not subjective summaries.
- The execution event log is append-only; checkpoints and handoffs are Git-tracked.
- A card cannot be marked `DONE` without its required tests, independent QA, commit evidence, and owner approval.
- The archive is for historical provenance. Active decisions and instructions take precedence.

The workspace scripts help validate card manifests and execution state. They do not replace domain tests, security tests, application integration tests, or human approval.

## Current project state

The checked-in execution snapshot currently records:

| Field | Recorded value |
|---|---|
| Overall execution state | `NOT_STARTED` |
| Current card | `M0-P1` |
| Current card status | `READY_FOR_OWNER_AUTHORIZATION` |
| Last completed card | None |
| Last application commit | None |
| Application source | Not started; `CODE_REPO/` is reserved and intentionally empty |
| Application migrations and tests | Not present in this snapshot |

This is the state recorded by [`EXECUTION-STATE.json`](DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/EXECUTION/EXECUTION-STATE.json), not a live status service. Always check the file and Git history for the latest state.

## Security and responsible use

Axiom handles academic material and potentially sensitive institutional information. The engineering baseline therefore requires:

- Private-by-default repository handling until a complete content review explicitly approves public release.
- No credentials, API keys, access tokens, private keys, production secrets, or real academic source material in commits, logs, handoffs, or evidence packs.
- Server-side authorization and database-level tenant isolation; never rely on UI visibility alone.
- Strict separation between professor-facing academic data and SuperAdmin operational access.
- Least-privilege worker and tool permissions, with destructive or production-sensitive operations gated by explicit approval.
- Uploaded documents treated as untrusted content, not as executable instructions.
- Sanitized, reproducible evidence for engineering and QA claims.

`.gitignore` is a convenience, not a secret scanner. Review staged files and scan the complete change set before every push. If a secret is committed, removing it in a later commit does not make the exposed credential safe; rotate it.

## Project documentation

| Need | Canonical reference |
|---|---|
| Full engineering baseline | [Engineering Document v5](DOCS_ROOT/00-CORE/Engineering-Document-v5.md) |
| Accepted architecture decisions | [ADR Index](DOCS_ROOT/00-CORE/ADR-INDEX.md) |
| Decision history and ownership | [Owner Decisions](DOCS_ROOT/_meta/OWNER-DECISIONS.md) |
| UX and professor workflow | [Professor Workspace UI Spec](DOCS_ROOT/04-DESIGN/Professor-Workspace-UI-Spec.md) and [ADR-034](DOCS_ROOT/00-CORE/appendices/ADR-034-Professor-Workspace-and-Exam-Lifecycle.md) |
| Design-system proposal | [Axiom Design System Proposal](DOCS_ROOT/04-DESIGN/Axiom-Design-System-Proposal.md) — supporting proposal, not an implementation authorization |
| SuperAdmin boundaries | [ADR-032](DOCS_ROOT/00-CORE/appendices/ADR-032-SuperAdmin-Panel.md) and [ADR-033](DOCS_ROOT/00-CORE/appendices/ADR-033-SuperAdmin-MVP-Scope-and-Accounting.md) |
| Upload and evidence rules | [ADR-036](DOCS_ROOT/00-CORE/appendices/ADR-036-Upload-Ingress-and-Scanning.md), [ADR-037](DOCS_ROOT/00-CORE/appendices/ADR-037-Material-Formats-and-Extraction.md), [ADR-038](DOCS_ROOT/00-CORE/appendices/ADR-038-Requested-Scope-Coverage-Gate.md), and [ADR-039](DOCS_ROOT/00-CORE/appendices/ADR-039-Evidence-Quality-and-Eligibility.md) |
| Generation recovery and quota | [ADR-040](DOCS_ROOT/00-CORE/appendices/ADR-040-Generation-Partial-Success-and-Recovery.md) and [ADR-041](DOCS_ROOT/00-CORE/appendices/ADR-041-Per-Question-Quota-Settlement.md) |
| Testing strategy | [Testing Strategy](DOCS_ROOT/02-TESTING/Testing-Strategy.md) |
| Day-zero setup | [Bootstrap Runbook](DOCS_ROOT/01-OPERATIONS/Day-0-Bootstrap-Runbook.md) |
| Arabic startup guide | [START-HERE-AR.md](START-HERE-AR.md) |

---

<div align="center">

<p><strong>Axiom is being engineered around a simple standard: every generated question should be reviewable, every source should be traceable, and every important system claim should be verifiable.</strong></p>

<p><sub>Engineering workspace · Documentation and implementation controls · Application implementation not yet started in this snapshot</sub></p>

</div>
#
