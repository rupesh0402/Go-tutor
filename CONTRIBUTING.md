# Contributing to Go Tutor

Follow [Start here](docs/START_HERE.md) for the toolchain, first change, isolated test workspace and troubleshooting. Consult the [file map](docs/MASTER.md) for ownership and the [roadmap](docs/ROADMAP.md) for scope.

Fork the repository, clone your fork, and create a small branch for one change. Review [the planner](docs/ROADMAP.md) and [security policy](SECURITY.md) first. Contributions are offered under the [MIT license](LICENSE). Only submit material you can share.

## Add a lesson

1. Pick the relevant module in `src/lessons/`. Copy a nearby drill and give it a unique letters-only ID. IDs persist in saved progress. Keep existing IDs stable. A new topic file must also be listed in `src/lesson.js`.
2. Define one measurable task, a short concept explanation, a related example, and two progressively more specific hints. Use the [drill arguments](src/lessons/help/drill.js) in order.
3. Supply a Go test body for the generated TestCoach function. Put grader-only imports and helpers in the optional final arguments. These tests execute on learner machines. Keep them deterministic and local.
4. Add the ID to the core order in `src/lesson.js` for a required exercise. Supply a runnable worked solution in `src/lessons/catalog/answers.js` and a negative test in `tests/refresher.test.js`. Exercise empty inputs, boundaries and alternative solutions. Make sure the generated lesson still works with `go test -v`.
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

## Add a project

1. Follow [pipeline.js](src/projects/pipeline.js). Define an ID, learner brief, starter files, public tests, grader cases and reference solution. Use paths relative to the generated module.
2. Register it in [the project catalog](src/projects/catalog.js). Preserve existing IDs and source filenames so saved attempts reopen.
3. Extend [project tests](tests/project.test.js). Reject an incomplete implementation, accept a repair and verify that a restart preserves earlier work.
4. Use **Start Project** in an isolated editor. Test cancellation, unsaved edits, a successful grade and returning to the course.

## Submit a feature

Add a failing test first. Update the [file map](docs/MASTER.md) for path changes. Record verification in the [decision log](docs/DECISIONS.md). Keep teaching decisions in the course or engine modules. Use existing commands from the sidebar, render learner text as text, and preserve the execution confirmation. If you introduce a new runtime file, include it in the VSIX, Dockerfile and Docker context allowlist.

```sh
npm run check
npm run build:vsix
npm run test:host
docker compose config --quiet
git diff --check
```

The host test uses a temporary VS Code profile. For UI changes, check the browser and desktop with a fresh lesson, invalid input, a correction, a passing submission and a reload. Describe what you tested and any remaining gaps in your pull request. Never include passwords or raw editor logs.
