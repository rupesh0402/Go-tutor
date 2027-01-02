// Chapter n carries forward saved sources from n-1. All tests come from this catalog.
const chapters = []
const sources = { 'main.go': 'package main\n\nfunc main() {}\n' }
const answers = { ...sources }
const tests = []
const imports = new Set(['testing'])
function chapter(
  title,
  file,
  task,
  starter,
  solution,
  test,
  deps = '',
  extra = {},
) {
  const n = chapters.length + 1
  const id = 'ledger' + String(n).padStart(2, '0')
  const src = (s) => 'package main\n\n' + s + '\n'
  const brief =
    '# Ledger · ' +
    n +
    ' of 18 · ' +
    title +
    '\n\n' +
    task +
    '\n\n## Work on ' +
    file +
    '\n\nUse integer cents and made-up data throughout this learning project. Read earlier files before making changes. Write one example and one counterexample first.\n\nRun go test -v ./... after each edit. Save your files and choose Grade Project. The coach checks earlier requirements again. A pass lets you build the next chapter from this saved snapshot. Keep each chapter folder as a recovery point.\n\n## Review\n\nWhich earlier decision made this change easier or harder? What input would invalidate your assumptions?\n'
  sources[file] = file.endsWith('.go') ? src(starter) : starter
  answers[file] = file.endsWith('.go') ? src(solution) : solution
  for (const dep of deps.split(' ').filter(Boolean)) imports.add(dep)
  if (test) tests.push('func TestChapter' + n + '(t *testing.T){' + test + '}')
  const suite = src(
    'import (\n' +
      [...imports].map((s) => JSON.stringify(s)).join('\n') +
      '\n)\n' +
      tests.join('\n'),
  )
  chapters.push({
    id,
    chapter: n,
    title: 'Ledger ' + n + ' · ' + title,
    task,
    file,
    sources: Object.keys(sources),
    test: 'ledger_test.go',
    solution: { ...answers },
    files: {
      ...sources,
      'PROJECT.md': brief,
      'ledger_test.go': suite,
      'grader_test.go': src(''),
    },
    ...extra,
  })
}
chapter(
  'Record income',
  'main.go',
  'Declare income and spent as int variables for 2500 and 800 cents. Print their difference on one line from main.',
  'func main(){}',
  'import "fmt"\nvar income,spent int=2500,800\nfunc main(){fmt.Println(income-spent)}',
  'var a,b int=income,spent;if a!=2500||b!=800{t.Fatal("Check amounts in cents")}',
  '',
  { stdin: '', stdout: '1700\n' },
)
chapter(
  'Calculate balance',
  'balance.go',
  'Write balance(in, out int) int and use it in main. Allow negative balances.',
  'func balance(in,out int)int{return 0}',
  'func balance(in,out int)int{return in-out}',
  'for _,p:=range [][2]int{{30,4},{0,6},{12,12}}{if balance(p[0],p[1])!=p[0]-p[1]{t.Fatal("Check balance",p)}}',
)
chapter(
  'Warn about spending',
  'budget.go',
  'Write over(spent, limit int) bool. Spending exactly the budget is allowed.',
  'func over(spent,limit int)bool{return false}',
  'func over(spent,limit int)bool{return spent>limit}',
  'if over(3,3)||over(0,3)||!over(4,3){t.Fatal("Check the threshold")}',
)
chapter(
  'Process payments',
  'total.go',
  'Use a loop to add the signed amounts in total(xs []int) int. Refunds reduce spending.',
  'func total(xs []int)int{return 0}',
  'func total(xs []int)int{sum:=0;for _,x:=range xs{sum+=x};return sum}',
  'if total(nil)!=0||total([]int{8,-3,9})!=14{t.Fatal("Include signed amounts")}',
)
chapter(
  'Keep a history',
  'history.go',
  'Write record(xs []int,n int) []int. Append without sharing writable elements with the original history.',
  'func record(xs []int,n int)[]int{return nil}',
  'func record(xs []int,n int)[]int{return append(append([]int{},xs...),n)}',
  'a:=[]int{8};b:=record(a,-2);if len(b)!=2||total(b)!=6||len(record(nil,0))!=1{t.Fatal("Preserve history")};b[0]=1;if a[0]!=8{t.Fatal("History changed")}',
)
chapter(
  'Summarize categories',
  'category.go',
  'Write apply(m map[string]int, category string, cents int) to add a signed amount to one category of a writable map.',
  'func apply(m map[string]int, category string,cents int){}',
  'func apply(m map[string]int, category string,cents int){m[category]+=cents}',
  'm:=map[string]int{};apply(m,"tea",6);apply(m,"bread",3);apply(m,"tea",-1);if m["tea"]!=5||m["bread"]!=3{t.Fatal("Group refunds with the original category")}',
)
chapter(
  'Model transactions',
  'entry.go',
  'Define Entry with Category string and Cents int. Use apply in summary(items []Entry) map[string]int.',
  'type Entry struct{}\nfunc summary(items []Entry)map[string]int{return nil}',
  'type Entry struct{Category string; Cents int}\nfunc summary(items []Entry)map[string]int{m:=map[string]int{};for _,e:=range items{apply(m,e.Category,e.Cents)};return m}',
  'if summary([]Entry{{"tea",5},{"tea",-2}})["tea"]!=3||len(summary(nil))!=0{t.Fatal("Combine entries")}',
)
chapter(
  'Swap storage',
  'store.go',
  'Define Store with Save(Entry) error. Write submit(s Store,e Entry) error. Call Save exactly once and preserve its error.',
  '// Declare Store and submit here.',
  'type Store interface{Save(Entry)error}\nfunc submit(s Store,e Entry)error{return s.Save(e)}',
  's:=new(ledgerSpy);if submit(s,Entry{"tea",3})!=ledgerErr||s.n!=1||s.e.Cents!=3{t.Fatal("Delegate once and preserve the cause")}',
  'errors',
)
chapter(
  'Validate before saving',
  'validate.go',
  'Write post(s Store,e Entry) error. Reject empty categories or zero cents before calling submit. Keep signed refunds valid.',
  '// Add validation before side effects.',
  'import "errors"\nfunc post(s Store,e Entry)error{if e.Category==""||e.Cents==0{return errors.New("invalid entry")};return submit(s,e)}',
  's:=new(ledgerSpy);if post(s,Entry{})==nil||post(s,Entry{"tea",0})==nil||post(s,Entry{"",1})==nil||s.n!=0||post(s,Entry{"tea",-1})!=ledgerErr||s.n!=1{t.Fatal("Validate before saving")}',
)
chapter(
  'Persist entries',
  'disk.go',
  'Write save(path string,items []Entry) error and load(path string) ([]Entry,error) with encoding/json and os. Preserve file and decoding failures.',
  '// Round-trip a list through a JSON file.',
  'import("encoding/json";"os")\nfunc save(p string,x []Entry)error{b,e:=json.Marshal(x);if e!=nil{return e};return os.WriteFile(p,b,0600)}\nfunc load(p string)([]Entry,error){b,e:=os.ReadFile(p);if e!=nil{return nil,e};var x []Entry;e=json.Unmarshal(b,&x);return x,e}',
  'p:=t.TempDir()+"/data";if _,e:=load(p);e==nil{t.Fatal("Missing file")};if save(p,[]Entry{{"tea",9}})!=nil{t.Fatal("Save")};x,e:=load(p);if e!=nil||summary(x)["tea"]!=9{t.Fatal("Round trip")};if err:=os.WriteFile(p,[]byte("{"),0600);err!=nil{t.Fatal(err)};if _,e:=load(p);e==nil{t.Fatal("Reject malformed JSON")}',
  'os',
)
chapter(
  'Write a regression test',
  'budget_test.go',
  'Write TestBudget(t *testing.T) to catch a faulty over function that rejects spending exactly the limit. Exercise both sides as well.',
  '// Write a failing test first.',
  'import "testing"\nfunc TestBudget(t *testing.T){if over(1,2)||over(2,2)||!over(3,2){t.Fatal("budget boundary")}}',
  '',
)
chapter(
  'Bind SQL arguments',
  'sql.go',
  'Write insertSQL(e Entry) (string, []any). Return INSERT INTO expenses(category,cents) VALUES (?,?) and both values as separate arguments in order. This step prepares a query for a driver.',
  '// Never concatenate input into the SQL text.',
  'func insertSQL(e Entry)(string,[]any){return "INSERT INTO expenses(category,cents) VALUES (?,?)",[]any{e.Category,e.Cents}}',
  'q,args:=insertSQL(Entry{"O\'Neil",-3});if q!="INSERT INTO expenses(category,cents) VALUES (?,?)"||len(args)!=2||args[0]!="O\'Neil"||args[1]!=-3{t.Fatal("Bind both arguments")}',
)
chapter(
  'Generate a report',
  'report.go',
  'Write report(items []Entry) <-chan map[string]int. Start a goroutine, send one summary then close.',
  '// Decide who closes the channel.',
  'func report(x []Entry)<-chan map[string]int{c:=make(chan map[string]int);go func(){defer close(c);c<-summary(x)}();return c}',
  'c:=report([]Entry{{"tea",2},{"tea",7}});if (<-c)["tea"]!=9{t.Fatal("Summary")};if _,ok:=<-c;ok{t.Fatal("Close after one report")}',
)
chapter(
  'Serve JSON',
  'handler.go',
  'Write api(items []Entry) http.Handler. GET returns a category summary as application/json. Reject POST with 405. Test in memory with httptest.',
  '// Keep network setup separate from the handler.',
  'import("net/http";"encoding/json")\nfunc api(x []Entry)http.Handler{return http.HandlerFunc(func(w http.ResponseWriter,r *http.Request){if r.Method!="GET"{w.WriteHeader(405);return};w.Header().Set("Content-Type","application/json");json.NewEncoder(w).Encode(<-report(x))})}',
  'h:=api([]Entry{{"tea",8},{"tea",-1}});w:=httptest.NewRecorder();h.ServeHTTP(w,httptest.NewRequest("GET","/",nil));var m map[string]int;if w.Code!=200||w.Result().Header.Get("Content-Type")!="application/json"||json.Unmarshal(w.Body.Bytes(),&m)!=nil||m["tea"]!=7{t.Fatal("Check the JSON response")};w=httptest.NewRecorder();h.ServeHTTP(w,httptest.NewRequest("POST","/",nil));if w.Code!=405{t.Fatal("Reject POST")}',
  'net/http/httptest encoding/json',
)
chapter(
  'Separate accounts',
  'accounts.go',
  'Write accounts(users map[string][]Entry) http.Handler. For this local simulation, a fake bearer token selects one account. Reject missing, unknown or empty tokens with 401. Delegate to api for that account only. Use fictional data only. A deployed service requires a real authentication provider.',
  '// Inspect the Authorization header before choosing a ledger.',
  'import("net/http";"strings")\nfunc accounts(users map[string][]Entry)http.Handler{return http.HandlerFunc(func(w http.ResponseWriter,r *http.Request){token,ok:=strings.CutPrefix(r.Header.Get("Authorization"),"Bearer ");x,exists:=users[token];if !ok||token==""||!exists{w.WriteHeader(401);return};api(x).ServeHTTP(w,r)})}',
  'h:=accounts(map[string][]Entry{"one":{{"tea",2}},"two":{{"food",3}}});for _,a:=range []string{"","Bearer ","one","Bearer bad","Bearer one","Bearer two"}{r:=httptest.NewRequest("GET","/",nil);r.Header.Set("Authorization",a);w:=httptest.NewRecorder();h.ServeHTTP(w,r);if a=="Bearer one"||a=="Bearer two"{var m map[string]int;if w.Code!=200||json.Unmarshal(w.Body.Bytes(),&m)!=nil||len(m)!=1||a=="Bearer one"&&m["tea"]!=2||a=="Bearer two"&&m["food"]!=3{t.Fatal("Wrong account")}}else if w.Code!=401{t.Fatal("Reject missing or invalid token")}}',
)
chapter(
  'Package the application',
  'Dockerfile',
  'Compose your handler in main, keeping the original income and spent variables. Write a two-stage Dockerfile with a Go builder, go build, COPY --from and an ENTRYPOINT. Use fictional accounts. Test locally with docker build -t ledger . after reviewing it. The coach only checks the recipe text.',
  '# Write the container recipe here.',
  'FROM golang:1.27.5-bookworm@sha256:d545147393d9f53226bb60624f0f53a6173493c9d3eb456ec800e15b9152036e AS build\nWORKDIR /app\nCOPY . .\nRUN CGO_ENABLED=0 go build -o /ledger .\nFROM scratch\nCOPY --from=build /ledger /ledger\nENTRYPOINT ["/ledger"]\n',
  '',
)
chapter(
  'Automate checks',
  '.github/workflows/test.yml',
  'Write a GitHub Actions workflow for pull_request with checkout, setup-go, go test and go vet. Inspect it locally. Publishing and deployment remain separate.',
  '# Describe your test job here.',
  'name: checks\non: pull_request\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1\n      - uses: actions/setup-go@d8cbb8045d7f43706b9177cceb36c1f91a6644d5 # v7.1.0\n        with:\n          go-version: "1.27.x"\n          check-latest: true\n      - run: go test ./...\n      - run: go vet ./...\n',
  '',
)
chapter(
  'Observe the service',
  'metrics.go',
  'Write measured(next http.Handler, hits *atomic.Int64, out io.Writer) http.Handler. Count every request and log its method without credentials. Connect measured and accounts in main. Review the service with fictional data.',
  '// Add a request counter and a minimal log.',
  'import("io";"fmt";"net/http";"sync/atomic")\nfunc measured(next http.Handler,hits *atomic.Int64,out io.Writer)http.Handler{return http.HandlerFunc(func(w http.ResponseWriter,r *http.Request){hits.Add(1);fmt.Fprintln(out,r.Method);next.ServeHTTP(w,r)})}',
  'var n atomic.Int64;var b bytes.Buffer;r:=httptest.NewRequest("GET","/",nil);r.Header.Set("Authorization","Bearer private");w:=httptest.NewRecorder();measured(api(nil),&n,&b).ServeHTTP(w,r);if w.Code!=200||n.Load()!=1||!strings.Contains(b.String(),"GET")||strings.Contains(b.String(),"private"){t.Fatal("Log the method, count calls and omit credentials")}',
  'sync/atomic bytes strings',
)
for (const spec of chapters) {
  if (spec.chapter >= 8)
    spec.files[spec.test] +=
      '\nvar ledgerErr=errors.New("offline")\ntype ledgerSpy struct{n int;e Entry}\nfunc(s *ledgerSpy) Save(e Entry)error{s.n++;s.e=e;return ledgerErr}\n'
  if (spec.chapter >= 11)
    spec.mutation = {
      file: 'budget.go',
      test: 'TestBudget',
      bad: 'package main\nfunc over(a,b int)bool{return a>=b}\n',
    }
  if (spec.chapter >= 16)
    spec.solution['main.go'] =
      'package main\nimport "net/http"\nvar income,spent int=2500,800\nfunc main(){http.ListenAndServe(":8080",accounts(map[string][]Entry{"demo":{{"tea",3}}}))}\n'
}
chapters.at(-1).solution['main.go'] =
  'package main\nimport ("net/http";"os";"sync/atomic")\nvar income,spent int=2500,800\nfunc main(){var hits atomic.Int64;http.ListenAndServe(":8080",measured(accounts(map[string][]Entry{"demo":{{"tea",3}}}),&hits,os.Stdout))}\n'
function nextChapter(spec, snapshot) {
  const next = chapters[spec.chapter]
  if (!next) return
  return {
    ...next,
    files: {
      ...next.files,
      ...Object.fromEntries(spec.sources.map((name) => [name, snapshot[name]])),
    },
  }
}
module.exports = { chapters, nextChapter }
