# Start here · Go Tutor for contributors and AI agents

Go Tutor is a VS Code extension. It creates Go practice folders, examines a buffer while you type and grades submitted code with real Go tools. The public entry point for learners is [README](../README.md). Work from the repository root throughout this guide.

## 1. Get a clean baseline

Use Git, Node.js 26.15.1 LTS for development, npm, Go 1.27.5, Bash, a POSIX shell, zip and unzip. The source language floor remains Go 1.23 for range-over-function exercises. `.nvmrc` pins the local Node version; CI requests the latest patches of Node 26 and Go 1.27. Run `npm ci` for lint and the VS Code host runner. The standard checks use built-in Node modules and the Go standard library. The core suite needs no install, API key or Docker daemon. To use an installed editor with `node scripts/ci-host.js`, set `VSCODE_EXECUTABLE_PATH` to the editor executable. Otherwise the runner downloads stable VS Code.

```sh
git clone https://github.com/rupesh0402/Go-tutor.git
cd Go-tutor
git status -sb
node --version
go version
```

Already in a checkout? Skip cloning. Inspect `git diff` and `git diff --cached` before editing. Preserve existing work. If contributing through a fork, clone your fork instead and use a branch such as `git switch -c feature/lesson-feedback`.

**AI handoff** — Read [AGENTS.md](../AGENTS.md) and the newest [decision](DECISIONS.md). Confirm the current request, find the owning files in [MASTER.md](MASTER.md), then identify a test that would fail without the change. Keep learner files, API keys and real login details outside examples. Ask before publishing or replacing a live tutor.

## 2. Trace one action

Search for `goDrill.browse` in [package.json](../package.json), then `command('browse'` in [reference.js](../src/commands/reference.js). Follow the ID from [lesson.js](../src/lesson.js) to [course.js](../src/course.js), which creates a fresh module. [inspect.go](../src/inspect.go) parses source without running it. [engine.js](../src/engine.js) grades a temporary copy. [instructor.js](../src/instructor.js) renders the result.

```sh
node -e "console.table(require('./src/lesson').slice(0, 6).map(({id,title}) => ({id,title})))"
node --test tests/lesson.test.js tests/instructor.test.js
```

The first six exercises should start with Hello, Go! and end with Branching. A terminal test runs the learner's saved files. A graded check uses the original tests. Avoid testing against your daily practice workspace.

## 3. Make one small change

Try improving a hint for a missing return. Read [the diagnostic rules](../src/lessons/help/explain.js). Write a regression case in [advanced.test.js](../tests/advanced.test.js) using the existing `explain` helper. For example, assert that a missing return mentions a branch. Run the test, adjust the rule, then rerun it. Check an unrelated error still receives its own explanation.

| To change | Start with | Run |
| --- | --- | --- |
| Lessons | [Lesson example](../CONTRIBUTING.md#add-a-lesson) and [catalog](../src/lesson.js) | `node --test tests/course.test.js tests/refresher.test.js` |
| Errors and reviews | [Diagnostics](../src/lessons/help/explain.js) and [adaptive feedback](../src/lessons/learning/adaptive.js) | `node --test tests/advanced.test.js tests/adaptive.test.js` |
| Projects | [Registry](../src/projects/catalog.js) and [grader](../src/projects/project.js) | `node --test tests/project.test.js` |
| Sidebar and commands | [Extension](../src/extension.js) and [view](../src/instructor.js) | `node --test tests/instructor.test.js` then `npm run test:host` |
| Documentation | [File map](MASTER.md) and [roadmap](ROADMAP.md) | `node --test tests/documentation.test.js` |

## Check the offline reader

Use `npm run build:offline` and `npm run test:offline` to rebuild and verify the optional handout. Its first build needs the pinned Go interpreter module. The ordinary extension build has no dependency on this download. Open `dist/Go-Tutor.html` to preview it. Keep this generated handout out of Git. Pages builds it from the checked commit. Run `npm run build:guide` to generate `dist/Go-Guide.html`. After building both files, run `npm run check:links`. Both downloads are generated in CI and stay out of Git.

## 4. Try your change in an editor

**Desktop** — Install VS Code and make `code` available on PATH. Run `npm run dev`. In the Extension Development Host open a new empty local folder and trust only your own code. Use **F1 → Go Drill Coach: Browse Course** and pick **Predict an empty slice panic**. Type the example, choose **Run** and inspect the explanation. Guard empty input and run again. Verify the checkmark stays on this lesson, edit to invalidate it, then run and **Submit** to continue. Run **Developer: Reload Window** after source changes.

**Browser** — With Docker and Compose installed, run these commands in the clone. The project name and port isolate this session from the daily tutor.

```sh
docker compose -p tutor-dev config --quiet
docker compose -p tutor-dev build
docker compose -p tutor-dev run --rm --name tutor-dev-editor -p 127.0.0.1:18787:8080 tutor
```

In a second private terminal, retrieve the temporary login with `docker exec tutor-dev-editor sed -n 's/^password: //p' /home/coder/.config/go-tutor/config.yaml`. Visit http://127.0.0.1:18787. Repeat the desktop exercise, save a draft and reload. Stop with Ctrl+C. Rebuilding picks up code changes. Named development volumes retain practice files. Keep the password out of logs and chat.

## 5. Verify before pushing

Run focused tests while editing. Run the full suite once for the final code before pushing. Reuse a passing run when the code has not changed. Investigate failed checks, fix the cause and verify the fix before considering the push complete.

```sh
npm run check
npm run build:vsix
npm run test:host
git diff --check
git diff --cached --check
git status -sb
```

Expect zero failed tests, a package at `dist/go-coach.vsix`, and a temporary VS Code window that closes after checking activation. The host test needs a graphical session. If you cannot run a check, record the gap. Review the [submission checklist](../CONTRIBUTING.md#submit-a-feature). Update [MASTER.md](MASTER.md) when paths change and prepend a short entry to [DECISIONS.md](DECISIONS.md) with evidence and the next stopping point.

## Troubleshoot

- **Missing Go executable** — Check `go version` and `go env GOCACHE` in the same shell that launches Node. Use a writable build cache.
- **Unknown editor command** — Check the development window, workspace trust and Extension Host output. Reload after changing the manifest.
- **Browser shows old code** — Rebuild the development image and start a new disposable container. Keep the production launcher separate.
- **New file missing from a package** — Check [Docker context](../.dockerignore), [Dockerfile](../Dockerfile) and [VSIX packaging](../scripts/build.sh). Run both builds.
