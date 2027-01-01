// Common interview questions with hidden solutions. Tests run every solution.
const questions = []
function ask(id, title, task, hint, imports, code, output) {
  const header = imports
    .split(' ')
    .map((p) => `import "${p}"`)
    .join('\n')
  const program = `package main\n\n${header}\n\n${code}\n`
  questions.push({ id: 'iv-' + id, title, task, hint, program, output })
}

ask(
  'evenodd',
  'Even and odd with goroutines',
  'Take some numbers and split them into an even list and an odd list, using goroutines and channels.',
  'One producer, two channels, one collector each. Who closes each channel?',
  'fmt sync',
  `func main() {
    nums := []int{7, 2, 9, 4, 6, 1} // try rand.Perm(10)
    evenCh, oddCh := make(chan int), make(chan int)
    var evens, odds []int
    var wg sync.WaitGroup
    collect := func(ch <-chan int, out *[]int) {
        defer wg.Done()
        for n := range ch {
            *out = append(*out, n)
        }
    }
    wg.Add(2)
    go collect(evenCh, &evens)
    go collect(oddCh, &odds)
    for _, n := range nums {
        if n%2 == 0 {
            evenCh <- n
        } else {
            oddCh <- n
        }
    }
    close(evenCh)
    close(oddCh)
    wg.Wait()
    fmt.Println(evens, odds)
}`,
  '[2 4 6] [7 9 1]',
)

ask(
  'pingpong',
  'Print in turns',
  'Two goroutines print 1 to 6, one taking odd numbers and one even, in order.',
  'Pass a turn back and forth on two unbuffered channels.',
  'fmt',
  `func main() {
    odd, even, done := make(chan int), make(chan int), make(chan bool)
    go func() {
        for n := range odd {
            fmt.Print(n)
            even <- n + 1
        }
        close(even)
    }()
    go func() {
        for n := range even {
            fmt.Print(n)
            if n == 6 {
                close(odd)
            } else {
                odd <- n + 1
            }
        }
        done <- true
    }()
    odd <- 1
    <-done
}`,
  '123456',
)

ask(
  'workers',
  'Worker pool',
  'Square the numbers 1 to 5 with 3 workers and print the total.',
  'A jobs channel and a results channel. Close results after all workers finish.',
  'fmt sync',
  `func main() {
    jobs, results := make(chan int), make(chan int)
    var wg sync.WaitGroup
    for range 3 {
        wg.Add(1)
        go func() {
            defer wg.Done()
            for n := range jobs {
                results <- n * n
            }
        }()
    }
    go func() {
        for i := 1; i <= 5; i++ {
            jobs <- i
        }
        close(jobs)
    }()
    go func() { wg.Wait(); close(results) }()
    total := 0
    for r := range results {
        total += r
    }
    fmt.Println(total)
}`,
  '55',
)

ask(
  'counter',
  'Safe counter',
  'Increment one counter from 100 goroutines without a data race.',
  'Guard the update with a mutex.',
  'fmt sync',
  `func main() {
    var mu sync.Mutex
    var wg sync.WaitGroup
    n := 0
    for range 100 {
        wg.Add(1)
        go func() {
            defer wg.Done()
            mu.Lock()
            defer mu.Unlock()
            n++
        }()
    }
    wg.Wait()
    fmt.Println(n)
}`,
  '100',
)

ask(
  'timeout',
  'Give up after a timeout',
  'Wait for a slow result, but stop after 10 milliseconds.',
  'select with time.After. A buffered channel stops the sender leaking.',
  'fmt time',
  `func main() {
    ch := make(chan int, 1)
    go func() {
        time.Sleep(200 * time.Millisecond)
        ch <- 1
    }()
    select {
    case v := <-ch:
        fmt.Println(v)
    case <-time.After(10 * time.Millisecond):
        fmt.Println("timeout")
    }
}`,
  'timeout',
)

ask(
  'reverse',
  'Reverse a string',
  'Reverse a string that may contain non-English characters.',
  'Convert to runes, then swap from both ends.',
  'fmt',
  `func main() {
    r := []rune("héllo")
    for i, j := 0, len(r)-1; i < j; i, j = i+1, j-1 {
        r[i], r[j] = r[j], r[i]
    }
    fmt.Println(string(r))
}`,
  'olléh',
)

ask(
  'palindrome',
  'Palindrome check',
  'Is the word the same both ways?',
  'Two pointers moving inward.',
  'fmt',
  `func isPal(s string) bool {
    r := []rune(s)
    for i, j := 0, len(r)-1; i < j; i, j = i+1, j-1 {
        if r[i] != r[j] {
            return false
        }
    }
    return true
}

func main() { fmt.Println(isPal("level"), isPal("go")) }`,
  'true false',
)

ask(
  'anagram',
  'Anagram check',
  'Do two words use the same letters the same number of times?',
  'Count up for one word and down for the other.',
  'fmt',
  `func anagram(a, b string) bool {
    count := map[rune]int{}
    for _, r := range a {
        count[r]++
    }
    for _, r := range b {
        count[r]--
    }
    for _, n := range count {
        if n != 0 {
            return false
        }
    }
    return true
}

func main() { fmt.Println(anagram("listen", "silent"), anagram("go", "got")) }`,
  'true false',
)

ask(
  'unique',
  'First non-repeating character',
  'Find the first character that appears only once.',
  'Count first, then scan the string again.',
  'fmt',
  `func main() {
    s := "swiss"
    count := map[rune]int{}
    for _, r := range s {
        count[r]++
    }
    for _, r := range s {
        if count[r] == 1 {
            fmt.Println(string(r))
            return
        }
    }
    fmt.Println("none")
}`,
  'w',
)

ask(
  'second',
  'Second largest',
  'Find the second largest distinct number in one pass.',
  'Keep the best two. Say what happens if there is no second.',
  'fmt math',
  `func main() {
    first, second := math.MinInt, math.MinInt
    for _, n := range []int{4, 9, 9, 7, 1} {
        if n > first {
            first, second = n, first
        } else if n < first && n > second {
            second = n
        }
    }
    fmt.Println(second) // MinInt means none
}`,
  '7',
)

ask(
  'missing',
  'Missing number',
  'The numbers 0 to n are given with one missing. Find it without extra memory.',
  'XOR cancels pairs.',
  'fmt',
  `func main() {
    nums := []int{3, 0, 1}
    x := len(nums)
    for i, n := range nums {
        x ^= i ^ n
    }
    fmt.Println(x)
}`,
  '2',
)

ask(
  'brackets',
  'Balanced brackets',
  'Check that every bracket closes in the right order.',
  'Use a slice as a stack.',
  'fmt',
  `func valid(s string) bool {
    pair := map[rune]rune{')': '(', ']': '[', '}': '{'}
    var st []rune
    for _, r := range s {
        if open, ok := pair[r]; ok {
            if len(st) == 0 || st[len(st)-1] != open {
                return false
            }
            st = st[:len(st)-1]
        } else {
            st = append(st, r)
        }
    }
    return len(st) == 0
}

func main() { fmt.Println(valid("{[()]}"), valid("(]")) }`,
  'true false',
)

ask(
  'fibonacci',
  'Fibonacci from a channel',
  'Generate the first 8 Fibonacci numbers in a goroutine.',
  'Send in a loop, then close.',
  'fmt',
  `func main() {
    ch := make(chan int)
    go func() {
        a, b := 0, 1
        for range 8 {
            ch <- a
            a, b = b, a+b
        }
        close(ch)
    }()
    for n := range ch {
        fmt.Print(n, " ")
    }
}`,
  '0 1 1 2 3 5 8 13',
)

ask(
  'merge',
  'Merge two sorted lists',
  'Merge two sorted slices without sorting again.',
  'Take the smaller front item each time.',
  'fmt',
  `func main() {
    a, b := []int{1, 4, 6}, []int{2, 3, 7}
    var out []int
    for len(a) > 0 && len(b) > 0 {
        if a[0] <= b[0] {
            out, a = append(out, a[0]), a[1:]
        } else {
            out, b = append(out, b[0]), b[1:]
        }
    }
    out = append(append(out, a...), b...)
    fmt.Println(out)
}`,
  '[1 2 3 4 6 7]',
)

ask(
  'lru',
  'LRU cache',
  'Keep at most 2 keys. Drop the least recently used one.',
  'A slice of keys in use order is enough to start. Then mention container/list for O(1).',
  'fmt slices',
  `var data = map[string]int{}
var order []string

func touch(k string) {
    if i := slices.Index(order, k); i >= 0 {
        order = slices.Delete(order, i, i+1)
    }
    order = append(order, k)
}

func put(k string, v int) {
    data[k] = v
    touch(k)
    if len(order) > 2 {
        delete(data, order[0])
        order = order[1:]
    }
}

func main() {
    put("a", 1)
    put("b", 2)
    touch("a")
    put("c", 3)
    fmt.Println(order)
}`,
  '[a c]',
)

ask(
  'limiter',
  'Rate limiter',
  'Allow a burst of 3 requests, then reject.',
  'A buffered channel can hold tokens.',
  'fmt',
  `func main() {
    tokens := make(chan struct{}, 3)
    for range 3 {
        tokens <- struct{}{}
    }
    for range 5 {
        select {
        case <-tokens:
            fmt.Print("ok ")
        default:
            fmt.Print("no ")
        }
    }
}`,
  'ok ok ok no no',
)

ask(
  'producer',
  'Producer and consumer',
  'One goroutine produces 1 to 10, another adds them up.',
  'Only the producer closes the channel.',
  'fmt',
  `func main() {
    ch, done := make(chan int, 3), make(chan int)
    go func() {
        defer close(ch)
        for i := 1; i <= 10; i++ {
            ch <- i
        }
    }()
    go func() {
        sum := 0
        for n := range ch {
            sum += n
        }
        done <- sum
    }()
    fmt.Println(<-done)
}`,
  '55',
)

ask(
  'cancel',
  'Stop a goroutine',
  'Read 3 numbers from an endless generator, then stop it.',
  'context.WithCancel, and select on ctx.Done().',
  'context fmt',
  `func main() {
    ctx, cancel := context.WithCancel(context.Background())
    ch, done := make(chan int), make(chan struct{})
    go func() {
        defer close(done)
        for i := 1; ; i++ {
            select {
            case ch <- i:
            case <-ctx.Done():
                return
            }
        }
    }()
    for range 3 {
        fmt.Print(<-ch)
    }
    cancel()
    <-done
}`,
  '123',
)

ask(
  'anagrams',
  'Group anagrams',
  'Put words made of the same letters together.',
  'Sorted letters make a map key.',
  'fmt slices',
  `func main() {
    groups := map[string][]string{}
    for _, w := range []string{"eat", "tea", "tan", "ate", "nat"} {
        r := []rune(w)
        slices.Sort(r)
        groups[string(r)] = append(groups[string(r)], w)
    }
    fmt.Println(groups)
}`,
  'map[aet:[eat tea ate] ant:[tan nat]]',
)

const levels = {
  easy: 'evenodd counter reverse palindrome anagram unique second producer',
  medium:
    'pingpong workers timeout missing brackets fibonacci merge limiter cancel anagrams',
  hard: 'lru',
}
for (const [level, ids] of Object.entries(levels))
  for (const q of questions)
    if (ids.split(' ').includes(q.id.slice(3))) q.level = level

module.exports = questions
