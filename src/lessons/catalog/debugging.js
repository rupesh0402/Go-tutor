// Present only the incident log before revealing the source. Keep each repair
// beside its broken implementation so changes to their contract stay together.
const drill = require('../help/drill')

function incident(spec) {
  const lesson = drill(
    spec.id,
    spec.title,
    spec.signature,
    spec.goal,
    spec.explanation,
    spec.log,
    ...spec.hints,
    spec.test,
    spec.imports,
  )
  return {
    ...lesson,
    incident: { log: spec.log, cause: spec.cause, choices: spec.choices },
    broken: spec.broken,
    repair: spec.repair,
  }
}

module.exports = [
  incident({
    id: 'snapshot',
    title: 'Debug a changing snapshot',
    signature: 'func snapshot(src []int) []int',
    log: 'FAIL TestSnapshot — saved [3 8], wrote src[0]=9, read snapshot [9 8]',
    choices: [
      'Shared backing array',
      'Integer overflow',
      'Unordered iteration',
    ],
    cause: 'Shared backing array',
    explanation:
      'Reslicing preserves the backing array. Writes through either slice can affect the other.',
    goal: 'Preserve order and isolate both slices against later writes.',
    hints: [
      'Which array does the result point at?',
      'Allocate a destination with len(src) elements and use copy.',
    ],
    broken: `package main

func snapshot(src []int) []int {
	return src[:]
}
`,
    repair: `package main

func snapshot(src []int) []int {
	dst := make([]int, len(src))
	copy(dst, src)
	return dst
}
`,
    test: `src:=[]int{3,8}; saved:=snapshot(src)
if len(saved)!=2 || saved[0]!=3 || saved[1]!=8 || len(snapshot(nil))!=0 {t.Fatal("Preserve the original values and length")}
src[0]=9
if saved[0]!=3 {t.Fatalf("Changed src[0], snapshot[0] became %d, want 3",saved[0])}
saved[1]=7
if src[1]!=8 {t.Fatal("Writing the snapshot changed the input")}`,
  }),
  incident({
    id: 'phantom',
    title: 'Debug a phantom failure',
    signature: 'func validate(ok bool) error',
    log: 'FAIL TestValid — ok=true, err != nil, err=(*main.Fault)(nil)',
    choices: ['Missing return', 'Typed nil inside error', 'Unexpected panic'],
    cause: 'Typed nil inside error',
    explanation:
      'An error holding a nil *Fault still has a dynamic type. A nil interface has neither a type nor a value.',
    goal: 'Return nil on success and a non-nil *Fault on failure. Preserve the error message.',
    hints: [
      'What dynamic type does err have on success?',
      'Return nil directly before converting any *Fault to error.',
    ],
    broken: `package main

type Fault struct{}

func (*Fault) Error() string { return "invalid" }

func validate(ok bool) error {
	var err *Fault
	if !ok {
		err = &Fault{}
	}
	return err
}
`,
    repair: `package main

type Fault struct{}

func (*Fault) Error() string { return "invalid" }

func validate(ok bool) error {
	if ok {
		return nil
	}
	return &Fault{}
}
`,
    test: `if err:=validate(true);err!=nil {t.Fatalf("Success returned %#v, want nil",err)}
f,ok:=validate(false).(*Fault)
if !ok||f==nil||f.Error()!="invalid" {t.Fatal("Return a non-nil *Fault with message invalid")}`,
  }),
  incident({
    id: 'lostwrites',
    title: 'Debug lost updates',
    signature: 'func count(n int) int',
    log: 'WARNING: DATA RACE — Write at 0x1000 by goroutine 8 main.count.func1 — Previous write at 0x1000 by goroutine 7 main.count.func1 — got 1, want 8',
    choices: [
      'Closed channel',
      'Goroutine leak',
      'Concurrent unsynchronized writes',
    ],
    cause: 'Concurrent unsynchronized writes',
    explanation:
      'The barrier lets every worker read the same old value. Waiting for completion does not protect concurrent updates.',
    goal: 'Keep one goroutine per increment. Synchronize the entire update, wait for all workers and return the total. Assume n >= 0.',
    hints: [
      'Which steps must happen together?',
      'Use a mutex around total++ or use atomic.Int64.Add. Remove the snapshot and barrier.',
    ],
    broken: `package main

import "sync"

func count(n int) int {
	var ready, done sync.WaitGroup
	ready.Add(n)
	done.Add(n)
	total := 0
	for range n {
		go func() {
			defer done.Done()
			old := total
			ready.Done()
			ready.Wait()
			total = old + 1
		}()
	}
	done.Wait()
	return total
}
`,
    repair: `package main

import (
	"sync"
	"sync/atomic"
)

func count(n int) int {
	var done sync.WaitGroup
	var total atomic.Int64
	done.Add(n)
	for range n {
		go func() {
			defer done.Done()
			total.Add(1)
		}()
	}
	done.Wait()
	return int(total.Load())
}
`,
    test: `for _,n:=range []int{0,1,8,128}{if got:=count(n);got!=n{t.Fatalf("count(%d) = %d, want %d. Protect the entire increment",n,got,n)}}`,
  }),
  incident({
    id: 'blocked',
    title: 'Debug a stuck worker',
    signature: 'func forward(ctx context.Context, out chan<- int, value int)',
    log: 'FAIL TestCancel — deadline exceeded after cancellation — goroutine 21 [chan send]: main.forward',
    choices: [
      'Nil interface',
      'Blocked send without cancellation',
      'Concurrent map writes',
    ],
    cause: 'Blocked send without cancellation',
    explanation:
      'A worker waiting on a send cannot observe cancellation unless the send and cancellation compete in the same select.',
    goal: 'Send one value when a receiver is ready. Return on cancellation even if the send is already blocked. Leave the caller’s channel open.',
    hints: [
      'Can ctx.Err() change after a send starts?',
      'Select between out <- value and <-ctx.Done().',
    ],
    broken: `package main

import "context"

func forward(ctx context.Context, out chan<- int, value int) {
	out <- value
}
`,
    repair: `package main

import "context"

func forward(ctx context.Context, out chan<- int, value int) {
	select {
	case out <- value:
	case <-ctx.Done():
	}
}
`,
    imports: ['context', 'time'],
    test: `ctx,cancel:=context.WithCancel(context.Background()); defer cancel()
out:=make(chan int)
done:=make(chan struct{})
go func(){forward(ctx,out,17);close(done)}()
select{case v:=<-out:if v!=17{t.Fatal("Forward the original value")};case <-time.After(time.Second):t.Fatal("Receiver never got the value")}
select{case <-done:case <-time.After(time.Second):t.Fatal("Return after sending")}
stopped:=make(chan struct{})
go func(){forward(ctx,out,23);close(stopped)}()
select{case <-stopped:t.Fatal("Wait for a receiver or cancellation");case <-time.After(25*time.Millisecond):}
cancel()
select{case <-stopped:case <-time.After(time.Second):t.Fatal("Worker still blocked after cancellation")}
select{case <-out:t.Fatal("Leave the output channel open");default:}`,
  }),
]
