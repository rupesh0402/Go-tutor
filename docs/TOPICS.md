# Add a topic

Each of the 27 optional [extra packs](CURRICULUM.md#compare-with-go-by-example) has a practice.json file containing its introduction, anchor, quiz and tasks. See [fixed arrays](../src/content/topics/arrays/practice.json) for a complete example. Keep these packs outside the numbered assessment.

Each of the 75 numbered lessons has a folder with lesson.json and practice.json. Follow the [lesson map and editing instructions](CURRICULUM.md) to add a question or change one example. Keep existing IDs so learners can resume.

## Add a guided introduction and debrief to an existing concept

Begin with [the strings folder](../src/content/topics/strings/topic.json) as a working template. Use one folder per topic. Keep grading, scheduling and rendering outside it. First run the [beginner pilot](PILOT.md) before expanding the course.

1. Copy only the long-form files and subdirectories into the existing concept folder. Keep its lesson.json and practice.json. The folder name supplies the cheatsheet ID after `cheat-`. Replace the sample IDs below with existing catalog keys. A primary ID receives the guided intro and debrief. Related IDs only get the reference. Keep previously published lesson IDs.
2. In `intro.md` give one reason to care and one goal. In `predict.md` put the question first, a Go fence, a text fence containing the correct choice and a one-line explanation last. Make both questions optional. Write four short sections in `debrief.md` using the strings headings.
3. Keep one JSON file per primary ID in each of `exercises/` and `repair/`. Follow [the exercise](../src/content/topics/strings/exercises/letters.json) for the signature, goal, starter, hints, test and solution. Follow [the repair](../src/content/topics/strings/repair/letters.json) for the broken program, fixed program, expected output and plan. Connect the existing catalog, answers and workbench to those fields. Keep older saved exercises readable.
4. In `reference.md` pair runnable Go fences with text output. Under `## Cheatsheet · Title` use one third-level heading and Go fence per row. End with a third-level Example heading, complete Go program, output and a pitfall. In `interview.md` give each question a second-level heading, task, hint, program and output in metadata order. Wire both into the shared content lists in place of old copies.
5. Run `node --test tests/topics.test.js tests/handbook.test.js` with Go installed. Extend the tests for snippets, the broken case, fixes and any deliberate compiler failures. Verify the VSIX, Docker and portable workbook include the folder. Update the [file map](MASTER.md).

## Metadata template

```json
{
  "title": "Topic name",
  "order": 2,
  "lessonIds": ["existingid"],
  "related": [],
  "interviews": ["iv-existing"],
  "recap": "State the rule in one sentence.",
  "predictionChoices": ["1", "2"],
  "check": {
    "prompt": "Does the rule still hold for this different input?",
    "choices": ["Yes", "No"],
    "answer": "Yes",
    "why": "Explain how to check this answer."
  }
}
```

## Continue after the strings trial

- **First** — Observe a consenting beginner. Check the repair is discoverable, Next works without an answer and a missed answer actually brings the review back. Record only anonymous observations. Recheck keyboard focus, screen reader announcements, narrow panels, zoom, light and dark themes on desktop and Docker. The debugger walkthrough still needs a human trial.
- **Then** — Introduce one topic at a time. Try slices and arrays, then maps and sets, values and control flow and functions, numbers and formatting and bits, structs and pointers and methods and interfaces, generics and iterators and modules and packages, errors and defer and panic and recover, concurrency and context, files and JSON and time and HTTP and databases, then testing and performance and security. Require a learner trial before marking each complete.
- **Practice** — Audit existing test-writing tasks, refactoring exercises and project tickets first. Fill gaps for hidden bugs, reviewing ignored errors, leaks and unclear names, changing tested code and diagnosing memory growth, hanging requests and incorrect totals. The six graded timed interviews have difficulty labels. The 19 guide questions remain a separate practice collection.
- **Capstone** — Grow one URL shortener with tests at every stage. Start with an in-memory HTTP API. Add validation and clear errors, database transactions, timeouts and cancellation and shutdown, logs and health and metrics, then a load test and pprof investigation with a benchmarked fix. Finish with Docker and CI.
- **Maintenance** — Keep the strings reference as the source for its cheatsheet. Migrate other sheets alongside each topic. The link check covers published files and routes locally. Third-party availability and manual assistive technology checks are outstanding.
