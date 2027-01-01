// Quick-reference pages. Rows are [question, code]. Tests run every demo with Go.
const sheets = []
function sheet(id, title, imports, rows, demo, output, trap, decl = '') {
  const program = [
    'package main',
    imports
      .split(' ')
      .map((p) => `import "${p}"`)
      .join('\n'),
    decl,
    'func main() {\n' + demo.replace(/^/gm, '    ') + '\n}',
  ]
    .filter(Boolean)
    .join('\n\n')
  sheets.push({
    id: 'cheat-' + id,
    title: 'Cheatsheet · ' + title,
    rows,
    program,
    output,
    trap,
  })
}

sheet(
  'types',
  'Types, variables and which import',
  'fmt',
  [
    [
      'Declare a variable',
      'var n int      // zero value 0\nn := 5         // inside functions only\nconst max = 10',
    ],
    [
      'Basic types and zero values',
      'int, int64, uint: 0\nfloat64: 0.0\nbool: false\nstring: ""\nbyte (= uint8), rune (= int32): 0\npointer, slice, map, channel, func, interface: nil',
    ],
    [
      'Convert between numbers',
      'float64(n)\nint(2.9)   // 2, drops the fraction',
    ],
    ['See a value and its type', 'fmt.Printf("%v %T\\n", x, x)'],
    [
      'Which package?',
      'fmt: print, format\nstrings: text\nstrconv: text <-> number\nslices, maps, sort: collections\nmath: float maths\nmath/bits: bits\nunicode, unicode/utf8: characters\nbufio, os: input, files\ntime: time\nerrors: errors\nsync, context: concurrency',
    ],
  ],
  'x := 2.9\nfmt.Printf("%d %T\\n", int(x), x)',
  '2 float64',
  'Go never converts numeric types for you. int + float64 does not compile.',
)

sheet(
  'slices',
  'Arrays and slices',
  'fmt slices',
  [
    ['Array (fixed length)', 'var a [3]int\nb := [...]int{1, 2, 3}'],
    [
      'Slice (can grow)',
      's := []int{1, 2}\ns := make([]int, 3)      // [0 0 0]\ns := make([]int, 0, 10)  // empty, room for 10',
    ],
    [
      '2D grid',
      'g := make([][]int, rows)\nfor i := range g { g[i] = make([]int, cols) }',
    ],
    ['Read, change, length', 's[0]; s[len(s)-1] = 9; len(s); cap(s)'],
    ['Loop', 'for i, v := range s { }'],
    ['Add to the end', 's = append(s, 4)\ns = append(s, other...)'],
    [
      'Part of a slice (shares storage)',
      's[1:3]  // indexes 1 and 2\ns[:2]; s[2:]',
    ],
    ['Independent copy', 't := slices.Clone(s)'],
    [
      'Insert / delete at i',
      's = slices.Insert(s, i, v)\ns = slices.Delete(s, i, i+1)',
    ],
    [
      'Stack',
      's = append(s, v)                  // push\nv, s := s[len(s)-1], s[:len(s)-1] // pop',
    ],
    ['Queue', 'q = append(q, v)    // add\nv, q := q[0], q[1:] // remove'],
  ],
  's := []int{1, 2, 3}\ns = append(s, 4)\ns = slices.Delete(s, 0, 1)\nfmt.Println(s, len(s))',
  '[2 3 4] 3',
  'Keep the result of append, Insert and Delete. Reading past len(s), or popping an empty slice, panics.',
)

sheet(
  'sorting',
  'Sort, reverse, search, max and min',
  'fmt slices',
  [
    ['Sort ascending', 'slices.Sort(s)'],
    ['Sort descending', 'slices.Sort(s)\nslices.Reverse(s)'],
    ['Reverse', 'slices.Reverse(s)'],
    [
      'Sort structs by a field',
      'slices.SortFunc(p, func(a, b Person) int {\n    return cmp.Compare(a.Age, b.Age)\n}) // import "cmp"; sort.Slice also works',
    ],
    ['Max / min of a slice', 'slices.Max(s); slices.Min(s)  // panic if empty'],
    [
      'Max / min of a few values',
      'max(a, b, c); min(a, b)  // built in, no import',
    ],
    [
      'Is it there? Where?',
      'slices.Contains(s, v)\nslices.Index(s, v)  // -1 if missing',
    ],
    ['Binary search (sorted only)', 'i, found := slices.BinarySearch(s, v)'],
    ['Remove duplicates', 'slices.Sort(s)\ns = slices.Compact(s)'],
    ['Sum', 'total := 0\nfor _, v := range s { total += v }'],
  ],
  's := []int{3, 1, 3, 2}\nslices.Sort(s)\ns = slices.Compact(s)\nslices.Reverse(s)\nfmt.Println(s, slices.Max(s), slices.Min(s))',
  '[3 2 1] 3 1',
  'Sort and Reverse change the original slice. Clone it first if you need the old order.',
)

sheet(
  'maps',
  'Maps',
  'fmt slices',
  [
    [
      'Create',
      'm := map[string]int{}\nm := make(map[string]int)\nm := map[string]int{"a": 1}',
    ],
    ['Add or update, count', 'm["a"] = 2\nm["a"]++'],
    ['Read and check it exists', 'v, ok := m["a"]'],
    ['Delete, size', 'delete(m, "a"); len(m)'],
    ['Loop (random order)', 'for k, v := range m { }'],
    [
      'Loop in key order',
      'keys := []string{}\nfor k := range m { keys = append(keys, k) }\nslices.Sort(keys)',
    ],
    ['Group values', 'g := map[string][]string{}\ng[k] = append(g[k], v)'],
  ],
  'm := map[string]int{"b": 2}\nm["a"]++\nkeys := []string{}\nfor k := range m {\n    keys = append(keys, k)\n}\nslices.Sort(keys)\n_, ok := m["z"]\nfmt.Println(keys, ok)',
  '[a b] false',
  'Writing to a nil map (var m map[string]int) panics. Create it first.',
)

sheet(
  'sets',
  'Sets (built from a map)',
  'fmt',
  [
    [
      'Create',
      'set := map[int]struct{}{}\nset := map[int]bool{}  // easier to read',
    ],
    ['Add, remove, size', 'set[3] = struct{}{}\ndelete(set, 3); len(set)'],
    ['Contains', '_, ok := set[3]   // bool version: set[3]'],
    ['Loop', 'for v := range set { }'],
    ['Union', 'for v := range b { a[v] = true }  // changes a'],
    ['Intersection', 'for v := range a { if b[v] { out[v] = true } }'],
    [
      'Difference (in a, not b)',
      'for v := range a { if !b[v] { out[v] = true } }',
    ],
  ],
  'a := map[int]bool{1: true, 2: true}\nb := map[int]bool{2: true}\nout := map[int]bool{}\nfor v := range a {\n    if b[v] {\n        out[v] = true\n    }\n}\nfmt.Println(len(out), out[2])',
  '1 true',
  'Go has no built-in set type.',
)

sheet(
  'strings',
  'Strings, characters and conversion',
  'fmt slices strconv strings',
  [
    [
      'Find',
      'strings.Contains(s, "go")\nstrings.HasPrefix(s, "g"); strings.HasSuffix(s, "o")\nstrings.Index(s, "o"); strings.Count(s, "o")',
    ],
    [
      'Change',
      'strings.ToUpper(s); strings.ToLower(s)\nstrings.TrimSpace(s)\nstrings.ReplaceAll(s, "a", "b")\nstrings.Repeat("-", 5)',
    ],
    [
      'Split and join',
      'strings.Fields(s)  // on whitespace\nstrings.Split(s, ",")\nstrings.Join(parts, ",")',
    ],
    [
      'Build in a loop',
      'var b strings.Builder\nb.WriteString("hi"); b.String()',
    ],
    [
      'Length',
      'len(s)          // bytes\nlen([]rune(s))  // characters (code points)',
    ],
    ['Loop over characters', 'for i, r := range s { }  // r is a rune'],
    ['Reverse a string', 'r := []rune(s)\nslices.Reverse(r)\ns = string(r)'],
    [
      'Text to number',
      'n, err := strconv.Atoi("42")\nf, err := strconv.ParseFloat("1.5", 64)',
    ],
    ['Number to text', 'strconv.Itoa(42)\nfmt.Sprintf("%.2f", 1.5)'],
    [
      'Character tests',
      'unicode.IsLetter(r); unicode.IsDigit(r)\nunicode.ToUpper(r)  // import "unicode"',
    ],
    ['Letter to 0..25', "i := r - 'a'  // lowercase a-z only"],
  ],
  'r := []rune("olleh")\nslices.Reverse(r)\nn, _ := strconv.Atoi("41")\nfmt.Println(strings.ToUpper(string(r)), n+1)',
  'HELLO 42',
  'Strings cannot be changed in place. s[0] is a byte. string(65) means "A", not "65".',
)

sheet(
  'math',
  'Numbers and math',
  'fmt math',
  [
    ['Divide and remainder', '7 / 2    // 3\n7 % 2    // 1\n7.0 / 2  // 3.5'],
    ['Root, power', 'math.Sqrt(x); math.Pow(x, y)  // float64'],
    ['Round', 'math.Floor(x); math.Ceil(x); math.Round(x)'],
    [
      'Absolute value',
      'math.Abs(x)  // float64; for int use if n < 0 { n = -n }',
    ],
    ['Largest / smallest int', 'math.MaxInt; math.MinInt'],
    ['Random number 0..9', 'rand.IntN(10)  // import "math/rand/v2"'],
  ],
  'fmt.Println(7/2, 7%2, math.Sqrt(16), math.Ceil(2.1))',
  '3 1 4 3',
  'Integer division by zero panics. Integers wrap around silently on overflow.',
)

sheet(
  'bits',
  'Bit manipulation',
  'fmt math/bits',
  [
    [
      'Operators',
      'a & b   // AND\na | b   // OR\na ^ b   // XOR\n^a      // NOT\na &^ b  // clear the bits set in b',
    ],
    ['Shift', '1 << k  // 2 to the power k\nn >> 1  // halve (non-negative n)'],
    [
      'Check, set, clear, flip bit k',
      'n&(1<<k) != 0\nn |= 1 << k\nn &^= 1 << k\nn ^= 1 << k',
    ],
    ['Odd? Power of two?', 'n&1 == 1\nn > 0 && n&(n-1) == 0'],
    ['Count ones, bit length', 'bits.OnesCount(uint(n))\nbits.Len(uint(n))'],
    ['Show binary', 'fmt.Printf("%b", n)'],
  ],
  'n := 5\nn |= 1 << 1\nfmt.Printf("%b %d\\n", n, bits.OnesCount(uint(n)))',
  '111 3',
  '^ is XOR, not power. Use math.Pow or a shift.',
)

sheet(
  'channels',
  'Channels and goroutines',
  'fmt sync',
  [
    ['Unbuffered', 'ch := make(chan int)  // send waits for a receiver'],
    ['Buffered', 'ch := make(chan int, 3)  // send waits only when full'],
    [
      'Send, receive',
      'ch <- 1\nv := <-ch\nv, ok := <-ch  // ok false: closed and empty',
    ],
    [
      'Close and drain',
      'close(ch)  // sender closes, once\nfor v := range ch { }',
    ],
    ['One direction', 'chan<- int  // send only\n<-chan int  // receive only'],
    [
      'Wait on several',
      'select {\ncase v := <-a:\ncase b <- 1:\ncase <-time.After(time.Second):\n}',
    ],
    [
      'Start and wait',
      'var wg sync.WaitGroup\nwg.Add(1)\ngo func() { defer wg.Done() }()\nwg.Wait()',
    ],
    ['Protect shared data', 'var mu sync.Mutex\nmu.Lock()\ndefer mu.Unlock()'],
  ],
  'ch := make(chan int, 2)\nvar wg sync.WaitGroup\nwg.Add(1)\ngo func() {\n    defer wg.Done()\n    defer close(ch)\n    ch <- 1\n    ch <- 2\n}()\nfor v := range ch {\n    fmt.Print(v)\n}\nwg.Wait()',
  '12',
  'Sending on or closing a closed channel panics. A nil channel blocks forever.',
)

sheet(
  'more',
  'Structs, pointers, errors and input',
  'errors fmt',
  [
    [
      'Struct',
      'type User struct { Name string; Age int }\nu := User{Name: "Mira", Age: 20}',
    ],
    ['Method that changes it', 'func (u *User) Birthday() { u.Age++ }'],
    ['Pointer', 'p := &n   // address\n*p = 5    // change n'],
    [
      'Errors',
      'return errors.New("empty")\nreturn fmt.Errorf("load: %w", err)\nif err != nil { return err }\nerrors.Is(err, target)',
    ],
    ['Read a word or number', 'var n int\nfmt.Scan(&n)'],
    [
      'Read lines',
      'sc := bufio.NewScanner(os.Stdin)\nfor sc.Scan() { line := sc.Text() }',
    ],
  ],
  'n := 1\np := &n\n*p = 5\nerr := fmt.Errorf("load: %w", errors.ErrUnsupported)\nfmt.Println(n, errors.Is(err, errors.ErrUnsupported))',
  '5 true',
  'Using a nil pointer panics. Check errors before using the other result.',
)

sheet(
  'flow',
  'Conditions, loops and functions',
  'fmt',
  [
    ['If with a setup step', 'if v, ok := m[k]; ok { }'],
    [
      'Switch (no break needed)',
      'switch {\ncase n < 0:\ncase n == 0, n == 1:\ndefault:\n}',
    ],
    [
      'All the loops',
      'for i := 0; i < n; i++ { }\nfor n > 0 { }   // while\nfor { break }   // forever',
    ],
    [
      'Several results',
      'func div(a, b int) (int, int) { return a / b, a % b }',
    ],
    [
      'Any number of arguments',
      'func sum(nums ...int) int\nsum(1, 2); sum(s...)',
    ],
    ['Closure', 'count := 0\ninc := func() { count++ }'],
    [
      'Run when the function ends',
      'defer f.Close()  // last deferred runs first',
    ],
  ],
  'n := 0\ninc := func() { n++ }\ninc()\ninc()\ndefer fmt.Print("!")\nfmt.Print(n)',
  '2!',
  'Deferred calls run when the function returns, not at the end of a loop turn.',
)

sheet(
  'interfaces',
  'Interfaces and generics',
  'fmt strings',
  [
    ['Define', 'type Shape interface { Area() float64 }'],
    ['Satisfy it', 'Just write the methods. There is no "implements" keyword.'],
    ['Any value', 'var x any = 5'],
    [
      'Get the type back',
      'n, ok := x.(int)\nswitch v := x.(type) {\ncase string:\n}',
    ],
    ['Custom printing', 'func (u User) String() string { return u.Name }'],
    ['Generic function', 'func First[T any](s []T) T { return s[0] }'],
    [
      'Limit the types',
      '[T comparable]  // == works\n[T cmp.Ordered] // < works',
    ],
  ],
  'var x any = "go"\nif s, ok := x.(string); ok {\n    fmt.Println(strings.ToUpper(s))\n}',
  'GO',
  'x.(int) without ok panics if x holds another type.',
)

sheet(
  'heap',
  'Heap, priority queue and linked list',
  'container/heap container/list fmt sort',
  [
    [
      'Make a min-heap',
      'type MinHeap struct{ sort.IntSlice }\nfunc (h *MinHeap) Push(x any) { h.IntSlice = append(h.IntSlice, x.(int)) }\nfunc (h *MinHeap) Pop() any {\n    n := len(h.IntSlice)\n    v := h.IntSlice[n-1]\n    h.IntSlice = h.IntSlice[:n-1]\n    return v\n}',
    ],
    [
      'Use it',
      'h := &MinHeap{[]int{5, 2, 8}}\nheap.Init(h)\nheap.Push(h, 3)\nv := heap.Pop(h).(int) // smallest',
    ],
    [
      'Max-heap',
      'Add a Less method that returns h.IntSlice[i] > h.IntSlice[j]',
    ],
    ['Peek at the smallest', 'h.IntSlice[0]'],
    [
      'Linked list',
      'l := list.New()\nl.PushBack(1); l.PushFront(0)\nfor e := l.Front(); e != nil; e = e.Next() { }',
    ],
  ],
  'h := &MinHeap{[]int{5, 2, 8}}\nheap.Init(h)\nheap.Push(h, 1)\nl := list.New()\nl.PushBack(2)\nfmt.Println(heap.Pop(h), h.IntSlice[0], l.Front().Value)',
  '1 2 2',
  'Call heap.Push and heap.Pop, not your own methods, or the order breaks.',
  'type MinHeap struct{ sort.IntSlice }\n\nfunc (h *MinHeap) Push(x any) { h.IntSlice = append(h.IntSlice, x.(int)) }\nfunc (h *MinHeap) Pop() any {\n    n := len(h.IntSlice)\n    v := h.IntSlice[n-1]\n    h.IntSlice = h.IntSlice[:n-1]\n    return v\n}',
)

sheet(
  'patterns',
  'Problem-solving patterns',
  'fmt',
  [
    [
      'Two pointers (sorted input)',
      'l, r := 0, len(s)-1\nfor l < r {\n    sum := s[l] + s[r]\n    if sum == t { break }\n    if sum < t { l++ } else { r-- }\n}',
    ],
    [
      'Sliding window (size k)',
      'sum := 0\nfor i, v := range s {\n    sum += v\n    if i >= k { sum -= s[i-k] }\n}',
    ],
    [
      'Seen before? (two sum)',
      'seen := map[int]int{}\nfor i, v := range s {\n    if j, ok := seen[t-v]; ok { return j, i }\n    seen[v] = i\n}',
    ],
    [
      'Binary search',
      'lo, hi := 0, len(s)\nfor lo < hi {\n    mid := lo + (hi-lo)/2\n    if s[mid] < t { lo = mid + 1 } else { hi = mid }\n}',
    ],
    [
      'Breadth-first search',
      'q := []int{start}\nseen := map[int]bool{start: true}\nfor len(q) > 0 {\n    n := q[0]\n    q = q[1:]\n    for _, x := range graph[n] {\n        if !seen[x] { seen[x] = true; q = append(q, x) }\n    }\n}',
    ],
    [
      'Depth-first search',
      'func dfs(n int) {\n    if seen[n] { return }\n    seen[n] = true\n    for _, x := range graph[n] { dfs(x) }\n}',
    ],
  ],
  's := []int{1, 3, 4, 7}\nl, r := 0, len(s)-1\nfor l < r && s[l]+s[r] != 7 {\n    if s[l]+s[r] < 7 {\n        l++\n    } else {\n        r--\n    }\n}\nfmt.Println(s[l], s[r])',
  '3 4',
  'Check the empty input and the one-item input before you trust a loop.',
)

sheet(
  'files',
  'Files, JSON, time and HTTP',
  'encoding/json fmt time',
  [
    [
      'Read / write a file',
      'data, err := os.ReadFile("a.txt")\nerr = os.WriteFile("a.txt", data, 0o644)',
    ],
    [
      'Struct to JSON and back',
      'type U struct { Name string `json:"name"` }\nb, err := json.Marshal(u)\nerr = json.Unmarshal(b, &u)',
    ],
    [
      'Time',
      'start := time.Now()\ntime.Since(start)\ntime.Sleep(100 * time.Millisecond)',
    ],
    [
      'Web request',
      'res, err := http.Get(url)\nif err != nil { return err }\ndefer res.Body.Close()',
    ],
    [
      'Small web server',
      'http.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {\n    fmt.Fprintln(w, "hi")\n})\nlog.Fatal(http.ListenAndServe(":8080", nil))',
    ],
  ],
  'b, _ := json.Marshal(map[string]int{"a": 1})\nfmt.Println(string(b), 2*time.Second)',
  '{"a":1} 2s',
  'JSON only sees exported fields, the ones that start with a capital letter.',
)

sheet(
  'testing',
  'Testing and go commands',
  'fmt',
  [
    [
      'Test file and function',
      '// add_test.go\nfunc TestAdd(t *testing.T) {\n    if got := Add(1, 2); got != 3 {\n        t.Errorf("got %d, want 3", got)\n    }\n}',
    ],
    [
      'Table test',
      'for _, tc := range []struct{ a, b, want int }{{1, 2, 3}} { }',
    ],
    [
      'Run tests',
      'go test -v ./...\ngo test -race ./...\ngo test -cover ./...',
    ],
    [
      'Start a project',
      'go mod init example.com/app\ngo get package\ngo mod tidy',
    ],
    ['Run, format, check', 'go run .\ngo build\ngo fmt ./...\ngo vet ./...'],
    ['Read docs', 'go doc strings.Split'],
  ],
  'for _, tc := range []struct{ a, b, want int }{{1, 2, 3}} {\n    fmt.Println(tc.a+tc.b == tc.want)\n}',
  'true',
  'Test files must end in _test.go.',
)

module.exports = sheets
