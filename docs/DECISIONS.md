# Decision log

Read newest first. Resume at **Start**. Respect **Stop**.

## Recover an empty practice workspace

- **Start** — Open the local tutor at Lesson 1.
- **Recover** — Check the saved file in `src/course.js` and `src/extension.js`. Activate even without Go files via `package.json`. Keep drafts and history.
- **Verify** — Passed 179 tests including `tests/course.test.js`, host checks and VSIX build. Observed empty Docker practice with welcomed set, then one Hello folder after deployment. Repeated startup preparation preserved the checkpoint and file. HTTP returned 302.
- **Stop** — Leave Docker running. Browser sign-in remains unverified.
- **Next** — Continue Hello, Go! in the editor.

## 2026-12-31 · Begin with Hello, Go!

- **Start** — Resume Hello, Go! in the local tutor. Keep prior files and history.
- **Order** — Promote 18 drills in `src/lesson.js`. Keep Start Refresher at 19 in `src/extension.js`.
- **Explain** — Add pasted diagnostics in `src/instructor.js`, `package.json` and `src/lessons/explain.js`. Guide first runs in `src/course.js`. Stop creating an empty root file in `scripts/start.sh`.
- **Verify** — Passed 171 tests before interruption and the remaining seven separately. Passed VSIX build and host check. Verified Docker HTTP 302, Hello checkpoint, Functions next and 75 lessons.
- **Stop** — Leave the local build running. Browser sign-in and interactive dialog remain unverified.
- **Next** — Save the first program and run it from the lesson terminal.

## 2026-12-31 · Reset local Docker course

- **Start** — Continue Lesson 1 in `go-invoice-8qP7Vt/main.go`.
- **Reset** — Clear `/home/coder/state/go-tutor.json` and restart the tutor. Preserve practice files.
- **Archive** — Move six old exercises and root Go files to `/home/coder/state/practice-backup.4JIrnX`.
- **Verify** — Confirmed the fresh invoice checkpoint and only Lesson 1 in practice.
- **Stop** — Leave the tutor running.
- **Next** — Resume the roadmap after the learner reset.

## 2026-12-31 · Organize repository and publish roadmap

- **Start** — Follow [Start here](START_HERE.md). Trace one action in [MASTER.md](MASTER.md).
- **Group** — Move runtime to `src/`, helpers to `scripts/`, guides to `docs/` and builds to `dist/`. Preserve launcher and npm commands.
- **Verify** — Passed 177 tests and VS Code host checks. Validated VSIX, Compose, Docker catalog and Go parser. Mapped 86 tracked files.
- **Stop** — Preserve the installed tutor. Defer hosted CI results.
- **Next** — Validate lesson and project definitions. Follow the [first ticket](ROADMAP.md#first-implementation-ticket).

## 2026-12-30 · Upgrade Docker tutor

- **Start** — Verified GitHub main at `54761e9`. Found stopped v0.8.0.
- **Upgrade** — Ran `./go-tutor update`. Reused practice and state volumes.
- **Verify** — Confirmed v0.12.0, 57 lessons, three projects, checkpoint, extension link and HTTP 200 after login redirect.
- **Stop** — Leave tutor running. Resume through Continue Course.
- **Next** — Test unfamiliar service failures across P0–P2.

## 2026-12-30 · Expand P0, P1 and P2

- **Start** — Read [docs/MASTER.md](MASTER.md). Open Browse Course or Start Project.
- **Teach** — Explain errors separately. Reproduce two optional panics. Compare worked answers. Review passing code.
- **Practice** — Offer 57 core lessons, 18 optional drills and three independent projects. Keep projects optional.
- **Verify** — Passed 176 tests. Verified browser repair and selection, SQLite, fuzzing, profiling, race checks and deployed POST/GET. Built VSIX.
- **Stop** — Keep v0.12.0 local. Leave installation and publication pending.
- **Next** — Validate independent mastery with unfamiliar service failures. Extend P0–P2 before adding interview or AI features.

## 2026-12-30 · Build Word Frequency

- **Publish** — Pushed v0.10.0 to main. Verified GitHub commit `5bc6f0a`.
- **Start** — Run **Go Drill Coach: Start Project**. Read [PROJECT.md](../src/projects/wordfreq/PROJECT.md).
- **Separate** — Preserve lesson checkpoints. Create one folder per attempt. Grade saved sources against original tests in a fresh module.
- **Verify** — Passed 146 tests and VS Code host checks. Confirmed Docker launch, third-failure reveal, CLI pass and restart. Mapped 72 files.
- **Stop** — Keep v0.11.0 local. Leave installation and publication pending.
- **Next** — Open [planner §4](ROADMAP.md#4-curriculum-and-independent-projects--in-progress). Add unseen timed problems and debriefs. Verify timing, scoring and recovery.

## 2026-12-30 · Add debugging and map the repository

- **Start** — Read [docs/MASTER.md](MASTER.md). Run `git status -sb`. Preserve local changes.
- **Group** — Order 38 lessons across seven tracks. Keep 18 optional drills.
- **Diagnose** — Show logs before source. Grade repairs. Keep incident data separate from editor prompts.
- **Verify** — Passed 142 tests and VS Code host checks. Confirmed race detection before repair and clean rerun. Verified Docker progression from snapshot to phantom. Mapped 63 files.
- **Stop** — Built v0.10.0 VSIX. Left installation and publication pending.
- **Next** — Open planner §4. Build one restartable multi-file project. Stop after clean grading and a review rubric.

## 2026-12-30 · Enable Gemini development

- **Start** — Run `npm run gemini` or `npm run draft -- "worker pools"` from `go-coach`.
- **Reuse** — Call `generate(prompt)` from `scripts/gemini.js`. Prompt privately or read `GEMINI_API_KEY`.
- **Verify** — Checked CLI 0.74.1. Tested hidden input and simulated API responses.
- **Stop** — Leave live authentication to the key holder. Exclude secrets from Git, Docker and VSIX.
- **Next** — Resume debugging drills below.

## 2026-12-30 · Queue debugging drills

- **Start** — Read [planner §4](ROADMAP.md#4-curriculum-and-independent-projects--in-progress). Inspect `src/lesson.js`, `src/course.js`, `src/lessons/coaching.js`.
- **Build** — Diagnose slice aliasing, typed nils, data races and goroutine leaks from logs. Repair broken starters.
- **Verify** — Reject each starter. Accept each repair. Run `npm run check`.
- **Stop** — Pass all four drills. Defer multi-file projects.

## 2026-12-30 · Verify refresher locally

- **Compress** — Teach five basics. Introduce interfaces sixth. Retain 18 optional drills.
- **Reveal** — Show worked code after three failed manual submissions. Exclude automatic checks.
- **Require** — Obtain consent before automatic execution. Reset consent on reload.
- **Verified** — Passed 125 tests and VS Code host checks. Confirmed reveal and advancement in Docker. Inspected packaged lessons in `go-coach.vsix`.
- **Stopped** — Left edits uncommitted against `652634f`. Left tutor stopped. Skipped installation and publication.
