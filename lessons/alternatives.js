// Show comparisons only when the worked solution unlocks.
module.exports = {
  snapshot: {
    why: 'slices.Clone expresses independence directly. make and copy also work and let you choose capacity.',
    code: 'package main\n\nimport "slices"\n\nfunc snapshot(src []int) []int { return slices.Clone(src) }\n',
  },
  tree: {
    why: 'Level-order traversal stores a frontier instead of using recursive calls. Wide trees can require more memory.',
    code: 'package main\n\ntype Node struct{ Left, Right *Node }\n\nfunc depth(root *Node) int {\n\tif root == nil {\n\t\treturn 0\n\t}\n\tq := []*Node{root}\n\tn := 0\n\tfor len(q) > 0 {\n\t\tn++\n\t\tvar next []*Node\n\t\tfor _, p := range q {\n\t\t\tif p.Left != nil {\n\t\t\t\tnext = append(next, p.Left)\n\t\t\t}\n\t\t\tif p.Right != nil {\n\t\t\t\tnext = append(next, p.Right)\n\t\t\t}\n\t\t}\n\t\tq = next\n\t}\n\treturn n\n}\n',
  },
  lostwrites: {
    why: 'A mutex can protect several fields together. An atomic counter works when only one number changes.',
    code: 'package main\n\nimport "sync"\n\nfunc count(n int) int {\n\tvar wg sync.WaitGroup\n\tvar mu sync.Mutex\n\ttotal := 0\n\twg.Add(n)\n\tfor range n {\n\t\tgo func() { defer wg.Done(); mu.Lock(); total++; mu.Unlock() }()\n\t}\n\twg.Wait()\n\treturn total\n}\n',
  },
  allocations: {
    why: 'FormatInt plus append is readable. Compare its intermediate string allocation with AppendInt using the supplied benchmarks.',
    code: 'package main\n\nimport "strconv"\n\nfunc appendID(dst []byte, id int64) []byte { return append(dst, strconv.FormatInt(id, 10)...) }\n',
  },
}
