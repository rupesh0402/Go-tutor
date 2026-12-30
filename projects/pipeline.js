module.exports = {
  id: 'pipeline',
  title: 'Cancellable pipeline',
  task: 'Stream squared values in order and stop when the consumer cancels.',
  sources: ['main.go', 'worker.go'],
  test: 'worker_test.go',
  stdin: '',
  stdout: `4
9
16
`,
  files: {
    'main.go': `package main

import (
	"context"
	"fmt"
)

func main() {
	for value := range squares(context.Background(), []int{2, 3, 4}) {
		fmt.Println(value)
	}
}
`,
    'worker.go': `package main

import "context"

func squares(ctx context.Context, nums []int) <-chan int {
	out := make(chan int)
	// TODO: launch one producer and close out on every exit.
	close(out)
	return out
}
`,
    'PROJECT.md': `# Cancellable pipeline

Implement squares in worker.go. Return an unbuffered channel immediately. Launch one producer. Send each square in input order. Observe cancellation even during a blocked send. Close the channel when done. Keep the supplied CLI printing 4, 9 and 16 on separate lines.

Run go test -v and go run . in Terminal. Save both files and grade. On supported systems run go test -race.

## Review

- [ ] Who closes the channel?
- [ ] Can a consumer stop early without leaking a worker?
- [ ] What happens with an empty slice or a negative number?
- [ ] What trade-off would buffering introduce?
`,
    'worker_test.go': `package main

import (
	"context"
	"slices"
	"testing"
)

func TestOrder(t *testing.T) {
	var got []int
	for v := range squares(context.Background(), []int{-2, 0, 3}) {
		got = append(got, v)
	}
	if !slices.Equal(got, []int{4, 0, 9}) {
		t.Fatalf("got %v, want [4 0 9]", got)
	}
}
`,
    'grader_test.go': `package main

import (
	"context"
	"testing"
	"time"
)

func TestStop(t *testing.T) {
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	ch := squares(ctx, []int{4, 5, 6})
	if cap(ch) != 0 {
		t.Fatal("Use an unbuffered output")
	}
	if v := <-ch; v != 16 {
		t.Fatal("Missing first value")
	}
	cancel()
	time.Sleep(20 * time.Millisecond)
	select {
	case _, ok := <-ch:
		if ok {
			t.Fatal("Producer still sending after cancellation")
		}
	case <-time.After(time.Second):
		t.Fatal("Close output on cancellation")
	}
	if _, ok := <-squares(context.Background(), nil); ok {
		t.Fatal("Close immediately for empty input")
	}
}
`,
  },
  solution: {
    'main.go': `package main

import (
	"context"
	"fmt"
)

func main() {
	for value := range squares(context.Background(), []int{2, 3, 4}) {
		fmt.Println(value)
	}
}
`,
    'worker.go': `package main

import "context"

func squares(ctx context.Context, nums []int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for _, n := range nums {
			select {
			case <-ctx.Done():
				return
			case out <- n * n:
			}
		}
	}()
	return out
}
`,
  },
}
