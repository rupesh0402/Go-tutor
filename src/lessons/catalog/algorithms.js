const drill = require('../help/drill')

module.exports = [
  drill(
    'search',
    'Binary search',
    'func search(sorted []int, target int) int',
    'Find the first index equal to target, or -1. Aim for logarithmic time.',
    'Binary search discards half of a sorted interval per step. Keep a half-open interval [lo,hi) to handle empty input.',
    'mid := lo + (hi-lo)/2',
    'Which half might still contain an earlier match?',
    'Move hi to mid on equality. Check bounds before inspecting the final index.',
    'a:=[]int{1,3,3,7};if search(nil,2)!=-1||search(a,3)!=1||search(a,8)!=-1||search(a,0)!=-1||search(a,7)!=3{t.Fatal("Check empty input, duplicates and boundaries")}',
  ),
  drill(
    'pair',
    'Two sum',
    'func pair(nums []int,target int) (int,int)',
    'Return increasing distinct indices or (-1,-1). Aim for O(n).',
    'Use a map of previously seen numbers to answer complement queries. Explain expected runtime and extra memory after submission.',
    'idx, seen := positions[needed]',
    'Which complement do you need?',
    'Look up target minus the current value before recording its index.',
    'for _,c:=range []struct{n []int;target,a,b int}{{[]int{3,3},6,0,1},{[]int{4,-1,7},6,1,2},{[]int{2},4,-1,-1},{nil,0,-1,-1}} {a,b:=pair(c.n,c.target);if a!=c.a || b!=c.b{t.Fatal(c,a,b)}}',
  ),
]
