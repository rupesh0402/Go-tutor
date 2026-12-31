# Go Tutor product planner

Read [docs/DECISIONS.md](DECISIONS.md) first. Prepend decisions before handoff. Record start, action, evidence and stop condition.

**Baseline** · v0.12.0 · Reviewed 31 December 2026

[Delivery plan](#delivery-plan-to-v10) · [First ticket](#first-implementation-ticket) · [Capacity](#capacity-estimate) · [Curriculum](#proposed-curriculum-size)

**Current targets** · P0, P1 and P2

- **P0** · Verify diagnostic explanations, progressive repairs, comparison and spaced review. Expand supported errors using learner feedback.
- **P1** · Maintain 57 graded exercises, SQLite practice and three optional projects. Extend independent code review and persistent services.
- **P2** · Exercise scheduler traces, memory retention, GC, races, fuzzing, benchmarks, profiles and incident response. Expand realistic incident scenarios.

Defer timed interview expansion and model personalization.

Use this document to choose and track work. The [README](../README.md) covers installation, daily use and development. The priority order below is a proposal. No delivery dates are committed.

## Goal

A learner opens the editor, learns one idea at a time, writes the code, gets useful feedback and moves on without asking a chatbot what to do next. Over time, the learner needs fewer hints and can work independently.

| Outcome | Evidence to collect |
| --- | --- |
| Learn continuously | A beginner completes a multi-lesson session without external instructions, closes the editor mid-exercise and resumes the saved attempt. |
| Build independently | The learner builds and tests a CLI and HTTP service from a brief, explains interface choices and preserves error causes. |
| Debug independently | Given unfamiliar logs, the learner identifies likely causes, requests missing evidence and verifies fixes for nil interfaces, slice aliasing, races and goroutine leaks. |
| Prepare for interviews | The learner solves unseen medium and hard problems under time pressure, tests edge cases, explains complexity and defends concurrency and system design decisions. |

Track guided passes and independent attempts separately. Course completion alone cannot establish these outcomes.

## Available in v0.12.0

| Area | What works | Current limit |
| --- | --- | --- |
| Workspace | Desktop launcher, dedicated VS Code profile, Docker browser editor and local VSIX | The launcher targets macOS and Linux. Windows needs a supported setup and verification. |
| Terminal practice | [Native Go commands](../README.md#practice-real-go-commands), per-lesson modules, visible test files and Docker launcher shortcuts | Save first. Terminal practice and graded submission are separate. |
| Teaching | Inline instructions, examples in generated files, syntax feedback, two hint levels, worked solutions after three failed submissions and timing adjusted by prior performance | Six alternate review tasks. Other topics use a fresh attempt on the same task. |
| Validation | Local Go parser after a 350 ms pause. Optional automatic checks or confirmed Run and Check compiles or tests the current buffer. One lesson tests learner-written tests against faulty implementations. | Single-file checks sample behavior. They cannot establish race freedom, complexity or overall design quality. |
| Progress | Guided passes open fresh exercises. History counts attempts, hints, passes and independent passes. Docker editors share saved work and checkpoints. | Use one editor at a time. Independent reviews are queued locally. Export and a visual dashboard remain open. |
| Curriculum | 57 core exercises plus 18 optional drills. Five refreshers lead into interfaces, concurrency, CLI, HTTP and algorithms | Includes a timed two-sum interview. Full service projects and comprehensive interview tracks remain open. |
| AI | Optional Ask AI after a hint, with model selection, prompt preview and consent. Routine edits use no model calls. | Requires an available VS Code model provider. No ongoing AI tutoring or automatic code sharing. |

Implementation references include [lessons](../src/lesson.js), [course flow](../src/course.js), [editor commands](../src/extension.js), [checks](../src/engine.js), [checkpoints](../src/checkpoint.js) and [desktop launcher](../go-tutor).

## Prioritized roadmap

### 1. Live instructor sidebar — shipped in v0.6.0

**Learner experience** · A learner who makes a mistake can see the current task, why it matters and one useful next action without leaving the editor.

- [x] Add a collapsible, keyboard-accessible view using the current lesson and session. Keep inline guidance available when the view is closed.
- [x] Show the lesson title, progress, short explanation, related example and one current task. Provide Hint, Run and Check, and Stop or Resume controls using existing commands.
- [x] Highlight the relevant line when a diagnostic provides a reliable location. Clear stale highlights after editing or switching files.
- [x] Hide examples and hints during challenges and timed interviews. Keep unrelated files free of coaching.
- [x] Verify desktop and browser behavior, including narrow windows, light and dark themes, reload and course completion.

**Acceptance walkthrough** · Start Hello, Go! and type an unquoted import. The sidebar identifies the problem. Correct it and verify that the guidance changes. Pass the exercise, start Functions, save a draft and reload. The same task and draft return. Repeat with the sidebar closed. No model calls occur.

### 2. Adaptive teaching — shipped in v0.8.0

- [x] Classify recurring mistakes by concept. Distinguish a syntax slip from a failed behavior check. Treat inactivity as a reason to offer help, never as proof of confusion.
- [x] Explain compiler and runtime errors in plain language. Give a question first, then a clue, then a related example. Accept equivalent correct implementations.
- [x] Ask a short prediction or explanation question after a difficult concept. Schedule a fresh, unassisted exercise for weak topics and reduce help after independent passes.

**Acceptance** · Repeated slice-aliasing mistakes trigger a targeted explanation and a later independent exercise. An alternative correct solution passes. A learner who succeeds unaided receives less scaffolding. Restarting preserves the revision queue.

### 3. Optional automatic validation — v0.9.0

- [x] Keep syntax inspection local. Offer explicit, revocable opt-in for automatic execution limited to trusted, dedicated course exercises. Retain manual checks everywhere.
- [x] Debounce edits, cancel obsolete work, limit execution time and output, and ignore results for older document versions.
- [x] Advance once per verified solution. Preserve the learner's work and keep failed attempts open.

**Acceptance** · Rapid typing, a hanging program, switching files and disabling automation produce no duplicate passes or stale feedback. With automation off, editing never runs learner code.

### 4. Curriculum and independent projects — in progress

- [x] Order seven tracks by prerequisite in [src/lesson.js](../src/lesson.js). Follow shared state, cancellation and services with four log-based repairs in [debugging.js](../src/lessons/debugging.js).
- [x] Build [Word Frequency](../src/projects/wordfreq/PROJECT.md) with two Go sources, runnable tests, failure cases, fresh attempts and a review rubric.
- [ ] Add unseen timed problems and interview debriefs covering correctness, edge cases, complexity and design trade-offs.

**Acceptance** · Each new exercise has a learning objective, progressive hints, a valid alternative solution and a failing case. The first multi-file project can be completed without hints, restarted and graded from a clean workspace.

### 5. Personalized AI assistance — planned

- [ ] Let learners ask questions from the sidebar. Use the current objective, a minimal selected snippet and relevant diagnostics.
- [ ] Show the provider, outgoing context and estimated input usage before submission. Keep local checks and hints available when a provider fails or is absent.
- [ ] Offer a hint before a solution. Check suggested fixes against actual compiler or test results before marking an exercise passed.

**Acceptance** · Declining consent sends nothing. A provider outage leaves the course usable. An AI response alone cannot advance progress.

## Delivery plan to v1.0

**First milestone** — Build one complete learning path around an existing service. Let a learner add a feature, break it in a controlled exercise, reproduce the failure, repair it, and explain the fix from a fresh checkout. Start with the [counter API](../src/projects/service.js). Reuse its grader before introducing more infrastructure.

| Release window | Deliverable | Acceptance check |
| --- | --- | --- |
| v0.13–0.15 | Standardize lesson and project definitions, validation and contributor tools | Add an exercise through a template and registry. Reject malformed content, broken starters that pass and valid answers that fail. |
| v0.16–0.20 | Local mistake notebook, mastery history, adaptive revision and code review | Distinguish guided and independent passes. Schedule an unfamiliar retry and show why it was chosen. Separate correctness failures from style advice. |
| v0.21–0.25 | Continuous project paths and Git practice | Build a CLI or service across milestones. Resume a draft, review a local diff and finish a feature independently. |
| v0.26–0.30 | Production incidents, runtime visualization and maintenance tickets | Diagnose a leak or latency spike from logs, repair an existing package and compare profiles before and after. Label measured traces and teaching simulations. |
| v0.31–0.35 | DSA, system design and timed interviews | Solve unseen problems, survive a reload without resetting the clock and explain complexity, failure modes and design trade-offs. |
| v1.0 | Public release | Verify clean installs, offline core practice after setup, upgrade recovery, accessibility and security. Publish tested platforms and limitations. |

### First implementation ticket

1. Extract a shared definition check from [lesson registration](../src/lesson.js) and [project registration](../src/projects/catalog.js).
2. Validate required teaching fields, stable IDs, paths, checks and worked answers. Report the offending file and ID.
3. Add fixtures for duplicate IDs, missing checks and broken answers. Run the existing [reference tests](../tests/refresher.test.js) and [project tests](../tests/project.test.js).
4. Stop when a contributor can add a valid entry without changing editor logic. Keep existing checkpoints readable. Defer scored mastery until independent performance can be measured.

### Capacity estimate

Budget **27–42 developer-weeks** for one experienced full-time developer using AI assistance. Treat 8–12 weeks as a planning target for an early usable increment. Re-estimate after the first ticket. The version ranges describe sequence, not calendar commitments.

| Workstream | Weeks | Workstream | Weeks |
| --- | ---: | --- | ---: |
| Architecture and tooling | 1–2 | Learning engine and mastery | 2–3 |
| Code review | 2–3 | Continuous project paths | 3–5 |
| Curriculum | 4–6 | Runtime visualization | 3–5 |
| Incident simulator | 3–4 | Git and maintenance tickets | 2–3 |
| Optional AI integration | 2–3 | Interview preparation | 3–4 |
| Testing, security and polish | 2–4 | **Total** | **27–42** |

### Architecture and operating costs

Keep grading local. Continue with CommonJS, VS Code APIs, Go tools and Docker. Evaluate typed extension interfaces, a separate Go assessment service, SQLite history and static analysis only when they solve a measured problem. Keep the saved practice format backward compatible. A hosted account, API key and cloud database remain optional.

Local practice uses the learner's CPU, storage and network during setup. Cloud sync, hosted infrastructure, provider usage and CI overages would need separate budgets. Avoid sending code by default. Contributors may use Gemini to draft material. Compile each reference, run tests, reject incorrect examples, check a second valid approach and review teaching quality before merging. Only deterministic assessment can advance the learner.

## Proposed curriculum size

Plan **450 total activities**, including existing material. Tag each activity by its primary learning objective to avoid double counting. Recommend a subset based on independent performance. Keep the five-exercise refresher as the default entry path.

| Category | Target | Category | Target |
| --- | ---: | --- | ---: |
| Go fundamentals | 10 | Intermediate Go | 30 |
| Advanced Go | 35 | Concurrency | 40 |
| Backend development | 40 | Databases | 20 |
| Testing and mocking | 20 | Runtime and performance | 25 |
| Debugging | 50 | Refactoring | 20 |
| Production incidents | 20 | Independent projects | 15 |
| DSA | 100 | System design | 25 |

## Further backlog

| Area | Candidate work | First useful result |
| --- | --- | --- |
| Real projects | URL shortener, concurrent job processor, Redis-backed cache, production REST API | A URL shortener with tests for invalid input, redirects and missing keys |
| Debugging | Intentionally broken applications, log-based diagnosis, idiomatic code review | Learner reproduces a defect and adds a regression test |
| Visualization and audio | Pointer and memory diagrams, goroutine timelines, optional narration | A slice example showing when two writes share storage, with a text equivalent |
| Dashboard | Daily targets, streaks, topic strengths, recommended revision, progress export | Show observed independent passes, hints and missed concepts. Avoid unsupported readiness percentages. |
| Distribution | Prebuilt multi-architecture images, one-command installer without cloning, Windows support, offline setup | Verify startup on a clean machine and repeat without a network after initial provisioning |
| Other languages | Separate language-specific checks from shared lesson and editor behavior | Revisit after the Go course meets its learning outcomes |

## How to maintain this planner

1. Pick one milestone and mark it **In progress**. Record the scope, any dependencies and the acceptance walkthrough.
2. Check off work only after verification. Run the [developer checks](../README.md#developer-guide) and record which editor environments were tested.
3. When shipping, update the baseline, current functionality, limitations and README. Add a release entry with evidence. Move unfinished work back to the roadmap.
4. Review priorities using learner feedback, independent performance and observed friction. Keep targets separate from measured results.

## Release evidence

| Version | Evidence | Still unverified |
| --- | --- | --- |
| v0.8.0 | 65 automated tests passed. Tested escalating slice hints, follow-up prediction and an independent reversed-copy review in the browser. | Long-term retention and additional alternate tasks |
| v0.7.0 | 55 automated tests passed. Verified restricted container settings, password retrieval, browser login and course startup. Added [contributor onboarding](../CONTRIBUTING.md) and [security guidance](../SECURITY.md). | GitHub owner settings and hosted CI require separate verification. |
| v0.6.0 | 53 automated tests passed. Desktop host opened and closed the view. Browser walkthrough covered line feedback, controls, advancement, reload and theme rendering. | Full-course walkthrough with a learner and screen reader testing |
| v0.5.0 | Real Go run, build, test, vet and argument forwarding checked. Existing generated folders received missing files. | Windows and automatic grading from terminal commands |
| [v0.4.0](https://github.com/rupesh0402/Go-tutor/commit/49a74ef) | 46 automated tests passed. Desktop attachment, coach activation and checkpoint persistence were checked on macOS with Docker. | Long-session learner outcomes, Windows support and mastery across the proposed curriculum |
