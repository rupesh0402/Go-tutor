# Go Tutor improvements

Status checked against commit `cd11a9b`. "Done" means the code exists and automated tests pass. It does not mean a learner has tried it.

## Done

- Strings learning loop: intro, prediction, exercise, repair, debrief, Next and a quick check.
- One topic folder for strings, with a [template and steps](TOPICS.md) for the next one.
- Error explanations and a local error journal.
- Both HTML handouts are built in CI instead of committed.
- Published link check.
- A 1,000-line file limit and a small `extension.js`.
- `src/lessons/` grouped into `catalog/`, `learning/`, `help/` and `views/`.

## Next

1. [ ] Run the [strings pilot](PILOT.md) with a beginner.
2. [ ] Fix what confused them.
3. [ ] Try the debugger and a screen reader by hand.

## Topics

- [ ] Slices and arrays
- [ ] Maps and sets
- [ ] Values, control flow and functions
- [ ] Numbers, formatting and bits
- [ ] Structs, pointers, methods and interfaces
- [ ] Generics, iterators, packages and modules
- [ ] Errors, defer, panic and recover
- [ ] Goroutines, channels, select, mutexes and context
- [ ] Files, JSON, time, HTTP and databases
- [ ] Testing, benchmarks, profiling and security

As each topic moves into its folder, move its cheatsheet, interview questions and bug hunts with it.

## More practice

- [ ] Write the test that catches a hidden bug.
- [ ] Review code for ignored errors and leaks.
- [ ] Change existing code without breaking tests.
- [ ] Incident drills.
- [ ] A URL shortener grown from API to database, shutdown, logs, profiling and CI.
