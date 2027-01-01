module.exports = {
  bill: 'package main\n\nfunc bill(price, qty int) int {\n\tconst fee = 3\n\tsubtotal := price * qty\n\treturn subtotal + fee\n}\n',
  mean: 'package main\n\nfunc mean(a, b int) float64 {\n\treturn float64(a+b) / 2\n}\n',
  even: 'package main\n\nfunc even(n int) bool {\n\treturn n%2 == 0\n}\n',
  clamp:
    'package main\n\nfunc clamp(n int) int {\n\tif n < 0 {\n\t\treturn 0\n\t}\n\tif n > 100 {\n\t\treturn 100\n\t}\n\treturn n\n}\n',
  label:
    'package main\n\nfunc label(code int) string {\n\tswitch code {\n\tcase 200:\n\t\treturn "ok"\n\tcase 404:\n\t\treturn "missing"\n\t}\n\treturn "other"\n}\n',
  sum: 'package main\n\nfunc sum(n int) int {\n\ttotal := 0\n\tfor i := 1; i <= n; i++ {\n\t\ttotal += i\n\t}\n\treturn total\n}\n',
  positive:
    'package main\n\nfunc positive(nums []int) int {\n\tcount := 0\n\tfor _, n := range nums {\n\t\tif n > 0 {\n\t\t\tcount++\n\t\t}\n\t}\n\treturn count\n}\n',
  filter:
    'package main\n\nfunc filter(nums []int) []int {\n\tvar evens []int\n\tfor _, n := range nums {\n\t\tif n%2 == 0 {\n\t\t\tevens = append(evens, n)\n\t\t}\n\t}\n\treturn evens\n}\n',
  clone:
    'package main\n\nimport "slices"\n\nfunc clone(src []int) []int {\n\treturn slices.Clone(src)\n}\n',
  letters:
    'package main\n\nimport "unicode/utf8"\n\nfunc letters(s string) int {\n\treturn utf8.RuneCountInString(s)\n}\n',
  find: 'package main\n\nfunc find(m map[string]int, key string) (int, bool) {\n\tvalue, ok := m[key]\n\treturn value, ok\n}\n',
  bump: 'package main\n\nfunc bump(p *int) {\n\tif p != nil {\n\t\t*p++\n\t}\n}\n',
  area: 'package main\n\ntype Rect struct {\n\tW, H int\n}\n\nfunc (r Rect) Area() int {\n\treturn r.W * r.H\n}\n\nfunc area(w, h int) int {\n\tr := Rect{W: w, H: h}\n\treturn r.Area()\n}\n',
  describe:
    'package main\n\ntype Named interface{ Name() string }\n\nfunc describe(x Named) string {\n\tif x == nil {\n\t\treturn "unknown"\n\t}\n\treturn x.Name()\n}\n',
  typed:
    'package main\n\ntype Fault struct{}\n\nfunc (*Fault) Error() string { return "oops" }\nfunc typed(fail bool) error {\n\tif fail {\n\t\treturn &Fault{}\n\t}\n\treturn nil\n}\n',
  parse:
    'package main\n\nimport (\n\t"fmt"\n\t"strconv"\n)\n\nfunc parse(s string) (int, error) {\n\tn, e := strconv.Atoi(s)\n\tif e != nil {\n\t\treturn 0, fmt.Errorf("parse: %w", e)\n\t}\n\treturn n, nil\n}\n',
  cli: 'package main\n\nimport "errors"\n\nfunc cli(args []string) (string, error) {\n\tif len(args) != 1 || args[0] == "" {\n\t\treturn "", errors.New("name")\n\t}\n\treturn "Hello, " + args[0] + "!", nil\n}\n',
  stream:
    'package main\n\nimport (\n\t"fmt"\n\t"io"\n)\n\nfunc stream(w io.Writer, lines []string) error {\n\tfor _, s := range lines {\n\t\tif _, e := fmt.Fprintln(w, s); e != nil {\n\t\t\treturn e\n\t\t}\n\t}\n\treturn nil\n}\n',
  jsonReply:
    'package main\n\nimport (\n\t"encoding/json"\n\t"net/http"\n)\n\nfunc jsonReply(w http.ResponseWriter, name string) error {\n\tw.Header().Set("Content-Type", "application/json")\n\treturn json.NewEncoder(w).Encode(map[string]string{"name": name})\n}\n',
  receive:
    'package main\n\nfunc receive(in <-chan int) int {\n\ttotal := 0\n\tfor n := range in {\n\t\ttotal += n\n\t}\n\treturn total\n}\n',
  square:
    'package main\n\nfunc square(in <-chan int) <-chan int {\n\tout := make(chan int)\n\tgo func() {\n\t\tdefer close(out)\n\t\tfor v := range in {\n\t\t\tout <- v * v\n\t\t}\n\t}()\n\treturn out\n}\n',
  send: 'package main\n\nimport "context"\n\nfunc send(ctx context.Context, out chan<- int, n int) error {\n\tselect {\n\tcase <-ctx.Done():\n\t\treturn ctx.Err()\n\tcase out <- n:\n\t\treturn nil\n\t}\n}\n',
  parallel:
    'package main\n\nimport "sync"\n\nfunc parallel(n int) int {\n\tvar m sync.Mutex\n\tvar wg sync.WaitGroup\n\ttotal := 0\n\tfor i := 0; i < n; i++ {\n\t\twg.Add(1)\n\t\tgo func() { defer wg.Done(); m.Lock(); total++; m.Unlock() }()\n\t}\n\twg.Wait()\n\treturn total\n}\n',
  search:
    'package main\n\nimport "sort"\n\nfunc search(sorted []int, target int) int {\n\ti := sort.SearchInts(sorted, target)\n\tif i < len(sorted) && sorted[i] == target {\n\t\treturn i\n\t}\n\treturn -1\n}\n',
  hello:
    'package main\n\nimport "fmt"\n\nfunc main() {\n\tfmt.Println("Hello, Go!")\n}\n',
  add: 'package main\n\nfunc add(a, b int) int {\n\treturn a + b\n}\n',
  count:
    'package main\n\nfunc counts(words []string) map[string]int {\n\tfreq := make(map[string]int)\n\tfor _, word := range words {\n\t\tfreq[word]++\n\t}\n\treturn freq\n}\n',
  project:
    'package main\n\nimport "net/http"\n\nfunc health(w http.ResponseWriter, r *http.Request) {\n\tif r.Method != "GET" {\n\t\thttp.Error(w, "method", 405)\n\t\treturn\n\t}\n\tw.Write([]byte("ok"))\n}\n',
  pair: 'package main\n\nfunc pair(nums []int, target int) (int, int) {\n\tseen := make(map[int]int)\n\tfor j, n := range nums {\n\t\tif i, ok := seen[target-n]; ok {\n\t\t\treturn i, j\n\t\t}\n\t\tseen[n] = j\n\t}\n\treturn -1, -1\n}\n',
  table:
    'package main\n\nimport "testing"\n\nfunc TestAllowed(t *testing.T) {\n\tfor _, c := range []struct {\n\t\tage  int\n\t\twant bool\n\t}{{17, false}, {18, true}, {19, true}} {\n\t\tif got := allowed(c.age); got != c.want {\n\t\t\tt.Errorf("age %d: got %v, want %v", c.age, got, c.want)\n\t\t}\n\t}\n}\n',
  reviewadd: 'package main\n\nfunc difference(a, b int) int { return a - b }\n',
  reviewmean:
    'package main\n\nfunc half(n int) float64 { return float64(n) / 2 }\n',
  revieweven: 'package main\n\nfunc odd(n int) bool { return n%2 != 0 }\n',
  reviewcount:
    'package main\n\nfunc repeats(s []string) int {\n\tm := map[string]int{}\n\tn := 0\n\tfor _, w := range s {\n\t\tm[w]++\n\t\tif m[w] == 2 {\n\t\t\tn++\n\t\t}\n\t}\n\treturn n\n}\n',
  reviewbump:
    'package main\n\nfunc reset(p *int) {\n\tif p != nil {\n\t\t*p = 0\n\t}\n}\n',
  reviewclone:
    'package main\n\nimport "slices"\n\nfunc reversed(src []int) []int { out := slices.Clone(src); slices.Reverse(out); return out }\n',
  invoice:
    'package main\n\nimport "fmt"\n\nfunc invoice(prices []int, discount int) (int, float64) {\n\tcount, total := 0, 0\n\tfor _, price := range prices {\n\t\tif price < 0 {\n\t\t\tcontinue\n\t\t}\n\t\tcount++\n\t\ttotal += price\n\t}\n\tdiscount = max(0, min(discount, 100))\n\treturn count, float64(total) * float64(100-discount) / 100\n}\nfunc main() { fmt.Println(invoice([]int{10, 15, -1}, 10)) }\n',
  audit:
    'package main\n\nimport "strings"\n\nfunc audit(lines []string) (map[string]int, int) {\n\tcounts := make(map[string]int)\n\tbad := 0\n\tfor _, line := range lines {\n\t\tf := strings.Fields(line)\n\t\tif len(f) == 0 {\n\t\t\tbad++\n\t\t\tcontinue\n\t\t}\n\t\tlevel := strings.ToUpper(f[0])\n\t\tswitch level {\n\t\tcase "INFO", "WARN", "ERROR":\n\t\t\tcounts[level]++\n\t\tdefault:\n\t\t\tbad++\n\t\t}\n\t}\n\treturn counts, bad\n}\n',
  batch:
    'package main\n\nfunc batch(src []int, limit int) []int {\n\tvar out []int\n\tfor _, v := range src {\n\t\tif len(out) >= limit {\n\t\t\tbreak\n\t\t}\n\t\tif v > 0 {\n\t\t\tout = append(out, v)\n\t\t}\n\t}\n\treturn out\n}\n',
  window:
    'package main\n\nfunc window(s string, n int) (string, bool) {\n\tr := []rune(s)\n\tif n < 0 || n > len(r) {\n\t\treturn "", false\n\t}\n\treturn string(r[:n]), true\n}\n',
  wallet:
    'package main\n\ntype Account struct{ Balance int }\n\nfunc (a *Account) Apply(delta int) bool {\n\tif a.Balance+delta < 0 {\n\t\treturn false\n\t}\n\ta.Balance += delta\n\treturn true\n}\nfunc wallet(start int, changes []int) int {\n\ta := Account{Balance: start}\n\tfor _, change := range changes {\n\t\ta.Apply(change)\n\t}\n\treturn a.Balance\n}\n',
  pool: 'package main\n\nimport (\n\t"context"\n\t"errors"\n\t"sync"\n)\n\nfunc pool(ctx context.Context, jobs []int, workers int, work func(int) int) ([]int, error) {\n\tif workers <= 0 {\n\t\treturn nil, errors.New("workers must be positive")\n\t}\n\tout := make([]int, len(jobs))\n\tq := make(chan int)\n\tvar wg sync.WaitGroup\n\tfor range min(workers, len(jobs)) {\n\t\twg.Add(1)\n\t\tgo func() {\n\t\t\tdefer wg.Done()\n\t\t\tfor i := range q {\n\t\t\t\tif ctx.Err() != nil {\n\t\t\t\t\treturn\n\t\t\t\t}\n\t\t\t\tout[i] = work(jobs[i])\n\t\t\t}\n\t\t}()\n\t}\nfeed:\n\tfor i := range jobs {\n\t\tselect {\n\t\tcase <-ctx.Done():\n\t\t\tbreak feed\n\t\tcase q <- i:\n\t\t}\n\t}\n\tclose(q)\n\twg.Wait()\n\tif err := ctx.Err(); err != nil {\n\t\treturn nil, err\n\t}\n\treturn out, nil\n}\n',
  merge:
    'package main\n\nimport (\n\t"context"\n\t"sync"\n)\n\nfunc merge(ctx context.Context, inputs ...<-chan int) <-chan int {\n\tout := make(chan int)\n\tvar wg sync.WaitGroup\n\tfor _, in := range inputs {\n\t\twg.Add(1)\n\t\tgo func(c <-chan int) {\n\t\t\tdefer wg.Done()\n\t\t\tfor {\n\t\t\t\tselect {\n\t\t\t\tcase <-ctx.Done():\n\t\t\t\t\treturn\n\t\t\t\tcase v, ok := <-c:\n\t\t\t\t\tif !ok {\n\t\t\t\t\t\treturn\n\t\t\t\t\t}\n\t\t\t\t\tselect {\n\t\t\t\t\tcase out <- v:\n\t\t\t\t\tcase <-ctx.Done():\n\t\t\t\t\t\treturn\n\t\t\t\t\t}\n\t\t\t\t}\n\t\t\t}\n\t\t}(in)\n\t}\n\tgo func() { wg.Wait(); close(out) }()\n\treturn out\n}\n',
  retry:
    'package main\n\nimport (\n\t"context"\n\t"errors"\n\t"time"\n)\n\nfunc retry(ctx context.Context, attempts int, delay time.Duration, call func() error) error {\n\tif attempts < 1 {\n\t\treturn errors.New("no attempts")\n\t}\n\tfor i := 1; ; i++ {\n\t\tif err := ctx.Err(); err != nil {\n\t\t\treturn err\n\t\t}\n\t\terr := call()\n\t\tif err == nil || i == attempts {\n\t\t\treturn err\n\t\t}\n\t\ttimer := time.NewTimer(delay)\n\t\tselect {\n\t\tcase <-ctx.Done():\n\t\t\ttimer.Stop()\n\t\t\treturn ctx.Err()\n\t\tcase <-timer.C:\n\t\t}\n\t}\n}\n',
  unique:
    'package main\n\nfunc unique[T comparable](items []T) []T {\n\tseen := make(map[T]bool)\n\tvar out []T\n\tfor _, v := range items {\n\t\tif !seen[v] {\n\t\t\tseen[v] = true\n\t\t\tout = append(out, v)\n\t\t}\n\t}\n\treturn out\n}\n',
  reader:
    'package main\n\nimport (\n\t"bufio"\n\t"io"\n\t"strings"\n)\n\nfunc reader(r io.Reader) (int, error) {\n\ts := bufio.NewScanner(r)\n\tcount := 0\n\tfor s.Scan() {\n\t\tif strings.TrimSpace(s.Text()) != "" {\n\t\t\tcount++\n\t\t}\n\t}\n\treturn count, s.Err()\n}\n',
  cleanup:
    'package main\n\nimport (\n\t"errors"\n\t"fmt"\n\t"io"\n)\n\nfunc cleanup(c io.Closer, work func() error) (err error) {\n\tdefer func() {\n\t\tif v := recover(); v != nil {\n\t\t\terr = fmt.Errorf("work panicked: %v", v)\n\t\t}\n\t\terr = errors.Join(err, c.Close())\n\t}()\n\treturn work()\n}\n',
  flags:
    'package main\n\nimport (\n\t"errors"\n\t"flag"\n\t"fmt"\n\t"io"\n\t"os"\n)\n\nfunc run(args []string, out io.Writer) error {\n\tfs := flag.NewFlagSet("greet", flag.ContinueOnError)\n\tfs.SetOutput(io.Discard)\n\tname := fs.String("name", "", "person to greet")\n\tif err := fs.Parse(args); err != nil {\n\t\treturn err\n\t}\n\tif *name == "" || fs.NArg() != 0 {\n\t\treturn errors.New("expected -name NAME")\n\t}\n\t_, err := fmt.Fprintf(out, "Hello, %s!\\n", *name)\n\treturn err\n}\nfunc main() {\n\tif err := run(os.Args[1:], os.Stdout); err != nil {\n\t\tfmt.Fprintln(os.Stderr, err)\n\t\tos.Exit(1)\n\t}\n}\n',
  middleware:
    'package main\n\nimport (\n\t"context"\n\t"net/http"\n)\n\ntype idKey struct{}\n\nfunc requestID(ctx context.Context) string { v, _ := ctx.Value(idKey{}).(string); return v }\nfunc trace(next http.Handler) http.Handler {\n\treturn http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {\n\t\tid := r.Header.Get("X-Request-ID")\n\t\tif id == "" {\n\t\t\thttp.Error(w, "missing request ID", 400)\n\t\t\treturn\n\t\t}\n\t\tw.Header().Set("X-Request-ID", id)\n\t\tctx := context.WithValue(r.Context(), idKey{}, id)\n\t\tnext.ServeHTTP(w, r.WithContext(ctx))\n\t})\n}\n',
  client:
    'package main\n\nimport (\n\t"context"\n\t"encoding/json"\n\t"fmt"\n\t"net/http"\n)\n\nfunc fetch(ctx context.Context, client *http.Client, url string) (string, error) {\n\treq, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)\n\tif err != nil {\n\t\treturn "", err\n\t}\n\tr, err := client.Do(req)\n\tif err != nil {\n\t\treturn "", err\n\t}\n\tdefer r.Body.Close()\n\tif r.StatusCode != 200 {\n\t\treturn "", fmt.Errorf("unexpected status %d", r.StatusCode)\n\t}\n\tvar payload struct{ Name string }\n\tif err := json.NewDecoder(r.Body).Decode(&payload); err != nil {\n\t\treturn "", err\n\t}\n\treturn payload.Name, nil\n}\n',
  cache:
    'package main\n\nimport (\n\t"sync"\n\t"time"\n)\n\ntype entry struct {\n\tvalue   string\n\texpires time.Time\n}\ntype Cache struct {\n\tmu    sync.RWMutex\n\titems map[string]entry\n}\n\nfunc newCache() *Cache { return &Cache{items: make(map[string]entry)} }\nfunc (c *Cache) Put(key, value string, expires time.Time) {\n\tc.mu.Lock()\n\tdefer c.mu.Unlock()\n\tc.items[key] = entry{value, expires}\n}\nfunc (c *Cache) Get(key string, now time.Time) (string, bool) {\n\tc.mu.RLock()\n\tdefer c.mu.RUnlock()\n\tv, ok := c.items[key]\n\tif !ok || !now.Before(v.expires) {\n\t\treturn "", false\n\t}\n\treturn v.value, true\n}\n',
  server:
    'package main\n\nimport (\n\t"context"\n\t"errors"\n\t"fmt"\n\t"log"\n\t"net/http"\n\t"os"\n\t"os/signal"\n\t"sync/atomic"\n\t"time"\n)\n\nfunc server(addr string) *http.Server {\n\tmux := http.NewServeMux()\n\tvar hits atomic.Int64\n\tmux.HandleFunc("POST /hits", func(w http.ResponseWriter, r *http.Request) { hits.Add(1); w.WriteHeader(204) })\n\tmux.HandleFunc("GET /hits", func(w http.ResponseWriter, r *http.Request) { fmt.Fprint(w, hits.Load()) })\n\treturn &http.Server{Addr: addr, Handler: mux, ReadHeaderTimeout: 5 * time.Second}\n}\nfunc main() {\n\tctx, stop := signal.NotifyContext(context.Background(), os.Interrupt)\n\tdefer stop()\n\ts := server("127.0.0.1:8090")\n\tdone := make(chan error, 1)\n\tgo func() { done <- s.ListenAndServe() }()\n\tselect {\n\tcase err := <-done:\n\t\tif !errors.Is(err, http.ErrServerClosed) {\n\t\t\tlog.Print(err)\n\t\t}\n\tcase <-ctx.Done():\n\t\tlimit, cancel := context.WithTimeout(context.Background(), 5*time.Second)\n\t\tdefer cancel()\n\t\tif err := s.Shutdown(limit); err != nil {\n\t\t\tlog.Print(err)\n\t\t}\n\t}\n}\n',
  config:
    'package main\n\nimport (\n\t"encoding/json"\n\t"fmt"\n\t"io/fs"\n)\n\nfunc config(fsys fs.FS, path string) (int, error) {\n\tb, err := fs.ReadFile(fsys, path)\n\tif err != nil {\n\t\treturn 0, fmt.Errorf("read config: %w", err)\n\t}\n\tvar c struct{ Port int }\n\tif err = json.Unmarshal(b, &c); err != nil {\n\t\treturn 0, fmt.Errorf("decode config: %w", err)\n\t}\n\tif c.Port < 1 || c.Port > 65535 {\n\t\treturn 0, fmt.Errorf("invalid port %d", c.Port)\n\t}\n\treturn c.Port, nil\n}\n',
  transaction:
    'package main\n\nimport (\n\t"context"\n\t"database/sql"\n\t"fmt"\n)\n\ntype Tx interface {\n\tExecContext(context.Context, string, ...any) (sql.Result, error)\n\tCommit() error\n\tRollback() error\n}\n\nfunc transaction(ctx context.Context, tx Tx, name string) error {\n\tdefer tx.Rollback()\n\t_, err := tx.ExecContext(ctx, "INSERT INTO users(name) VALUES (?)", name)\n\tif err != nil {\n\t\treturn fmt.Errorf("insert user: %w", err)\n\t}\n\treturn tx.Commit()\n}\n',
  limiter:
    'package main\n\nimport (\n\t"sync"\n\t"time"\n)\n\nfunc limiter(limit int) func(time.Time) bool {\n\tvar mu sync.Mutex\n\tvar second int64\n\tcount := 0\n\treturn func(now time.Time) bool {\n\t\tmu.Lock()\n\t\tdefer mu.Unlock()\n\t\tif now.Unix() != second {\n\t\t\tsecond = now.Unix()\n\t\t\tcount = 0\n\t\t}\n\t\tif count >= limit {\n\t\t\treturn false\n\t\t}\n\t\tcount++\n\t\treturn true\n\t}\n}\n',
  observe:
    'package main\n\nimport (\n\t"log/slog"\n\t"net/http"\n\t"time"\n)\n\nfunc observe(log *slog.Logger, next http.Handler) http.Handler {\n\treturn http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {\n\t\tstart := time.Now()\n\t\tdefer func() { log.Info("request", "method", r.Method, "elapsed_us", time.Since(start).Microseconds()) }()\n\t\tnext.ServeHTTP(w, r)\n\t})\n}\n',
  paths:
    'package main\n\nfunc paths(graph map[int][]int, start, end int) int {\n\tq := []int{start}\n\tdist := map[int]int{start: 0}\n\tfor i := 0; i < len(q); i++ {\n\t\tv := q[i]\n\t\tif v == end {\n\t\t\treturn dist[v]\n\t\t}\n\t\tfor _, n := range graph[v] {\n\t\t\tif _, ok := dist[n]; !ok {\n\t\t\t\tdist[n] = dist[v] + 1\n\t\t\t\tq = append(q, n)\n\t\t\t}\n\t\t}\n\t}\n\treturn -1\n}\n',
  rain: 'package main\n\nfunc rain(height []int) int {\n\tlo, hi := 0, len(height)-1\n\tleft, right, total := 0, 0, 0\n\tfor lo < hi {\n\t\tif height[lo] <= height[hi] {\n\t\t\tleft = max(left, height[lo])\n\t\t\ttotal += left - height[lo]\n\t\t\tlo++\n\t\t} else {\n\t\t\tright = max(right, height[hi])\n\t\t\ttotal += right - height[hi]\n\t\t\thi--\n\t\t}\n\t}\n\treturn total\n}\n',
}
