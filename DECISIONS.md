# Decision log

Read newest first. Resume at **Start**. Respect **Stop**.

## 2026-12-30 · Expand P0, P1 and P2

- **Start** — Read [MASTER.md](MASTER.md). Open Browse Course or Start Project.
- **Teach** — Explain errors separately. Reproduce two optional panics. Compare worked answers. Review passing code.
- **Practice** — Offer 57 core lessons, 18 optional drills and three independent projects. Keep projects optional.
- **Verify** — Passed 176 tests. Verified browser repair and selection, SQLite, fuzzing, profiling, race checks and deployed POST/GET. Built VSIX.
- **Stop** — Keep v0.12.0 local. Leave installation and publication pending.
- **Next** — Validate independent mastery with unfamiliar service failures. Extend P0–P2 before adding interview or AI features.

## 2026-12-30 · Build Word Frequency

- **Publish** — Pushed v0.10.0 to main. Verified GitHub commit `5bc6f0a`.
- **Start** — Run **Go Drill Coach: Start Project**. Read [PROJECT.md](projects/wordfreq/PROJECT.md).
- **Separate** — Preserve lesson checkpoints. Create one folder per attempt. Grade saved sources against original tests in a fresh module.
- **Verify** — Passed 146 tests and VS Code host checks. Confirmed Docker launch, third-failure reveal, CLI pass and restart. Mapped 72 files.
- **Stop** — Keep v0.11.0 local. Leave installation and publication pending.
- **Next** — Open [planner §4](PLANNER.md#4-curriculum-and-independent-projects--in-progress). Add unseen timed problems and debriefs. Verify timing, scoring and recovery.

## 2026-12-30 · Add debugging and map the repository

- **Start** — Read [MASTER.md](MASTER.md). Run `git status -sb`. Preserve local changes.
- **Group** — Order 38 lessons across seven tracks. Keep 18 optional drills.
- **Diagnose** — Show logs before source. Grade repairs. Keep incident data separate from editor prompts.
- **Verify** — Passed 142 tests and VS Code host checks. Confirmed race detection before repair and clean rerun. Verified Docker progression from snapshot to phantom. Mapped 63 files.
- **Stop** — Built v0.10.0 VSIX. Left installation and publication pending.
- **Next** — Open planner §4. Build one restartable multi-file project. Stop after clean grading and a review rubric.

## 2026-12-30 · Enable Gemini development

- **Start** — Run `npm run gemini` or `npm run draft -- "worker pools"` from `go-coach`.
- **Reuse** — Call `generate(prompt)` from `gemini.js`. Prompt privately or read `GEMINI_API_KEY`.
- **Verify** — Checked CLI 0.74.1. Tested hidden input and simulated API responses.
- **Stop** — Leave live authentication to the key holder. Exclude secrets from Git, Docker and VSIX.
- **Next** — Resume debugging drills below.

## 2026-12-30 · Queue debugging drills

- **Start** — Read [planner §4](PLANNER.md#4-curriculum-and-independent-projects--in-progress). Inspect `lesson.js`, `course.js`, `lessons/coaching.js`.
- **Build** — Diagnose slice aliasing, typed nils, data races and goroutine leaks from logs. Repair broken starters.
- **Verify** — Reject each starter. Accept each repair. Run `npm run check`.
- **Stop** — Pass all four drills. Defer multi-file projects.

## 2026-12-30 · Verify refresher locally

- **Compress** — Teach five basics. Introduce interfaces sixth. Retain 18 optional drills.
- **Reveal** — Show worked code after three failed manual submissions. Exclude automatic checks.
- **Require** — Obtain consent before automatic execution. Reset consent on reload.
- **Verified** — Passed 125 tests and VS Code host checks. Confirmed reveal and advancement in Docker. Inspected packaged lessons in `go-coach.vsix`.
- **Stopped** — Left edits uncommitted against `652634f`. Left tutor stopped. Skipped installation and publication.
