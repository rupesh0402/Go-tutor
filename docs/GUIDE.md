# Go Tutor guide

[Quick start](../README.md) · [Install](#start-with-the-setup-menu) · [Instructor](#live-instructor) · [Course](#continuous-course) · [Projects](#optional-projects) · [Contribute](../CONTRIBUTING.md)

## Start from zero

Open [Go-Guide.html](https://rupesh0402.github.io/Go-tutor/Go-Guide.html) in a browser, or choose **Read first · Beginner guide** above Run in a Guided lesson or practice project. In VS Code, **F1 → Go Drill Coach: Open Beginner Guide** opens the same reader. Use **Start at page one** to begin with a blank file. The opening chapters cover the parts of a Go program, variables, types, names, parameters and return values.

Use **Find a topic, lesson or project** to look up an operation such as `append`. Pick a topic on your task page, predict the output and trace the values. Expand **Check your thinking** to compare your reasoning. The complete examples have their own `main` function. Run one in a separate folder with `go run main.go`. Leave the exercise file for your own function.

For lesson 13, start with [Initialize and use a map](https://rupesh0402.github.io/Go-tutor/Go-Guide.html#count). Follow what happens to the tea count, then predict the result for a missing key. Compare that with [growing a slice](https://rupesh0402.github.io/Go-tutor/Go-Guide.html#append). A nil slice can receive values through `append`. Writing a map entry requires an initialized map. Choose **Return to opening page** to get back to the task.

Each of the 75 lessons, 15 projects, 18 Ledger chapters and three tickets has a reading page. Reading never submits work or changes your progress. Rebuild this file with `npm run build:guide`. Rebuild the offline tutor and workbook separately to update their embedded copies.

## Try Go before installing anything

[Download the offline Go Tutor](https://rupesh0402.github.io/Go-tutor/#download) and open the downloaded **Go-Tutor.html** in a modern browser. It works without a server or account. Change Print to Println, predict the difference and press **Run example**.

Search all 75 lessons, step through diagrams and use the glossary. The first introduction is available in English, Hindi and Spanish. The local [Yaegi](https://github.com/traefik/yaegi) interpreter runs 47 examples including all first 18. It supports a subset of Go, fmt and strings. Examples requiring unsupported semantics or packages are marked **Full Go required**. Use trusted snippets only. Browser drafts last until you close or reload the page. Use the desktop or Docker tutor for graded submissions and projects.

In lessons 1–18, **Try a starter** switches to a separate editable draft. Select **Check output** once before changing the TODO, then change it and compare the first differing line. Switch back to **Explore example** at any time. All lessons include **Get unstuck** and a separate worked answer. The browser compares sample output only. Use the workbook or VS Code for full tests.

Use **Check your understanding** to try a recall question and an edge case in each lesson. Type a short answer and press Enter. **Save for review** adds the lesson to a list you can filter. **Predict output & find bugs** offers 36 output predictions and eight broken functions. Choose the input that exposes a bug to see the correction. These examples use precomputed answers verified with Go. Scores and marks last for the current tab only.

To regenerate the single-file handout, run `npm run build:offline` and `npm run test:offline`. The optional build fetches the pinned interpreter on first use. Open `dist/Go-Tutor.html` locally. GitHub Pages builds the download after checks pass on `main`. The extension and its core tests require no interpreter download.

## Portable workbook

Extract **Go-Tutor-Workbook.zip** into a fresh folder. Open **START.md** in any editor. Each numbered folder contains a task, your editable Go file, an example, a walkthrough, a worked solution and a Go module. Keep your folder when you finish. The checklist is yours to mark.

1. Start with `01-hello/README.md`. From that folder, run `go run example/main.go`. Predict what will change if you replace one Print with Println.
2. Use `go run starter/main.go` in lessons 1–18 to practice with a runnable starting point. Edit the line below TODO. Write your own attempt in the main exercise file afterward.
3. With Go 1.22 or later, use `go run main.go` in lesson 1 or `go test -v` in later lessons. With Node.js 22.13 or later, use `node check.js 01` from the workbook root for the full checks and local feedback. Change the number for each lesson. Only run trusted code.
4. When stuck, read one hint in `hints.txt`. Try a smaller input. Compare `answer.txt` after making an attempt, then close it and solve the task again.

To build the ZIP from source, run `npm run build:workbook` with Node.js, Go and zip installed. Find it under `dist/`. The generator uses a fresh directory and leaves unpacked workbooks alone.

## Start with the setup menu

Download and extract the repository or clone it. Open a terminal in that folder and run one command.

| Computer | Command |
| --- | --- |
| macOS or desktop Linux, Intel or ARM 64-bit | `sh start` |
| Windows x64, PowerShell | `.\Start.ps1` |

Choose **1** for the simplest setup. Read the installation plan and type **y** to accept it. When VS Code opens, review the trust prompt for your practice folder. The first lesson opens automatically. Run the same command to resume.

- **1** uses compatible installed tools and downloads missing ones.
- **2** uses private copies of both Go and VS Code. Choose this if you have another development setup.
- **3** opens the [GitHub Codespaces creation page](https://codespaces.new/rupesh0402/Go-tutor). Check the selected branch includes `.devcontainer/devcontainer.json` before creating a codespace. GitHub requires an account and [usage limits apply](https://docs.github.com/en/billing/concepts/product-billing/github-codespaces). Reopen the same codespace to continue.
- **4** shows what setup would install. **0** quits.

Desktop setup uses `~/.go-tutor/local` for its tools, editor profile and practice files. It checks Go 1.22 or later and VS Code 1.85 or later, then verifies any downloads against [the tool list](../scripts/tools.lock). Downloads require internet access. Linux needs a graphical desktop, standard archive and checksum utilities, and curl or wget. If PowerShell blocks scripts, use Codespaces or follow your administrator’s guidance. Only run code you trust. Local exercises run with your account permissions.

**Already using Docker?** Keep using `./go-tutor start` for your existing progress. The menu uses a separate practice folder. Docker, the new desktop profile and Codespaces each keep their own progress.

## One-command desktop workspace

On macOS or Linux, install Docker with Compose and VS Code with the `code` command on PATH. Run this from a clone of the repository.

```sh
./go-tutor start
```

For a shortcut anywhere, put a symlink to the script in a directory on your PATH. A standalone copy uses the public Compose project and requires Compose with remote Git support.

The first launch installs Microsoft Dev Containers into a dedicated VS Code instance under `~/.go-tutor`, downloads VS Code Server, and opens `/home/coder/practice` inside Docker. Review any first-use trust prompt. The first launch needs internet access. Subsequent launches reuse the container and editor data. No host Go installation is required.

- `go-tutor start` opens the practice workspace. Use **F1 → Go Drill Coach: Continue Course** to reopen a closed lesson.
- `go-tutor password` displays the current browser password. Use a private terminal.
- `go-tutor status` reports the Docker container state.
- `go-tutor stop` stops both interfaces. Save files and close the tutor window first.
- `go-tutor update` rebuilds from the local checkout or remote source. Update your checkout first if using a clone. Keep personal files in the practice folder. Container rebuilds retain practice and state volumes, but other container files can be lost.

The browser and desktop share saved practice files and course progress. Use one editor at a time. Save, close, and reopen before switching. The dedicated profile disables copying Git configuration and setting up Docker and Git credential helpers. The profile separates editor settings and extensions. It is not a security sandbox. Only run trusted code.

If attachment fails, use **Dev Containers: Attach to Running Container** in the dedicated window and select `go-tutor-tutor-1`, then open `/home/coder/practice`.

## Start in a browser

Install and start Docker Desktop with Docker Compose v5. Run this command in a terminal. Docker downloads the public project, builds the editor with Go and the coach, and starts it locally.

```sh
docker compose -f https://github.com/rupesh0402/Go-tutor.git up --build
```

1. Wait for the first build. Open [the local editor](http://127.0.0.1:8787) and open a second private terminal. Run `docker exec go-tutor-tutor-1 sed -n 's/^password: //p' /home/coder/.config/go-tutor/config.yaml` and enter the displayed password. Never share this output.
2. If the editor shows **Restricted Mode**, click **Manage → Trust** for the new, empty practice folder. Only trust folders whose contents you know. In Docker, startup and **Continue Course** recreate Lesson 1 if the saved exercise is missing. Existing drafts and pass history stay intact. On a fresh workspace the coach opens the Hello, Go! starter in `main.go`. Type `package main` and pause. The next prompt appears inline and in the status bar.
3. Choose **Run** to check the current buffer. Review the confirmation before running. Read failures in **Output → Go Drill Coach**.
4. After a guided pass, choose **Submit** to save the file and open a fresh exercise. Keep typing below the comments. Save unfinished attempts before closing the window. On return, the browser reopens the active lesson. Use **F1 → Go Drill Coach: Continue Course** if needed.
5. Stop with Ctrl+C. Repeat the command to restart. Docker volumes retain your files and progress. The password changes at each startup.

If you have the launcher installed, use `go-tutor password` instead. For upgrades from earlier versions see [the migration guidance](../SECURITY.md#updating-older-installations). If the first prompt is missing, press F1 and select **Go Drill Coach: Continue Course**.

If your Compose version cannot load a remote repository, download and extract the [source archive](https://github.com/rupesh0402/Go-tutor/archive/refs/heads/main.zip), open a terminal in that folder, and run `docker compose up --build`. Use the same command from an existing clone.

The editor listens on the local machine at port 8787. This is a single-user learning environment. Do not expose it publicly, share the password, or run untrusted code. Practice programs run with the editor user's permissions, including access to practice files. No host project folder or Docker socket is mounted. Deleting the volumes deletes saved work.

## Use an existing desktop VS Code installation

With Go 1.22+, VS Code 1.85+, Node.js 22+, a POSIX shell and zip installed, run the following from the project directory.

```sh
npm run build:vsix && code --install-extension ./dist/go-coach.vsix
```

Reload the window, open a trusted local practice folder, and use **F1 → Go Drill Coach: Continue Course**. For a specific exercise, open a Go file and use **Start Lesson**. The desktop extension never auto-selects a file. Desktop runs use your local account permissions.

## Live instructor

Click the **Go Tutor** book icon in the activity bar or press F1 and choose **Go Drill Coach: Show Instructor**. The sidebar opens automatically with a lesson in a managed practice workspace. Choose **Continue Course** to bring back the lesson and sidebar together. Close it with the same activity bar icon. Inline coaching continues independently.

- Feedback updates as you edit the active exercise. A line number and highlight point to a parser or compiler error when its location is available.
- In the first 18 Guided lessons, try **Learn → Practice question** in the instructor sidebar. Choose an answer, reconsider a missed prediction, then try a different example. **Just tell me** explains the current question. Later Guided lessons ask you to reason through a case before selecting **Compare your reasoning**. You assess your own explanation. These optional checks stay in memory and never award a pass.
- In Guided mode, read the concept and example, or choose **Hint**. Challenge and Interview modes hide explanations, examples and hints.
- **Terminal** opens the lesson folder for hands-on commands. Save your work first. **Run** checks the editor buffer after confirmation. The checkmark stays until you edit the code. **Submit** records the pass and continues a guided course.
- **Stop** suspends coaching. **Resume** reopens the exercise. The interview timer keeps running. Press Tab to navigate buttons and Enter to activate one.

The panel shares course progress with inline coaching. It uses local checks and does not call a model. After upgrading an active session, save your work and run **Developer: Reload Window** to load the new view.

### When you get stuck

Open **Get unstuck** to find a first step, read the syntax, or test your reasoning on a boundary case. In lessons 1–18, choose **Try a starter** to practice in a separate editor. Read the calls in main, guess each line of output, then choose **Run experiment**. Replace the placeholder below TODO. A match confirms the examples only. Choose **Return to lesson** and write your own solution. Scratch runs never replace your work or earn a pass.

If you have a green check but cannot explain it yet, change a value in a scratch example, predict the effect and run it. Under **Can I explain it?**, answer the question aloud before opening **Check my reasoning**.

### Plan your next session

Select **Choose path** to start as a new programmer, a returning developer or a specialist. Each path starts at a different exercise and prioritizes relevant topics. All paths eventually reach every exercise. The original course sequence is used until you choose a path. Lesson IDs and previous attempts stay intact. Open **Learn** for the walkthrough and glossary. Expand **Visualize execution** for a worked example. Select a scene, step forward or back, play, pause or reset. These diagrams illustrate possible states. Run the real program in Experiment to compare. Use **Aa** to increase text size.

**Practice** groups the terminal, error explanations and Setup check. It can detect unsaved work and missing module files. **Review & course** shows the 12 skill groups, independent passes, due topics and available project assessments. Choose **Stage checks** for an independent coding task on a previously passed skill. Group numbers organize skills by topic. The lesson sequence revisits earlier groups as applications grow.

After teach-back, Mastery schedules recall at intervals of 1, 3, 7, 14 and 30 days. A miss restarts the sequence and requires another independent coding pass. The dashboard labels a skill retained only after a successful delayed check.

## Read a topic beside your code

The first guided text exercise opens **Strings, bytes and runes** beside your work. On later visits, use **Strings · quick recap → Open full lesson** or **F1 → Go Drill Coach: Open Topic Lesson**. Opening a page gives no course credit. Use **Learn → Experiment** for scratch programs and **Return to lesson** to continue.

### Optional Go tools

The Go extension (`golang.go`) provides hover documentation, completion and debugging. Set a breakpoint and press F5 to step through a runnable program. Error Lens (`usernamehw.errorlens`) displays diagnostics beside the affected line. In a terminal, try `go doc strings.Builder` for documentation or `go vet ./...` to check the current module.

## Practice between lessons

In the beginner guide, open **Interview practice** or **Spot the bug**. Choose **Practice this** to open a standalone exercise, or press **F1** and choose **Go Drill Coach: Practice This** to pick one. Save `main.go` and run `go test` in the new terminal. Reopening the same exercise preserves your draft. Mark **Solved** or **Review later** in the guide to update your browser’s list. These marks are separate from course grades.

In a clone, `npm run practice` lists the available IDs. To create the same exercise inside the Docker tutor, open its integrated terminal in `/home/coder/practice` and run `node /opt/coach/localcoach.go-drill-coach/scripts/practice.js bug-nilmap`. Edit `practice-bug-nilmap/main.go` and run `go test` inside `practice-bug-nilmap`.

Open **Review & course** from a Guided lesson or search for the command name with **F1**.

- **Predict Output** offers **Daily five**, topic sets and **Retry mistakes**. Trace a short function before choosing an output. In **Find the bug**, pick the one input that contradicts the stated rule and compare the corrected function. Escape leaves the set. Each answered card saves immediately.
- A missed card is due immediately. A correct answer schedules a review after 1, 3, 7, 14 and eventually 30 days. Early repeats keep the same due date. The practice streak counts consecutive calendar days with an answer on the extension host. These cards never award course or Mastery credit.
- **Mistake Notebook** puts due reviews first and groups failed manual runs by lesson and cause. Select a lesson for a suggested strategy. Retry a passed lesson independently and return to your previous exercise afterward. Practicing an unfinished lesson opens a fresh folder and changes the resume point.
- **Timed Interview** offers six problems lasting 12–30 minutes. Practice duplicate detection, monotonic stacks, shortest intervals, binary search, Unicode windows and dependency graphs. The clock continues through reloads. The time you start a successful **Run** counts when you **Submit** that version. You can finish late. **End round** records an unfinished attempt and opens the debrief. Read the edge cases and complexity notes, then choose **Compare solutions**. The previous course session resumes automatically. Progress tracks these attempts separately.

## Practice real Go commands

With shell integration, the coach recognizes simple go run, test, build and vet commands in terminals opened by the Guided lesson. It flags unsaved work, previous folders and common failures. It processes a bounded output tail locally and discards it. You can still paste a diagnostic manually.

Save your file first. In the editor, press **F1 → Go Drill Coach: Open Lesson Terminal** or choose **Practice → Terminal**. Each new terminal starts in that exercise's folder. Open another after switching lessons.

For **Hello, Go!**, write a complete program under the comments, save it, then run `go run main.go`. If Go reports `expected 'package', found 'EOF'`, the saved file has no package declaration. Check the path shown in the lesson terminal, start with `package main`, add your import and main function, then save again. Choose **Explain Terminal Error** in the guided sidebar or via F1 and paste the error line for local help.

For **Invoice calculator**, compile and run the program, then build an executable and run it separately.

```sh
go run main.go
go build -o invoice .
./invoice
```

For **Functions**, **Mean** and other function exercises, type these commands.

```sh
go test -v
go vet ./...
go doc fmt.Println
```

Function exercises have no `func main()` entry point. They run through tests. Read `coach_test.go` to see the cases. For the table-driven testing lesson, write your own `age_test.go` and try `go test -run TestAllowed -v`. Each generated folder has its own module. Use `go fmt ./...` when you want Go to rewrite source formatting.

From a **host terminal** you can also use the installed launcher. It forwards arguments, standard input, output and exit status to the real Go toolchain inside Docker. It uses the last saved course checkpoint, regardless of the host directory or the editor tab in focus.

| Host command | Inside the active Docker lesson |
| --- | --- |
| `go-tutor run main.go` | `go run main.go` |
| `go-tutor build -o invoice .` | `go build -o invoice .` |
| `go-tutor test -v` | `go test -v` |
| `go-tutor fmt ./...` | `go fmt ./...` |
| `go-tutor vet ./...` | `go vet ./...` |
| `go-tutor doc fmt.Println` | `go doc fmt.Println` |
| `go-tutor version` | `go version` |
| `go-tutor shell` | Interactive Bash in the current exercise. Type `exit` to leave. |

Open the active lesson and click **▶ Run** above the Go file or **Run** in the sidebar. The shortcut is **Cmd+Option+Enter** on Mac or **Ctrl+Alt+Enter** on Linux and Windows. Use **Continue Course** if you have switched files. Terminal practice alone does not update course progress. The grader uses an independent copy of the tests. Changes to practice tests cannot change its expectations. Only run trusted code.

After updating from an older version, reload the tutor window to see the terminal command. The Docker startup script adds missing module and support files to generated lesson directories without replacing existing files.

## Understand a lesson before submitting

In **Guided** mode, open **Learn → Lesson walkthrough** and select **Next** to move through the example. Predict what will happen before revealing the result. Every lesson includes a runnable example, a prediction, a deliberate change and a boundary case.

- Put the cursor on a line and choose **Explain this line**. For example, in `func add(a, b int) int`, both inputs are integers. The last `int` describes the result. Different types need separate groups, as in `func cost(price float64, qty int) float64`.
- Select **Experiment**. In the second lesson try calling double with a string. In the fourth lesson add `fmt.Println(cost(2.5,3))` inside main, remove the conversion around `qty`, predict the error and choose **Run experiment**. Restore it and try another input. Scratch runs require confirmation and leave your score unchanged.
- Choose **Return to lesson**. Use **Review basics** to revisit a prerequisite or **Explain Terminal Error** to discuss a pasted Go diagnostic. An empty file or a file containing only comments ends before Go sees a package declaration. Start an executable with `package main` and define `func main()` before running it.
- Choose **Run**, then **Submit**. Some lessons also check for the construct you are practicing, such as a loop or switch. Passing the tests alone cannot establish that you understand the code. Try explaining a different input without looking at the example.

## Manage learners and move progress

Use **Review & course → Learner profiles**. **Start fresh** archives the current profile and starts a new one. Switch back by name to recover its progress and resume the existing generated lesson. Practice folders and project files remain shared across profiles on the same machine. Profiles separate scores and provide no access control.

For another device, choose **Export progress** and save a new JSON file. Transfer it yourself or use a folder that you already synchronize. Choose **Import as a new profile** on the other device. It restores progress, review dates, prediction history, interview results, project outcomes and the lesson ID. It opens a fresh exercise file. Keep source files separately. Transfers are snapshots with no automatic merge.

## Learn to mastery

Open **Start placement** in the instructor or **F1 → Go Drill Coach: Mastery**. Answer five short questions, one at a time. Choose the suggested exercise, keep your current lesson or begin checks for exercises you already passed. Placement suggests a starting point. It awards no levels.

**Mastery** resumes your next check. **Progress** prints a 75-skill map and your most frequently missed topics in Go Drill Coach output. Code passes and mastery are tracked separately. Esc pauses between questions. The local checkpoint stores outcomes and review timing. The tutor discards typed explanations after comparison.

| Level | Evidence |
|---|---|
| 0 | Still needs a coding pass and unaided recall |
| 1 | A boundary case needs another attempt |
| 2 | Recalled the concept after earlier difficulty |
| 3 | Passed the exercise and recalled the idea |
| 4 | Also handled an edge case and passed an independent coding check |
| 5 | Also explained a rule, example and failure mode, then self-reviewed against a checklist |

For a short practice question, type **easier** for a worked example, **harder** for a coding challenge or **?** for the answer. A prompted correction schedules another check. After a miss or initial recall, practice two other items or return after a day. Older topics return between lessons. Independent checks open fresh folders. Use **Run**, then **Submit** to record a pass. A failed independent assessment schedules review and returns to the previous lesson. Choose **Mastery → Leave assessment** to return to the previous lesson.

At level 5 across all 75 skills, **Mastery** opens a mixed final with one short answer per skill and an independent HTTP server practical. A miss reopens the affected skill and restarts the final after review. The tutor checks short answers against accepted forms and runs code with Go. You judge the completeness of your own explanation. The score is a personal learning record.

## Continuous course

Start with **Hello, Go!** and use **Continue Course** to resume. The course includes 75 lessons. **Start Refresher** skips to the invoice calculator at lesson 19. Existing files remain in their exercise folders.

| Lessons | Practice |
| --- | --- |
| 01–08 | Hello, Go!, functions, variables, conversions, booleans, branches, switch and loops |
| 09–14 | Slices, range, aliasing, Unicode, maps and multiple returns |
| 15–18 | Pointers, structs, methods, CLI arguments and receiving from channels |
| 19–23 | Invoice math, log parsing with maps, slice ownership, Unicode, structs and pointer receivers |
| 24–27 | Interfaces, typed nils, error wrapping and generics |
| 28–33 | Goroutines, cancellation, locks, bounded workers, fan-in, leaks and retries |
| 34–40 | Streaming I/O, defer and panic recovery, writers, runnable CLI, table tests, files and transaction boundaries |
| 41–46 | Boundary errors, assertions, reflection, generics, mocks and refactoring |
| 47–52 | Scheduling, lifetime, escape analysis, GC, profiling and channels |
| 53–57 | SQL reports, idempotency, quorums, health probes and retry storms |
| 58–65 | HTTP, JSON, middleware, clients, cache expiry, backpressure, logs, metrics and a concurrent HTTP service |
| 66–69 | Diagnose and repair slice aliasing, typed nils, data races and blocked sends |
| 70–75 | Binary search, tree depth, shortest path, dynamic programming, trapping rain water and timed two sum |

**F1 → Go Drill Coach: Start Debugging** jumps to the first unfinished incident. Read the log, choose the likely cause and repair the generated program. The diagnosis gives feedback. Only your repair earns a pass. Save and run `go test -v` to reproduce the failure. For lost updates, also try `go test -race` on a supported Go installation with cgo and a C compiler. The built-in check tests counts and cannot prove race freedom.

**Run** checks the active file. When an exercise passes, **Recommended solution** appears under the checkmark. Read the code and its explanation. Choose **Compare code** to open a side-by-side view of your attempt and the full example. Your passing version may be just as good. Editing your code clears the pass and its recommendation until you run again.

**Submit** records the pass as usual. In the next regular lesson, expand **Previous solution** to revisit the example during this session. Independent assessments keep their existing feedback rules. In the offline tutor, **Check output** reveals the recommended function when a starter matches its sample output. Use the full Go toolchain for standard library imports outside the offline interpreter.

After three failed manual runs on one exercise, the instructor shows a complete worked solution. Compare it with the reported failure and type your correction. The coach never replaces your code.

**Auto: Off** lets you opt into execution for trusted generated Guided exercises in this window. After a 1.8 second editing pause, eligible code runs with your editor permissions. A pass enables **Submit**. Automatic checks never save or advance. Failed automatic checks give feedback without counting toward the solution threshold. Click **Auto: On** to disable or reload the window. Keep this off for untrusted code.

The table-driven testing exercise runs your test against a correct implementation and three implementations with boundary mistakes. Other drills check sample behavior. They cannot prove race freedom, code quality, or asymptotic complexity. Production projects and advanced interviews need further independent practice.

## Explore the course

Choose **Browse Course** to start any exercise in a fresh folder. Lessons 41 and 52 invite you to type a small bug and run it manually. The first matching panic explains the failure without counting it toward solution disclosure. You can also solve the problem directly.

Expand **Compiler and test output** for the original diagnostic. **Compare code** opens a read-only reference beside your source after three failed manual runs. Selected exercises also compare two approaches. A fourth failure adds repair steps. Passing prompts a short review based on local code patterns.

Use **Lab guide** where available. Follow the terminal instructions for real race checks, traces, SQLite, benchmarks, fuzzing and profiles. SQLite uses the Go-generated query with Node 22.13+ and an in-memory database. Sidebar diagrams illustrate sample executions. The Docker image includes GCC for race checks on supported Linux architectures.

## Optional projects

Choose **Start Project** to see 15 projects ordered by their prerequisite lessons. **Practice with starter code** is available anytime. For a first project, try **Personal introduction** after lesson 3. Then try the checkout and discount calculators, multiplication table, number guessing game, expense tracker, bank account and payment processor. Later projects cover cancellation, a concurrent downloader with a simulated fetch function, files, word frequency, SQL, JSON and a concurrent API. The database exercise uses a local recording driver. It needs no separate database server.

Choose **Review prerequisites** to see which skills to revisit. Reaching level 4 in the listed skills unlocks **Independent assessment** with blank source files, a brief and visible tests. Each attempt gets a new folder. Save your code and choose **Grade Project**. **Progress** records practice and independent passes separately from lesson passes.

For Word Frequency, trace `Go code GO` on paper. Split the text into words, convert them to lowercase, count each word, then sort the keys. Expect `code 1` followed by `go 2`. Use `go doc strings.Fields` and `go doc sort.Strings` to check the library behavior.

### Word Frequency

Choose **F1 → Go Drill Coach: Start Project** in a trusted local practice workspace and select Word Frequency. Read [PROJECT.md](../src/projects/wordfreq/PROJECT.md). Implement the counter in `words.go` and the sorted CLI report in `main.go`. Use **Terminal** to run `go test -v`. Save both files before choosing **Grade Project**.

The grader asks before executing code. It uses only the two saved sources, an independent module and the original tests. It checks Unicode input, ordering, wrapped I/O errors and the compiled command. After three failed grades in the same attempt, the sidebar shows both worked files. Use the review checklist to assess design and complexity.

**New Attempt** opens the picker and creates a separate folder. Reopen any file in an earlier `wordfreq-*` folder to resume it. **Continue course** returns to the regular lesson checkpoint. Projects are independent of course progress and automatic checks.

## Build an application over time

Open **Review & course → Ledger and tickets** or use **F1 → Go Drill Coach: Ledger and Workplace Tickets**. Start Ledger or resume a chapter. Read PROJECT.md, save your code, then choose **Grade Project**. Choose **Next chapter** to copy the graded sources into a fresh module and run earlier requirements again. If you stop, resume that folder and grade it again to continue. Use fictional data only.

Ledger grows from income and expenses through history, category summaries, storage interfaces, JSON persistence, tests, SQL parameter binding, concurrent reporting, HTTP and instrumentation. Account selection uses fake tokens for local testing. The Dockerfile and workflow exercises check text only. Review the actual build, service wiring, CI and deployment separately. No service is deployed by the grader.

In **Workplace** tickets, investigate a stale balance, an aliased receipt or duplicate retries. The grader runs your TestRegression against your repair and the original defect in separate modules. A passing repair with a test that misses the bug fails review. Use the Git and review prompts in each ticket to practice explaining the change.

## Adaptive teaching

Run uses compiler, runtime and test results. Typing pauses can trigger hints. They never count as errors.

1. On the first failure in a category, the instructor asks a question. A repeat brings a more direct clue, then an example. Syntax, types, missing returns, bounds, nils, slice aliasing and failed behavior checks are tracked separately.
2. Two failures in one category during a guided exercise queue independent practice once you pass. Expect a short prediction or reflection. Escape skips it. An incorrect prediction does not undo a passing solution.
3. After one more distinct lesson passes, the coach opens a new file with help hidden. At the end of the course, outstanding reviews run immediately. Submitting a pass returns you to the course.
4. All 18 introductory skills have alternate coding tasks in new reviews. Other topics repeat the task in a clean file. Passing a challenge or review reduces scaffolding on guided replays. Choose **Hint** to restore it.

**Progress** lists pending reviews and categorized mistakes. The local history stores counts, review scheduling and prediction outcomes. It does not store raw error logs, submitted source or reflection text. Your source files remain in the practice folder. **Reset Progress** clears this learning history.

## Available today

- **Guided** updates prompts after a 350 ms pause. The Go parser reads the current buffer without running it. After inactivity, two local clues become available progressively. The wait changes with the previous completion time and failed checks. Use **Hint** for immediate help. A failing run also shows compiler or test output.
- **Challenge** shows the target without coaching. **Interview** starts a 20-minute two-sum exercise. Stopping guidance does not pause the timer. Late submissions receive feedback.
- **Run** copies one buffer to a temporary folder and runs Go with standard-library exercises. The greeting checks exact output. Most other lessons run Go tests. Passing does not prove complexity or full correctness.
- **Stop or Resume**, **Progress**, and **Reset Progress** manage workspace state. Progress counts attempts, hints, passes, and unassisted challenge or on-time interview passes.
- **Hint** and **Next hint** work locally. **Learn → Ask about this lesson** or **Mentor options** lets you prepare a question for another chat. If a VS Code model is available, you can choose it instead. Choose a question, a code review, a different explanation, an exercise or a mock interview. Type the reply language. Only selected source is included. Code review requires a selection. The preview includes your question, lesson, chosen path, current diagnostic summary when available and up to three mistake categories. Review the prompt before copying or sending. Copying puts it on your clipboard. Paste it into a chat only if you want to share it. At most 1,500 source characters are included. Provider charges may apply. Routine editing makes no AI calls.

## Gemini for developers

Run from the repository root on the host with Node.js 22+ and Bash. Install [Gemini CLI](https://geminicli.com/) with `npm install -g @google/gemini-cli` for the first command. The second uses Node's built-in fetch.

```sh
npm run gemini
npm run draft -- "goroutine leaks during cancellation"
```

Enter your API key at the hidden prompt or provide `GEMINI_API_KEY` through your environment. Never paste it into chat or command arguments. The launcher writes no key file. If Gemini CLI uses an earlier login, run `/auth` and choose API key authentication. Review CLI tool requests and shared project context. Child processes can inherit environment variables.

The draft command sends a fixed instruction and the topic to Google. It prints a draft for review without executing or saving generated code. Avoid sensitive topics. Provider charges may apply. Override the default `gemini-3.1-flash-lite` with `GEMINI_MODEL` for API requests.

Reuse [scripts/gemini.js](../scripts/gemini.js) in trusted Node.js code with `await require('./scripts/gemini').generate(prompt)`. Keep credentials outside the editor container and the VSIX. Neither command changes the tutor UI.
