// Different contracts for independent reviews. Persist the version with the attempt.
const tasks = {
  hello: [
    'func main()',
    'Print Go and Ready on separate lines, ending each with a newline.',
    '',
    'import "fmt"\nfunc main(){fmt.Println("Go");fmt.Println("Ready")}',
  ],
  bill: [
    'func shipping(price, qty int) int',
    'Declare a local subtotal and a constant handling fee of 7. Return subtotal plus fee.',
    'for p:=0;p<9;p++ {for q:=0;q<9;q++ {if got:=shipping(p,q);got!=p*q+7{t.Fatalf("shipping(%d, %d) got %d, want %d",p,q,got,p*q+7)}}}',
    'func shipping(price,qty int)int{const handling=7;subtotal:=price*qty;return handling+subtotal}',
  ],
  clamp: [
    'func floorAt(n, low int) int',
    'Use an if to return the larger of the input and a variable lower limit.',
    'for n:=-9;n<10;n++ {for low:=-5;low<=5;low++ {if floorAt(n,low)!=max(n,low){t.Fatal("Check n and low",n,low)}}}',
    'func floorAt(n,low int)int{if n<low{return low};return n}',
  ],
  label: [
    'func signal(color string) string',
    'Switch on red, green and anything else. Return stop, go and wait respectively.',
    'for c,w:=range map[string]string{"red":"stop","green":"go","":"wait","blue":"wait"} {if signal(c)!=w{t.Fatal("Check color",c)}}',
    'func signal(c string)string{switch c{case "red":return "stop";case "green":return "go"};return "wait"}',
  ],
  sum: [
    'func squares(n int) int',
    'Use a loop to add the squares from 1 through n. Return 0 below 1.',
    's:=0;for i:=-3;i<=20;i++{if i>0{s+=i*i};if got:=squares(i);got!=s{t.Fatalf("squares(%d) got %d, want %d",i,got,s)}}',
    'func squares(n int)int{s:=0;for i:=1;i<=n;i++{s+=i*i};return s}',
  ],
  positive: [
    'func below(xs []int, limit int) int',
    'Count the elements strictly below limit.',
    'if below(nil,1)!=0||below([]int{1,1,2,-4},2)!=3||below([]int{-3,0},-3)!=0{t.Fatal("Count duplicates and exclude equality")}',
    'func below(xs []int,limit int)int{n:=0;for _,x:=range xs{if x<limit{n++}};return n}',
  ],
  filter: [
    'func nonempty(xs []string) []string',
    'Use append to keep nonempty strings in order. Preserve the input.',
    'a:=[]string{"","a","a"," ",""};if !slices.Equal(nonempty(a),[]string{"a","a"," "})||a[0]!=""||len(nonempty(nil))!=0{t.Fatal("Check spaces, duplicates and empty input")}',
    'func nonempty(xs []string)[]string{var out []string;for _,x:=range xs{if x!=""{out=append(out,x)}};return out}',
  ],
  letters: [
    'func occurrences(s string, target rune) int',
    'Count occurrences of a Unicode code point.',
    'if occurrences("Go界界",30028)!=2||occurrences("",65)!=0||occurrences("GoGo",71)!=2{t.Fatal("Check repeated runes")}',
    'func occurrences(s string,r rune)int{n:=0;for _,v:=range s{if v==r{n++}};return n}',
  ],
  find: [
    'func fallback(m map[string]int,k string,d int) int',
    'Return the stored value or d only when the key is absent.',
    'if fallback(nil,"a",9)!=9||fallback(map[string]int{"a":0},"a",9)!=0||fallback(map[string]int{"b":4},"b",0)!=4{t.Fatal("Distinguish absent and zero")}',
    'func fallback(m map[string]int,k string,d int)int{if v,ok:=m[k];ok{return v};return d}',
  ],
  area: [
    'func border(w,h int) int',
    'Define Box with W and H int fields and a Perimeter() int method. Return its perimeter from border.',
    'if (Box{W:3,H:4}).Perimeter()!=14||border(1,1)!=4||border(0,4)!=8{t.Fatal("Check both sides")}',
    'type Box struct{W,H int}\nfunc(b Box)Perimeter()int{return 2*(b.W+b.H)}\nfunc border(w,h int)int{return Box{w,h}.Perimeter()}',
  ],
  cli: [
    'func command(args []string) (string,error)',
    'Require exactly two nonempty arguments. Join them with a slash. Reject invalid input with an error.',
    'for _,a:=range [][]string{nil,{"a"},{"","b"},{"a",""},{"a","b","c"}} {if _,e:=command(a);e==nil{t.Fatal("Reject",a)}};if v,e:=command([]string{"red","cat"});e!=nil||v!="red/cat"{t.Fatal("Join valid arguments")}',
    'import "errors"\nfunc command(a []string)(string,error){if len(a)!=2||a[0]==""||a[1]==""{return "",errors.New("bad arguments")};return a[0]+"/"+a[1],nil}',
  ],
  receive: [
    'func messages(in <-chan int) int',
    'Count all messages including zeros until close.',
    'ch:=make(chan int,3);ch<-9;ch<-0;ch<-2;close(ch);if messages(ch)!=3||messages(ch)!=0{t.Fatal("Count all queued messages")}',
    'func messages(in <-chan int)int{n:=0;for range in{n++};return n}',
  ],
}
function contract(id) {
  const row = tasks[id]
  if (!row) return
  const [signature, goal, test, solution] = row
  return {
    signature,
    goal,
    test,
    fn: signature.match(/^func (\w+)/)[1],
    solution: 'package main\n' + solution + '\n',
  }
}
module.exports = { contract }
