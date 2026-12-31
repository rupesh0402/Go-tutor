function ticket(
  id,
  title,
  report,
  file,
  bug,
  fix,
  check,
  regression,
  deps = '',
) {
  const test = 'TestRegression'
  const src = (body) => 'package main\n\n' + body + '\n'
  const first = src(bug)
  const spec = {
    id,
    title,
    task: report,
    ticket: true,
    file,
    sources: ['main.go', file, 'regression_test.go'],
    test: 'acceptance_test.go',
    mutation: { file, test, bad: first },
    files: {
      'main.go': src('func main(){}'),
      [file]: first,
      'regression_test.go': src(
        '// Add TestRegression here. It must catch the original defect.',
      ),
      'acceptance_test.go': src(
        'import "testing"\n' +
          deps +
          '\nfunc TestAcceptance(t *testing.T){' +
          check +
          '}',
      ),
      'grader_test.go': src(''),
      'PROJECT.md':
        '# ' +
        title +
        '\n\n' +
        report +
        '\n\n## Reproduce and deliver\n\n1. In this new exercise folder, use git init and git switch -c fix/' +
        id +
        ' if you have Git. Record the starting state locally.\n2. Read the code and run go test -v. Write a hypothesis before editing.\n3. In regression_test.go add TestRegression. Run go test -run TestRegression and confirm it fails for the original bug.\n4. Repair ' +
        file +
        ' without changing the public contract. Run go test -v and go vet ./... then go test -race ./... if supported.\n5. Choose Grade Project. It checks your test against the original broken code as well as your repair.\n6. Review git diff. Write a local PR summary with the cause, evidence, trade-offs and remaining risk. Commit your fix locally if desired. No push is necessary.\n',
    },
  }
  spec.solution = {
    'main.go': spec.files['main.go'],
    [file]: src(fix),
    'regression_test.go': src(
      'import "testing"\n' +
        deps +
        '\nfunc TestRegression(t *testing.T){' +
        regression +
        '}',
    ),
  }
  return spec
}
const tickets = [
  ticket(
    'ticket104',
    'GO-104 · Missing deposits',
    'Two cashiers read the same balance before either updates it. Credit must apply a signed change to the current balance under one lock, even if the caller passes a stale snapshot. Keep the legacy signature.',
    'account.go',
    'import "sync"\ntype Account struct {mu sync.Mutex; Balance int}\nfunc(a *Account)Credit(snapshot,delta int){a.mu.Lock();defer a.mu.Unlock();a.Balance=snapshot+delta}',
    'import "sync"\ntype Account struct {mu sync.Mutex; Balance int}\nfunc(a *Account)Credit(snapshot,delta int){a.mu.Lock();defer a.mu.Unlock();a.Balance+=delta}',
    'a:=new(Account);var wg sync.WaitGroup;for range 90{wg.Add(1);go func(){defer wg.Done();a.Credit(0,1)}()};wg.Wait();a.Credit(0,-2);if a.Balance!=88{t.Fatalf("balance got %d, want 88",a.Balance)}',
    'a:=new(Account);var wg sync.WaitGroup;wg.Add(2);for range 2{go func(){defer wg.Done();a.Credit(0,5)}()};wg.Wait();if a.Balance!=10{t.Fatal("Lost update")}',
    'import "sync"',
  ),
  ticket(
    'ticket207',
    'GO-207 · Changing receipts',
    'Support observes that editing an exported receipt changes a saved order. Preserve the item order and isolate both copies.',
    'receipt.go',
    'func receipt(items []string)[]string{return items[:]}',
    'func receipt(items []string)[]string{return append([]string{},items...)}',
    'a:=[]string{"tea","bread"};b:=receipt(a);if len(receipt(nil))!=0||len(b)!=2||b[0]!="tea"||b[1]!="bread"{t.Fatal("Preserve items")};a[0]="milk";if b[0]!="tea"{t.Fatal("Receipt changed")}',
    'a:=[]string{"tea"};b:=receipt(a);b[0]="milk";if a[0]!="tea"{t.Fatal("Mutated input")}',
  ),
  ticket(
    'ticket310',
    'GO-310 · A retry charges twice',
    'Replayed events share an ID. Apply each successful event exactly once in a single consumer. Leave failed events eligible for retry.',
    'consumer.go',
    'func process(seen map[string]bool,id string,write func()error)error{return write()}',
    'func process(seen map[string]bool,id string,write func()error)error{if seen[id]{return nil};if e:=write();e!=nil{return e};seen[id]=true;return nil}',
    'm:=map[string]bool{};if process(m,"a",func()error{return errors.New("retry")})==nil||m["a"]{t.Fatal("Preserve failures")};n:=0;for _,k:=range []string{"a","b","a"}{if process(m,k,func()error{n++;return nil})!=nil{t.Fatal(k)}};if n!=2{t.Fatal("Expected two writes")}',
    'n:=0;m:=map[string]bool{};write:=func()error{n++;return nil};if err:=process(m,"a",write);err!=nil{t.Fatal(errors.New("first write"))};process(m,"a",write);if n!=1{t.Fatal("duplicate")}',
    'import "errors"',
  ),
]
module.exports = tickets
