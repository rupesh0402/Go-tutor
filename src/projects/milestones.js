// The same project contract is available with a starter or with empty files.
function milestone(
  id,
  title,
  requires,
  task,
  starter,
  solution,
  example,
  boundary,
  imports = '',
  plan = '',
) {
  const file = (body) => 'package main\n\n' + body + '\n'
  const test = (name, body) =>
    file(
      'import "testing"\n' +
        imports +
        '\nfunc Test' +
        name +
        '(t *testing.T) {\n' +
        body +
        '\n}',
    )
  const brief =
    '# ' +
    title +
    '\n\n' +
    task +
    '\n\n## Plan before coding\n\n' +
    plan +
    '\n\n1. Write down the input, expected output and one edge case. Identify what changes and what must stay fixed.\n2. Read main_test.go. Implement the smallest working path in main.go. Keep package main and include func main().\n3. Run go test -v, add another test, then run go run . and explain the result.\n4. Save main.go and select Grade Project. The grader uses fresh tests.\n\n## Explain your design\n\nWhich assumption would break first if the input changed? How would you isolate that failure?\n'
  return {
    id: 'mini' + id,
    title,
    requires: requires.split(' '),
    task,
    sources: ['main.go'],
    test: 'main_test.go',
    files: {
      'PROJECT.md': brief,
      'main.go': file(starter),
      'main_test.go': test('Example', example),
      'grader_test.go': test('Boundary', boundary),
    },
    solution: { 'main.go': file(solution) },
  }
}
module.exports = [
  milestone(
    'intro',
    'Personal introduction',
    'hello add bill',
    'Write intro(name string, age int) string. For Ada and 20 return "I am Ada, age 20." Print that introduction from main.',
    'import "fmt"\n\nfunc intro(name string, age int) string { return "" }\nfunc main()                             { fmt.Println(intro("Ada", 20)) }',
    'import "fmt"\n\nfunc intro(name string, age int) string { return fmt.Sprintf("I am %s, age %d.", name, age) }\nfunc main()                             { fmt.Println(intro("Ada", 20)) }',
    'if intro("Ada",20)!="I am Ada, age 20."{t.Fatal("Check punctuation and spaces")}',
    'if intro("Lin",9)!="I am Lin, age 9."{t.Fatal("Use both parameters")}',
    '',
    'Separate building the text from printing it. Run go doc fmt.Sprintf. %s inserts text and %d inserts a decimal integer.',
  ),
  milestone(
    'calculator',
    'Checkout calculator',
    'add mean',
    'Write cost(price float64, units int) float64. Multiply the unit price by the count. Print the result of cost(2.5, 3) from main on its own line.',
    'import "fmt"\n\nfunc cost(price float64, units int) float64 { return 0 }\nfunc main()                                 { fmt.Println(cost(2.5, 3)) }',
    'import "fmt"\n\nfunc cost(price float64, units int) float64 { return price * float64(units) }\nfunc main()                                 { fmt.Println(cost(2.5, 3)) }',
    'if cost(2.5,3)!=7.5{t.Fatal("Keep the fractional price")}',
    'if cost(0.25,4)!=1||cost(7,0)!=0{t.Fatal("Check quarters and zero items")}',
    '',
    'Choose a common numeric type before multiplying. This exercise uses simple fractions. Real billing needs an explicit rounding policy.',
  ),
  milestone(
    'discount',
    'Discount calculator',
    'mean clamp',
    'Write due(total int) int. Apply a flat discount of 10 when total is at least 100. Reject negative totals by returning zero.',
    'func due(total int) int { return 0 }\nfunc main()             {}',
    'func due(total int) int {\n\tif total < 0 {\n\t\treturn 0\n\t}\n\tif total >= 100 {\n\t\treturn total - 10\n\t}\n\treturn total\n}\nfunc main() { println(due(100)) }',
    'if due(110)!=100||due(80)!=80{t.Fatal("Check each side of the threshold")}',
    'if due(-2)!=0||due(100)!=90||due(99)!=99{t.Fatal("Check the endpoints")}',
    '',
    'Draw three intervals. Test values directly below, at and above the discount threshold.',
  ),
  milestone(
    'table',
    'Multiplication table',
    'sum',
    'Write table(n int) string. Return the first three multiples on separate lines, including the final newline.',
    'func table(n int) string { return "" }\nfunc main()              {}',
    'import "fmt"\n\nfunc table(n int) string {\n\tvar out string\n\tfor i := 1; i <= 3; i++ {\n\t\tout += fmt.Sprintln(i * n)\n\t}\n\treturn out\n}\nfunc main() { fmt.Print(table(3)) }',
    'if table(3)!="3\\n6\\n9\\n"{t.Fatal("Print three rows")}',
    'if table(-2)!="-2\\n-4\\n-6\\n"||table(0)!="0\\n0\\n0\\n"{t.Fatal("Try negative and zero")}',
    '',
    'Trace the row number and product. Read go doc fmt.Sprintln for a way to build one row.',
  ),
  milestone(
    'expenses',
    'Expense tracker',
    'positive count find area',
    'Define Expense with fields Category string and Amount int. Write totals(items []Expense) map[string]int. Combine amounts by category, including refunds.',
    'type Expense struct {\n\tCategory string\n\tAmount   int\n}\n\nfunc totals(items []Expense) map[string]int { return nil }\nfunc main()                                 {}',
    'type Expense struct {\n\tCategory string\n\tAmount   int\n}\n\nfunc totals(items []Expense) map[string]int {\n\tm := make(map[string]int)\n\tfor _, x := range items {\n\t\tm[x.Category] += x.Amount\n\t}\n\treturn m\n}\nfunc main() { println(totals([]Expense{{"food", 3}})["food"]) }',
    'if totals([]Expense{{"food",2},{"food",3}})["food"]!=5{t.Fatal("Combine duplicate categories")}',
    'm:=totals([]Expense{{"a",5},{"b",4},{"a",-2}});if len(m)!=2||m["a"]!=3||m["b"]!=4||len(totals(nil))!=0{t.Fatal("Check isolation and refunds")}',
    '',
    'A struct groups one category and one amount. Trace the map after each item.',
  ),
  milestone(
    'bank',
    'Bank account simulator',
    'area wallet',
    'Define Account with Balance int and a pointer method Withdraw(n int) bool. Accept only positive withdrawals within the balance. Leave the balance unchanged on rejection.',
    'type Account struct{ Balance int }\n\nfunc (a *Account) Withdraw(n int) bool { return false }\nfunc main()                            {}',
    'type Account struct{ Balance int }\n\nfunc (a *Account) Withdraw(n int) bool {\n\tif n <= 0 || n > a.Balance {\n\t\treturn false\n\t}\n\ta.Balance -= n\n\treturn true\n}\nfunc main() { a := Account{8}; a.Withdraw(3); println(a.Balance) }',
    'a:=Account{8};if !a.Withdraw(3)||a.Balance!=5{t.Fatal("Update the original balance")}',
    'a:=Account{5};if a.Withdraw(6)||a.Withdraw(-1)||a.Withdraw(0)||a.Balance!=5||!a.Withdraw(5)||a.Balance!=0{t.Fatal("Guard rejected transactions")}',
    '',
    'Decide when mutation is safe. Test two withdrawals on the same instance.',
  ),
  milestone(
    'payment',
    'Payment processor',
    'describe parse',
    'Define Charger with Charge(int) error. Write pay(c Charger, amount int) error. Reject nonpositive amounts before charging. Preserve any failure and never charge twice.',
    'type Charger interface{ Charge(int) error }\n\nfunc pay(c Charger, amount int) error { return nil }\nfunc main()                           {}',
    'import "errors"\n\ntype Charger interface{ Charge(int) error }\n\nfunc pay(c Charger, amount int) error {\n\tif amount <= 0 {\n\t\treturn errors.New("invalid amount")\n\t}\n\treturn c.Charge(amount)\n}\nfunc main() {}',
    'if pay(nil,0)==nil{t.Fatal("Reject an invalid payment")}',
    'c:=new(testCharge);if pay(c,8)!=testErr||c.calls!=1||c.amount!=8{t.Fatal("Delegate exactly once and return the cause")}',
    '',
    'Use a fake charger to simulate a declined payment without contacting a real service.',
  ),
  milestone(
    'persist',
    'Persistent expense tracker',
    'config parse count',
    'Write save(path string, totals map[string]int) error and load(path string) (map[string]int,error). Store JSON on disk. Propagate read, write and decoding errors.',
    'func save(path string, totals map[string]int) error { return nil }\nfunc load(path string) (map[string]int, error)      { return nil, nil }\nfunc main()                                         {}',
    'import (\n\t"encoding/json"\n\t"os"\n)\n\nfunc save(path string, m map[string]int) error {\n\tb, e := json.Marshal(m)\n\tif e != nil {\n\t\treturn e\n\t}\n\treturn os.WriteFile(path, b, 0600)\n}\nfunc load(path string) (map[string]int, error) {\n\tb, e := os.ReadFile(path)\n\tif e != nil {\n\t\treturn nil, e\n\t}\n\tvar m map[string]int\n\te = json.Unmarshal(b, &m)\n\treturn m, e\n}\nfunc main() {}',
    'p:=t.TempDir()+"/book";defer os.Remove(p);if save(p,map[string]int{"tea":3})!=nil{t.Fatal("save")};m,e:=load(p);if e!=nil||m["tea"]!=3{t.Fatal("round trip")}',
    'p:=t.TempDir()+"/bad";if _,e:=load(p);e==nil{t.Fatal("missing file")};os.WriteFile(p,[]byte("{"),0600);if _,e:=load(p);e==nil{t.Fatal("bad JSON")};if save(t.TempDir(),nil)==nil{t.Fatal("write failure")}',
    'import "os"',
    'Keep encoding separate from file access. Use t.TempDir in tests.',
  ),
  milestone(
    'db',
    'Customer database',
    'transaction sqlquery',
    'Write addCustomer(db *sql.DB, name string) error. Execute INSERT INTO customers(name) VALUES (?) with one bound argument. Return the database error. Tests use a local recording driver.',
    'import "database/sql"\n\nfunc addCustomer(db *sql.DB, name string) error { return nil }\nfunc main()                                     {}',
    'import "database/sql"\n\nfunc addCustomer(db *sql.DB, name string) error {\n\t_, err := db.Exec("INSERT INTO customers(name) VALUES (?)", name)\n\treturn err\n}\nfunc main() {}',
    'if insertForTest(t,"Ada")!=nil{t.Fatal("insert failed")}',
    'if insertForTest(t,"O\'Neil")==nil{t.Fatal("Preserve database errors")}',
    '',
    'Read go doc database/sql.DB.Exec. Separate the query from its arguments. Explain where a real driver would store data.',
  ),
  milestone(
    'rest',
    'JSON inventory API',
    'project jsonReply',
    'Write inventory(w http.ResponseWriter,r *http.Request). GET returns JSON {"stock":3} with application/json. Other methods return status 405.',
    'import "net/http"\n\nfunc inventory(w http.ResponseWriter, r *http.Request) {}\nfunc main()                                            {}',
    'import (\n\t"encoding/json"\n\t"net/http"\n)\n\nfunc inventory(w http.ResponseWriter, r *http.Request) {\n\tif r.Method != "GET" {\n\t\tw.WriteHeader(405)\n\t\treturn\n\t}\n\tw.Header().Set("Content-Type", "application/json")\n\tjson.NewEncoder(w).Encode(map[string]int{"stock": 3})\n}\nfunc main() { http.ListenAndServe("127.0.0.1:8090", http.HandlerFunc(inventory)) }',
    'w:=httptest.NewRecorder();inventory(w,httptest.NewRequest("GET","/",nil));media,_,err:=mime.ParseMediaType(w.Result().Header.Get("Content-Type"));if w.Code!=200||err!=nil||media!="application/json"{t.Fatal("Set the JSON header before writing")}',
    'w:=httptest.NewRecorder();inventory(w,httptest.NewRequest("POST","/",nil));if w.Code!=405{t.Fatal("POST")};w=httptest.NewRecorder();inventory(w,httptest.NewRequest("GET","/",nil));var result map[string]int;if json.Unmarshal(w.Body.Bytes(),&result)!=nil||len(result)!=1||result["stock"]!=3{t.Fatal("stock JSON")}',
    'import "net/http/httptest"',
    'Use httptest to check the handler without starting a network server.',
  ),
]
const payment = module.exports.find((p) => p.id === 'minipayment')
payment.files['grader_test.go'] +=
  '\nvar testErr = fmt.Errorf("declined")\ntype testCharge struct {calls,amount int}\nfunc(c *testCharge) Charge(n int)error{c.calls++;c.amount=n;return testErr}\n'
payment.files['grader_test.go'] = payment.files['grader_test.go'].replace(
  'import "testing"',
  'import ("testing";"fmt")',
)
const db = module.exports.find((p) => p.id === 'minidb')
db.files['main_test.go'] =
  db.files['main_test.go'].replace(
    'import "testing"',
    'import ("testing";"context";"database/sql";"database/sql/driver";"errors")',
  ) +
  `
type recordDB struct {t *testing.T; name string; called bool}
func (r *recordDB) Open(string)(driver.Conn,error){return r,nil}
func (r *recordDB) Close()error{return nil}
func (r *recordDB) Prepare(string)(driver.Stmt,error){return nil,errors.New("use Exec")}
func (r *recordDB) Begin()(driver.Tx,error){return nil,errors.New("no transaction")}
func (r *recordDB) ExecContext(_ context.Context,q string,a []driver.NamedValue)(driver.Result,error){
 if q!="INSERT INTO customers(name) VALUES (?)"||len(a)!=1||a[0].Value!=r.name||r.called{r.t.Fatal("bind the name once")}
 r.called=true
 if r.name=="O'Neil"{return nil,errors.New("offline")}
 return driver.RowsAffected(1),nil
}
func insertForTest(t *testing.T,name string)error{
 d:=&recordDB{t:t,name:name}
 sql.Register(t.Name(),d)
 db,_:=sql.Open(t.Name(),"")
 defer db.Close()
 err:=addCustomer(db,name)
 if !d.called{t.Fatal("no insert")}
 return err
}
`

const rest = module.exports.find((p) => p.id === 'minirest')
rest.files['main_test.go'] = rest.files['main_test.go'].replace(
  'import "testing"',
  'import ("testing";"mime")',
)
rest.files['grader_test.go'] = rest.files['grader_test.go'].replace(
  'import "testing"',
  'import ("testing";"encoding/json")',
)
for (const [id, stdout] of [
  ['miniintro', 'I am Ada, age 20.\n'],
  ['minicalculator', '7.5\n'],
]) {
  Object.assign(
    module.exports.find((p) => p.id === id),
    { stdin: '', stdout },
  )
}
const guesses = milestone(
  'guess',
  'Number guessing game',
  'clamp label sum',
  'Write compare(secret, guess int) string. Return low, high or correct. In main use the secret 7. Read integer guesses with fmt.Scan, print a clue on its own line and stop on correct or when input ends.',
  'import "fmt"\nfunc compare(secret,guess int)string{return ""}\nfunc main(){var guess int;_,_=fmt.Scan(&guess)}',
  'import "fmt"\nfunc compare(secret,guess int) string { switch {case guess < secret:return "low";case guess > secret:return "high"};return "correct"}\nfunc main(){for {var n int;if _,err:=fmt.Scan(&n);err!=nil{return};clue:=compare(7,n);fmt.Println(clue);if clue=="correct"{return}}}',
  'if compare(10,6)!="low"||compare(10,11)!="high"||compare(10,10)!="correct"{t.Fatal("Compare against the supplied secret")}',
  'for n:=-3;n<=3;n++{if compare(n,n-1)!="low"||compare(n,n)!="correct"||compare(n,n+1)!="high"{t.Fatal("Check neighbors around",n)}}',
  '',
  'Read go doc fmt.Scan. It writes through an address such as &guess and returns a count and an error. Check the error before using the value. First try 3, 9, 7, 1. Why should 1 produce no output?',
)
guesses.stdin = '3 9 7 1\n'
guesses.stdout = 'low\nhigh\ncorrect\n'
const downloads = milestone(
  'download',
  'Concurrent downloader',
  'client pool',
  'Implement download(urls []string, fetch func(string) string) []string. Fetch each URL once using at most two simultaneous calls. Overlap the first two calls and preserve input order. Use an injected function so that tests need no network.',
  'func download(urls []string, fetch func(string) string)[]string{return nil}\nfunc main(){}',
  'import "sync"\nfunc download(urls []string, fetch func(string) string) []string { out:=make([]string,len(urls));jobs:=make(chan int);var wg sync.WaitGroup;for range 2 {wg.Add(1);go func(){defer wg.Done();for i:=range jobs {out[i]=fetch(urls[i])}}()};for i:=range urls{jobs<-i};close(jobs);wg.Wait();return out }\nfunc main(){}',
  'fetch:=func(s string)string{return "body:"+s};got:=download([]string{"a","b"},fetch);if len(got)!=2||got[0]!="body:a"||got[1]!="body:b"{t.Fatal("Collect both bodies in order")}',
  'var active,calls atomic.Int32;gate:=make(chan struct{});var once sync.Once;fetch:=func(s string)string{calls.Add(1);n:=active.Add(1);defer active.Add(-1);if n>2{t.Error("Too many active requests")};if n==2{once.Do(func(){close(gate)})};select{case <-gate:case <-time.After(time.Second):t.Error("Need overlapping requests")};return s};got:=download([]string{"a","b","a","d"},fetch);if len(got)!=4||got[2]!="a"||got[3]!="d"||calls.Load()!=4||len(download(nil,fetch))!=0{t.Fatal("Preserve duplicates and input order")}',
  '',
  'Use a queue of indexes. Decide who closes it, and who waits for all results. Run go test -race ./... on a supported setup. For extra practice adapt the HTTP client lesson to report failures and cancellation.',
)
downloads.files['grader_test.go'] = downloads.files['grader_test.go'].replace(
  'import "testing"',
  'import ("testing";"sync";"sync/atomic";"time")',
)
module.exports.push(guesses, downloads)
