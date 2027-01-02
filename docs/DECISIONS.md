# Decision log

## Surface Guided progress and strengthen practice grading

- **Start** — Keep the 75 numbered Guided passes distinct from optional practice; make the additional learning available and its progress visible.
- **Show** — Display progress for 75 lessons, 1,324 practice problems, 102 concepts, foundation and course assessments, and 15 projects. Refresh the overview after practice answers without replacing Guided pass counts.
- **Fix** — Give 23 formerly constant-output exercises distinguishing grader cases. Validate serialized experiment patterns as strings and compile them before testing, so Node 26 does not receive an empty expected-error object.
- **Diagnose** — Checks run #45 failed in the two experiment tests under Node 26. Pages run #12 was skipped by the deliberate successful-Checks gate; it was not a Pages build failure. Keep that gate.
- **Update** — Pin local development to Node 26.15.1. The desktop app is VS Code 1.151.1 with Go Drill Coach 1.3.0. Rebuild only the Compose tutor service on current code-server 4.151.0 and Go 1.27.5; retain its named practice and state volumes. Keep code-server's bundled Node 24.22.3 for its own runtime.
- **Verify** — `npm run check`, `npm run test:host`, and `npm run build:vsix` pass. The overview reports 1,324 practice problems, 102 topics, 50 foundation questions, 75 course questions and 15 projects in Docker. VS Code workspace-state fingerprints and the Docker checkpoint are unchanged; both existing practice files remain identical and startup added only the missing `go.mod`. `npm outdated --json` is empty, Yaegi 0.16.3 and pinned GitHub Actions/Gitleaks are current. Checks #46 and Pages #13 succeed for the pushed commit.
- **Stop** — Preserve VS Code workspace storage and Docker volumes; no learner history was read or reset.
- **Next** — Validate the overview and revised exercises with consenting beginners. Automated checks cannot replace transfer or delayed-recall observations.

## Extend practice to the remaining 27 Go by Example topics

- **Start** — Run Go Drill Coach: Practise the Basics. Expand Go by Example or use the related packs below an active guided lesson. See [the coverage map](CURRICULUM.md#compare-with-go-by-example).
- **Teach** — Keep 27 additional practice.json files under src/content/topics. Each contains an introduction, five Go tasks, five traces and two recall checks. Give each pack an anchor and independent progress keys. Preserve both assessment orders and the 75 numbered course passes.
- **Isolate** — Use temporary embedded assets, seeded random draws, in-memory directories, loopback TCP and disposable child processes. Practise signal delivery with simulated values and real cancellation. Windows uses a child fallback for Unix process replacement. Require Go 1.23+ for range over functions.
- **Verify** — Pass 39 focused tests including 2,550 Go cases and two documentation checks. Replace constant-output grading cases in 18 tasks. Require distinct grading outputs in all 135 new tasks. Verify lint, VS Code host, 102 packaged practice sets and an offline Docker submission from each extra pack.
- **Stop** — Commit locally. Reserve the full check for push. Windows fallback and beginner outcomes remain unverified. Output checks cannot certify the technique a learner used.
- **Next** — Observe a consenting beginner trying fixed arrays and channel directions. Check transfer on an unfamiliar input several days later.

## Organize all 75 lessons by concept and practise 1,000 problems

- **Start** — Open [the curriculum map](CURRICULUM.md) or choose Practise this lesson in Guided mode. Use lesson 20 to try a full sequence from field counting to classification.
- **Keep** — Preserve lesson IDs, learner progress, assignments, demos, answers and the 100 foundation questions. Load lesson.json and practice.json from each concept folder through src/content/catalog.js. Keep the optional long-form strings pilot separate.
- **Grade** — Add 375 Go writing exercises, 375 related predictions and 150 recall checks. Run code on explicit request. Compare the signature and printed results for two visible inputs and one additional input. This checks behaviour on those inputs only. Equivalent printed values can pass, and the grader cannot guarantee use of a requested technique. Keep both resumable tests separate from practice points and course passes.
- **Verify** — Compare serialized lesson, answer, demo, quiz and foundation data before and after migration. Pass 232 focused tests including 1,875 Go cases, test the VS Code host, run a grading example offline in Docker, verify 75 packaged practice files and check lint, offline builds and Pages links. Update the roadmap link after moving the debugging lessons.
- **Stop** — Commit locally. Reserve the full check for push. No beginner observations are available. The manual Go by Example comparison finds 58 topics with practice, 10 partial and 17 gaps.
- **Next** — Try log classification with a consenting beginner, note pauses and revisit with an unfamiliar input. Add fixed arrays and variadic functions first. Use [the topic guide](TOPICS.md) for optional long-form lessons.

## Teach the concepts behind log classification one at a time

- **Start** — Open Guided lesson 20 and choose Build up to audit. The learner reported difficulty inferring the required output and seeing how a Boolean example related to a missing two-value return.
- **Show** — Give lessons 1–20 checked input and output examples. Share audit cases across the instructor, grader and scratch starter. Keep the two-result explanation specific to audit.
- **Practise** — Teach ten concepts with ten short questions each. Use five related patterns per concept with two practice inputs and a separate test input. Offer editable Go scratch buffers. Review missed questions in reverse order. Keep the 50-question test optional, resumable and separate from passes. Store question IDs and results by learner in the workspace. Retakes repeat the same test.
- **Verify** — Pass 41 focused tests, including execution of all 150 complete snippets, twenty lessons’ examples and both starter states. Verify the VS Code host, lint, VSIX contents and Docker execution without networking. Fix the initial starter’s unused variables by returning the two named results.
- **Stop** — Commit locally. **Next** — Try the sequence with a consenting learner. Check whether they can write audit unaided a few days later. Keep other topics and graded coding assessments distinct. Reserve the full check for push.

## Refresh deprecated checks and patch versions

- **Start** — Replace unsupported ESLint 9, refresh all direct npm development dependencies and lock Yaegi 0.16.3. Derive interpreter credits from the installed module.
- **Keep** — Request current Node 26 and Go 1.27 patches for Checks and Pages. Keep the checked revision gate. Align generated project workflows and Docker builders with the verified pins. Schedule npm and Go patch reviews in Dependabot.
- **Isolate** — Clear the editor terminal’s Electron flag for the CI host. Disable chat and telemetry only in its temporary profile. The first host attempt launched plain Node and the next exposed deprecated URL handling in Code helpers. The final run passed without deprecation warnings.
- **Verify** — Use Node 26.15.1 and Go 1.27.5 for lint, 25 focused tests, 18 offline starters and repairs, 47 programs and 24 links. Verify clean npm installation, module checksums, the VSIX, Docker build, Gitleaks 8.30.1 and VS Code 1.151.1.
- **Stop** — Commit locally. **Next** — Run the full check at push and confirm hosted Checks and Pages. Resume the strings trial in [PILOT.md](PILOT.md).

## Group lesson modules by responsibility

- Move `src/lessons/` files into `catalog/`, `learning/`, `help/` and `views/`; update paths, packaging and the workbook.
- Verify lint, `npm run check`, VSIX and the offline build.
- **Next:** try the tutor in VS Code and Docker.

## Pilot strings in the instructor before adding more topics

- **Start** — Read [the strings trial](PILOT.md) and [topic handoff](TOPICS.md). Use Browse Course → Unicode. The previous focus fix passed Checks and Pages at 9f89b4c.
- **Keep** — Preserve the letters ID. Read the graded exercise, repair, interviews, reference and cheatsheet from `src/content/topics/strings/`. Keep optional predictions and debrief answers separate from passes. Restore the submitted lesson until Next in `src/app/navigation.js`. Never save an error journal entry without the learner accepting the message and entering a fix.
- **Build** — Generate both handouts in dist during Checks and Pages. Validate published routes with `scripts/check-links.js`. Include nested content in Docker, VSIX and the workbook.
- **Verify** — Pass 165 focused tests and 9 timed interview tests. Check lint, VSIX contents, isolated VS Code host, Docker offline catalog load, 24 Pages links, 18 offline starters and repairs and 47 programs. Reproduce the lostwrites race with Go and pass the repaired version. Reserve the full check for push.
- **Stop** — Commit locally. No learner observations are available. No manual screen reader or debugger trial has been completed. **Next** — Run the consent-based pilot, address observed friction, then try slices and arrays. Follow TOPICS.md for remaining practice work and the URL shortener.


## Keep the Go editor active when opening a topic

- **Start** — Open Unicode in the isolated VS Code host. Linux CI caught the default preview command taking focus after c271c00.
- **Fix** — Open the Markdown preview beside the exercise with explicit focus preservation in `src/commands/topic.js`. Keep the original host assertion and check the options in `tests/topics.test.js`.
- **Verify** — Pass both focused preview tests and the macOS host. The first push passed all 449 local tests. Use the follow-up push to verify the full workflow on Linux.
- **Stop** — Leave the live tutor unchanged. **Next** — Confirm Checks and Pages on the corrected revision.

## Recognize progress and check before pushing

- **Start** — Correct a failed Guided exercise and submit. Look for the completed lesson and course count beside the next task.
- **Change** — Use the submitted attempt in `src/app/navigation.js` and the existing pass count in `src/instructor.js`. Keep encouragement separate from scoring. Use focused tests during development and run the full suite before pushing.
- **Verify** — Check retry feedback and single advancement in `tests/submission.test.js`. Verify the strings examples and editor preview with the release checks.
- **Stop** — Preserve the installed tutor and learner data.
- **Next** — Check whether learners can explain the correction before moving on.

## Teach strings through a short prediction and scratch exercise

- **Start** — Open Guided lesson 12, Unicode. Read `src/content/topics/strings.md` beside the editor. Predict the byte count, run the example in Experiment and return to the original file.
- **Change** — Keep the byte diagram, prediction and practice visible. Fold the reference, repairs and performance examples. Offer the recap in `src/instructor.js` and open the preview once per learner in `src/commands/topic.js`. Opening a lesson never earns credit.
- **Verify** — Run the Go examples, edited inputs, 13 operations and four breakage cases in `tests/topics.test.js`. Confirm the VSIX contains the Markdown file and the isolated VS Code host retains editor focus.
- **Stop** — Keep the strings changes local and preserve the submission flow.
- **Next** — Ask a beginner to explain the gap between byte positions 1 and 3. Use that feedback before extending the pattern to maps and slices.

## Teach the topic inside VS Code

- Open a strings lesson once, beside the first guided text problem, with `markdown.showPreviewToSide`.
- Verify its programs in `tests/topics.test.js`.
- **Next:** try it with a learner, then add maps and slices and the after-submit debrief.

## Split extension state, surface practice and gate Pages

- **Start** — Run `npm run practice` or choose **Practice this** in the VS Code guide. Mark a question for review, reload the guide and reopen it from **Review later**.
- **Separate** — Keep mutable session state in `src/app/state.js` and wire six modules from `src/extension.js`. Share `src/practice.js` across the CLI and editor. Keep the guide’s 25 self-marked exercises separate from graded lessons.
- **Publish** — Require successful Checks on the current main push in `.github/workflows/pages.yml`. Build `dist/Go-Tutor.html` from that SHA and keep only `Go-Guide.html` in Git. Update the site download and README together.
- **Verify** — Pass lint, 443 tests, the isolated VS Code host, the VSIX CLI, 47 offline examples, 18 starter pairs and a repaired bug hunt in an isolated Docker image. Check workflow guards and page links locally.
- **Stop** — Leave changes local. Preserve learner files and installed tutors.
- **Next** — After publication, confirm the successful Checks run triggers Pages and check the hosted download. GitHub deployment remains unverified.

## Add gradable practice and split the extension

- Move reading content to `src/content/`; move four command groups to `src/commands/`.
- Add bug hunts, `scripts/practice.js`, saved progress and copy buttons.
- **Next:** try the moved commands in VS Code; split check and submit.

## Tighten CI and start splitting modules

- Add lint, guide freshness, offline and editor tests to CI on Go 1.27.
- Move the guide panel to `src/guide-panel.js`; test that lesson data is complete.
- **Next:** confirm CI; continue splitting `src/extension.js`.

## Link the cheatsheet into lessons

- Show quick references on lesson pages and a recap on lesson 18 in `handbook.js` and `book-view.js`.
- Verify with `npm run check`.

## Add a beginner cheatsheet

- Add `src/lessons/cheatsheet.js`; show it in the guide and link it from the instructor.
- Verify with `npm run check` on Go 1.22.
- **Next:** rebuild `Go-Tutor.html` with `npm run build:offline`; try the button in VS Code.

Read newest first. Resume at **Start**. Respect **Stop**.

## Show a recommended solution on a passing Run in 1.2.0

- **Start** — Run a lesson successfully. Read **Recommended solution** under the checkmark or select **Compare code**. Submit to move forward and expand **Previous solution** on the next regular lesson.
- **Show** — Use the existing version check in `src/extension.js` and the task-specific answer from `src/lessons/help/coaching.js`. Display a short explanation and a read-only comparison in `src/instructor.js`. Keep independent assessments separate. Use portable examples in `src/lessons/views/workbench.js` for the browser interpreter.
- **Verify** — Pass all 378 tests including version changes, comparison access and starter output. Verify 47 browser programs, 18 starter pairs, both archives, the isolated VS Code host and a headless rendering of Maps through pass, edit and advancement. Run the installed Docker examples for lessons 10–13 and confirm unchanged progress and lesson file checksums.
- **Stop** — Install the tested extension in the existing Docker VS Code attachment. Leave the learner window open and the separate browser image alone. Keep this update local.
- **Next** — Save any edits and reload the Docker VS Code window to activate 1.2.0. The active learner window has not been reloaded or inspected.

## Teach Go from zero in 1.1.0

- **Start** — Open `Go-Guide.html` or choose **Read first · Beginner guide** in Guided lessons and practice projects. Use **Start at page one** to learn file structure, variables and function names.
- **Teach** — Connect 24 chapters to 75 lessons and 36 project, Ledger and ticket pages in `src/lessons/views/handbook.js`. Share `src/lessons/views/book-view.js` across the VS Code panel, offline reader and workbook. Give specific feedback for unfinished map code through `src/inspect.go` and `src/engine.js`.
- **Verify** — Pass 376 automated checks including every chapter program. Verify the VSIX in an isolated VS Code host, both archives, 47 offline examples, 18 starter pairs and a Chrome draft-preservation check. Verify the installed Docker extension, map hint and unchanged checksums of the saved Go file and progress.
- **Stop** — Install 1.1.0 only in the approved Docker VS Code attachment. Leave the browser editor image and open learner window unchanged. Keep local checkpoints and generated archives out of Git.
- **Next** — Save any edits and run Developer: Reload Window in the attached window. Open lesson 13 and select Read first. Live activation in this window remains unverified.

## Finish Go Tutor 1.0.0

- **Start** — Open `Go-Tutor.html` for offline practice, use `npm run build:workbook` for independent exercises or build the extension with `npm run build:vsix`.
- **Deliver** — Keep Run, Submit and Hint visible. Add self-help and scratch starters in `src/lessons/views/workbench.js`, prediction practice, the mistake notebook, six timed interviews and local feedback. Validate portable progress without copying learner source. Generate 75 independent folders with `scripts/workbook.js`.
- **Verify** — Pass all 75 answers through the unpacked workbook checker, all 47 browser examples and 18 starter pairs through the offline interpreter. Install the VSIX into a disposable macOS profile and verify the instructor, practice, return and navigation assertions. Check the file map and staged whitespace.
- **Stop** — Freeze features here. Leave the live installation and learner data unchanged. Keep generated ZIP and VSIX files under `dist/`.
- **Next** — Use the completed course. No further features scheduled. Windows, Linux, external model providers and an independent learner pilot remain unverified for this build.

## Install 0.19.0 in the existing Docker VS Code attachment

- **Start** — Resume Guided lesson 12, Unicode. Save any unsaved edits and use Developer: Reload Window if the open window still shows the previous controls.
- **Publish** — Use GitHub main at `e67eb12` as the base. Include the updated extension, `Go-Tutor.html`, `docs/GUIDE.md` and `tests/submission.test.js`. Keep `problems.txt` local.
- **Verify** — Pass all 302 checks with `npm run check`. Match `dist/go-coach.vsix` to the source and verify its checksum in Docker. Confirm VS Code Server registration at 0.19.0 and load the installed `src/instructor.js` with the Unicode task and separate Run and Submit commands. Compare SHA-256 checksums for the saved Go file and checkpoint before and after installation. Both stayed unchanged.
- **Stop** — Leave the running container and open windows intact. Keep the separate browser editor image unchanged. Live window activation remains unverified.
- **Next** — Confirm the new controls in the reloaded learner window. Follow `docs/PILOT.md` for the learner pilot.

## Separate checking from advancement in 0.19.0

- **Start** — Use the local `dist/go-coach.vsix` in an isolated VS Code profile. Open Guided lesson 4 and compare the two division orders under Visualize execution.
- **Change** — Keep the task and Run, Submit and Hint visible in `src/instructor.js`. Group optional tools and highlight changed states in `src/lessons/views/panel.js`. Match all 75 lessons to illustrations in `src/lessons/help/visuals.js` and refresh `Go-Tutor.html`. Shorten new starter comments in `src/course.js` and move detailed setup and learning instructions from `README.md` to `docs/GUIDE.md`.
- **Require** — Check the current session, document and version in `src/extension.js` before submitting a pass. Keep automatic runs on the same lesson. Retain one-attempt assessment failures. Offer local follow-up hints and previewed prompt copying when no chat provider is installed.
- **Verify** — Pass 301 checks with `npm run check`, then pass 23 focused checks including the new `tests/submission.test.js` with real Go and a simulated editor. Verify stale edits, failed mean, single advancement on double submit and provider-free copying. Pass the isolated VS Code host, VSIX build and archive check, 47 offline examples and Git whitespace checks.
- **Stop** — Leave the installed tutor, learner work and untracked `problems.txt` unchanged. Keep changes local. Test no external model. No outstanding build blocker.
- **Next** — Obtain approval before updating the live Docker attachment. Verify the compact view at the learner's preferred width and run the accessibility pilot in `docs/PILOT.md`.

## Resume from the installed 0.18.0 tutor

- **Start** — Open the existing Docker VS Code attachment with `./go-tutor start`. Resume lesson 4, Number conversions, in Guided mode. Use Developer: Reload Window if an old window is still active.
- **Record** — Push arithmetic grading in 4400146, paths and review in 7463106, examples and mentoring in 5855baf, Ledger and tickets in 34592e8, profiles in ae06934 and offline practice in 49af3d5. Finish path routing and stage prompts in `src/extension.js`, terminal support in `src/lessons/help/terminal.js` and two more projects in `src/projects/milestones.js`.
- **Verify** — Pass all 300 checks, isolated VS Code host, VSIX build, 47 offline programs and a Chrome smoke test of three instructor sections at 360px. Build the separate tutor-dev Docker image and verify 75 lessons, 15 projects and parser schema 2. Start the existing stopped container and install 0.18.0 in its VS Code server with approval. Confirm registration, run a mean reference solution and verify unchanged SHA-256 checksums for the learner file and checkpoint.
- **Stop** — Leave the learner container running. Preserve all attempts. Do not publish a Marketplace release, deploy a service or send learner data. The existing container's separate browser editor was not rebuilt.
- **Next** — Run the real-learner and accessibility pilot in `docs/PILOT.md`. Verify optional provider behavior with consent. Read `docs/ROADMAP.md` for remaining limits, including manual progress transfer and the browser interpreter subset.

## Ship a standalone browser study pack

- **Start** — Open `Go-Tutor.html` from a clone without installing Go. Use `scripts/offline.js` to regenerate the pack and `scripts/check-offline.js` to verify execution.
- **Change** — Bundle the course, searchable glossary, illustrated states, first steps in three languages and a worker running Yaegi WebAssembly from `playground/main.go`.
- **Verify** — Exercise 47 runnable examples against expected output including the first 18. Run a temporary Chrome smoke test for navigation, Hindi and the greeting. Build the isolated tutor-dev image.
- **Stop** — Mark 28 programs requiring full Go as reading examples. Never share browser code or score browser runs.
- **Next** — Verify all local delivery paths and prepare a learner pilot.

## Preserve learners when restarting or transferring progress

- **Start** — Use Review → Learner profiles. Export to a new JSON file, start fresh or switch learners.
- **Change** — Validate portable learning evidence and separate local resumes in `src/lessons/learning/profiles.js`. Group checkpoint writes in `src/checkpoint.js`. Stop automatic checking on learner changes in `src/extension.js`.
- **Verify** — Pass 22 profile, checkpoint, mastery and sidebar tests. Package 0.17.0.
- **Stop** — Share practice folders across local profiles. Never import executable source, sessions or paths. Use user-selected snapshots for transfers.
- **Next** — Add the offline browser pack and verify all delivery paths.

## Carry a finance application through 18 chapters

- **Start** — Open Review → Ledger and tickets to start fresh or resume an existing attempt.
- **Change** — Preserve saved snapshots in new chapter folders using `src/projects/commands.js`. Grade cumulative behavior and run regression tests against original bugs in `src/projects/project.js`.
- **Verify** — Run all 18 chapter solutions and three workplace fixes, reject no-op regression tests and check snapshot preservation in `tests/portfolio.test.js`. Build the VSIX.
- **Stop** — Keep the SQL exercise at query binding, simulate account selection with fictional data, and check Docker and workflow recipes as text. Do not deploy.
- **Next** — Add portable learner profiles and offline study.

## Extend runnable teaching across the course

- **Start** — Open Experiment on any skill. Predict the result before running it. Use Hint and Ask AI for optional mentoring.
- **Change** — Add experiments and alternate outcomes in `src/lessons/catalog/examples.js`. Version introductory review contracts in `src/lessons/catalog/transfer.js` and `src/engine.js`. Preserve pre-upgrade reviews.
- **Verify** — Pass 184 checks including running 75 examples, 57 changed programs and independent solutions. Pass two additional mentor privacy and compatibility checks. Build the VSIX.
- **Stop** — Keep mentor responses optional and ungraded. No live provider request was made.
- **Next** — Build the evolving finance project and workplace tickets.

## Organize guided learning and schedule delayed reviews

- **Start** — Open Choose path, Learn, Practice and Review in the sidebar. Select Stage checks to launch a fresh coding check.
- **Change** — Wire the dashboard, saved path, primer, glossary and 12 illustrations through `src/instructor.js`, `src/extension.js` and `package.json`. Space delayed recall in `src/lessons/learning/mastery.js`. Keep course numbering stable.
- **Verify** — Pass 51 focused tests, VSIX build and isolated VS Code host tests. Simulate the mixed final and a missed 30-day review in `tests/journey.test.js` and `tests/mastery.test.js`.
- **Stop** — Distinguish illustrations from live traces. Do not replace the live editor.
- **Next** — Expand runnable examples, independent practice and mentoring.

## Correct arithmetic grading and introduce types in order

- **Start** — Test a single zero with a nonzero input in lesson 4.
- **Change** — Strengthen cases and report exact mismatches in `src/lessons/catalog/basics.js`. Teach calls before mixed arithmetic in `src/lessons/catalog/foundations.js` and `src/lessons/help/guide.js`. Distinguish terminal failures in `src/lessons/help/explain.js`.
- **Verify** — Reproduce the false pass with `tests/journey.test.js` before the fix. Pass 64 focused tests after the fix, including all 40,401 in-range input pairs for mean.
- **Stop** — Preserve existing lesson folders and saved work. Existing visible tests remain as authored.
- **Next** — Add the beginner path, review dashboard and visual explanations.

## Teach the syntax and connect lessons to projects

- **Start** — Save open edits and run Developer: Reload Window in the attached VS Code window. Resume Guided lesson 4 with Continue Course. Open Experiment to compare conversion before and after division.
- **Teach** — Add walkthroughs and prerequisite review in `src/lessons/help/guide.js`, runnable examples in `src/lessons/catalog/foundations.js` and isolated scratch runs in `src/lessons/views/experiment.js`. Keep submission controls above the walkthrough in `src/instructor.js`. Explain commands and project progression in `README.md`.
- **Assess** — Parse signatures and selected constructs in `src/inspect.go` and check them alongside real Go tests in `src/engine.js`. Extend recall and self-review in `src/lessons/learning/mastery.js` and `src/lessons/catalog/exam.js`. Add ten projects in `src/projects/milestones.js`. Keep practice open and require level 4 in related skills for blank attempts in `src/projects/commands.js`.
- **Verify** — Pass 226 checks via `npm run check`, resolve 75 go doc commands in a temporary module, pass `npm run test:host` with scratch and sidebar controls, build the VSIX and verify installed version 0.13.0 and grouped parameter parsing in the attached container. Compare checksums of the learner checkpoint and lesson file before and after installation. Both stayed unchanged.
- **Stop** — Leave the active window open for unsaved work. Keep the browser image unchanged. Publish the tested source on main as requested. Live activation awaits reload. Syntax checks establish the presence of a construct. Teach-back remains self-reviewed.
- **Next** — Confirm the walkthrough and Run and Check in the reloaded learner window. Try Personal introduction from Start Project.

## Reopen the live instructor with the lesson

- **Start** — Reload the existing VS Code window to activate 0.12.2. Use Continue Course to reopen the lesson and sidebar.
- **Restore** — Replace the one-time introduction flag in `src/extension.js`. Report rendered controls from `src/instructor.js` for host checks.
- **Verify** — Passed 10 instructor tests, VSIX packaging and `scripts/test-host.sh` with `tests/host-tests.js`. Observed Run and Check, Hint and Browse course on startup and resume in isolated VS Code. Verified the active Docker desktop extension registry lists 0.12.2.
- **Stop** — Preserve the open editor and unsaved work. The live window has not confirmed reactivation.
- **Next** — Confirm Lesson 3 controls in the learner's window after reload.

## Restore lesson submission in VS Code

- **Start** — Resume Lesson 3 and use Run and Check above the active Go file.
- **Repair** — Found VS Code marked 0.12.0 removed despite the extension link. Installed 0.12.1 in the live container. Add a missing-registration check to `go-tutor`, a toolbar button in `package.json` and primary submit action in `src/instructor.js`.
- **Verify** — Confirmed activation in the remote log, retained registration after relaunch and first action check. Passed 12 focused tests including `tests/instructor.test.js`, VSIX build, shell syntax and VS Code host checks.
- **Stop** — Preserve learner work. Leave changes local. No submission or visual confirmation.
- **Next** — Exercise automatic repair against an isolated missing registration. A standalone launcher without a VSIX needs the checkout to build one.

## Publish the setup menu and resume learning

- **Start** — Resume the existing Docker course through `./go-tutor start`.
- **Verify** — Matched GitHub main to `f4ad45b` before publishing. Confirmed the launcher opened VS Code with a saved, unpaused Lesson 3 file.
- **Stop** — Preserve the current lesson and all previous progress.
- **Next** — Practice variables and constants. Test the hosted setup separately.

## Offer an opt-in terminal setup menu

- **Start** — Run `./start` on macOS or Linux, or `.\Start.ps1` on Windows. Choose 4 to inspect the installation plan.
- **Separate** — Keep `go-tutor` and Docker volumes unchanged. Use `scripts/tools.lock` for checked downloads and a dedicated desktop profile. Scope automatic startup in `src/extension.js` to the selected workspace. Configure Codespaces in `.devcontainer/devcontainer.json` and ignore practice directories in `.gitignore`.
- **Verify** — Passed 193 tests, VSIX build, host tests and diff checks. Verified real extension discovery and Hello, Go! activation in temporary Mac profiles. Tested archive verification and recovery with fixtures in `tests/launcher.test.js`.
- **Stop** — Leave the existing course running unchanged. No publication or system installation. Windows, native Linux, full publisher downloads and hosted Codespaces remain unverified.
- **Next** — Test clean installs on each platform and verify Codespaces after publication.

## Teach and assess all 75 skills

- **Start** — Open Start placement on Lesson 3. Preserve the saved file and coding history.
- **Assess** — Define 75 recall and edge-case pairs in `src/lessons/catalog/exam.js`. Run five placement questions, spaced retrieval, independent exercises, self-reviewed explanations, 75 mixed questions and the server practical in `src/lessons/learning/mastery.js`.
- **Integrate** — Register Mastery in `package.json`, `src/extension.js` and `src/instructor.js`. Persist outcomes and validate the return lesson in `src/checkpoint.js`. Explain the scale in `README.md` and map files in `docs/MASTER.md`.
- **Verify** — Passed 188 checks after restoring Go cache access, then 20 focused checks including two new tests in `tests/mastery.test.js`. Passed VS Code host, VSIX, Compose and diff checks. Rebuilt Docker, verified identical lesson path, modification time and history, placement at 0/5 and HTTP 302.
- **Stop** — Leave the local tutor running. Do not assign mastery from old passes. Interactive learner answers and browser clicks remain unverified.
- **Next** — Complete placement in the tutor. Review short-answer alternatives after real learner feedback.

## Teach through predictions in Guided mode

- **Start** — Open the instructor sidebar on Lesson 3. Keep the learner's current file.
- **Teach** — Add paired questions and narrower prompts for lessons 1–18 in `src/lessons/help/dialogue.js`. Offer later self-assessment in `src/instructor.js`. Explain first-program steps in `src/engine.js`. Document the interaction in `README.md`.
- **Verify** — Passed 180 tests before adding later reflection and message tests, then 20 focused tests including `tests/instructor.test.js`. Passed host and VSIX checks. Rebuilt Docker and confirmed the Lesson 3 prompt, file path and modification time.
- **Stop** — Keep discussion optional and in memory. Leave grading unchanged. Live browser clicks remain unverified.
- **Next** — Evaluate whether learners can apply constants to a new case before expanding graded questions beyond Lesson 18.

## Recover an empty practice workspace

- **Start** — Open the local tutor at Lesson 1.
- **Recover** — Check the saved file in `src/course.js` and `src/extension.js`. Activate even without Go files via `package.json`. Keep drafts and history.
- **Verify** — Passed 179 tests including `tests/course.test.js`, host checks and VSIX build. Observed empty Docker practice with welcomed set, then one Hello folder after deployment. Repeated startup preparation preserved the checkpoint and file. HTTP returned 302.
- **Stop** — Leave Docker running. Browser sign-in remains unverified.
- **Next** — Continue Hello, Go! in the editor.

## 2026-12-31 · Begin with Hello, Go!

- **Start** — Resume Hello, Go! in the local tutor. Keep prior files and history.
- **Order** — Promote 18 drills in `src/lesson.js`. Keep Start Refresher at 19 in `src/extension.js`.
- **Explain** — Add pasted diagnostics in `src/instructor.js`, `package.json` and `src/lessons/help/explain.js`. Guide first runs in `src/course.js`. Stop creating an empty root file in `scripts/start.sh`.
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

- **Start** — Read [planner §4](ROADMAP.md#4-curriculum-and-independent-projects--in-progress). Inspect `src/lesson.js`, `src/course.js`, `src/lessons/help/coaching.js`.
- **Build** — Diagnose slice aliasing, typed nils, data races and goroutine leaks from logs. Repair broken starters.
- **Verify** — Reject each starter. Accept each repair. Run `npm run check`.
- **Stop** — Pass all four drills. Defer multi-file projects.

## 2026-12-30 · Verify refresher locally

- **Compress** — Teach five basics. Introduce interfaces sixth. Retain 18 optional drills.
- **Reveal** — Show worked code after three failed manual submissions. Exclude automatic checks.
- **Require** — Obtain consent before automatic execution. Reset consent on reload.
- **Verified** — Passed 125 tests and VS Code host checks. Confirmed reveal and advancement in Docker. Inspected packaged lessons in `go-coach.vsix`.
- **Stopped** — Left edits uncommitted against `652634f`. Left tutor stopped. Skipped installation and publication.
