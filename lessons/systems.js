const lab = require('./lab')
module.exports = [
  lab({
    id: 'sqlquery',
    title: 'Bind parameters in a SQL report',
    signature: 'func report(team string) (string, []any)',
    goal: 'Return the query from the example with SUM(amount) instead of COUNT(*). Bind the team separately. Try the SQLite lab in LAB.md.',
    concept:
      'A bound value stays data even when it contains a quote. Aggregate by owner, then use an explicit tie breaker.',
    example:
      'SELECT owner, COUNT(*) AS total FROM sales WHERE team = ? GROUP BY owner ORDER BY total DESC, owner',
    hints: [
      'Should the team name appear in the SQL string?',
      'Return the SQL string and []any{team}.',
    ],
    imports: ['strings'],
    test: 'for _, team := range []string{"west", "O\\u0027Neil"} {\n\tq, a := report(team)\n\tif strings.ToLower(strings.Join(strings.Fields(q), " ")) != "select owner, sum(amount) as total from sales where team = ? group by owner order by total desc, owner" || len(a) != 1 || a[0] != team {\n\t\tt.Fatal("Use the specified query and bind the team separately")\n\t}\n}',
    repair:
      'package main\n\nfunc report(team string) (string, []any) {\n\treturn "SELECT owner, SUM(amount) AS total FROM sales WHERE team = ? GROUP BY owner ORDER BY total DESC, owner", []any{team}\n}\n',
  }),
  lab({
    id: 'dedupe',
    title: 'Idempotent message processing',
    signature:
      'func apply(seen map[string]bool, id string, write func() error) error',
    goal: 'In a single consumer with a writable map, skip processed IDs. Attempt write otherwise. Record success only. Return the original error on failure.',
    concept:
      'Delivery may repeat after a lost acknowledgment. This in-memory exercise cannot close a crash window between writing and recording success.',
    example: 'if seen[id] { return nil }',
    hints: [
      'What if the first write fails?',
      'Update the map after the write returns nil.',
    ],
    imports: ['errors'],
    test: 'seen := map[string]bool{}\nn := 0\nbad := errors.New("retry")\nw := func() error {\n\tn++\n\tif n == 1 {\n\t\treturn bad\n\t}\n\treturn nil\n}\nif !errors.Is(apply(seen, "x", w), bad) || seen["x"] {\n\tt.Fatal("Leave failed IDs available for retry")\n}\nfor _, id := range []string{"x", "x", "y"} {\n\tif apply(seen, id, w) != nil {\n\t\tt.Fatal("Unexpected error")\n\t}\n}\nif n != 3 || !seen["x"] || !seen["y"] {\n\tt.Fatal("Apply each successful ID once")\n}',
    reviewNote:
      'Explain how a transaction and a unique key could protect the side effect across restarts.',
    repair:
      'package main\n\nfunc apply(seen map[string]bool, id string, write func() error) error {\n\tif seen[id] {\n\t\treturn nil\n\t}\n\tif err := write(); err != nil {\n\t\treturn err\n\t}\n\tseen[id] = true\n\treturn nil\n}\n',
  }),
  lab({
    id: 'quorum',
    title: 'Reason about replica overlap',
    signature: 'func overlap(n, reads, writes int) bool',
    goal: 'For n replicas return whether every read set intersects every write set. Reject counts outside 1..n. Avoid overflow.',
    concept:
      'Disjoint sets can exist when the replica pool can accommodate both sets. Overlap alone does not guarantee fresh reads without a version protocol.',
    example:
      'Three replicas can fit a read of one and a write of two without overlap.',
    hints: [
      'How many replicas are outside a write set?',
      'Compare reads against n-writes after validating counts.',
    ],
    imports: ['math'],
    test: 'for _, c := range []struct {\n\tn, r, w int\n\tok      bool\n}{{3, 1, 2, false}, {3, 2, 2, true}, {1, 1, 1, true}, {2, 3, 1, false}, {0, 0, 0, false}, {math.MaxInt, math.MaxInt, 1, true}} {\n\tif overlap(c.n, c.r, c.w) != c.ok {\n\t\tt.Fatal("Check replica counts and strict overlap", c)\n\t}\n}',
    repair:
      'package main\n\nfunc overlap(n, reads, writes int) bool {\n\treturn reads > 0 && reads <= n && writes > 0 && writes <= n && reads > n-writes\n}\n',
  }),
  lab({
    id: 'health',
    title: 'Separate readiness from liveness',
    signature: 'func probe(ready func() bool) http.Handler',
    goal: 'Serve /live with 204, /ready with 204 when ready and 503 otherwise, unknown paths with 404. Recheck readiness for each request.',
    concept:
      'A process can be alive while it warms up or drains connections. Readiness controls traffic. Liveness checks process health.',
    example: 'w.WriteHeader(http.StatusServiceUnavailable)',
    hints: [
      'Does startup readiness stay constant?',
      'Call ready inside the handler, only for the readiness path.',
    ],
    imports: ['net/http/httptest'],
    test: 'up := false\nh := probe(func() bool { return up })\nfor _, c := range []struct {\n\tp string\n\tn int\n}{{"/live", 204}, {"/ready", 503}, {"/bad", 404}, {"/ready", 204}} {\n\tif c.n == 404 {\n\t\tup = true\n\t}\n\tw := httptest.NewRecorder()\n\th.ServeHTTP(w, httptest.NewRequest("GET", c.p, nil))\n\tif w.Code != c.n {\n\t\tt.Fatalf("%s got %d want %d", c.p, w.Code, c.n)\n\t}\n}',
    repair:
      'package main\n\nimport "net/http"\n\nfunc probe(ready func() bool) http.Handler {\n\treturn http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {\n\t\tswitch r.URL.Path {\n\t\tcase "/live":\n\t\t\tw.WriteHeader(204)\n\t\tcase "/ready":\n\t\t\tif ready() {\n\t\t\t\tw.WriteHeader(204)\n\t\t\t} else {\n\t\t\t\tw.WriteHeader(503)\n\t\t\t}\n\t\tdefault:\n\t\t\thttp.NotFound(w, r)\n\t\t}\n\t})\n}\n',
  }),
  lab({
    id: 'incident',
    title: 'Incident response · retry storm',
    signature: 'func retryDelay(status, attempt int) time.Duration',
    goal: 'Incident log: upstream 429, request volume doubles every second. Retry only 429 and 503. For attempts 0..3 return 100, 200, 400 and 800 ms. Return zero to stop otherwise.',
    concept:
      'Bound retries to avoid amplifying an outage. Real clients also need jitter, a deadline and a policy for unsafe operations.',
    example: 'time.Millisecond * 100',
    hints: [
      'What happens after four attempts?',
      'Check status and bounds before shifting 100 milliseconds by attempt.',
    ],
    imports: ['time'],
    test: 'for _, c := range []struct{ s, a, ms int }{{429, 0, 100}, {503, 3, 800}, {429, 2, 400}, {503, 4, 0}, {429, -1, 0}, {400, 1, 0}, {200, 0, 0}} {\n\tif d := retryDelay(c.s, c.a); d != time.Duration(c.ms)*time.Millisecond {\n\t\tt.Fatalf("status %d attempt %d: got %v want %d ms", c.s, c.a, d, c.ms)\n\t}\n}',
    repair:
      'package main\n\nimport "time"\n\nfunc retryDelay(status, attempt int) time.Duration {\n\tif (status != 429 && status != 503) || attempt < 0 || attempt > 3 {\n\t\treturn 0\n\t}\n\treturn (100 * time.Millisecond) << attempt\n}\n',
  }),
  lab({
    id: 'tree',
    title: 'Interview · tree depth',
    signature: 'func depth(root *Node) int',
    goal: 'Define Node with Left and Right *Node fields. Count nodes on the longest root-to-leaf path. An empty tree has depth zero.',
    concept:
      'A subtree has the same problem shape as the full tree. Compare recursion depth on balanced and skewed inputs.',
    example: 'max(left, right)',
    hints: [
      'Which input terminates recursion?',
      'Return one plus the larger child depth for a non-nil node.',
    ],
    test: 'if depth(nil) != 0 || depth(&Node{}) != 1 || depth(&Node{Left: &Node{}, Right: &Node{Left: &Node{}}}) != 3 {\n\tt.Fatal("Check the empty tree and unequal branches")\n}',
    repair:
      'package main\n\ntype Node struct{ Left, Right *Node }\n\nfunc depth(root *Node) int {\n\tif root == nil {\n\t\treturn 0\n\t}\n\treturn 1 + max(depth(root.Left), depth(root.Right))\n}\n',
  }),
  lab({
    id: 'coins',
    title: 'Interview · dynamic programming',
    signature: 'func coins(values []int, target int) int',
    goal: 'Return the minimum number of positive coins needed for target. Reuse coins. Return -1 if impossible or negative. Inputs are small.',
    concept:
      'Greedy choice fails for denominations 1, 3, 4 and target 6. Reuse optimal counts for smaller amounts.',
    example: 'best[0] = 0',
    hints: [
      'Which smaller amount remains after using one coin?',
      'Initialize each amount to target+1 and minimize best[i-coin]+1.',
    ],
    test: 'if coins([]int{1, 3, 4}, 6) != 2 || coins([]int{2}, 3) != -1 || coins(nil, 0) != 0 || coins([]int{2}, -2) != -1 || coins([]int{2}, 8) != 4 {\n\tt.Fatal("Check non-greedy, impossible, zero and repeated coins")\n}',
    repair:
      'package main\n\nfunc coins(values []int, target int) int {\n\tif target < 0 {\n\t\treturn -1\n\t}\n\tdp := make([]int, target+1)\n\tfor i := 1; i <= target; i++ {\n\t\tdp[i] = target + 1\n\t\tfor _, v := range values {\n\t\t\tif v > 0 && v <= i {\n\t\t\t\tdp[i] = min(dp[i], dp[i-v]+1)\n\t\t\t}\n\t\t}\n\t}\n\tif dp[target] > target {\n\t\treturn -1\n\t}\n\treturn dp[target]\n}\n',
  }),
]
