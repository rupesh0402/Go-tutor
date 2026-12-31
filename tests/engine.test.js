const test = require('node:test')
const assert = require('node:assert/strict')
const engine = require('../src/engine')
test('only the selected file receives coaching, including after restore', () => {
  const session = JSON.parse(JSON.stringify({ uri: 'file:///a/main.go' }))
  assert.equal(engine.selected(session, session.uri), true)
  assert.equal(engine.selected(session, 'file:///b/main.go'), false)
  assert.equal(
    engine.selected({ ...session, paused: true }, session.uri),
    false,
  )
  assert.equal(engine.selected(undefined, session.uri), false)
})
const hello =
  'package main\n// greeting\nimport ("fmt")\nfunc main(){fmt.Println("Hello, Go!")}'
test('Go parser and actual output', async () => {
  const info = await engine.inspect(hello)
  assert.match(engine.guidance('hello', hello, info), /Run and Check/)
  await engine.check('hello', hello)
  await assert.rejects(
    engine.check('hello', hello.replace('Go!', 'Go')),
    /Expected/,
  )
  await assert.rejects(
    engine.check('hello', hello.replace('Println', 'Bad')),
    /undefined/,
  )
})
for (const [id, src] of Object.entries({
  add: 'func add(x,y int)int{return x+y}',
  count:
    'func counts(s []string)map[string]int{m:=map[string]int{};for _,v:=range s{m[v]++};return m}',
  project:
    'import "net/http"\nfunc health(w http.ResponseWriter,r *http.Request){if r.Method!="GET"{w.WriteHeader(405);return};w.Write([]byte("ok"))}',
  pair: 'func pair(n []int,t int)(int,int){m:=map[int]int{};for j,v:=range n{if i,ok:=m[t-v];ok{return i,j};m[v]=j};return -1,-1}',
}))
  test(id, () => engine.check(id, 'package main\n' + src))
test('incorrect function fails', () =>
  assert.rejects(
    engine.check('add', 'package main\nfunc add(a,b int)int{return 0}'),
    /FAIL/,
  ))
