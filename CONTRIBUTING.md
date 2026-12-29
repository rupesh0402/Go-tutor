# Contributing to Go Tutor
Read [MASTER.md](MASTER.md) for runtime flow and file responsibilities. Update the map when files change.

Read [DECISIONS.md](DECISIONS.md) first. Prepend decisions before handoff. Record start, action, evidence and stop condition.

Fork the repository, clone your fork, and create a small branch for one change. Review [the planner](PLANNER.md) and [security policy](SECURITY.md) first. Contributions are offered under the [MIT license](LICENSE). Only submit material you can share.

## Start a development environment

Use Node.js 22+, Go 1.22+, a POSIX shell, zip and VS Code with the code CLI. The project uses built-in Node modules and the Go standard library. No npm install or API key is required.

```sh
git switch -c feature/my-change
npm run check
npm run dev
```

In the Extension Development Host, open a fresh practice folder. Press F1 and choose **Go Drill Coach: Continue Course**. Edit the extension in your original window, then run **Developer: Reload Window** in the development host to pick up changes. Avoid testing in your normal course folder.

For a separate browser instance, run the following from the repository root. This uses separate Docker volumes and port 18787.

```sh
docker compose -p tutor-dev build
docker compose -p tutor-dev run --rm --name tutor-dev-editor -p 127.0.0.1:18787:8080 tutor
```

In another private terminal run `docker exec tutor-dev-editor sed -n 's/^password: //p' /home/coder/.config/go-tutor/config.yaml`. Open http://127.0.0.1:18787. Stop with Ctrl+C. Rebuild after changing source files.

## Where to make changes

| Change | Files |
| --- | --- |
| Edit the independent project | [Project commands](projects/commands.js), [grader](projects/project.js), [templates](projects/wordfreq/) and [tests](tests/project.test.js) |
| Add or edit an exercise | [lessons/](lessons/), ordered by [lesson.js](lesson.js) |
| Check code or parse Go | [engine.js](engine.js), [inspect.go](inspect.go) |
| Progression, hints and session storage | [adaptive decisions](lessons/adaptive.js), [course.js](course.js), [checkpoint.js](checkpoint.js) |
| Sidebar and VS Code commands | [instructor.js](instructor.js), [extension.js](extension.js), [package.json](package.json) |
| Packaging | [build.sh](build.sh), [Dockerfile](Dockerfile), [.dockerignore](.dockerignore) |
| Launcher and runtime | [go-tutor](go-tutor), [compose.yaml](compose.yaml), [start.sh](start.sh) |
| Automated checks | [tests/](tests/), [host-tests.js](host-tests.js), [CI](.github/workflows/checks.yml) |

## Add a lesson

1. Pick the relevant module in `lessons/`. Copy a nearby drill and give it a unique letters-only ID. IDs persist in saved progress. Keep existing IDs stable. A new topic file must also be listed in `lesson.js`.
2. Define one measurable task, a short concept explanation, a related example, and two progressively more specific hints. Use the [drill arguments](lessons/drill.js) in order.
3. Supply a Go test body for the generated TestCoach function. Put grader-only imports and helpers in the optional final arguments. These tests execute on learner machines. Keep them deterministic and local.
4. Add the ID to the core order in `lesson.js` for a required exercise. Supply a runnable worked solution in `lessons/answers.js` and a negative test in `tests/refresher.test.js`. Exercise empty inputs, boundaries and alternative solutions. Make sure the generated lesson still works with `go test -v`.
5. Update the README course table, planner and lesson count if needed. Check a new session and an existing checkpoint.

For example, a draft exercise in a topic's array could look like this.

```js
drill(
  'triple', 'Scaling integers', 'func triple(n int) int',
  'Return three times n.',
  'Multiplication scales a number by a factor.',
  '2 * 4 evaluates to 8.',
  'What factor do you need?',
  'Multiply the argument by 3 before returning.',
  'if triple(-2)!=-6 || triple(0)!=0 || triple(3)!=9 { t.Fatal("Check signs and zero") }',
)
```

## Submit a feature

Add a failing test first. Keep teaching decisions in the course or engine modules. Use existing commands from the sidebar, render learner text as text, and preserve the execution confirmation. If you introduce a new runtime file, include it in the VSIX, Dockerfile and Docker context allowlist.

```sh
npm run check
npm run build:vsix
npm run test:host
docker compose config --quiet
git diff --check
```

The host test uses a temporary VS Code profile. For UI changes, check the browser and desktop with a fresh lesson, invalid input, a correction, a passing submission and a reload. Describe what you tested and any remaining gaps in your pull request. Never include passwords or raw editor logs.
