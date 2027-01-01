// Broken programs to repair. Tests check that each one fails and each fix works.
const bugs = []
function bug(id, title, task, hint, imports, broken, find, replace, output) {
  const header = imports
    .split(' ')
    .map((p) => `import "${p}"`)
    .join('\n')
  const starter = `package main\n\n${header}\n\n${broken}\n`
  const program = starter.replace(find, replace)
  bugs.push({ id: 'bug-' + id, title, task, hint, starter, program, output })
}

bug(
  'nilmap',
  'The map that panics',
  'This should print map[go:1]. Why does it panic?',
  'Was the map created?',
  'fmt',
  `func main() {
    var m map[string]int
    m["go"]++
    fmt.Println(m)
}`,
  'var m map[string]int',
  'm := map[string]int{}',
  'map[go:1]',
)

bug(
  'deadlock',
  'The send that never returns',
  'This should print 7. Why does it deadlock?',
  'Who is receiving at the moment of the send?',
  'fmt',
  `func main() {
    ch := make(chan int)
    ch <- 7
    fmt.Println(<-ch)
}`,
  'make(chan int)',
  'make(chan int, 1)',
  '7',
)

bug(
  'noclose',
  'The loop that waits forever',
  'This should print 3. Why does it never finish?',
  'How does range know the channel is done?',
  'fmt',
  `func main() {
    ch := make(chan int)
    go func() {
        ch <- 1
        ch <- 2
    }()
    sum := 0
    for n := range ch {
        sum += n
    }
    fmt.Println(sum)
}`,
  'ch <- 2\n',
  'ch <- 2\n        close(ch)\n',
  '3',
)

bug(
  'shared',
  'The slice that changed by itself',
  'The first line should stay [1 2 3].',
  'Do a and b share storage?',
  'fmt slices',
  `func main() {
    a := []int{1, 2, 3}
    b := a[:2]
    b = append(b, 99)
    fmt.Println(a, slices.Max(b))
}`,
  'b := a[:2]',
  'b := slices.Clone(a[:2])',
  '[1 2 3] 99',
)

bug(
  'waitgroup',
  'The copied WaitGroup',
  'This should print done. Why does it deadlock?',
  'Is work using the same WaitGroup as main?',
  'fmt sync',
  `func work(wg sync.WaitGroup) { wg.Done() }

func main() {
    var wg sync.WaitGroup
    wg.Add(1)
    work(wg)
    wg.Wait()
    fmt.Println("done")
}`,
  'func work(wg sync.WaitGroup) { wg.Done() }\n\nfunc main() {\n    var wg sync.WaitGroup\n    wg.Add(1)\n    work(wg)',
  'func work(wg *sync.WaitGroup) { wg.Done() }\n\nfunc main() {\n    var wg sync.WaitGroup\n    wg.Add(1)\n    work(&wg)',
  'done',
)

bug(
  'typednil',
  'The nil that is not nil',
  'This should print true.',
  'An interface holds a type and a value.',
  'fmt',
  `type E struct{}

func (*E) Error() string { return "bad" }

func run() error {
    var e *E
    return e
}

func main() { fmt.Println(run() == nil) }`,
  'var e *E\n    return e',
  'return nil',
  'true',
)

module.exports = bugs
