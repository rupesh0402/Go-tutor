const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')
const { lessons, check } = require('../src/engine')
const { create, next, delay, starter } = require('../src/course')
test('progress skips prior passes and stays complete', () => {
  assert.equal(next('invoice', { audit: { passes: 1 } }).id, 'batch')
  assert.equal(next('pair', {}), undefined)
  assert.equal(new Set(lessons.map((l) => l.id)).size, lessons.length)
  assert.ok(delay({ failures: 2 }) < delay({}))
  assert.match(
    require('../src/lessons/learning/adaptive').miss(
      {},
      {},
      lessons[1],
      'missing return',
    ),
    /path/,
  )
})
test('no overwritten practice files', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'tutor-check-'))
  try {
    const file = await create(dir, lessons[1])
    await fs.writeFile(file, 'my attempt')
    const other = await create(dir, lessons[1])
    assert.notEqual(file, other)
    assert.equal(await fs.readFile(file, 'utf8'), 'my attempt')
  } finally {
    await fs.rm(dir, { recursive: true, force: true })
  }
})
const fixtures = {
  bill: 'const fee=3;subtotal:=price*qty;return subtotal+fee',
  mean: 'return float64(a+b)/2',
  even: 'return n%2==0',
  clamp: 'if n<0{return 0};if n>100{return 100};return n',
  label:
    'switch code{case 200:return "ok";case 404:return "missing"};return "other"',
  sum: 's:=0;for i:=1;i<=n;i++{s+=i};return s',
  positive: 's:=0;for _,x:=range nums{if x>0{s++}};return s',
  filter: 'var r []int;for _,v:=range nums{if v%2==0{r=append(r,v)}};return r',
  clone: 'return append([]int{},src...)',
  letters: 'return len([]rune(s))',
  find: 'v,ok:=m[key];return v,ok',
  bump: 'if p!=nil{*p++}',
  area: [
    'type Rect struct{W,H int}\nfunc(r Rect)Area()int{return r.W*r.H}',
    'return Rect{w,h}.Area()',
  ],
  describe: [
    'type Named interface{Name()string}',
    'if x==nil{return "unknown"};return x.Name()',
  ],
  typed: [
    'type Fault struct{}\nfunc(*Fault)Error()string{return "oops"}',
    'if fail{return &Fault{}};return nil',
  ],
  parse: [
    'import ("strconv";"fmt")',
    'n,e:=strconv.Atoi(s);if e!=nil{return 0,fmt.Errorf("parse: %w",e)};return n,nil',
  ],
  cli: [
    'import "errors"',
    'if len(args)!=1||args[0]==""{return "",errors.New("name")};return "Hello, "+args[0]+"!",nil',
  ],
  stream: [
    'import ("fmt";"io")',
    'for _,s:=range lines{if _,e:=fmt.Fprintln(w,s);e!=nil{return e}};return nil',
  ],
  jsonReply: [
    'import ("net/http";"encoding/json")',
    'w.Header().Set("Content-Type","application/json");return json.NewEncoder(w).Encode(map[string]string{"name":name})',
  ],
  receive: 's:=0;for v:=range in{s+=v};return s',
  square:
    'out:=make(chan int);go func(){defer close(out);for v:=range in{out<-v*v}}();return out',
  send: [
    'import "context"',
    'select{case <-ctx.Done():return ctx.Err();case out<-n:return nil}',
  ],
  parallel: [
    'import "sync"',
    'var m sync.Mutex;var wg sync.WaitGroup;total:=0;for i:=0;i<n;i++{wg.Add(1);go func(){defer wg.Done();m.Lock();total++;m.Unlock()}()};wg.Wait();return total',
  ],
  search: [
    'import "sort"',
    'i:=sort.SearchInts(sorted,target);if i<len(sorted)&&sorted[i]==target{return i};return -1',
  ],
}
for (const [id, f] of Object.entries(fixtures)) {
  test(id, async () => {
    const l = lessons.lookup(id)
    const [decl, body] = Array.isArray(f) ? f : ['', f]
    await check(id, starter(l) + decl + '\n' + l.signature + '{' + body + '}')
  })
}
test('learner tests must reject broken implementations', async () => {
  const src =
    'package main\nimport "testing"\nfunc TestAllowed(t *testing.T){for _,c:=range []struct{n int;want bool}{{17,false},{18,true},{19,true}}{if allowed(c.n)!=c.want{t.Error(c)}}}'
  await check('table', src)
  await assert.rejects(
    check('table', src.replace(',{19,true}', '')),
    /missed.*19/,
  )
})
test('empty Docker practice recovers despite welcomed and preserves saved work', async (t) => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'go startup '))
  t.after(() => fs.rm(root, { recursive: true, force: true }))
  const { ensureLesson } = require('../src/course')
  const state = { welcomed: true, history: { hello: { passes: 1 } } }
  const store = {
    get: (key) => state[key],
    update: (key, value) => {
      state[key] = value
    },
  }
  const first = await ensureLesson(root, store)
  assert.equal(first.id, 'hello')
  const file = new URL(first.uri)
  assert.match(await fs.readFile(file, 'utf8'), /01 · Hello, Go!/)
  await fs.writeFile(file, 'my draft')
  assert.equal((await ensureLesson(root, store)).uri, first.uri)
  assert.equal(await fs.readFile(file, 'utf8'), 'my draft')
  await fs.rename(new URL('.', file), path.join(root, 'archived'))
  const replacement = await ensureLesson(root, store)
  assert.notEqual(replacement.uri, first.uri)
  assert.equal(replacement.id, 'hello')
  assert.equal(state.history.hello.passes, 1)
})
