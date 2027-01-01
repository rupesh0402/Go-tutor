// Quick-reference pages. Rows are [question, code]. Tests run every demo with Go.
const sheets = []
function sheet(id, title, imports, rows, demo, output, trap) {
  const program = [
    'package main',
    imports
      .split(' ')
      .map((p) => `import "${p}"`)
      .join('\n'),
    'func main() {\n' + demo.replace(/^/gm, '    ') + '\n}',
  ].join('\n\n')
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

module.exports = sheets
