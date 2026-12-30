# Go Tutor · developer map

Start a new chat in this directory. Read [AGENTS.md](AGENTS.md), then [DECISIONS.md](DECISIONS.md). Run `git status -sb` to distinguish local work from published code. Use the latest request to choose a task and the planner to find the next milestone.

## Follow a lesson

1. Find a command ID in `package.json`. Search for its suffix in `extension.js`, for example `command('debugging'`.
2. Follow `startTrack → begin → course.create → openSaved`. Debugging asks for a diagnosis before generating files. Cancelling leaves the previous checkpoint in place.
3. Edit the generated Go file. The parser reads the buffer. The instructor renders the next step. Only confirmed submission or explicitly enabled automatic validation executes learner code.
4. Follow `submit → engine.check`. Grading copies the buffer into a temporary Go module. Terminal tests use the learner's saved files. Terminal commands do not award passes.
5. Follow failures through `adaptive.miss` and `coaching.detail`. Three failed manual submissions reveal a worked answer. Follow passes through `adaptive.schedule → advance → course.next`.
6. Resume from VS Code workspace state or the dedicated Docker checkpoint. Keep IDs stable across releases. Never commit generated practice folders, credentials or learner history.

## Find a file

### Editor and grading

| File | Responsibility |
| --- | --- |
| [package.json](package.json) | Declare extension entry point, commands, menus, shortcuts, sidebar and npm scripts. |
| [extension.js](extension.js) | Activate VS Code, bind commands, manage sessions, coordinate edits, run checks and advance progress. |
| [instructor.js](instructor.js) | Build sidebar state, locate errors and render the webview with its button handlers. |
| [instructor.svg](instructor.svg) | Draw the activity bar icon. |
| [lesson.js](lesson.js) | Register lesson IDs, validate order, group tracks and number core exercises. |
| [course.js](course.js) | Select the next exercise, generate starters, create modules and upgrade existing folders without replacing work. |
| [checkpoint.js](checkpoint.js) | Validate Docker checkpoint paths and persist shared progress through atomic file replacement. |
| [engine.js](engine.js) | Limit subprocesses, invoke the parser, format tests and grade source, executables and learner-written tests. |
| [inspect.go](inspect.go) | Parse Go source from stdin and emit JSON facts about syntax, imports and functions. |

### Lessons

| File | Responsibility |
| --- | --- |
| [lessons/alternatives.js](lessons/alternatives.js) | Compare second implementations and their trade-offs after repeated failures. |
| [lessons/explain.js](lessons/explain.js) | Classify diagnostics, extract source locations and prepare progressive explanations. |
| [lessons/lab.js](lessons/lab.js) | Build exercises with embedded repairs and optional deliberate failures. |
| [lessons/language.js](lessons/language.js) | Teach assertions, reflection, generics, test doubles, bounds and refactoring. |
| [lessons/practice.js](lessons/practice.js) | Generate optional SQLite, trace, memory, benchmark, profiling and fuzz files. |
| [lessons/review.js](lessons/review.js) | Pick a local post-pass review prompt from Go source patterns. |
| [lessons/runtime.js](lessons/runtime.js) | Exercise cancellation boundaries, scheduling, memory ownership and allocation. |
| [lessons/systems.js](lessons/systems.js) | Practice SQL, idempotency, quorum overlap, probes, retries, trees and dynamic programming. |
| [lessons/traces.js](lessons/traces.js) | Step through illustrative channel and memory states. |
| [lessons/drill.js](lessons/drill.js) | Construct lesson metadata from signatures, goals, clues, imports and Go test bodies. |
| [lessons/refresher.js](lessons/refresher.js) | Combine fundamentals in five practical exercises. |
| [lessons/basics.js](lessons/basics.js) | Retain introductory printing, arithmetic and control flow practice. |
| [lessons/collections.js](lessons/collections.js) | Practice slices, filtering, Unicode, maps and lookup. |
| [lessons/types.js](lessons/types.js) | Teach pointers, methods, interfaces, typed nils and wrapping errors. |
| [lessons/backend.js](lessons/backend.js) | Exercise CLI arguments, table tests, writers, health checks and JSON. |
| [lessons/concurrency.js](lessons/concurrency.js) | Exercise channels, goroutines, cancellation and shared state. |
| [lessons/production.js](lessons/production.js) | Define workers, retries, generics, resource handling, flags, HTTP clients, cache and server lessons. |
| [lessons/engineering.js](lessons/engineering.js) | Define configuration, transactions, backpressure, observability, graph and rainwater problems. |
| [lessons/algorithms.js](lessons/algorithms.js) | Define binary search and timed two sum. |
| [lessons/debugging.js](lessons/debugging.js) | Pair incident logs and choices with broken Go programs, repairs and regression tests. |
| [lessons/diagnosis.js](lessons/diagnosis.js) | Present a log before source, handle cancellation and explain the selected cause. |
| [lessons/adaptive.js](lessons/adaptive.js) | Classify failures, escalate clues, ask predictions and schedule independent review variants. |
| [lessons/coaching.js](lessons/coaching.js) | Select worked answers, interpret errors and debounce or cancel eligible auto checks. |
| [lessons/answers.js](lessons/answers.js) | Store reference Go programs for regular lessons and alternate reviews. Debugging keeps repairs beside starters. |

### Independent projects

Follow `startProject → create → readSources → grade`. A new attempt gets a separate folder. The active file selects the project. Manual grades snapshot two saved sources and compare them again before displaying results. The course checkpoint stays independent.

| File | Responsibility |
| --- | --- |
| [projects/catalog.js](projects/catalog.js) | Register projects and identify generated folders. |
| [projects/pipeline.js](projects/pipeline.js) | Package pipeline sources, cancellation tests, reference answer and brief. |
| [projects/service.js](projects/service.js) | Package a multi-package API, Dockerfile, concurrent tests and reference answer. |
| [projects/commands.js](projects/commands.js) | Register launch and grading, render project controls, collect consent, handle cancellation and track failed submissions. |
| [projects/project.js](projects/project.js) | Create attempt folders, validate source files and run tests and the executable in a fresh Go module. |
| [projects/solution.js](projects/solution.js) | Supply the two reference files for feedback and regression checks. |
| [projects/wordfreq/PROJECT.md](projects/wordfreq/PROJECT.md) | Define the CLI contract, practice commands and review rubric. |
| [projects/wordfreq/main.go](projects/wordfreq/main.go) | Provide the CLI entry point and incomplete report function. |
| [projects/wordfreq/words.go](projects/wordfreq/words.go) | Provide the counting function signature and stub. |
| [projects/wordfreq/words_test.go](projects/wordfreq/words_test.go) | Show learners basic counting, ordering, punctuation and empty-input tests. |
| [projects/wordfreq/grader_test.go](projects/wordfreq/grader_test.go) | Exercise Unicode, repeatability and error chains during grading. |

### Development and packaging

| File | Responsibility |
| --- | --- |
| [go-tutor](go-tutor) | Launch desktop practice, manage Compose and forward native Go commands to the active lesson. |
| [compose.yaml](compose.yaml) | Bind the local browser port, restrict capabilities and mount practice and state volumes. |
| [Dockerfile](Dockerfile) | Assemble code-server, Go, the extension and the compiled inspector. |
| [.dockerignore](.dockerignore) | Allow only required files into the Docker build context. |
| [start.sh](start.sh) | Generate a login, initialize practice files, upgrade old folders and launch code-server. |
| [build.sh](build.sh) | Stage and package a local VSIX with its manifest and assets. |
| [check.sh](check.sh) | Check shell and JS syntax, Go formatting and vet results, then run Node tests. |
| [gemini.js](gemini.js) | Call Google from a trusted Node process with bounded prompts and sanitized errors. |
| [scripts/gemini.sh](scripts/gemini.sh) | Read the key privately and launch Gemini CLI or draft mode. |
| [scripts/draft.js](scripts/draft.js) | Convert a topic into a Gemini request and print the draft for human review. |

### Verification

| File | Responsibility |
| --- | --- |
| [test-host.sh](test-host.sh) | Launch isolated VS Code with the development extension. |
| [host-tests.js](host-tests.js) | Verify activation, command registration, sidebar opening and unrelated editor behavior. |
| [tests/advanced.test.js](tests/advanced.test.js) | Reproduce panics, test sidebar behavior and grade alternate solutions. |
| [tests/adaptive.test.js](tests/adaptive.test.js) | Check diagnostic categories, review timing, predictions and alternate exercises. |
| [tests/checkpoint.test.js](tests/checkpoint.test.js) | Verify shared state and checkpoint path handling. |
| [tests/course.test.js](tests/course.test.js) | Test progression, file preservation and solution fixtures. |
| [tests/debugging.test.js](tests/debugging.test.js) | Check track order, diagnosis choices, cancellation and broken starters. |
| [tests/engine.test.js](tests/engine.test.js) | Verify active file selection, parser integration and grading failures. |
| [tests/gemini.test.js](tests/gemini.test.js) | Mock API calls and verify request shape, credential handling and error messages. |
| [tests/instructor.test.js](tests/instructor.test.js) | Verify sidebar states, locations, commands and answer visibility. |
| [tests/lesson.test.js](tests/lesson.test.js) | Check step-by-step parser guidance for Hello, Go. |
| [tests/project.test.js](tests/project.test.js) | Check restarts, isolated grading, source validation, error handling and CLI builds. |
| [tests/refresher.test.js](tests/refresher.test.js) | Grade every reference answer, including incident repairs. Check feedback and automatic execution limits. |
| [tests/security.test.js](tests/security.test.js) | Test environment filtering and catalog invariants. |
| [tests/terminal.test.js](tests/terminal.test.js) | Exercise actual Go commands, generated modules and upgrade behavior. |
| [tests/documentation.test.js](tests/documentation.test.js) | Require a map entry for each Git-tracked file and reject stale paths. |

### Handoff and governance

| File | Responsibility |
| --- | --- |
| [MASTER.md](MASTER.md) | Trace runtime behavior and locate every repository file. |
| [README.md](README.md) | Install, start, learn, run commands and develop locally. |
| [AGENTS.md](AGENTS.md) | Instruct future coding agents to read and update handoff notes. |
| [GEMINI.md](GEMINI.md) | Give Gemini CLI repository-specific development instructions. |
| [DECISIONS.md](DECISIONS.md) | Capture decisions, evidence, stopping points and next actions. |
| [PLANNER.md](PLANNER.md) | Track milestones, acceptance criteria and longer-term curriculum goals. |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Explain contribution workflow, lesson contracts and verification. |
| [SECURITY.md](SECURITY.md) | Define trust boundaries, supported deployment and reporting procedures. |
| [LICENSE](LICENSE) | State MIT reuse and attribution terms. |
| [.gitignore](.gitignore) | Exclude local secrets, editor state, dependencies and build artifacts. |
| [.github/workflows/checks.yml](.github/workflows/checks.yml) | Run CI tests, package builds and repository secret checks. |
| [.github/dependabot.yml](.github/dependabot.yml) | Schedule dependency updates. |
| [.github/ISSUE_TEMPLATE/bug.md](.github/ISSUE_TEMPLATE/bug.md) | Collect bug reports and reproduction steps. |
| [.github/ISSUE_TEMPLATE/feature.md](.github/ISSUE_TEMPLATE/feature.md) | Collect feature proposals. |
| [.github/pull_request_template.md](.github/pull_request_template.md) | Guide change summaries and contributor verification. |

## Finish a change

- Add a lesson in its topic module. Register its ID in `lesson.js`. Supply a worked answer and a failing case.
- Add new top-level runtime files to `Dockerfile`, `.dockerignore` and `build.sh`. Existing packaging includes `lessons/*.js`.
- Run `npm run check`. Run `sh test-host.sh` for editor changes. Run `sh build.sh` for the ignored `go-coach.vsix` artifact.
- Update this map when adding, moving or removing files. Record what passed and what remains in `DECISIONS.md`.
