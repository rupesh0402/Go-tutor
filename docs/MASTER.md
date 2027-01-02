# Go Tutor · developer map

Start at the repository root. Follow [Start here](START_HERE.md) for a first change. Read [AGENTS.md](../AGENTS.md), then [docs/DECISIONS.md](DECISIONS.md). Run `git status -sb` to distinguish local work from published code. Use the latest request to choose a task and the planner to find the next milestone.

## Follow a lesson

1. Find a command ID in `package.json`. Search for its suffix in `src/app/` and `src/commands/`, for example `command('debugging'`.
2. Follow `startTrack → begin → course.create → openSaved`. Debugging asks for a diagnosis before generating files. Cancelling leaves the previous checkpoint in place.
3. Edit the generated Go file. The parser reads the buffer. The instructor keeps the task above live feedback and groups optional tools under expandable sections. Run confirmed scratch experiments separately from submissions and automatic validation.
4. Follow `goDrill.check → runChecks → engine.check`. Run and automatic checks test a temporary copy. A pass belongs to the session, document and version in memory. Show the matching `coaching.reference` in `src/instructor.js` on a passing exercise and keep the example for the next ordinary lesson in `src/app/navigation.js`. Terminal tests use the learner's saved files. Terminal commands do not award passes.
5. Choose a learning path to apply `journey.nextOnPath` during advancement. Follow failures through `adaptive.miss` and `coaching.detail`. Three failed manual runs unlock a worked answer. Follow `goDrill.submit` through the version guard and save, then `adaptive.schedule → advance → course.next`. For a topic lesson, save the debrief before advancing. Next resumes the same scheduling logic. See [the topic guide](TOPICS.md).
6. Choose Mastery to run placement and retrieval checks. Route independent coding checks through `begin` and `submit`, then restore the previous checkpoint.
7. Resume from VS Code workspace state or the dedicated Docker checkpoint. Keep IDs stable across releases. Never commit generated practice folders, credentials or learner history.

## Find a file

### Practice and assessment

| File | Responsibility |
| --- | --- |
| [src/lessons/help/chapters.js](../src/lessons/help/chapters.js) | Teach syntax, storage and operations with runnable examples, predictions and explanations. |
| [src/content/cheatsheet.js](../src/content/cheatsheet.js) | Quick-reference pages for types, collections, strings, bits and channels, with runnable demos. |
| [src/content/interview-practice.js](../src/content/interview-practice.js) | Interview questions with hints and tested solutions. |
| [src/lessons/views/handbook.js](../src/lessons/views/handbook.js) | Connect each task to its reading pages and generate local HTML. |
| [src/lessons/views/book-view.js](../src/lessons/views/book-view.js) | Render searchable chapters, examples and topic navigation in the editor and offline. |
| [tests/handbook.test.js](../tests/handbook.test.js) | Execute chapter examples with Go and verify task links, search, navigation and map feedback. |
| [src/lessons/views/workbench.js](../src/lessons/views/workbench.js) | Share self-help prompts, 18 runnable rehearsal starters and output comparisons. |
| [scripts/workbook.js](../scripts/workbook.js) | Build a portable 75-exercise ZIP and local command-line checker. |
| [tests/workbook.test.js](../tests/workbook.test.js) | Check exported content, saved attempts, error feedback and pass detection. |
| [tests/workbench.test.js](../tests/workbench.test.js) | Run placeholders and completed starters with Go and verify mode restrictions. |
| [src/definitions.js](../src/definitions.js) | Validate course and project definitions, paths, teaching fields and references. |
| [src/lessons/learning/interviews.js](../src/lessons/learning/interviews.js) | Define six timed interviews, grading cases, comparison solutions and debriefs. |
| [src/lessons/learning/notebook.js](../src/lessons/learning/notebook.js) | Rank mistakes by review status and open a fresh attempt. |
| [src/lessons/learning/prediction-cards.js](../src/lessons/learning/prediction-cards.js) | Share 36 output predictions and eight counterexample exercises with the offline reader. |
| [src/lessons/learning/predictions.js](../src/lessons/learning/predictions.js) | Schedule practice, track streaks and validate per-learner data. |
| [tests/definitions.test.js](../tests/definitions.test.js) | Reject malformed lesson and project definitions. |
| [tests/interviews.test.js](../tests/interviews.test.js) | Verify timed grading, alternative solutions, generated files and portable outcomes. |
| [tests/predictions.test.js](../tests/predictions.test.js) | Execute snippets and counterexamples with Go and exercise spacing, cancellation and backups. |
| [tests/reader.test.js](../tests/reader.test.js) | Test offline question feedback, review lists and navigation with a simulated document. |
| [tests/study.test.js](../tests/study.test.js) | Test notebook ordering, mentor privacy, cancellation and clipboard fallback. |

### Editor and grading

| File | Responsibility |
| --- | --- |
| [tests/journey.test.js](../tests/journey.test.js) | Check exact boundary diagnostics and learning path regressions. |
| [src/lessons/learning/journey.js](../src/lessons/learning/journey.js) | Map stages, paths, beginner primers, glossary and readiness. |
| [src/lessons/views/panel.js](../src/lessons/views/panel.js) | Show progress and highlight changed rows during illustration playback. |
| [src/lessons/views/study.js](../src/lessons/views/study.js) | Handle path, glossary, stage checks and setup diagnostics. |
| [src/lessons/help/visuals.js](../src/lessons/help/visuals.js) | Choose a relevant illustration for each lesson and compare tested experiment outcomes. |
| [src/lessons/catalog/examples.js](../src/lessons/catalog/examples.js) | Supply real isolated examples and verified edits for lessons 19–75. |
| [src/lessons/catalog/transfer.js](../src/lessons/catalog/transfer.js) | Provide new alternate contracts and reference solutions for beginner reviews. |
| [src/lessons/help/mentor.js](../src/lessons/help/mentor.js) | Preview selected code, optional diagnostics and destination before copying a prompt or asking a VS Code model. |
| [src/projects/portfolio.js](../src/projects/portfolio.js) | Build 18 cumulative finance chapters, snapshots and original tests. |
| [src/projects/tickets.js](../src/projects/tickets.js) | Supply workplace incidents and regression fixtures. |
| [tests/portfolio.test.js](../tests/portfolio.test.js) | Verify chapter continuity and test each repair against its defect. |
| [src/lessons/learning/profiles.js](../src/lessons/learning/profiles.js) | Switch learner histories, validate portable data and support clean starts. |
| [tests/profiles.test.js](../tests/profiles.test.js) | Test profile restoration, data minimization and malformed backups. |
| [playground/go.mod](../playground/go.mod) | Pin Yaegi for optional browser builds. |
| [playground/go.sum](../playground/go.sum) | Verify the pinned interpreter download. |
| [playground/main.go](../playground/main.go) | Restrict WebAssembly interpreter imports and return captured output. |
| [playground/template.html](../playground/template.html) | Render offline lessons, quizzes, code review, saved topics, glossary and editor. |
| [playground/worker.js](../playground/worker.js) | Run one disposable WebAssembly interpreter per submission. |
| [scripts/offline.js](../scripts/offline.js) | Build the standalone browser handout at `dist/Go-Tutor.html`. |
| [scripts/check-offline.js](../scripts/check-offline.js) | Verify the bundled worker against real course examples. |
| [src/lessons/help/terminal.js](../src/lessons/help/terminal.js) | Explain simple Go command failures in tutor-created terminals with shell integration. |
| [docs/PILOT.md](../docs/PILOT.md) | Guide real-learner testing and release verification. |
| [package.json](../package.json) | Declare extension entry point, Run and Submit toolbar actions, commands, menus, shortcuts, sidebar and npm scripts. |
| [src/guide-panel.js](../src/guide-panel.js) | Open the beginner guide beside the editor. |
| [eslint.config.js](../eslint.config.js) | Configure lint rules. |
| [.prettierrc.json](../.prettierrc.json) | Set formatting style. |
| [package-lock.json](../package-lock.json) | Pin development tools. |
| [scripts/ci-host.js](../scripts/ci-host.js) | Run editor tests in an isolated profile using installed or downloaded VS Code. |
| [site/index.html](../site/index.html) | Landing page for the published site. |
| [.github/workflows/pages.yml](../.github/workflows/pages.yml) | Build both offline files and deploy all three pages from a successful Checks push on main. |
| [src/content/bugs.js](../src/content/bugs.js) | Broken programs to repair, with tested fixes. |
| [src/commands/reference.js](../src/commands/reference.js) | Compare answers, browse exercises, open labs and explain errors. |
| [src/commands/progress.js](../src/commands/progress.js) | Print the progress report. |
| [src/commands/timed.js](../src/commands/timed.js) | Run timed interviews and debriefs. |
| [src/commands/mentor.js](../src/commands/mentor.js) | Prepare or ask mentor prompts. |
| [scripts/practice.js](../scripts/practice.js) | Create a folder to solve and test a question. |
| [tests/practice.test.js](../tests/practice.test.js) | Check every starter fails and every solution passes. |
| [src/commands/topic.js](../src/commands/topic.js) | Match guided exercises to a topic recap and open the full Markdown lesson once per learner. |
| [docs/TOPICS.md](../docs/TOPICS.md) | Add a topic from the metadata template and follow the pilot roadmap. |
| [scripts/check-links.js](../scripts/check-links.js) | Check local builds against published links and reader routes. |
| [src/app/topic-loop.js](../src/app/topic-loop.js) | Handle the prediction, optional check, saved debrief and Next. |
| [src/commands/basics.js](../src/commands/basics.js) | Handle practice, summarize lesson and activity progress for Guided, refresh it after answers, and manage review and the resumable mixed test. |
| [src/content/targets.js](../src/content/targets.js) | Show checked inputs, outputs and explanations in all 75 guided lessons. |
| [src/content/basics.js](../src/content/basics.js) | Generate practice questions and reserve a separate variation of every pattern for the test. |
| [src/content/basics-scratch.js](../src/content/basics-scratch.js) | Make editable Go examples and a runnable audit starter with four tasks. |
| [src/lessons/views/basics.js](../src/lessons/views/basics.js) | Display practice, feedback, test scores and review actions inside VS Code. |
| [tests/basics.test.js](../tests/basics.test.js) | Execute Go examples and check practice, scratch edits, webview navigation, test resume and review. |
| [src/commands/journal.js](../src/commands/journal.js) | Save, revisit and delete local learner notes. |
| [src/lessons/views/topic-panel.js](../src/lessons/views/topic-panel.js) | Render instructor questions and feedback with native controls. |
| [src/content/topics.js](../src/content/topics.js) | Read nested topic sources and validate their lesson IDs and required parts. |
| [tests/journal.test.js](../tests/journal.test.js) | Verify opt-in storage, profile separation and deletion. |
| [src/content/topics/strings/topic.json](../src/content/topics/strings/topic.json) | Match lesson IDs and set optional quick check choices. |
| [src/content/topics/strings/intro.md](../src/content/topics/strings/intro.md) | Introduce the counting task in the instructor. |
| [src/content/topics/strings/predict.md](../src/content/topics/strings/predict.md) | Predict a byte count before coding. |
| [src/content/topics/strings/debrief.md](../src/content/topics/strings/debrief.md) | Explain the submitted task, failure cases and real use. |
| [src/content/topics/strings/exercises/letters.json](../src/content/topics/strings/exercises/letters.json) | Define the graded Unicode exercise and its answer. |
| [src/content/topics/strings/repair/letters.json](../src/content/topics/strings/repair/letters.json) | Rehearse the broken byte counter with checked output. |
| [src/content/topics/strings/reference.md](../src/content/topics/strings/reference.md) | Teach strings and supply the cheatsheet, debugger walkthrough and reading links. |
| [src/content/topics/strings/interview.md](../src/content/topics/strings/interview.md) | Supply the string interview questions and tested answers. |
| [tests/topics.test.js](../tests/topics.test.js) | Run topic examples, input changes, reference rows and deliberate failures. Check recap access and preview recovery. |
| [docs/improvements.md](improvements.md) | What is done and what is next. |
| [src/extension.js](../src/extension.js) | Activate the extension and connect editor, course and assessment services. |
| [src/app/state.js](../src/app/state.js) | Initialize shared state and workspace storage per activation. Check active sessions and pass validity. |
| [src/app/editor.js](../src/app/editor.js) | Render the Guided progress overview and feedback, manage hints and register mentor commands. |
| [src/app/navigation.js](../src/app/navigation.js) | Open, start, resume and advance lessons. Register reference and terminal tools. |
| [src/app/checks.js](../src/app/checks.js) | Run checks, handle failures and submit verified passes. |
| [src/app/assessments.js](../src/app/assessments.js) | Coordinate mastery, predictions, interviews, profile switching and resets. |
| [src/app/events.js](../src/app/events.js) | Restore the startup view, watch editor events and schedule automatic checks. |
| [src/practice.js](../src/practice.js) | Generate standalone Go exercises and tests for interview questions and bug hunts. |
| [src/commands/practice.js](../src/commands/practice.js) | Pick or reopen a question and open its practice terminal. |
| [src/instructor.js](../src/instructor.js) | Render lesson and practice progress, keep the question in view, show feedback and group optional tools. |
| [src/instructor.svg](../src/instructor.svg) | Draw the activity bar icon. |
| [src/lesson.js](../src/lesson.js) | Register lesson IDs, validate order, group tracks and number all 75 exercises from Hello, Go!. |
| [src/course.js](../src/course.js) | Recover missing Docker lessons at startup, select the next exercise, generate starters, create modules and upgrade existing folders without replacing work. |
| [src/checkpoint.js](../src/checkpoint.js) | Validate Docker checkpoint paths and persist shared progress through atomic file replacement. |
| [src/engine.js](../src/engine.js) | Limit subprocesses, invoke the parser, format tests and grade source, executables and learner-written tests. |
| [src/inspect.go](../src/inspect.go) | Parse Go source from stdin and emit versioned JSON facts about syntax, imports, function signatures and practice constructs. |

### Lessons

| File | Responsibility |
| --- | --- |
| [src/lessons/catalog/foundations.js](../src/lessons/catalog/foundations.js) | Build runnable examples, syntax explanations and deliberate changes for the first 18 lessons. |
| [src/lessons/help/guide.js](../src/lessons/help/guide.js) | Connect prerequisite skills, walkthroughs, documentation and cursor explanations. |
| [src/lessons/views/experiment.js](../src/lessons/views/experiment.js) | Run confirmed scratch copies independently of graded lesson files. |
| [src/lessons/catalog/alternatives.js](../src/lessons/catalog/alternatives.js) | Compare second implementations and their trade-offs after repeated failures. |
| [src/lessons/catalog/exam.js](../src/lessons/catalog/exam.js) | Define recall, edge cases and self-review criteria for 75 skills. |
| [src/lessons/learning/mastery.js](../src/lessons/learning/mastery.js) | Run placement, schedule retrieval practice, score the skill map and administer the mixed final. |
| [src/lessons/help/explain.js](../src/lessons/help/explain.js) | Classify pasted terminal errors and grader diagnostics, extract source locations and prepare progressive explanations. |
| [src/lessons/help/practice.js](../src/lessons/help/practice.js) | Generate optional SQLite, trace, memory, benchmark, profiling and fuzz files. |
| [src/lessons/learning/review.js](../src/lessons/learning/review.js) | Pick a local post-pass review prompt from Go source patterns. |
| [src/lessons/catalog/traces.js](../src/lessons/catalog/traces.js) | Step through illustrative channel and memory states. |
| [src/lessons/help/drill.js](../src/lessons/help/drill.js) | Construct lesson metadata from signatures, goals, clues, imports and Go test bodies. |
| [src/lessons/help/diagnosis.js](../src/lessons/help/diagnosis.js) | Present a log before source, handle cancellation and explain the selected cause. |
| [src/lessons/help/dialogue.js](../src/lessons/help/dialogue.js) | Ask paired questions in the first 18 guided lessons and offer self-assessment afterward. Track retries in memory. |
| [src/lessons/learning/adaptive.js](../src/lessons/learning/adaptive.js) | Classify failures, escalate clues, ask predictions and schedule independent review variants. |
| [src/lessons/help/coaching.js](../src/lessons/help/coaching.js) | Select worked answers, interpret errors and debounce or cancel eligible auto checks. |
| [src/lessons/catalog/answers.js](../src/lessons/catalog/answers.js) | Store reference Go programs for regular lessons and alternate reviews. Debugging keeps repairs beside starters. |

### Independent projects

Follow `startProject → create → readSources → grade`. A new attempt gets a separate folder. The active file selects the project. Manual grades snapshot two saved sources and compare them again before displaying results. The course checkpoint stays independent.

| File | Responsibility |
| --- | --- |
| [src/projects/milestones.js](../src/projects/milestones.js) | Define twelve projects with briefs, starter files, reference solutions and boundary tests. |
| [src/projects/catalog.js](../src/projects/catalog.js) | Register 15 projects, derive readiness from prerequisite skills and identify generated folders. |
| [src/projects/pipeline.js](../src/projects/pipeline.js) | Package pipeline sources, cancellation tests, reference answer and brief. |
| [src/projects/service.js](../src/projects/service.js) | Package a multi-package API, Dockerfile, concurrent tests and reference answer. |
| [src/projects/commands.js](../src/projects/commands.js) | Register launch and grading, render project controls, collect consent, handle cancellation and track failed submissions. |
| [src/projects/project.js](../src/projects/project.js) | Create attempt folders, validate source files and run tests and the executable in a fresh Go module. |
| [src/projects/solution.js](../src/projects/solution.js) | Supply the two reference files for feedback and regression checks. |
| [src/projects/wordfreq/PROJECT.md](../src/projects/wordfreq/PROJECT.md) | Define the CLI contract, practice commands and review rubric. |
| [src/projects/wordfreq/main.go](../src/projects/wordfreq/main.go) | Provide the CLI entry point and incomplete report function. |
| [src/projects/wordfreq/words.go](../src/projects/wordfreq/words.go) | Provide the counting function signature and stub. |
| [src/projects/wordfreq/words_test.go](../src/projects/wordfreq/words_test.go) | Show learners basic counting, ordering, punctuation and empty-input tests. |
| [src/projects/wordfreq/grader_test.go](../src/projects/wordfreq/grader_test.go) | Exercise Unicode, repeatability and error chains during grading. |

### Development and packaging

| File | Responsibility |
| --- | --- |
| [start](../start) | Offer a separate terminal setup menu for macOS and Linux. |
| [Start.ps1](../Start.ps1) | Offer the desktop setup menu in Windows PowerShell. |
| [scripts/tools.lock](../scripts/tools.lock) | Pin download URLs and SHA-256 checksums for Go and VS Code. |
| [.devcontainer/devcontainer.json](../.devcontainer/devcontainer.json) | Build and install the course extension on Codespaces attachment. |
| [go-tutor](../go-tutor) | Launch desktop practice, repair missing VS Code registration from the VSIX, manage Compose and forward native Go commands to the active lesson. |
| [compose.yaml](../compose.yaml) | Bind the local browser port, restrict capabilities and mount practice and state volumes. |
| [Dockerfile](../Dockerfile) | Assemble code-server, Go, the extension and the compiled inspector. |
| [.dockerignore](../.dockerignore) | Allow only required files into the Docker build context. |
| [scripts/start.sh](../scripts/start.sh) | Generate a login, initialize the workspace module without an empty main.go, upgrade old folders and launch code-server. |
| [scripts/build.sh](../scripts/build.sh) | Stage and package a local VSIX with its manifest and assets. |
| [scripts/check.sh](../scripts/check.sh) | Check shell and JS syntax, Go formatting and vet results, then run Node tests. |
| [scripts/gemini.js](../scripts/gemini.js) | Call Google from a trusted Node process with bounded prompts and sanitized errors. |
| [scripts/gemini.sh](../scripts/gemini.sh) | Read the key privately and launch Gemini CLI or draft mode. |
| [scripts/draft.js](../scripts/draft.js) | Convert a topic into a Gemini request and print the draft for human review. |

### Verification

| File | Responsibility |
| --- | --- |
| [scripts/test-host.sh](../scripts/test-host.sh) | Launch isolated VS Code with the development extension. |
| [tests/host-tests.js](../tests/host-tests.js) | Verify activation, command registration, rendered controls on startup and resume, and unrelated editor behavior. |
| [tests/advanced.test.js](../tests/advanced.test.js) | Reproduce panics, verify experiment patterns under Node, test sidebar behavior and grade alternate solutions. |
| [tests/adaptive.test.js](../tests/adaptive.test.js) | Check diagnostic categories, review timing, predictions and alternate exercises. |
| [tests/checkpoint.test.js](../tests/checkpoint.test.js) | Verify shared state and checkpoint path handling. |
| [tests/course.test.js](../tests/course.test.js) | Test empty workspace recovery, progression, file preservation and solution fixtures. |
| [tests/debugging.test.js](../tests/debugging.test.js) | Check track order, diagnosis choices, cancellation and broken starters. |
| [tests/engine.test.js](../tests/engine.test.js) | Verify active file selection, parser integration and grading failures. |
| [tests/gemini.test.js](../tests/gemini.test.js) | Mock API calls and verify request shape, credential handling and error messages. |
| [tests/submission.test.js](../tests/submission.test.js) | Exercise local hints, prompt copying, failed and stale runs, save and advancement using a simulated editor with real Go. |
| [tests/instructor.test.js](../tests/instructor.test.js) | Verify sidebar states, locations, commands and answer visibility. |
| [tests/mastery.test.js](../tests/mastery.test.js) | Verify assessment coverage, evidence boundaries, delayed review and final recovery. |
| [tests/launcher.test.js](../tests/launcher.test.js) | Exercise menu choices, verified installation, recovery and draft preservation using temporary tools. |
| [tests/lesson.test.js](../tests/lesson.test.js) | Check step-by-step parser guidance for Hello, Go. |
| [tests/foundations.test.js](../tests/foundations.test.js) | Run all beginner examples and verify signatures, practice goals, prerequisites and blank assessments. |
| [tests/project.test.js](../tests/project.test.js) | Check restarts, isolated grading, source validation, error handling and CLI builds. |
| [tests/refresher.test.js](../tests/refresher.test.js) | Grade every reference answer, including incident repairs. Check feedback and automatic execution limits. |
| [tests/security.test.js](../tests/security.test.js) | Test environment filtering and catalog invariants. |
| [tests/terminal.test.js](../tests/terminal.test.js) | Exercise actual Go commands, generated modules and upgrade behavior. |
| [tests/documentation.test.js](../tests/documentation.test.js) | Require a map entry for each Git-tracked file and reject stale paths. |

### Handoff and governance

| File | Responsibility |
| --- | --- |
| [docs/START_HERE.md](START_HERE.md) | Set up a clean checkout, trace a change, run local checks and hand off work. |
| [docs/MASTER.md](MASTER.md) | Trace runtime behavior and locate every repository file. |
| [README.md](../README.md) | Start quickly and find installation and contribution guides. |
| [docs/GUIDE.md](GUIDE.md) | Install the tutor, use the instructor, practice in a terminal, manage profiles and explore projects. |
| [AGENTS.md](../AGENTS.md) | Instruct future coding agents to read and update handoff notes. |
| [GEMINI.md](../GEMINI.md) | Give Gemini CLI repository-specific development instructions. |
| [docs/DECISIONS.md](DECISIONS.md) | Capture decisions, evidence, stopping points and next actions. |
| [.nvmrc](../.nvmrc) | Pin the Node.js version used for local development and checks. |
| [docs/ROADMAP.md](ROADMAP.md) | Track milestones, acceptance criteria and longer-term curriculum goals. |
| [CONTRIBUTING.md](../CONTRIBUTING.md) | Explain contribution workflow, lesson contracts and verification. |
| [SECURITY.md](../SECURITY.md) | Define trust boundaries, supported deployment and reporting procedures. |
| [LICENSE](../LICENSE) | State MIT reuse and attribution terms. |
| [.gitignore](../.gitignore) | Exclude local secrets, editor state, dependencies and build artifacts. |
| [.github/workflows/checks.yml](../.github/workflows/checks.yml) | Run CI tests, package builds and repository secret checks. |
| [.github/dependabot.yml](../.github/dependabot.yml) | Schedule weekly Actions, Docker, npm and playground Go dependency updates. |
| [.github/ISSUE_TEMPLATE/bug.md](../.github/ISSUE_TEMPLATE/bug.md) | Collect bug reports and reproduction steps. |
| [.github/ISSUE_TEMPLATE/feature.md](../.github/ISSUE_TEMPLATE/feature.md) | Collect feature proposals. |
| [.github/pull_request_template.md](../.github/pull_request_template.md) | Guide change summaries and contributor verification. |

## Finish a change

- Add a lesson in its topic module. Register its ID in `src/lesson.js`. Supply a worked answer and a failing case.
- Add new top-level runtime files to `Dockerfile`, `.dockerignore` and `scripts/build.sh`. Existing packaging includes `src/lessons/*.js`.
- Run focused tests while editing and `npm run check` once before pushing. Run `npm run test:host` for editor changes. Run `npm run build:vsix` for the ignored `dist/go-coach.vsix` artifact.
- Update this map when adding, moving or removing files. Record what passed and what remains in `docs/DECISIONS.md`.

## Practice by concept

| File | Responsibility |
| --- | --- |
| [docs/CURRICULUM.md](CURRICULUM.md) | Map lessons to concept folders, identify gaps against Go by Example and explain how to add questions. |
| [src/content/catalog.js](../src/content/catalog.js) | Load exercises, teaching examples, quiz items, answers and practice sets by stable ID; validate and compile experiment patterns. |
| [src/content/topics/allocations/lesson.json](../src/content/topics/allocations/lesson.json) | Supply the lesson, demonstration and quiz for Benchmark a hot path. |
| [src/content/topics/allocations/practice.json](../src/content/topics/allocations/practice.json) | Define writing tasks, inputs and expected results for Benchmark a hot path. |
| [src/content/topics/arguments/lesson.json](../src/content/topics/arguments/lesson.json) | Supply the lesson, demonstration and quiz for CLI arguments. |
| [src/content/topics/arguments/practice.json](../src/content/topics/arguments/practice.json) | Define writing tasks, inputs and expected results for CLI arguments. |
| [src/content/topics/assertions/lesson.json](../src/content/topics/assertions/lesson.json) | Supply the lesson, demonstration and quiz for Safely narrow an interface. |
| [src/content/topics/assertions/practice.json](../src/content/topics/assertions/practice.json) | Define writing tasks, inputs and expected results for Safely narrow an interface. |
| [src/content/topics/backoff/lesson.json](../src/content/topics/backoff/lesson.json) | Supply the lesson, demonstration and quiz for Incident response · retry storm. |
| [src/content/topics/backoff/practice.json](../src/content/topics/backoff/practice.json) | Define writing tasks, inputs and expected results for Incident response · retry storm. |
| [src/content/topics/binary-search/lesson.json](../src/content/topics/binary-search/lesson.json) | Supply the lesson, demonstration and quiz for Binary search. |
| [src/content/topics/binary-search/practice.json](../src/content/topics/binary-search/practice.json) | Define writing tasks, inputs and expected results for Binary search. |
| [src/content/topics/blocked-sends/lesson.json](../src/content/topics/blocked-sends/lesson.json) | Supply the lesson, demonstration and quiz for Debug a stuck worker. |
| [src/content/topics/blocked-sends/practice.json](../src/content/topics/blocked-sends/practice.json) | Define writing tasks, inputs and expected results for Debug a stuck worker. |
| [src/content/topics/booleans/basics.js](../src/content/topics/booleans/basics.js) | Teach foundation questions for Booleans. |
| [src/content/topics/booleans/lesson.json](../src/content/topics/booleans/lesson.json) | Supply the lesson, demonstration and quiz for Booleans. |
| [src/content/topics/booleans/practice.json](../src/content/topics/booleans/practice.json) | Define writing tasks, inputs and expected results for Booleans. |
| [src/content/topics/bounds/basics.js](../src/content/topics/bounds/basics.js) | Teach foundation questions for Predict an empty slice panic. |
| [src/content/topics/bounds/lesson.json](../src/content/topics/bounds/lesson.json) | Supply the lesson, demonstration and quiz for Predict an empty slice panic. |
| [src/content/topics/bounds/practice.json](../src/content/topics/bounds/practice.json) | Define writing tasks, inputs and expected results for Predict an empty slice panic. |
| [src/content/topics/branching/lesson.json](../src/content/topics/branching/lesson.json) | Supply the lesson, demonstration and quiz for Branching. |
| [src/content/topics/branching/practice.json](../src/content/topics/branching/practice.json) | Define writing tasks, inputs and expected results for Branching. |
| [src/content/topics/caches/lesson.json](../src/content/topics/caches/lesson.json) | Supply the lesson, demonstration and quiz for Thread-safe cache and expiration. |
| [src/content/topics/caches/practice.json](../src/content/topics/caches/practice.json) | Define writing tasks, inputs and expected results for Thread-safe cache and expiration. |
| [src/content/topics/cancellation/lesson.json](../src/content/topics/cancellation/lesson.json) | Supply the lesson, demonstration and quiz for Cancellation. |
| [src/content/topics/cancellation/practice.json](../src/content/topics/cancellation/practice.json) | Define writing tasks, inputs and expected results for Cancellation. |
| [src/content/topics/channel-closure/lesson.json](../src/content/topics/channel-closure/lesson.json) | Supply the lesson, demonstration and quiz for Predict a closed channel panic. |
| [src/content/topics/channel-closure/practice.json](../src/content/topics/channel-closure/practice.json) | Define writing tasks, inputs and expected results for Predict a closed channel panic. |
| [src/content/topics/channels/lesson.json](../src/content/topics/channels/lesson.json) | Supply the lesson, demonstration and quiz for Channels. |
| [src/content/topics/channels/practice.json](../src/content/topics/channels/practice.json) | Define writing tasks, inputs and expected results for Channels. |
| [src/content/topics/cleanup/lesson.json](../src/content/topics/cleanup/lesson.json) | Supply the lesson, demonstration and quiz for Defer, resources and panic boundaries. |
| [src/content/topics/cleanup/practice.json](../src/content/topics/cleanup/practice.json) | Define writing tasks, inputs and expected results for Defer, resources and panic boundaries. |
| [src/content/topics/clearing/lesson.json](../src/content/topics/clearing/lesson.json) | Supply the lesson, demonstration and quiz for Drop references before shrinking. |
| [src/content/topics/clearing/practice.json](../src/content/topics/clearing/practice.json) | Define writing tasks, inputs and expected results for Drop references before shrinking. |
| [src/content/topics/configuration/lesson.json](../src/content/topics/configuration/lesson.json) | Supply the lesson, demonstration and quiz for Configuration and files. |
| [src/content/topics/configuration/practice.json](../src/content/topics/configuration/practice.json) | Define writing tasks, inputs and expected results for Configuration and files. |
| [src/content/topics/conversions/basics.js](../src/content/topics/conversions/basics.js) | Teach foundation questions for Number conversions. |
| [src/content/topics/conversions/lesson.json](../src/content/topics/conversions/lesson.json) | Supply the lesson, demonstration and quiz for Number conversions. |
| [src/content/topics/conversions/practice.json](../src/content/topics/conversions/practice.json) | Define writing tasks, inputs and expected results for Number conversions. |
| [src/content/topics/dependency-injection/lesson.json](../src/content/topics/dependency-injection/lesson.json) | Supply the lesson, demonstration and quiz for Inject a storage dependency. |
| [src/content/topics/dependency-injection/practice.json](../src/content/topics/dependency-injection/practice.json) | Define writing tasks, inputs and expected results for Inject a storage dependency. |
| [src/content/topics/discounts/lesson.json](../src/content/topics/discounts/lesson.json) | Supply the lesson, demonstration and quiz for Invoice calculator. |
| [src/content/topics/discounts/practice.json](../src/content/topics/discounts/practice.json) | Define writing tasks, inputs and expected results for Invoice calculator. |
| [src/content/topics/dynamic-programming/lesson.json](../src/content/topics/dynamic-programming/lesson.json) | Supply the lesson, demonstration and quiz for Interview · dynamic programming. |
| [src/content/topics/dynamic-programming/practice.json](../src/content/topics/dynamic-programming/practice.json) | Define writing tasks, inputs and expected results for Interview · dynamic programming. |
| [src/content/topics/error-wrapping/lesson.json](../src/content/topics/error-wrapping/lesson.json) | Supply the lesson, demonstration and quiz for Error wrapping. |
| [src/content/topics/error-wrapping/practice.json](../src/content/topics/error-wrapping/practice.json) | Define writing tasks, inputs and expected results for Error wrapping. |
| [src/content/topics/escaping/lesson.json](../src/content/topics/escaping/lesson.json) | Supply the lesson, demonstration and quiz for Escape analysis and pointer ownership. |
| [src/content/topics/escaping/practice.json](../src/content/topics/escaping/practice.json) | Define writing tasks, inputs and expected results for Escape analysis and pointer ownership. |
| [src/content/topics/fan-in/lesson.json](../src/content/topics/fan-in/lesson.json) | Supply the lesson, demonstration and quiz for Fan-in and leak prevention. |
| [src/content/topics/fan-in/practice.json](../src/content/topics/fan-in/practice.json) | Define writing tasks, inputs and expected results for Fan-in and leak prevention. |
| [src/content/topics/flags/lesson.json](../src/content/topics/flags/lesson.json) | Supply the lesson, demonstration and quiz for Runnable CLI · flags and streams. |
| [src/content/topics/flags/practice.json](../src/content/topics/flags/practice.json) | Define writing tasks, inputs and expected results for Runnable CLI · flags and streams. |
| [src/content/topics/functions/lesson.json](../src/content/topics/functions/lesson.json) | Supply the lesson, demonstration and quiz for Functions. |
| [src/content/topics/functions/practice.json](../src/content/topics/functions/practice.json) | Define writing tasks, inputs and expected results for Functions. |
| [src/content/topics/generics/lesson.json](../src/content/topics/generics/lesson.json) | Supply the lesson, demonstration and quiz for Generics and constraints. |
| [src/content/topics/generics/practice.json](../src/content/topics/generics/practice.json) | Define writing tasks, inputs and expected results for Generics and constraints. |
| [src/content/topics/goroutines/lesson.json](../src/content/topics/goroutines/lesson.json) | Supply the lesson, demonstration and quiz for Goroutines. |
| [src/content/topics/goroutines/practice.json](../src/content/topics/goroutines/practice.json) | Define writing tasks, inputs and expected results for Goroutines. |
| [src/content/topics/http-clients/lesson.json](../src/content/topics/http-clients/lesson.json) | Supply the lesson, demonstration and quiz for HTTP client and JSON decoding. |
| [src/content/topics/http-clients/practice.json](../src/content/topics/http-clients/practice.json) | Define writing tasks, inputs and expected results for HTTP client and JSON decoding. |
| [src/content/topics/http-handlers/lesson.json](../src/content/topics/http-handlers/lesson.json) | Supply the lesson, demonstration and quiz for HTTP health check. |
| [src/content/topics/http-handlers/practice.json](../src/content/topics/http-handlers/practice.json) | Define writing tasks, inputs and expected results for HTTP health check. |
| [src/content/topics/idempotency/lesson.json](../src/content/topics/idempotency/lesson.json) | Supply the lesson, demonstration and quiz for Idempotent message processing. |
| [src/content/topics/idempotency/practice.json](../src/content/topics/idempotency/practice.json) | Define writing tasks, inputs and expected results for Idempotent message processing. |
| [src/content/topics/interfaces/lesson.json](../src/content/topics/interfaces/lesson.json) | Supply the lesson, demonstration and quiz for Interfaces. |
| [src/content/topics/interfaces/practice.json](../src/content/topics/interfaces/practice.json) | Define writing tasks, inputs and expected results for Interfaces. |
| [src/content/topics/json/lesson.json](../src/content/topics/json/lesson.json) | Supply the lesson, demonstration and quiz for JSON responses. |
| [src/content/topics/json/practice.json](../src/content/topics/json/practice.json) | Define writing tasks, inputs and expected results for JSON responses. |
| [src/content/topics/log-classification/audit.js](../src/content/topics/log-classification/audit.js) | Share grading and worked examples for Log classification. |
| [src/content/topics/log-classification/basics.js](../src/content/topics/log-classification/basics.js) | Teach foundation questions for Log classification. |
| [src/content/topics/log-classification/lesson.json](../src/content/topics/log-classification/lesson.json) | Supply the lesson, demonstration and quiz for Log classification. |
| [src/content/topics/log-classification/practice.json](../src/content/topics/log-classification/practice.json) | Define writing tasks, inputs and expected results for Log classification. |
| [src/content/topics/loops/basics.js](../src/content/topics/loops/basics.js) | Teach foundation questions for Loops. |
| [src/content/topics/loops/lesson.json](../src/content/topics/loops/lesson.json) | Supply the lesson, demonstration and quiz for Loops. |
| [src/content/topics/loops/practice.json](../src/content/topics/loops/practice.json) | Define writing tasks, inputs and expected results for Loops. |
| [src/content/topics/lost-updates/lesson.json](../src/content/topics/lost-updates/lesson.json) | Supply the lesson, demonstration and quiz for Debug lost updates. |
| [src/content/topics/lost-updates/practice.json](../src/content/topics/lost-updates/practice.json) | Define writing tasks, inputs and expected results for Debug lost updates. |
| [src/content/topics/maps/basics.js](../src/content/topics/maps/basics.js) | Teach foundation questions for Maps. |
| [src/content/topics/maps/lesson.json](../src/content/topics/maps/lesson.json) | Supply the lesson, demonstration and quiz for Maps. |
| [src/content/topics/maps/practice.json](../src/content/topics/maps/practice.json) | Define writing tasks, inputs and expected results for Maps. |
| [src/content/topics/methods/lesson.json](../src/content/topics/methods/lesson.json) | Supply the lesson, demonstration and quiz for Structs and methods. |
| [src/content/topics/methods/practice.json](../src/content/topics/methods/practice.json) | Define writing tasks, inputs and expected results for Structs and methods. |
| [src/content/topics/middleware/lesson.json](../src/content/topics/middleware/lesson.json) | Supply the lesson, demonstration and quiz for HTTP middleware and context. |
| [src/content/topics/middleware/practice.json](../src/content/topics/middleware/practice.json) | Define writing tasks, inputs and expected results for HTTP middleware and context. |
| [src/content/topics/multiple-returns/basics.js](../src/content/topics/multiple-returns/basics.js) | Teach foundation questions for Multiple returns. |
| [src/content/topics/multiple-returns/lesson.json](../src/content/topics/multiple-returns/lesson.json) | Supply the lesson, demonstration and quiz for Multiple returns. |
| [src/content/topics/multiple-returns/practice.json](../src/content/topics/multiple-returns/practice.json) | Define writing tasks, inputs and expected results for Multiple returns. |
| [src/content/topics/nil-interfaces/lesson.json](../src/content/topics/nil-interfaces/lesson.json) | Supply the lesson, demonstration and quiz for Debug a nil interface. |
| [src/content/topics/nil-interfaces/practice.json](../src/content/topics/nil-interfaces/practice.json) | Define writing tasks, inputs and expected results for Debug a nil interface. |
| [src/content/topics/observability/lesson.json](../src/content/topics/observability/lesson.json) | Supply the lesson, demonstration and quiz for Structured logging and metrics. |
| [src/content/topics/observability/practice.json](../src/content/topics/observability/practice.json) | Define writing tasks, inputs and expected results for Structured logging and metrics. |
| [src/content/topics/pointer-receivers/lesson.json](../src/content/topics/pointer-receivers/lesson.json) | Supply the lesson, demonstration and quiz for Structs and pointer receivers. |
| [src/content/topics/pointer-receivers/practice.json](../src/content/topics/pointer-receivers/practice.json) | Define writing tasks, inputs and expected results for Structs and pointer receivers. |
| [src/content/topics/pointers/lesson.json](../src/content/topics/pointers/lesson.json) | Supply the lesson, demonstration and quiz for Pointers. |
| [src/content/topics/pointers/practice.json](../src/content/topics/pointers/practice.json) | Define writing tasks, inputs and expected results for Pointers. |
| [src/content/topics/printing/lesson.json](../src/content/topics/printing/lesson.json) | Supply the lesson, demonstration and quiz for Hello, Go!. |
| [src/content/topics/printing/practice.json](../src/content/topics/printing/practice.json) | Define writing tasks, inputs and expected results for Hello, Go!. |
| [src/content/topics/quorum/lesson.json](../src/content/topics/quorum/lesson.json) | Supply the lesson, demonstration and quiz for Reason about replica overlap. |
| [src/content/topics/quorum/practice.json](../src/content/topics/quorum/practice.json) | Define writing tasks, inputs and expected results for Reason about replica overlap. |
| [src/content/topics/rate-limits/lesson.json](../src/content/topics/rate-limits/lesson.json) | Supply the lesson, demonstration and quiz for Service design · backpressure. |
| [src/content/topics/rate-limits/practice.json](../src/content/topics/rate-limits/practice.json) | Define writing tasks, inputs and expected results for Service design · backpressure. |
| [src/content/topics/readers/lesson.json](../src/content/topics/readers/lesson.json) | Supply the lesson, demonstration and quiz for Streaming input and errors. |
| [src/content/topics/readers/practice.json](../src/content/topics/readers/practice.json) | Define writing tasks, inputs and expected results for Streaming input and errors. |
| [src/content/topics/readiness/lesson.json](../src/content/topics/readiness/lesson.json) | Supply the lesson, demonstration and quiz for Separate readiness from liveness. |
| [src/content/topics/readiness/practice.json](../src/content/topics/readiness/practice.json) | Define writing tasks, inputs and expected results for Separate readiness from liveness. |
| [src/content/topics/refactoring/lesson.json](../src/content/topics/refactoring/lesson.json) | Supply the lesson, demonstration and quiz for Read and refactor a parser. |
| [src/content/topics/refactoring/practice.json](../src/content/topics/refactoring/practice.json) | Define writing tasks, inputs and expected results for Read and refactor a parser. |
| [src/content/topics/reflection/lesson.json](../src/content/topics/reflection/lesson.json) | Supply the lesson, demonstration and quiz for Inspect a struct schema. |
| [src/content/topics/reflection/practice.json](../src/content/topics/reflection/practice.json) | Define writing tasks, inputs and expected results for Inspect a struct schema. |
| [src/content/topics/retention/lesson.json](../src/content/topics/retention/lesson.json) | Supply the lesson, demonstration and quiz for Release a large backing array. |
| [src/content/topics/retention/practice.json](../src/content/topics/retention/practice.json) | Define writing tasks, inputs and expected results for Release a large backing array. |
| [src/content/topics/retries/lesson.json](../src/content/topics/retries/lesson.json) | Supply the lesson, demonstration and quiz for Deadlines and retry policy. |
| [src/content/topics/retries/practice.json](../src/content/topics/retries/practice.json) | Define writing tasks, inputs and expected results for Deadlines and retry policy. |
| [src/content/topics/rune-boundaries/lesson.json](../src/content/topics/rune-boundaries/lesson.json) | Supply the lesson, demonstration and quiz for Unicode and boundaries. |
| [src/content/topics/rune-boundaries/practice.json](../src/content/topics/rune-boundaries/practice.json) | Define writing tasks, inputs and expected results for Unicode and boundaries. |
| [src/content/topics/scheduling/lesson.json](../src/content/topics/scheduling/lesson.json) | Supply the lesson, demonstration and quiz for Bound CPU parallelism. |
| [src/content/topics/scheduling/practice.json](../src/content/topics/scheduling/practice.json) | Define writing tasks, inputs and expected results for Bound CPU parallelism. |
| [src/content/topics/servers/lesson.json](../src/content/topics/servers/lesson.json) | Supply the lesson, demonstration and quiz for Capstone · concurrent HTTP service. |
| [src/content/topics/servers/practice.json](../src/content/topics/servers/practice.json) | Define writing tasks, inputs and expected results for Capstone · concurrent HTTP service. |
| [src/content/topics/shortest-paths/lesson.json](../src/content/topics/shortest-paths/lesson.json) | Supply the lesson, demonstration and quiz for Interview · shortest path. |
| [src/content/topics/shortest-paths/practice.json](../src/content/topics/shortest-paths/practice.json) | Define writing tasks, inputs and expected results for Interview · shortest path. |
| [src/content/topics/slice-aliasing/lesson.json](../src/content/topics/slice-aliasing/lesson.json) | Supply the lesson, demonstration and quiz for Slice aliasing. |
| [src/content/topics/slice-aliasing/practice.json](../src/content/topics/slice-aliasing/practice.json) | Define writing tasks, inputs and expected results for Slice aliasing. |
| [src/content/topics/slice-building/lesson.json](../src/content/topics/slice-building/lesson.json) | Supply the lesson, demonstration and quiz for Building slices. |
| [src/content/topics/slice-building/practice.json](../src/content/topics/slice-building/practice.json) | Define writing tasks, inputs and expected results for Building slices. |
| [src/content/topics/slice-ownership/lesson.json](../src/content/topics/slice-ownership/lesson.json) | Supply the lesson, demonstration and quiz for Slices and ownership. |
| [src/content/topics/slice-ownership/practice.json](../src/content/topics/slice-ownership/practice.json) | Define writing tasks, inputs and expected results for Slices and ownership. |
| [src/content/topics/slice-range/lesson.json](../src/content/topics/slice-range/lesson.json) | Supply the lesson, demonstration and quiz for Slices and range. |
| [src/content/topics/slice-range/practice.json](../src/content/topics/slice-range/practice.json) | Define writing tasks, inputs and expected results for Slices and range. |
| [src/content/topics/snapshots/lesson.json](../src/content/topics/snapshots/lesson.json) | Supply the lesson, demonstration and quiz for Debug a changing snapshot. |
| [src/content/topics/snapshots/practice.json](../src/content/topics/snapshots/practice.json) | Define writing tasks, inputs and expected results for Debug a changing snapshot. |
| [src/content/topics/sql/lesson.json](../src/content/topics/sql/lesson.json) | Supply the lesson, demonstration and quiz for Bind parameters in a SQL report. |
| [src/content/topics/sql/practice.json](../src/content/topics/sql/practice.json) | Define writing tasks, inputs and expected results for Bind parameters in a SQL report. |
| [src/content/topics/strings/basics.js](../src/content/topics/strings/basics.js) | Teach foundation questions for Unicode. |
| [src/content/topics/strings/lesson.json](../src/content/topics/strings/lesson.json) | Supply the lesson, demonstration and quiz for Unicode. |
| [src/content/topics/strings/practice.json](../src/content/topics/strings/practice.json) | Define writing tasks, inputs and expected results for Unicode. |
| [src/content/topics/switch/basics.js](../src/content/topics/switch/basics.js) | Teach foundation questions for Switch and strings. |
| [src/content/topics/switch/lesson.json](../src/content/topics/switch/lesson.json) | Supply the lesson, demonstration and quiz for Switch and strings. |
| [src/content/topics/switch/practice.json](../src/content/topics/switch/practice.json) | Define writing tasks, inputs and expected results for Switch and strings. |
| [src/content/topics/synchronization/lesson.json](../src/content/topics/synchronization/lesson.json) | Supply the lesson, demonstration and quiz for Shared state. |
| [src/content/topics/synchronization/practice.json](../src/content/topics/synchronization/practice.json) | Define writing tasks, inputs and expected results for Shared state. |
| [src/content/topics/table-tests/lesson.json](../src/content/topics/table-tests/lesson.json) | Supply the lesson, demonstration and quiz for Table-driven tests. |
| [src/content/topics/table-tests/practice.json](../src/content/topics/table-tests/practice.json) | Define writing tasks, inputs and expected results for Table-driven tests. |
| [src/content/topics/transactions/lesson.json](../src/content/topics/transactions/lesson.json) | Supply the lesson, demonstration and quiz for SQL transaction boundaries. |
| [src/content/topics/transactions/practice.json](../src/content/topics/transactions/practice.json) | Define writing tasks, inputs and expected results for SQL transaction boundaries. |
| [src/content/topics/transformations/lesson.json](../src/content/topics/transformations/lesson.json) | Supply the lesson, demonstration and quiz for Generic transformations. |
| [src/content/topics/transformations/practice.json](../src/content/topics/transformations/practice.json) | Define writing tasks, inputs and expected results for Generic transformations. |
| [src/content/topics/trees/lesson.json](../src/content/topics/trees/lesson.json) | Supply the lesson, demonstration and quiz for Interview · tree depth. |
| [src/content/topics/trees/practice.json](../src/content/topics/trees/practice.json) | Define writing tasks, inputs and expected results for Interview · tree depth. |
| [src/content/topics/two-sum/lesson.json](../src/content/topics/two-sum/lesson.json) | Supply the lesson, demonstration and quiz for Two sum. |
| [src/content/topics/two-sum/practice.json](../src/content/topics/two-sum/practice.json) | Define writing tasks, inputs and expected results for Two sum. |
| [src/content/topics/typed-errors/lesson.json](../src/content/topics/typed-errors/lesson.json) | Supply the lesson, demonstration and quiz for Debug a phantom failure. |
| [src/content/topics/typed-errors/practice.json](../src/content/topics/typed-errors/practice.json) | Define writing tasks, inputs and expected results for Debug a phantom failure. |
| [src/content/topics/variables/basics.js](../src/content/topics/variables/basics.js) | Teach foundation questions for Variables and constants. |
| [src/content/topics/variables/lesson.json](../src/content/topics/variables/lesson.json) | Supply the lesson, demonstration and quiz for Variables and constants. |
| [src/content/topics/variables/practice.json](../src/content/topics/variables/practice.json) | Define writing tasks, inputs and expected results for Variables and constants. |
| [src/content/topics/water/lesson.json](../src/content/topics/water/lesson.json) | Supply the lesson, demonstration and quiz for Interview · trapping rain water. |
| [src/content/topics/water/practice.json](../src/content/topics/water/practice.json) | Define writing tasks, inputs and expected results for Interview · trapping rain water. |
| [src/content/topics/worker-pools/lesson.json](../src/content/topics/worker-pools/lesson.json) | Supply the lesson, demonstration and quiz for Bounded worker pool. |
| [src/content/topics/worker-pools/practice.json](../src/content/topics/worker-pools/practice.json) | Define writing tasks, inputs and expected results for Bounded worker pool. |
| [src/content/topics/writers/lesson.json](../src/content/topics/writers/lesson.json) | Supply the lesson, demonstration and quiz for Writers and tests. |
| [src/content/topics/writers/practice.json](../src/content/topics/writers/practice.json) | Define writing tasks, inputs and expected results for Writers and tests. |
| [src/lessons/learning/curriculum.js](../src/lessons/learning/curriculum.js) | Build recall, writing and trace questions and reserve inputs for the course test. |
| [src/lessons/learning/writing.js](../src/lessons/learning/writing.js) | Prepare editable Go functions and grade submitted code in a temporary directory. |
| [tests/curriculum.test.js](../tests/curriculum.test.js) | Check Go solutions and examples, validate the catalog and exercise scoring and resume. |

## Additional practice packs

| File | Responsibility |
| --- | --- |
| [src/content/topics/arrays/practice.json](../src/content/topics/arrays/practice.json) | Teach Fixed arrays through writing, tracing and recall alongside lesson 11. |
| [src/content/topics/variadic/practice.json](../src/content/topics/variadic/practice.json) | Teach Variadic functions through writing, tracing and recall alongside lesson 02. |
| [src/content/topics/enums/practice.json](../src/content/topics/enums/practice.json) | Teach Enums with iota through writing, tracing and recall alongside lesson 07. |
| [src/content/topics/embedding/practice.json](../src/content/topics/embedding/practice.json) | Teach Struct embedding through writing, tracing and recall alongside lesson 16. |
| [src/content/topics/iterators/practice.json](../src/content/topics/iterators/practice.json) | Teach Range over functions through writing, tracing and recall alongside lesson 44. |
| [src/content/topics/channel-directions/practice.json](../src/content/topics/channel-directions/practice.json) | Teach Channel directions through writing, tracing and recall alongside lesson 18. |
| [src/content/topics/timers/practice.json](../src/content/topics/timers/practice.json) | Teach One-shot timers through writing, tracing and recall alongside lesson 33. |
| [src/content/topics/tickers/practice.json](../src/content/topics/tickers/practice.json) | Teach Periodic tickers through writing, tracing and recall alongside lesson 63. |
| [src/content/topics/state-owners/practice.json](../src/content/topics/state-owners/practice.json) | Teach Stateful goroutines through writing, tracing and recall alongside lesson 68. |
| [src/content/topics/templates/practice.json](../src/content/topics/templates/practice.json) | Teach Text templates through writing, tracing and recall alongside lesson 36. |
| [src/content/topics/regex/practice.json](../src/content/topics/regex/practice.json) | Teach Regular expressions through writing, tracing and recall alongside lesson 46. |
| [src/content/topics/xml/practice.json](../src/content/topics/xml/practice.json) | Teach XML documents through writing, tracing and recall alongside lesson 59. |
| [src/content/topics/date-layouts/practice.json](../src/content/topics/date-layouts/practice.json) | Teach Time layouts through writing, tracing and recall alongside lesson 62. |
| [src/content/topics/random/practice.json](../src/content/topics/random/practice.json) | Teach Reproducible random numbers through writing, tracing and recall alongside lesson 08. |
| [src/content/topics/sha256/practice.json](../src/content/topics/sha256/practice.json) | Teach SHA-256 checksums through writing, tracing and recall alongside lesson 39. |
| [src/content/topics/base64/practice.json](../src/content/topics/base64/practice.json) | Teach Base64 encoding through writing, tracing and recall alongside lesson 59. |
| [src/content/topics/paths-files/practice.json](../src/content/topics/paths-files/practice.json) | Teach File paths through writing, tracing and recall alongside lesson 39. |
| [src/content/topics/directories/practice.json](../src/content/topics/directories/practice.json) | Teach Directory traversal through writing, tracing and recall alongside lesson 39. |
| [src/content/topics/temporary/practice.json](../src/content/topics/temporary/practice.json) | Teach Temporary workspaces through writing, tracing and recall alongside lesson 36. |
| [src/content/topics/embed/practice.json](../src/content/topics/embed/practice.json) | Teach Embedded files through writing, tracing and recall alongside lesson 39. |
| [src/content/topics/subcommands/practice.json](../src/content/topics/subcommands/practice.json) | Teach CLI subcommands through writing, tracing and recall alongside lesson 37. |
| [src/content/topics/environment/practice.json](../src/content/topics/environment/practice.json) | Teach Environment variables through writing, tracing and recall alongside lesson 17. |
| [src/content/topics/tcp/practice.json](../src/content/topics/tcp/practice.json) | Teach TCP servers through writing, tracing and recall alongside lesson 65. |
| [src/content/topics/child-processes/practice.json](../src/content/topics/child-processes/practice.json) | Teach Starting child processes through writing, tracing and recall alongside lesson 37. |
| [src/content/topics/process-replacement/practice.json](../src/content/topics/process-replacement/practice.json) | Teach Replacing a process through writing, tracing and recall alongside lesson 37. |
| [src/content/topics/signals/practice.json](../src/content/topics/signals/practice.json) | Teach Shutdown signals through writing, tracing and recall alongside lesson 65. |
| [src/content/topics/exit-status/practice.json](../src/content/topics/exit-status/practice.json) | Teach Exit status through writing, tracing and recall alongside lesson 37. |
