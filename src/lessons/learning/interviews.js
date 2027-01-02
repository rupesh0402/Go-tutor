// Timed rounds are separate from the numbered course and its mastery scores.
const drill = require('../help/drill')
const rounds = [
  {
    id: 'nearby',
    difficulty: 'Easy',
    title: 'Repeat alerts',
    minutes: 15,
    signature: 'func nearby(ids []int, gap int) int',
    goal: 'Return the first index j where ids[j] appeared at an earlier index i with j-i <= gap. Return -1 if none or gap <= 0. Leave ids unchanged. Aim for linear time.',
    example: 'nearby([]int{2, 7, 2}, 2) → 2',
    rule: 'The most recent occurrence is the closest possible earlier match. Check it before recording this index.',
    edge: 'Try [3, 4, 3, 3] with gap 1. Why is the answer 3 rather than 2?',
    cost: 'A last-seen map takes expected O(n) time and O(distinct IDs) space.',
    trade:
      'A sliding set can cap memory at O(gap). Which ID leaves the window after each step?',
    hints: [
      'Which occurrence minimizes the distance?',
      'Test the previous index before overwriting it.',
    ],
    test: `for _, c := range []struct{ a []int; gap,want int }{
      {nil,3,-1},{[]int{1},5,-1},{[]int{3,4,3,3},1,3},{[]int{5,5},0,-1},{[]int{0,0},-2,-1},
      {[]int{-2,0,-2,0},2,2},{[]int{1,2,3,1},2,-1},{[]int{0,0,0},1,1},
    } {
      a:=append([]int(nil),c.a...)
      if got:=nearby(a,c.gap);got!=c.want || !slices.Equal(a,c.a){t.Fatalf("nearby(%v, %d) got %d, want %d. Preserve the input.",c.a,c.gap,got,c.want)}
    }`,
    answer: `
    last := map[int]int{}
    for j, id := range ids {
        if i, ok := last[id]; ok && j-i <= gap {
            return j
        }
        last[id] = j
    }
    return -1`,
    alternative: `
    if gap <= 0 {
        return -1
    }
    seen := map[int]bool{}
    for j, v := range ids {
        if seen[v] {
            return j
        }
        seen[v] = true
        if j >= gap {
            delete(seen, ids[j-gap])
        }
    }
    return -1`,
    wrong: 'return -1',
  },
  {
    id: 'warmer',
    difficulty: 'Medium',
    title: 'Next higher reading',
    minutes: 20,
    signature: 'func warmer(values []int) []int',
    goal: 'For each sensor reading return the number of steps to the next strictly greater reading. Use zero when none follows. Keep the input unchanged. Aim for linear time.',
    example: 'warmer([]int{2, 2, 5, 1}) → [2 1 0 0]',
    rule: 'Keep unresolved indices in a stack. A greater reading resolves every smaller reading on top for the first time.',
    edge: 'Why must equal readings wait? Trace [4, 4, 1, 5] and a decreasing sequence.',
    cost: 'Each index enters and leaves at most once. Total O(n) time and O(n) auxiliary space.',
    trade:
      'Scanning forward from each index saves stack space but takes quadratic time on decreasing input.',
    hints: [
      'Which readings are waiting for an answer?',
      'Keep their indices. Pop only strictly smaller readings.',
    ],
    test: `for _,c:=range []struct{a,want []int}{
      {nil,nil},{[]int{7},[]int{0}},{[]int{4,4,1,5},[]int{3,2,1,0}},
      {[]int{9,8,7},[]int{0,0,0}},{[]int{-1,0,-3,0,2},[]int{1,3,1,1,0}},
      {[]int{3,1,2,2,4,3},[]int{4,1,2,1,0,0}},
    } {
      a:=append([]int(nil),c.a...)
      if got:=warmer(a);!slices.Equal(got,c.want)|| !slices.Equal(a,c.a){t.Fatalf("warmer(%v) got %v, want %v. Preserve the input.",c.a,got,c.want)}
    }`,
    answer: `
    out := make([]int, len(values))
    var waiting []int
    for i, v := range values {
        for len(waiting) > 0 && values[waiting[len(waiting)-1]] < v {
            j := waiting[len(waiting)-1]
            out[j] = i - j
            waiting = waiting[:len(waiting)-1]
        }
        waiting = append(waiting, i)
    }
    return out`,
    alternative: `
    out := make([]int, len(values))
    var stack []int
    for i := len(values) - 1; i >= 0; i-- {
        for len(stack) > 0 && values[stack[len(stack)-1]] <= values[i] {
            stack = stack[:len(stack)-1]
        }
        if len(stack) > 0 {
            out[i] = stack[len(stack)-1] - i
        }
        stack = append(stack, i)
    }
    return out`,
    wrong: 'return make([]int,len(values))',
  },
  {
    id: 'burst',
    difficulty: 'Hard',
    title: 'Shortest traffic burst',
    minutes: 30,
    signature: 'func burst(deltas []int, limit int) int',
    goal: 'Return the length of the shortest nonempty contiguous interval whose sum is at least limit, or -1. Deltas can be negative. The limit is positive and all sums and differences fit in int. Preserve the input. Aim for linear time.',
    example: 'burst([]int{2, -1, 2}, 3) → 3',
    rule: 'Use increasing prefix sums in a deque. A later prefix with a lower or equal sum dominates an earlier one. Remove qualifying starts after measuring their shortest interval.',
    edge: 'Trace [1, -1, 5] at limit 5. Why can a positive-only sliding window miss the final single value?',
    cost: 'Each index is appended once and removed at most once. Time O(n), extra space O(n).',
    trade:
      'A nested scan is easier to check on small inputs. Compare its O(n²) worst case with maintaining the deque.',
    hints: [
      'Can two prefix sums describe a candidate interval?',
      'Remove dominated starts from the back and satisfied starts from the front.',
    ],
    test: `for _,c:=range []struct{a []int;k,want int}{
      {nil,1,-1},{[]int{-3,-2},1,-1},{[]int{1,-1,5},5,1},{[]int{2,-1,2},3,3},
      {[]int{8,-4,4,3,9},14,3},{[]int{1,2,3,4},7,2},{[]int{5},6,-1},{[]int{0,0,3,0},3,1},
    } {
      a:=append([]int(nil),c.a...)
      if got:=burst(a,c.k);got!=c.want || !slices.Equal(a,c.a){t.Fatalf("burst(%v, %d) got %d, want %d. Preserve the input.",c.a,c.k,got,c.want)}
    }`,
    answer: `
    p := make([]int, len(deltas)+1)
    for i, v := range deltas {
        p[i+1] = p[i] + v
    }
    best := len(p)
    var q []int
    for i, s := range p {
        for len(q) > 0 && s-p[q[0]] >= limit {
            best = min(best, i-q[0])
            q = q[1:]
        }
        for len(q) > 0 && p[q[len(q)-1]] >= s {
            q = q[:len(q)-1]
        }
        q = append(q, i)
    }
    if best == len(p) {
        return -1
    }
    return best`,
    alternative: `
    type start struct{ i, sum int }
    q := []start{{0, 0}}
    total, best := 0, -1
    for j, v := range deltas {
        total += v
        for len(q) > 0 && total-q[0].sum >= limit {
            length := j + 1 - q[0].i
            if best < 0 || length < best {
                best = length
            }
            q = q[1:]
        }
        for len(q) > 0 && q[len(q)-1].sum >= total {
            q = q[:len(q)-1]
        }
        q = append(q, start{j + 1, total})
    }
    return best`,
    wrong: 'return len(deltas)',
  },
  {
    id: 'checkpoint',
    difficulty: 'Easy',
    title: 'Replay from a timestamp',
    minutes: 12,
    signature: 'func checkpoint(times []int, start int) int',
    goal: 'Given sorted, nondecreasing timestamps, return the first index with a value at least start. Return len(times) when none qualifies. Preserve the input. Aim for logarithmic time.',
    example: 'checkpoint([]int{1, 4, 4, 8}, 4) → 1',
    rule: 'Keep the first possible answer between low and high inclusive. An equal timestamp is a candidate. Keep its index while searching left.',
    edge: 'Try an empty log and a log where every timestamp equals start. What happens when start is later than the last entry?',
    cost: 'Halving the search interval takes O(log n) time and O(1) extra space.',
    trade:
      'A linear scan is simpler for a tiny log. For many queries on an ordered log, binary search avoids reading every entry.',
    hints: [
      'Which half can you exclude?',
      'Keep equality on the candidate side.',
    ],
    test: `for _,times:=range [][]int{nil,{1},{4,4,4},{-8,-5,0,0,8,10},{1,4,4,8}}{
      for start:=-10;start<=12;start++{
        want:=0
        for want<len(times) && times[want]<start{want++}
        a:=slices.Clone(times)
        if got:=checkpoint(a,start);got!=want || !slices.Equal(a,times){t.Fatalf("checkpoint(%v, %d) got %d, want %d. Preserve the input.",times,start,got,want)}
      }
    }`,
    answer: `
    low, high := 0, len(times)
    for low < high {
        mid := low + (high-low)/2
        if times[mid] < start {
            low = mid + 1
        } else {
            high = mid
        }
    }
    return low`,
    alternative: `
    for i, v := range times {
        if v >= start {
            return i
        }
    }
    return len(times)`,
    wrong: 'return len(times)',
  },
  {
    id: 'span',
    difficulty: 'Medium',
    title: 'Distinct text span',
    minutes: 20,
    imports: [],
    signature: 'func span(text string) int',
    goal: 'Return the length in runes of the longest contiguous substring with no repeated rune. The input is valid UTF-8. Use exact, case-sensitive rune equality. Aim for linear time.',
    example: 'span("界ab界c") → 4',
    rule: 'Track the left boundary in rune positions. A repeat can advance that boundary but must never move it backward.',
    edge: 'Trace abba. Does the second a still overlap the active window? Try a rune that uses several bytes.',
    cost: 'With a last-position map the expected time is O(n) and storage is O(distinct runes).',
    trade:
      'A rune slice simplifies indexing but stores the whole input. A separate rune counter avoids that copy.',
    hints: [
      'What does range return for the index of a rune?',
      'Remember the next legal start for each rune.',
    ],
    test: `for _,c:=range []struct{s string;want int}{
      {"",0},{"a",1},{"Aa",2},{"abba",2},{"aaaa",1},{"pwwkew",3},{"界ab界c",4},{"🙂🙂x",2},{"éaé中",3},{"tmmzuxt",5},{"a b a",3},
    }{if got:=span(c.s);got!=c.want{t.Fatalf("span(%q) got %d, want %d",c.s,got,c.want)}}`,
    answer: `
    next := map[rune]int{}
    left, pos, best := 0, 0, 0
    for _, r := range text {
        left = max(left, next[r])
        pos++
        next[r] = pos
        best = max(best, pos-left)
    }
    return best`,
    alternative: `
    a := []rune(text)
    seen := map[rune]bool{}
    left, best := 0, 0
    for i, r := range a {
        for seen[r] {
            delete(seen, a[left])
            left++
        }
        seen[r] = true
        best = max(best, i-left+1)
    }
    return best`,
    wrong: 'return len(text)',
  },
  {
    id: 'deploy',
    difficulty: 'Hard',
    title: 'Deployment dependencies',
    minutes: 30,
    signature: 'func deploy(n int, edges [][2]int) bool',
    goal: 'Services are numbered 0 through n-1. Each pair {a,b} means deploy a before b. Return whether all services can be deployed. Repeated edges are allowed. All IDs are valid, n is nonnegative. Preserve edges.',
    example: 'deploy(2, [][2]int{{0,1},{1,0}}) → false',
    rule: 'Repeatedly remove services with no unmet prerequisites. If any remain after the queue empties, a cycle is blocking progress.',
    edge: 'Check a self-dependency and a disconnected cycle. A repeated edge must be counted and removed consistently.',
    cost: 'Both a prerequisite queue and depth-first cycle detection take O(n + edges) time and space with adjacency lists.',
    trade:
      'A queue can produce a deployment order. A depth-first search can identify a specific cycle using the active path.',
    hints: [
      'Which services can deploy first?',
      'Count how many services become available.',
    ],
    test: `for _,c:=range []struct{n int;edges [][2]int;want bool}{
      {0,nil,true},{3,nil,true},{1,[][2]int{{0,0}},false},
      {3,[][2]int{{2,0},{2,0},{0,1}},true},
      {4,[][2]int{{0,1},{0,2},{1,3},{2,3}},true},
      {5,[][2]int{{0,1},{2,3},{3,4},{4,2}},false},
      {3,[][2]int{{2,0},{0,1},{1,2}},false},
    }{
      e:=slices.Clone(c.edges)
      if got:=deploy(c.n,e);got!=c.want || !slices.Equal(e,c.edges){t.Fatalf("deploy(%d, %v) got %t, want %t. Preserve the input.",c.n,c.edges,got,c.want)}
    }`,
    answer: `
    out := make([][]int, n)
    need := make([]int, n)
    for _, e := range edges {
        out[e[0]] = append(out[e[0]], e[1])
        need[e[1]]++
    }
    var ready []int
    for i, k := range need {
        if k == 0 {
            ready = append(ready, i)
        }
    }
    for i := 0; i < len(ready); i++ {
        for _, v := range out[ready[i]] {
            need[v]--
            if need[v] == 0 {
                ready = append(ready, v)
            }
        }
    }
    return len(ready) == n`,
    alternative: `
    out := make([][]int, n)
    for _, e := range edges {
        out[e[0]] = append(out[e[0]], e[1])
    }
    state := make([]int, n)
    var visit func(int) bool
    visit = func(v int) bool {
        if state[v] != 0 {
            return state[v] == 2
        }
        state[v] = 1
        for _, u := range out[v] {
            if !visit(u) {
                return false
            }
        }
        state[v] = 2
        return true
    }
    for i := range state {
        if !visit(i) {
            return false
        }
    }
    return true`,
    wrong: 'return true',
  },
].map((r) => ({
  ...r,
  ...drill(
    r.id,
    r.title,
    r.signature,
    r.goal,
    r.rule,
    r.example,
    ...r.hints,
    r.test,
    r.imports || ['slices'],
  ),
  name: 'Interview · ' + r.title,
  task: r.signature + ' · ' + r.goal + '\n' + r.example,
  track: 'interviews',
}))

const lookup = (id) => rounds.find((r) => r.id === id)
function options(results = {}) {
  return rounds
    .map((r) => {
      const last = results[r.id]
      return {
        label: r.title,
        id: r.id,
        description:
          r.difficulty +
          ' · ' +
          r.minutes +
          ' min · ' +
          (!last
            ? 'New'
            : !last.passed
              ? 'Unfinished'
              : last.late
                ? 'Passed after time'
                : 'Passed on time'),
        detail: last
          ? 'Attempts · ' + last.attempts + '   On time · ' + last.onTime
          : 'Fresh problem · no hints during the round',
      }
    })
    .sort(
      (a, b) => (results[a.id]?.attempts || 0) - (results[b.id]?.attempts || 0),
    )
}
function result(previous, run, passed, now) {
  const late = now >= run.deadline
  return {
    attempts: (previous?.attempts || 0) + 1,
    onTime: (previous?.onTime || 0) + Number(passed && !late),
    seconds: Math.max(0, Math.floor((now - run.started) / 1000)),
    runs: run.runs || 0,
    passed,
    late,
  }
}
function debrief(r, last) {
  return [
    (last.passed ? 'Checks passed' : 'Ended without submission') +
      (last.late ? ' after time' : ' within time') +
      ' · ' +
      Math.floor(last.seconds / 60) +
      'm ' +
      (last.seconds % 60) +
      's · ' +
      last.runs +
      ' runs',
    'Correctness — ' + r.rule,
    'Edge cases — ' + r.edge,
    'Complexity — ' + r.cost,
    'Trade-off — ' + r.trade,
  ].join('\n\n')
}
module.exports = { rounds, lookup, options, result, debrief }
