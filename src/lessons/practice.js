// Extra files run only in the learner's terminal. The grader never imports them.
const performance = {
  'measure_test.go': `package main

import (
	"fmt"
	"strconv"
	"testing"
)

var result []byte

func BenchmarkAppend(b *testing.B) {
	buf := make([]byte, 0, 32)
	for i := 0; i < b.N; i++ {
		result = appendID(buf[:0], int64(i))
	}
}

func BenchmarkFormat(b *testing.B) {
	for i := 0; i < b.N; i++ {
		result = []byte(fmt.Sprintf("%d", i))
	}
}

func FuzzAppend(f *testing.F) {
	f.Add(int64(-1))
	f.Add(int64(0))
	f.Fuzz(func(t *testing.T, id int64) {
		if got := string(appendID([]byte("#"), id)); got != "#"+strconv.FormatInt(id, 10) {
			t.Fatalf("id %d produced %q", id, got)
		}
	})
}
`,
  'LAB.md': `# Measure before changing code

Run commands one at a time after implementing appendID.

    go test -bench . -benchmem -count=3
    go test -fuzz=FuzzAppend -fuzztime=5s -parallel=2
    go test -bench . -cpuprofile cpu.out -memprofile heap.out
    go tool pprof -top cpu.out
    go tool pprof -top -alloc_space heap.out

Compare ns/op, B/op and allocs/op. The first benchmark reuses storage. The second formats a fresh string. Name the largest allocator, then change one implementation and repeat. Keep a failing fuzz input as a regression case.
`,
}

const sql = {
  'export.go': `package main

import (
	"encoding/json"
	"os"
)

func main() {
	query, args := report("west")
	if err := json.NewEncoder(os.Stdout).Encode([]any{query, args}); err != nil {
		panic(err)
	}
}
`,
  'sqlite.cjs': `const { DatabaseSync } = require('node:sqlite')
const assert = require('node:assert/strict')
const [query, args] = JSON.parse(require('node:fs').readFileSync(0, 'utf8'))
const db = new DatabaseSync(':memory:')
db.exec("CREATE TABLE sales(team TEXT, owner TEXT, amount INTEGER); INSERT INTO sales VALUES ('west','Ada',3),('west','Ada',5),('west','Lin',2),('east','Lee',99)")
const rows = db.prepare(query).all(...args)
console.table(rows)
assert.deepEqual(rows.map(r=>[r.owner,r.total]), [['Ada',8],['Lin',2]])
db.close()
`,
  'LAB.md': `# Run your Go query on SQLite

Use Node 22.13+ with node:sqlite. The tutor container can use /usr/lib/code-server/lib/node instead of node. Review your query before running it. Use only trusted code.

    go run . | node sqlite.cjs

The Go command emits a statement and bound values. The script opens a real in-memory SQLite database, inserts four rows and checks the grouped results. Change the seed data to create a tie. Update expected rows, then remove the tie breaker and compare. The database is discarded on exit.
`,
}

const traces = {
  'LAB.md': `# Read a runtime trace

    go test -trace trace.out
    go tool trace -pprof=sched trace.out > sched.out
    go tool pprof -top sched.out
    go test -race -count=3

Inspect where goroutines wait. Compare one and multiple workers. The scheduler profile shows delays before execution. A race report gives two conflicting accesses and their creation stacks. Race checks need a supported platform, cgo and a C toolchain. Repeat after repairing the fault. A passing run covers only the paths exercised.
`,
}
const memory = {
  'LAB.md': `# Lifetime and garbage collection

    go test -gcflags=-m=2
    GODEBUG=gctrace=1 go test -count=1

Inspect escape decisions for main.go. Find a pointer retained after its function returns. Compare a copied prefix with a subslice. Trace output can include compiler processes. GC timing varies. Reclaiming objects and returning pages to the operating system are distinct events.
`,
}
function practice(id) {
  if (id === 'lostwrites')
    return {
      'LAB.md':
        `# Find the conflicting writes

1. Open an integrated terminal in the folder containing this main.go and coach_test.go. Save the broken starter. Predict the final count for eight workers.
2. Run go test -race -count=1 here. Expect a failure. Under WARNING: DATA RACE find Write and Previous write. Follow each main.go line into count. Which variable do both workers change?
3. Find where each worker reads the old count. Waiting for everyone to finish cannot protect an update. Make the read and increment one synchronized operation. Avoid waiting at a barrier while holding a lock.
4. Save, repeat the command and compare the total with the test. A clean run covers only paths that ran. If cgo, a C compiler or platform support is missing, use the supplied report and continue with Run.

[Race detector guide](https://go.dev/doc/articles/race_detector)

` + traces['LAB.md'],
    }
  if (id === 'allocations') return performance
  if (id === 'sqlquery') return sql
  if (['schedule', 'pool', 'blocked', 'merge'].includes(id)) return traces
  if (['retain', 'escape', 'collect'].includes(id)) return memory
}
module.exports = { practice }
