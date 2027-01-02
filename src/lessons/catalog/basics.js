const drill = require('../help/drill')

module.exports = [
  drill(
    'hello',
    'Hello, Go!',
    '',
    'Print exactly Hello, Go! with fmt.Println.',
    'An executable starts in package main. Import fmt for formatted output. Go calls main first after initialization.',
    'fmt.Println("Hi") prints Hi and a newline.',
    'Which package handles formatted printing?',
    'Call fmt.Println with a quoted string inside main.',
  ),
  drill(
    'add',
    'Functions',
    'func add(a, b int) int',
    'Return the sum.',
    'A function names a calculation. Both arguments are integers. The final int describes the result.',
    'func twice(n int) int { return n * 2 }',
    'Which operator combines two numbers?',
    'Use return with the expression a + b.',
    `for a:=-15;a<=15;a++ {for b:=-15;b<=15;b++ {
 if got,want:=add(a,b),a+b;got!=want {t.Fatalf("add(%d, %d) got %d, want %d",a,b,got,want)}
}}`,
  ),
  drill(
    'bill',
    'Variables and constants',
    'func bill(price, qty int) int',
    'Inside bill, declare a variable for the subtotal and a constant for the fixed fee of 3. Return their sum.',
    'Inside a function, := declares a variable and infers its type. A const holds a fixed value.',
    'const extra = 2\ntotal := n * 4\nreturn total + extra',
    'What stays fixed across orders?',
    'Store price * qty in a local variable. Add the fee once.',
    `for price:=0;price<=20;price++ {for qty:=0;qty<=12;qty++ { if got,want:=bill(price,qty),price*qty+3;got!=want {t.Fatalf("bill(%d, %d) got %d, want %d",price,qty,got,want)} }}`,
  ),
  drill(
    'mean',
    'Number conversions',
    'func mean(a,b int) float64',
    'Return the average, keeping fractions. Inputs are between -100 and 100.',
    'Integer division discards the fractional part. Convert a value to float64 before dividing.',
    'float64(7) / 2 gives 3.5',
    'What happens when 3 / 2 uses integers?',
    'Convert the sum before dividing by 2.',
    `verify:=func(a,b int) {
 t.Helper()
 if got,want:=mean(a,b),float64(a+b)/2;got!=want {t.Fatalf("mean(%d, %d) got %g, want %g",a,b,got,want)}
}
verify(1,2)
verify(-5,2)
verify(0,10)
verify(10,0)
for a:=-100;a<=100;a++ {for b:=-100;b<=100;b++ {verify(a,b)}}`,
  ),
  drill(
    'even',
    'Booleans',
    'func even(n int) bool',
    'Report whether n is even.',
    'A comparison produces a bool. The % operator gives the remainder after integer division.',
    'return n % 3 == 0 tests divisibility by 3.',
    'What remainder does an even number leave?',
    'Compare the remainder after dividing by 2 to zero.',
    `for n:=-101;n<=101;n++ {if got,want:=even(n),n%2==0;got!=want {t.Fatalf("even(%d) got %t, want %t",n,got,want)}}`,
  ),
  drill(
    'clamp',
    'Branching',
    'func clamp(n int) int',
    'Use if to keep n within 0 through 100. Return the nearest boundary outside that range.',
    'Use if with a boolean condition. A return exits immediately, so later checks only handle remaining cases.',
    'if age < 0 { return 0 }',
    'Which two cases need correction?',
    'Handle a negative value first, then an excessive value. Otherwise return n.',
    `for v:=-20;v<=120;v++ {if got,want:=clamp(v),max(0,min(v,100));got!=want {t.Fatalf("clamp(%d) got %d, want %d",v,got,want)}}`,
  ),
  drill(
    'label',
    'Switch and strings',
    'func label(code int) string',
    'Use switch to map 200 to "ok", 404 to "missing", everything else to "other".',
    'A string holds bytes. A switch chooses a matching case. Execution stops at the end of each case by default.',
    'switch n { case 0: return "zero"; default: return "nonzero" }',
    'Which result is the default?',
    'Switch on code. Return a quoted string in each case.',
    `for _,code:=range []int{200,404,500,201,0,-1,403,204} {want:="other"; if code==200{want="ok"}else if code==404{want="missing"};if got:=label(code);got!=want{t.Fatalf("label(%d) got %q, want %q",code,got,want)}}`,
  ),
  drill(
    'sum',
    'Loops',
    'func sum(n int) int',
    'Use a loop to sum 1 through n. Return zero for n below 1.',
    'A for loop can set a counter, test it before each pass, and update it afterward. var total int starts at zero.',
    'for i := 0; i < 3; i++ { total += i }',
    'Should the loop include n?',
    'Start at 1 and continue while i <= n. Return the accumulated total after the loop.',
    `want:=0;for n:=-5;n<=100;n++ {if n>0{want+=n};if got:=sum(n);got!=want{t.Fatalf("sum(%d) got %d, want %d",n,got,want)}}`,
  ),
]
