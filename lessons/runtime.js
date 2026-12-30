const lab = require('./lab')
module.exports = [
  lab({
    id: 'closedlab',
    title: 'Predict a closed channel panic',
    signature: 'func publish(v int) <-chan int',
    goal: 'Experiment. Type the example and select Run and Check. Then fix the order. Return a channel containing v exactly once, followed by closure.',
    concept:
      'Follow the send, close and receive operations in order. Predict which operation stops the program.',
    example:
      'func publish(v int) <-chan int { ch := make(chan int, 1); close(ch); ch <- v; return ch }',
    experiment: {
      pattern: /panic: send on closed channel/,
      repair:
        'Closing announces there are no more sends. Buffer the value before closing and let the reader drain it.',
    },
    hints: [
      'When does the producer finish writing?',
      'Use a capacity of one. Send before close.',
    ],
    imports: ['time'],
    test: 'ch := publish(8)\nselect {\ncase v, ok := <-ch:\n\tif !ok || v != 8 {\n\t\tt.Fatal("Deliver 8 first")\n\t}\ncase <-time.After(time.Second):\n\tt.Fatal("No value")\n}\nselect {\ncase _, ok := <-ch:\n\tif ok {\n\t\tt.Fatal("Only one value")\n\t}\ncase <-time.After(time.Second):\n\tt.Fatal("Close after sending")\n}',
    repair:
      'package main\n\nfunc publish(v int) <-chan int { ch := make(chan int, 1); ch <- v; close(ch); return ch }\n',
  }),
  lab({
    id: 'schedule',
    title: 'Bound CPU parallelism',
    signature: 'func workers(jobs int) int',
    goal: 'For positive jobs cap CPU workers at the current runtime.GOMAXPROCS(0). Return zero otherwise. Do not change the setting.',
    concept:
      'Goroutines share runtime scheduling resources. The current parallelism setting can differ from CPU count. I/O concurrency needs a different policy.',
    example: 'limit := runtime.GOMAXPROCS(0)',
    hints: [
      'How many workers could actually receive work?',
      'Clamp jobs between zero and the current limit.',
    ],
    imports: ['runtime'],
    test: 'old := runtime.GOMAXPROCS(2)\ndefer runtime.GOMAXPROCS(old)\nif workers(-1) != 0 || workers(1) != 1 || workers(99) != 2 || runtime.GOMAXPROCS(0) != 2 {\n\tt.Fatal("Use the current parallelism limit without changing it")\n}',
    repair:
      'package main\n\nimport "runtime"\n\nfunc workers(jobs int) int { return max(0, min(jobs, runtime.GOMAXPROCS(0))) }\n',
  }),
  lab({
    id: 'retain',
    title: 'Release a large backing array',
    signature: 'func prefix(data []byte, n int) []byte',
    goal: 'Copy at most n bytes into an independent slice with capacity equal to its length. Treat negative n as zero.',
    concept:
      'A tiny subslice may keep a large allocation reachable. Limiting capacity alone does not release that allocation.',
    example: 'dst := make([]byte, size)',
    hints: [
      'Does a full slice expression copy bytes?',
      'Clamp n before allocating and copying.',
    ],
    imports: ['bytes'],
    test: 'src := []byte("abcdef")\nv := prefix(src, 2)\nsrc[0] = 0\nif string(v) != "ab" || cap(v) != 2 || len(prefix(nil, -1)) != 0 || !bytes.Equal(prefix(src, 10), src) {\n\tt.Fatal("Check ownership, capacity and both boundaries")\n}',
    repair:
      'package main\n\nfunc prefix(data []byte, n int) []byte {\n\tdst := make([]byte, max(0, min(n, len(data))))\n\tcopy(dst, data)\n\treturn dst\n}\n',
  }),
  lab({
    id: 'escape',
    title: 'Escape analysis and pointer ownership',
    signature: 'func pointers(nums []int) []*int',
    goal: 'Return distinct pointers to copies of each value. Mutating one must not change the input or other results. Inspect compiler decisions with go test -gcflags=-m=2.',
    concept:
      'Go keeps an addressable value alive when it escapes its scope. Compiler diagnostics reveal placement for a specific build.',
    example: 'v := 4; p := &v',
    hints: [
      'Does taking &nums[i] share storage?',
      'Copy each value inside the loop before taking its address.',
    ],
    test: 'a := []int{5, 6}\np := pointers(a)\nif len(p) != 2 || *p[0] != 5 || *p[1] != 6 {\n\tt.Fatal("Preserve values")\n}\n*p[0] = 0\nif a[0] != 5 || *p[1] != 6 {\n\tt.Fatal("Return independent pointers")\n}',
    repair:
      'package main\n\nfunc pointers(nums []int) []*int {\n\tout := make([]*int, len(nums))\n\tfor i, n := range nums {\n\t\tv := n\n\t\tout[i] = &v\n\t}\n\treturn out\n}\n',
  }),
  lab({
    id: 'collect',
    title: 'Drop references before shrinking',
    signature: 'func truncate(items []*int, n int) []*int',
    goal: 'Keep the first n elements in place. Clamp n to the valid range and clear removed slots in the original slice.',
    concept:
      'The garbage collector tracks reachable objects. Shortening a slice can leave pointers in its backing array.',
    example: 'clear(values[start:])',
    hints: [
      'What can the original slice still reach?',
      'Clear the removed tail before returning a shorter slice.',
    ],
    test: 'a, b := 1, 2\ns := []*int{&a, &b}\nv := truncate(s, 1)\nif len(v) != 1 || v[0] != &a || s[1] != nil || &v[0] != &s[0] {\n\tt.Fatal("Retain the prefix and clear the tail in place")\n}\nif len(truncate(v, 9)) != 1 || len(truncate(v, -1)) != 0 || s[0] != nil {\n\tt.Fatal("Handle both limits")\n}',
    repair:
      'package main\n\nfunc truncate(items []*int, n int) []*int {\n\tn = max(0, min(n, len(items)))\n\tclear(items[n:])\n\treturn items[:n]\n}\n',
  }),
  lab({
    id: 'allocations',
    title: 'Benchmark a hot path',
    signature: 'func appendID(dst []byte, id int64) []byte',
    goal: 'Append the decimal ID to dst. Reuse spare capacity. Run the generated benchmarks, fuzz test and profiles from LAB.md.',
    concept:
      'Measure allocations and CPU before optimizing. A benchmark comparison needs equivalent output and repeated samples.',
    example: 'strconv.AppendInt(buf, n, 10)',
    hints: [
      'Can the formatted digits go directly into the destination?',
      'Use strconv.AppendInt with base 10.',
    ],
    test: 'b := make([]byte, 1, 32)\nb[0] = 35\ngot := appendID(b, -42)\nif string(got) != "#-42" || &got[0] != &b[0] || string(appendID(nil, 0)) != "0" {\n\tt.Fatal("Append signed decimal digits and reuse available capacity")\n}',
    repair:
      'package main\n\nimport "strconv"\n\nfunc appendID(dst []byte, id int64) []byte { return strconv.AppendInt(dst, id, 10) }\n',
  }),
]
