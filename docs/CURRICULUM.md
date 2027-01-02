# Practise 1,324 Go problems

## Learning sequence

1. Keep the 100 foundation questions and their separate 50-question test. Preserve question IDs and existing passes.
2. Add a folder for each lesson under src/content/topics. Give each concept its own explanation, worked example, questions, input cases and reference solutions. Keep rendering, grading and progress shared.
3. For each of the 75 lessons, teach the operation, check recall, practise five progressively harder Go tasks, trace each operation on another input and check a boundary case. Grade actual code with multiple cases in a temporary directory. Provide a way to revisit mistakes and continue without completing practice.
4. Present a separate cumulative test covering all 75 lessons. Keep the test out of the 1,324 total. Preserve a learner’s place and report missed concepts.
5. Validate catalog coverage, question IDs, solutions, examples, scoring and resume. Check VS Code, the Docker image, the workbook and the packaged extension. Record evidence and remaining learner trials in DECISIONS.md.

The 75 lessons and 27 optional packs supply 510 writing tasks, 510 predictions and 204 knowledge checks. Add 100 foundations questions to reach 1,324. Open **Go Drill Coach: Practise the Basics**, expand **Go by Example · 27 extra topics** or search all 102 topics by name. The related packs also appear below the active lesson. The numbered course assignments, project work and tests do not count towards this total. A score measures performance on these problems. Use an unfamiliar task a few days later to check whether a learner can transfer the skill.

## Lesson map

| Lesson | Concept folder | Saved ID |
| --- | --- | --- |
| 01 · Hello, Go! | printing | hello |
| 02 · Functions | functions | add |
| 03 · Variables and constants | variables | bill |
| 04 · Number conversions | conversions | mean |
| 05 · Booleans | booleans | even |
| 06 · Branching | branching | clamp |
| 07 · Switch and strings | switch | label |
| 08 · Loops | loops | sum |
| 09 · Slices and range | slice-range | positive |
| 10 · Building slices | slice-building | filter |
| 11 · Slice aliasing | slice-aliasing | clone |
| 12 · Unicode | strings | letters |
| 13 · Maps | maps | count |
| 14 · Multiple returns | multiple-returns | find |
| 15 · Pointers | pointers | bump |
| 16 · Structs and methods | methods | area |
| 17 · CLI arguments | arguments | cli |
| 18 · Channels | channels | receive |
| 19 · Invoice calculator | discounts | invoice |
| 20 · Log classification | log-classification | audit |
| 21 · Slices and ownership | slice-ownership | batch |
| 22 · Unicode and boundaries | rune-boundaries | window |
| 23 · Structs and pointer receivers | pointer-receivers | wallet |
| 24 · Interfaces | interfaces | describe |
| 25 · Debug a nil interface | nil-interfaces | typed |
| 26 · Error wrapping | error-wrapping | parse |
| 27 · Generics and constraints | generics | unique |
| 28 · Goroutines | goroutines | square |
| 29 · Cancellation | cancellation | send |
| 30 · Shared state | synchronization | parallel |
| 31 · Bounded worker pool | worker-pools | pool |
| 32 · Fan-in and leak prevention | fan-in | merge |
| 33 · Deadlines and retry policy | retries | retry |
| 34 · Streaming input and errors | readers | reader |
| 35 · Defer, resources and panic boundaries | cleanup | cleanup |
| 36 · Writers and tests | writers | stream |
| 37 · Runnable CLI · flags and streams | flags | flags |
| 38 · Table-driven tests | table-tests | table |
| 39 · Configuration and files | configuration | config |
| 40 · SQL transaction boundaries | transactions | transaction |
| 41 · Predict an empty slice panic | bounds | boundsLab |
| 42 · Safely narrow an interface | assertions | assertion |
| 43 · Inspect a struct schema | reflection | reflecttags |
| 44 · Generic transformations | transformations | transform |
| 45 · Inject a storage dependency | dependency-injection | mockstore |
| 46 · Read and refactor a parser | refactoring | refactor |
| 47 · Bound CPU parallelism | scheduling | schedule |
| 48 · Release a large backing array | retention | retain |
| 49 · Escape analysis and pointer ownership | escaping | escape |
| 50 · Drop references before shrinking | clearing | collect |
| 51 · Benchmark a hot path | allocations | allocations |
| 52 · Predict a closed channel panic | channel-closure | closedlab |
| 53 · Bind parameters in a SQL report | sql | sqlquery |
| 54 · Idempotent message processing | idempotency | dedupe |
| 55 · Reason about replica overlap | quorum | quorum |
| 56 · Separate readiness from liveness | readiness | health |
| 57 · Incident response · retry storm | backoff | incident |
| 58 · HTTP health check | http-handlers | project |
| 59 · JSON responses | json | jsonReply |
| 60 · HTTP middleware and context | middleware | middleware |
| 61 · HTTP client and JSON decoding | http-clients | client |
| 62 · Thread-safe cache and expiration | caches | cache |
| 63 · Service design · backpressure | rate-limits | limiter |
| 64 · Structured logging and metrics | observability | observe |
| 65 · Capstone · concurrent HTTP service | servers | server |
| 66 · Debug a changing snapshot | snapshots | snapshot |
| 67 · Debug a phantom failure | typed-errors | phantom |
| 68 · Debug lost updates | lost-updates | lostwrites |
| 69 · Debug a stuck worker | blocked-sends | blocked |
| 70 · Binary search | binary-search | search |
| 71 · Interview · tree depth | trees | tree |
| 72 · Interview · shortest path | shortest-paths | paths |
| 73 · Interview · dynamic programming | dynamic-programming | coins |
| 74 · Interview · trapping rain water | water | rain |
| 75 · Two sum | two-sum | pair |

## Compare with Go by Example

The [Go by Example index](https://gobyexample.com/) had 85 entries when checked on 2 January 2027. The initial audit found 58 topics with practice, 10 with partial coverage and 17 gaps. The links below add hands-on work for those last 27. The left column counts entries from the first example. The right column uses **Go Tutor lesson numbers** and links directly to the optional pack where applicable. This is a manual comparison of scope. Each pack contains original exercises, and coverage does not establish mastery.

| Index position | Skill | Coverage and where to look |
| --- | --- | --- |
| 1–7 | Print values, declare names and constants, loop and branch | Practice in 01–08 |
| 8 | Use a fixed-length array | [Fixed arrays](../src/content/topics/arrays/practice.json) · lesson 11 |
| 9–12 | Build slices, count with maps, define functions and return several results | Practice in 02, 09–14 |
| 13 | Define a function accepting any number of arguments | [Variadic functions](../src/content/topics/variadic/practice.json) · lesson 02 |
| 14–21 | Capture a variable, recurse, iterate, follow pointers, handle Unicode and define types with behaviour | Practice in 09, 12–16, 23–24, 35 and 71 |
| 22 | Define a sequence of named constants | [Enums with iota](../src/content/topics/enums/practice.json) · lesson 07 |
| 23 | Promote fields and methods | [Struct embedding](../src/content/topics/embedding/practice.json) · lesson 16 |
| 24 | Constrain type parameters | Practice in 27 and 44 |
| 25 | Iterate over a function that yields values | [Range over functions](../src/content/topics/iterators/practice.json) · lesson 44 |
| 26–27 | Wrap, inspect and define errors | Practice in 26 and 67 |
| 28–31 | Launch concurrent work, buffer messages and coordinate completion | Practice in 18, 28 and 30–32 |
| 32 | Restrict a channel to one direction | [Channel directions](../src/content/topics/channel-directions/practice.json) · lesson 18 |
| 33–37 | Select among operations, handle deadlines, avoid blocking and drain after close | Practice in 18, 29, 32–33, 52 and 69 |
| 38 | Schedule a single wakeup | [One-shot timers](../src/content/topics/timers/practice.json) · lesson 33 |
| 39 | Schedule repeated ticks and stop them | [Periodic tickers](../src/content/topics/tickers/practice.json) · lesson 63 |
| 40–44 | Bound workers, wait for completion, limit requests and protect shared counters | Practice in 30–31, 63, 65 and 68 |
| 45 | Give one goroutine ownership of state | [Stateful goroutines](../src/content/topics/state-owners/practice.json) · lesson 68 |
| 46–47 | Order a slice directly or supply a comparison | Practice in 66 |
| 48–52 | Handle failures with deferred calls and recovery, manipulate and format text | Practice in 01, 20, 35–36, 41 and 46 |
| 53 | Render text from a template | [Text templates](../src/content/topics/templates/practice.json) · lesson 36 |
| 54 | Match a pattern | [Regular expressions](../src/content/topics/regex/practice.json) · lesson 46 |
| 55 | Encode and decode JSON | Practice in 39 and 59–61 |
| 56 | Exchange XML documents | [XML documents](../src/content/topics/xml/practice.json) · lesson 59 |
| 57–58 | Calculate durations and work with Unix timestamps | Practice in 62–65 |
| 59 | Parse and format dates using layouts | [Time layouts](../src/content/topics/date-layouts/practice.json) · lesson 62 |
| 60 | Draw a pseudorandom value | [Reproducible random numbers](../src/content/topics/random/practice.json) · lesson 08 |
| 61–62 | Convert numeric text and inspect parts of a URL | Practice in 26 and 61 |
| 63 | Compute a SHA-256 checksum | [SHA-256 checksums](../src/content/topics/sha256/practice.json) · lesson 39 |
| 64 | Encode and decode Base64 | [Base64 encoding](../src/content/topics/base64/practice.json) · lesson 59 |
| 65–67 | Read files, persist data and process one line at a time | Practice in 34, 39 and the portfolio save/load project |
| 68 | Build portable paths | [File paths](../src/content/topics/paths-files/practice.json) · lesson 39 |
| 69 | Traverse a directory tree | [Directory traversal](../src/content/topics/directories/practice.json) · lesson 39 |
| 70 | Manage temporary files and folders | [Temporary workspaces](../src/content/topics/temporary/practice.json) · lesson 36 |
| 71 | Bundle assets using go:embed | [Embedded files](../src/content/topics/embed/practice.json) · lesson 39 |
| 72–74 | Write tests and benchmarks, read arguments and parse flags | Practice in 17, 37–38 and 51 |
| 75 | Dispatch CLI subcommands | [CLI subcommands](../src/content/topics/subcommands/practice.json) · lesson 37 |
| 76 | Configure a program through the environment | [Environment variables](../src/content/topics/environment/practice.json) · lesson 17 |
| 77–79 | Log structured fields, issue HTTP requests and serve handlers | Practice in 58–61 and 64–65 |
| 80 | Listen for TCP connections directly | [TCP servers](../src/content/topics/tcp/practice.json) · lesson 65 |
| 81 | Propagate cancellation and request values | Practice in 29, 60 and 69 |
| 82 | Start a child process | [Starting child processes](../src/content/topics/child-processes/practice.json) · lesson 37 |
| 83 | Replace a running process | [Replacing a process](../src/content/topics/process-replacement/practice.json) · lesson 37 |
| 84 | Handle shutdown signals | [Shutdown signals](../src/content/topics/signals/practice.json) · lesson 65 |
| 85 | Choose an exit status | [Exit status](../src/content/topics/exit-status/practice.json) · lesson 37 |

### Runtime notes

Use Go 1.23 or later for range over functions. Examples with random numbers use a local seeded PCG generator. The embedded file grader creates the two named text fixtures next to main.go before compilation. TCP tasks bind only to IPv4 loopback on an OS-assigned port. A restricted environment that blocks listening may prevent these tasks from running.

Process examples launch the temporary test executable with fixed child modes. Only a disposable child replaces its process image on Unix. The Windows fallback starts a new child and cannot demonstrate PID preservation. Signal tasks use channel injection and context cancellation. No operating system interrupt is sent to the learner's editor.

## Edit a practice set

Open the folder in [topics](../src/content/topics) named in the lesson map. For example, [log classification](../src/content/topics/log-classification/practice.json) starts with counting fields and ends with a map. Edit the goal or hint of one task there. The panel uses the same task for the writing prompt and the prediction.

- Preserve the lesson ID and each task ID. A progress key uses both plus the question kind.
- To add a writing task, append a task object with a new lowercase ID, a concrete goal, an optional hint, the required imports, a complete solve function and five expected outputs as strings. Use the folder’s shared inputs and helper declarations. Give enough detail to solve the task without inspecting the reference code.
- The first two inputs are examples. The third is for tracing. The fourth is reserved for the course test. The fifth is an additional grading case. Check the printed representation with fmt.Sprint. Choose cases that distinguish a plausible mistake from a correct solution.
- For an optional pack, edit the extension block in practice.json. Its anchor is the saved ID of the related lesson. The folder name supplies the stable extra ID after the extra- prefix. For a numbered lesson, keep the lesson, sample, quiz, answer and instructor examples in lesson.json. Strings and log classification reuse their existing companion files for shared content. Edit the quiz to change just one recall question.
- Run `node --test tests/curriculum.test.js tests/basics.test.js`. Open the lesson in Guided mode and try both a mistaken solution and an alternative valid one. Review the worked answer only after attempting it.

## Expansion plan

1. Preserve the 75 numbered lessons and both existing assessments. Attach 27 optional packs to relevant lessons and make the whole library searchable.
2. Teach fixed-size values, function calls, richer types and iteration. Then practise concurrency, text, time and files. Finish with command-line tools and operating-system behaviour.
3. Give each pack its own folder, a short explanation, five writing tasks with examples and hints, five trace questions and two retrieval checks. Use stable IDs and share the existing review stack.
4. Grade locally against deterministic inputs. Use temporary workspaces, loopback networking and disposable child processes. Never replace or stop the editor process.
5. Check every case, the learner flow, saved scores, packaging and offline Docker grading. Keep learner observations separate from automated evidence.
