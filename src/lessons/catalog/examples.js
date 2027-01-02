// Each row describes a real Go program, one edit, and both expected outputs.
// Keep examples smaller than the main assignment, so learners still design the solution.
const demos = {}
function example(
  id,
  purpose,
  body,
  output,
  before,
  after,
  changed,
  reason,
  imports = '',
  declaration = '',
) {
  const packages = imports
    ? 'import (\n' +
      imports
        .split(' ')
        .map((p) => '    "' + p + '"')
        .join('\n') +
      '\n)\n'
    : ''
  const edit =
    'Replace ' +
    before +
    ' with ' +
    after +
    '. Predict the output, then run it and restore the original.'
  const syntax = body.replaceAll('; ', '\n')
  demos[id] = [
    purpose,
    reason,
    'Trace the effect of changing ' +
      before +
      '. Which later expressions depend on it?',
    syntax,
    output,
    edit,
    undefined,
    packages + declaration,
    { before, after, changed },
  ]
}
example(
  'invoice',
  'Keep cents in a discount calculation',
  'price := 5; fmt.Println(float64(price) * 0.5)',
  '2.5',
  '0.5',
  '0.25',
  '1.25',
  'Converting before multiplication preserves a fractional result. For real money define a rounding policy.',
)
example(
  'audit',
  'Read a log with uneven spaces',
  'fields := strings.Fields("WARN   slow"); fmt.Println(len(fields), fields[0])',
  '2 WARN',
  'WARN   slow',
  'INFO',
  '1 INFO',
  'Fields removes runs of whitespace. An empty record needs a length check before indexing.',
  'strings',
)
example(
  'batch',
  'Limit how much a caller can append in place',
  'a := []int{4,5,6}; b := a[:1:1]; b = append(b,9); fmt.Println(a)',
  '[4 5 6]',
  '[:1:1]',
  '[:1]',
  '[4 9 6]',
  'The third slice index caps capacity. Appending beyond that capacity uses another array.',
)
example(
  'window',
  'Select the first complete rune',
  's := []rune("界a"); fmt.Println(string(s[:1]))',
  '界',
  '[:1]',
  '[:2]',
  '界a',
  'Converting to runes makes these indexes count Unicode code points.',
)
example(
  'wallet',
  'Change a balance through a method',
  'w := Wallet{10}; w.Add(3); fmt.Println(w.balance)',
  '13',
  '*Wallet',
  'Wallet',
  '10',
  'A pointer receiver can update the original. A value receiver changes a copy.',
  '',
  'type Wallet struct { balance int }\nfunc (w *Wallet) Add(n int) { w.balance += n }',
)
example(
  'describe',
  'Call behavior through an interface',
  'var s fmt.Stringer = Label("Go"); fmt.Println(s.String())',
  'Go!',
  '"Go"',
  '"Hi"',
  'Hi!',
  'A type that supplies String() string already implements fmt.Stringer.',
  '',
  'type Label string\nfunc (l Label) String() string { return string(l)+"!" }',
)
example(
  'typed',
  'Compare an interface to nil',
  'var p *Issue; var err error = p; fmt.Println(p == nil,err == nil)',
  'true false',
  'error = p',
  'error = nil',
  'true true',
  'A nil pointer assigned to an interface gives it a dynamic type. A nil interface has none.',
  '',
  'type Issue struct{}\nfunc (*Issue) Error() string { return "issue" }',
)
example(
  'parse',
  'Keep a cause when adding context',
  'cause := errors.New("bad"); e := fmt.Errorf("parse: %w",cause); fmt.Println(errors.Is(e,cause))',
  'true',
  '%w',
  '%v',
  'false',
  'The wrapping verb preserves an error link for errors.Is. Ordinary formatting preserves text only.',
  'errors',
)
example(
  'unique',
  'Check equality through a constraint',
  'fmt.Println(same("go","Go"))',
  'false',
  '"Go"',
  '"go"',
  'true',
  'The comparable constraint permits ==. Go infers the concrete type from both arguments.',
  '',
  'func same[T comparable](a,b T) bool { return a==b }',
)
example(
  'square',
  'Wait for a worker result',
  'ch := make(chan int); go func(){ ch <- 3*3 }(); fmt.Println(<-ch)',
  '9',
  '3*3',
  '3*4',
  '12',
  'The goroutine sends a value. Receiving on the unbuffered channel waits for the send.',
)
example(
  'send',
  'Read the cancellation signal',
  'ctx, cancel := context.WithCancel(context.Background()); cancel(); fmt.Println(ctx.Err()!=nil)',
  'true',
  'cancel()',
  'defer cancel()',
  'false',
  'Cancellation closes Done. The error becomes available once cancellation is observed.',
  'context',
)
example(
  'parallel',
  'Wait before reading shared data',
  'var wg sync.WaitGroup; var n atomic.Int64; wg.Add(1); go func(){ defer wg.Done(); n.Add(2) }(); wg.Wait(); fmt.Println(n.Load())',
  '2',
  'n.Add(2)',
  'n.Add(4)',
  '4',
  'Add registers work before launch. Done signals completion and Wait joins the worker.',
  'sync sync/atomic',
)
example(
  'pool',
  'Bound the number of active jobs',
  'slots := make(chan struct{},2); slots <- struct{}{}; fmt.Println(cap(slots)-len(slots))',
  '1',
  '{},2',
  '{},3',
  '2',
  'A buffered channel can hold one token per busy worker. Return a token by receiving.',
)
example(
  'merge',
  'Wait for both input streams',
  'a,b := make(chan int,1),make(chan int,1); a <- 3; b <- 7; fmt.Println(<-a + <-b)',
  '10',
  'b <- 7',
  'b <- 2',
  '5',
  'Both inputs are buffered here. With unknown arrival order a select can receive whichever input is ready.',
)
example(
  'retry',
  'Increase delay after each failed attempt',
  'delay := 10; for range 2 { delay *= 2 }; fmt.Println(delay)',
  '40',
  'range 2',
  'range 3',
  '80',
  'Doubling 10 gives 20 then 40. A retry policy also needs an upper bound and a stop condition.',
)
example(
  'reader',
  'Read a final line without a newline',
  's := bufio.NewScanner(strings.NewReader("a\\nb")); n := 0; for s.Scan() { n++ }; fmt.Println(n,s.Err())',
  '2 <nil>',
  'a\\nb',
  'ab',
  '1 <nil>',
  'Scan can deliver a final unterminated line. Inspect Err after the loop to distinguish failure from exhaustion.',
  'bufio strings',
)
example(
  'cleanup',
  'Predict deferred call order',
  'defer fmt.Print("A"); defer fmt.Print("B"); fmt.Print("C")',
  'CBA',
  'defer fmt.Print("B")',
  'fmt.Print("B")',
  'BCA',
  'Deferred calls run in reverse registration order as the function exits.',
)
example(
  'stream',
  'Write to a buffer instead of stdout',
  'var b bytes.Buffer; n,err := fmt.Fprintln(&b,"Go"); fmt.Println(n,err)',
  '3 <nil>',
  '"Go"',
  '"Go!"',
  '4 <nil>',
  'Fprintln accepts an io.Writer and returns bytes written including the newline. Always check the error.',
  'bytes',
)
example(
  'flags',
  'Parse a flag without changing global options',
  'fs := flag.NewFlagSet("demo",flag.ContinueOnError); city := fs.String("city","Lima","destination"); err := fs.Parse([]string{"-city=Oslo"}); fmt.Println(*city,err)',
  'Oslo <nil>',
  '"-city=Oslo"',
  '',
  'Lima <nil>',
  'String returns a pointer. Parse changes the pointed-to value when the flag is present.',
  'flag',
)
example(
  'table',
  'Find a boundary bug with a table',
  'ages := []int{17,18,19}; for _,age := range ages { if (age>18)!=(age>=18) { fmt.Println(age) } }',
  '18',
  'age>18',
  'age>19',
  '18\n19',
  'Compare two rules on the same inputs. Only values where their answers differ expose the defect.',
)
example(
  'config',
  'Decode a setting with validation',
  'var c struct{ Port int }; err := json.Unmarshal([]byte("{\\"Port\\":8080}"),&c); fmt.Println(err==nil,c.Port>0)',
  'true true',
  '8080',
  '0',
  'true false',
  'Decode into a pointer to update the struct. Syntactically valid JSON can still contain an invalid port.',
  'encoding/json',
)
example(
  'transaction',
  'Trace a simplified commit decision',
  'pending := 25; saved := 0; success := true; if success { saved = pending }; fmt.Println(saved)',
  '25',
  ':= true',
  ':= false',
  '0',
  'This models a commit decision in memory. A real transaction can fail at Commit too, so inspect its error.',
)
example(
  'boundsLab',
  'Guard the first index',
  'xs := []int{}; if len(xs)>0 { fmt.Println(xs[0]) } else { fmt.Println("empty") }',
  'empty',
  'int{}',
  'int{7}',
  '7',
  'Index zero exists only when length is positive.',
)
example(
  'assertion',
  'Check a dynamic type safely',
  'var x any = "go"; _,ok := x.(string); fmt.Println(ok)',
  'true',
  '"go"',
  '12',
  'false',
  'The second assertion result reports success. A single-result assertion would panic on mismatch.',
)
example(
  'reflecttags',
  'Read metadata from a field',
  't := reflect.TypeOf(struct{ Name string `json:"name"` }{}); fmt.Println(t.Field(0).Tag.Get("json"))',
  'name',
  '"name"',
  '"title"',
  'title',
  'Field(0) describes the first declared field. Tag.Get selects the named metadata.',
  'reflect',
)
example(
  'transform',
  'Change the result type with a function',
  'fmt.Println(apply("abc",func(s string)int{return len(s)}))',
  '3',
  '"abc"',
  '"a"',
  '1',
  'A generic transformation can take a string and produce an int. The callback determines the output type.',
  '',
  'func apply[A,B any](x A, f func(A) B) B { return f(x) }',
)
example(
  'mockstore',
  'Replace real work with a test double',
  'calls := 0; lookup := func() string { calls++; return "Ada" }; name := lookup(); fmt.Println(name,calls)',
  'Ada 1',
  'name := lookup()',
  'name := lookup(); lookup()',
  'Ada 2',
  'A function closure can track interactions. Even when the result is correct the call count exposes duplicate work.',
)
example(
  'refactor',
  'Move repeated normalization into one operation',
  'clean := func(s string) string { return strings.TrimSpace(s) }; fmt.Println(len(clean(" Go ")))',
  '2',
  '" Go "',
  '"go!"',
  '3',
  'Extract the shared operation first. Preserve observable results with tests as you remove duplication.',
  'strings',
)
example(
  'schedule',
  'Limit workers to available jobs',
  'jobs,cpus := 3,8; fmt.Println(min(jobs,cpus))',
  '3',
  '3,8',
  '20,8',
  '8',
  'Here cpus is a simulated limit. A running program can read runtime.GOMAXPROCS(0) without changing it.',
)
example(
  'retain',
  'Isolate a short byte sequence',
  'data := []byte("abc"); part := bytes.Clone(data[:1]); data[0] = 90; fmt.Println(string(part))',
  'a',
  'bytes.Clone(data[:1])',
  'bytes.TrimSpace(data[:1])',
  'Z',
  'Clone owns separate bytes. TrimSpace returns a view and can retain the source array.',
  'bytes',
)
example(
  'escape',
  'Return an address safely',
  'p,q := new(int),new(int); *p = 7; fmt.Println(*q)',
  '0',
  '*p = 7',
  'q = p; *p = 7',
  '7',
  'Two separate nonzero-sized variables have distinct addresses. Assigning the pointer changes which variable q reaches.',
)
example(
  'collect',
  'Clear a discarded pointer',
  'x := 4; a := []*int{&x,&x}; clear(a[1:]); fmt.Println(a[0]==nil,a[1]==nil)',
  'false true',
  'a[1:]',
  'a[:]',
  'true true',
  'Shortening a view alone can leave references in the array. clear writes zeros and can remove those references.',
)
example(
  'allocations',
  'Reuse spare capacity',
  'b := make([]byte,0,4); b = strconv.AppendInt(b,17,10); fmt.Println(string(b),len(b),cap(b))',
  '17 2 4',
  '17,10',
  '123,10',
  '123 3 4',
  'AppendInt adds digits to the given slice. Always use its result because storage may move.',
  'strconv',
)
example(
  'closedlab',
  'Distinguish zero from a drained channel',
  'ch := make(chan int,1); ch <- 0; close(ch); n,ok := <-ch; fmt.Println(n,ok)',
  '0 true',
  'ch <- 0',
  '_ = ch',
  '0 false',
  'A buffered zero is a valid message. After draining, another receive returns the zero value and false.',
)
example(
  'sqlquery',
  'Separate a SQL statement and its values',
  'query := "SELECT id FROM users WHERE name = ?"; args := []any{"Ada"}; fmt.Println(query,args)',
  'SELECT id FROM users WHERE name = ? [Ada]',
  '"Ada"',
  '"Lin"',
  'SELECT id FROM users WHERE name = ? [Lin]',
  'The SQL stays fixed as data changes. Pass args separately to a driver that uses question mark placeholders.',
)
example(
  'dedupe',
  'Recognize a repeated message',
  'seen := map[int]bool{2:true}; id := 2; fmt.Println(seen[id])',
  'true',
  'id := 2',
  'id := 3',
  'false',
  'A missing boolean entry reads false. Store a successful identifier only after processing succeeds.',
)
example(
  'quorum',
  'Count the smallest possible overlap',
  'n,r,w := 5,3,3; fmt.Println(max(0,r+w-n))',
  '1',
  '5,3,3',
  '5,2,3',
  '0',
  'Two sets can be disjoint when their sizes add up to at most the population.',
)
example(
  'health',
  'Choose a readiness status',
  'ready := false; code := 503; if ready { code=204 }; fmt.Println(code)',
  '503',
  ':= false',
  ':= true',
  '204',
  'A live process may still be unable to accept traffic while a dependency starts.',
)
example(
  'incident',
  'Estimate retry amplification',
  'calls := 1; for range 3 { calls *= 2 }; fmt.Println(calls)',
  '8',
  'range 3',
  'range 4',
  '16',
  'Unbounded retries can amplify load. Limit attempts and respect the upstream delay.',
)
example(
  'project',
  'Exercise a handler in memory',
  'w := httptest.NewRecorder(); w.WriteHeader(204); fmt.Println(w.Code)',
  '204',
  '204',
  '405',
  '405',
  'A recorder captures the first status code without needing a listening socket.',
  'net/http/httptest',
)
example(
  'jsonReply',
  'Encode a response',
  'data,err := json.Marshal(map[string]int{"qty":3}); fmt.Println(string(data),err)',
  '{"qty":3} <nil>',
  '"qty":3',
  '"qty":0',
  '{"qty":0} <nil>',
  'Marshal returns bytes and an error. Encoding occurs before writing the response.',
  'encoding/json',
)
example(
  'middleware',
  'Read a request header',
  'r := httptest.NewRequest("GET","/",nil); r.Header.Set("X-ID","42"); fmt.Println(r.Header.Get("x-id")!="")',
  'true',
  '"42"',
  '""',
  'false',
  'Header names are case insensitive. Empty values can be rejected before calling the next handler.',
  'net/http/httptest',
)
example(
  'client',
  'Check a status before reading a response',
  'res := http.Response{StatusCode:404}; fmt.Println(res.StatusCode/100==2)',
  'false',
  '404',
  '201',
  'true',
  'The HTTP client can receive a valid response even when the server reports an error.',
  'net/http',
)
example(
  'cache',
  'Test expiry at the exact boundary',
  'until := time.Unix(10,0); now := time.Unix(9,0); fmt.Println(now.Before(until))',
  'true',
  '9,0',
  '10,0',
  'false',
  'Before is strict. Passing a time into a test avoids sleeping and unpredictable timing.',
  'time',
)
example(
  'limiter',
  'Identify a window boundary',
  'first,second := 1000,1999; fmt.Println(first/1000==second/1000)',
  'true',
  '1999',
  '2000',
  'false',
  'Integer division groups nonnegative millisecond times into seconds.',
)
example(
  'observe',
  'Choose a duration unit',
  'd := 1500*time.Microsecond; fmt.Println(d.Milliseconds())',
  '1',
  'Milliseconds()',
  'Microseconds()',
  '1500',
  'The duration stays the same while the unit changes. Include that unit in the metric name.',
  'time',
)
example(
  'server',
  'Bound request header waiting time',
  's := http.Server{ReadHeaderTimeout:2*time.Second}; fmt.Println(s.ReadHeaderTimeout)',
  '2s',
  '2*time',
  '5*time',
  '5s',
  'A header timeout bounds one stage of receiving a request. It does not set a deadline on handler work.',
  'net/http time',
)
example(
  'snapshot',
  'Trace a shared view',
  'a := []int{1,2}; b := a[:]; b[0]=8; fmt.Println(a)',
  '[8 2]',
  'a[:]',
  'append([]int{},a...)',
  '[1 2]',
  'A full slice expression can still share storage. Copy the elements to isolate writes.',
)
example(
  'phantom',
  'Inspect a nil inside an interface',
  'var p *int; _ = p; var x any = p; fmt.Println(x==nil)',
  'false',
  'any = p',
  'any = nil',
  'true',
  'A nonempty dynamic type makes the interface non-nil even when the contained pointer is nil.',
)
example(
  'lostwrites',
  'Model two workers using a stale read',
  'n := 0; old := n; n++; n = old+1; fmt.Println(n)',
  '1',
  'n = old+1',
  'n += old+1',
  '2',
  'This sequential example models one possible interleaving. A real shared update needs synchronization.',
)
example(
  'blocked',
  'Avoid waiting forever for a receiver',
  'ch := make(chan int); select { case ch <- 4: fmt.Println("sent"); default: fmt.Println("busy") }',
  'busy',
  'chan int)',
  'chan int,1)',
  'sent',
  'The default branch runs when a send cannot proceed immediately. Use context cancellation when the operation should wait.',
)
example(
  'search',
  'Find an insertion position',
  'xs := []int{1,4,4,7}; i,ok := slices.BinarySearch(xs,4); fmt.Println(i,ok)',
  '1 true',
  'xs,4',
  'xs,5',
  '3 false',
  'BinarySearch returns the earliest matching index or where the value would go. Check the boolean.',
  'slices',
)
example(
  'tree',
  'Trace a recursive call',
  'fmt.Println(levels(3))',
  '3',
  'levels(3)',
  'levels(0)',
  '0',
  'Each call reduces n. The base case stops recursion before the stack grows indefinitely.',
  '',
  'func levels(n int) int { if n<=0 { return 0 }; return 1+levels(n-1) }',
)
example(
  'paths',
  'Explore one frontier in a graph',
  'edges := map[int][]int{0:{1,2},1:{3}}; queue := []int{0}; v := queue[0]; queue = append(queue[1:], edges[v]...); fmt.Println(queue)',
  '[1 2]',
  'queue := []int{0}',
  'queue := []int{1}',
  '[3]',
  'Removing the first item and appending neighbors produces a first-in first-out queue. Record visits before enqueueing.',
)
example(
  'coins',
  'Build a solution from smaller totals',
  'cost := []int{0,1,1,2}; fmt.Println(1+min(cost[3],cost[2]))',
  '2',
  'cost[2]',
  'cost[3]',
  '3',
  'For a target of four and coins of one and two, remove one coin and reuse the cheapest smaller answer.',
)
example(
  'rain',
  'Measure water over one bar',
  'left,h,right := 5,2,4; fmt.Println(max(0,min(left,right)-h))',
  '2',
  '5,2,4',
  '5,6,4',
  '0',
  'Water spills at the lower wall. A bar above the spill level holds no water.',
)
example(
  'pair',
  'Look for a complement',
  'seen := map[int]int{2:0}; n := 5; i,ok := seen[7-n]; fmt.Println(i,ok)',
  '0 true',
  'n := 5',
  'n := 6',
  '0 false',
  'A valid match at index zero looks like a missing key if the presence flag is discarded.',
)
module.exports = demos
