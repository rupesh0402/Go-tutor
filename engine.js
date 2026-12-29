const { execFile } = require('node:child_process')
const fs = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')

function selected(session, uri) {
  return Boolean(session && !session.paused && session.uri === uri)
}

function go(args, cwd, input, timeout, executable = 'go') {
  return new Promise((resolve, reject) => {
    const child = execFile(
      executable,
      args,
      {
        cwd,
        timeout,
        maxBuffer: 65536,
        env: {
          ...process.env,
          GOWORK: 'off',
          GOFLAGS: '',
          GOTOOLCHAIN: 'local',
          GOPROXY: 'off',
          GO111MODULE: 'off',
        },
      },
      (error, stdout, stderr) => {
        if (error)
          reject(
            new Error(
              error.killed
                ? 'Time limit exceeded'
                : stderr || stdout || error.message,
            ),
          )
        else resolve(stdout)
      },
    )
    child.stdin.on('error', () => {})
    child.stdin.end(input)
  })
}

module.exports = { selected }

const lessons = require('./lesson')
async function inspect(src) {
  if (process.env.GO_TUTOR_BROWSER === '1')
    return JSON.parse(
      await go([], os.tmpdir(), src, 5000, '/home/coder/inspect'),
    )
  return JSON.parse(
    await go(
      ['run', path.join(__dirname, 'inspect.go')],
      os.tmpdir(),
      src,
      30000,
    ),
  )
}
function guidance(id, src, info) {
  const lesson = lessons.find((l) => l.id === id)
  if (!src.trim() || info.pkg !== 'main') return 'Start with package main.'
  if (id === 'hello' && !info.fmt)
    return /import\s+fmt\b/.test(src)
      ? 'Put double quotes around "fmt".'
      : 'Import "fmt" for printing.'
  if (info.error) return info.error.split('\n')[0]
  const fn = { hello: 'main', project: 'health', count: 'counts' }[id] || id
  const size = info['func:' + fn]
  if (size === undefined && id === 'hello')
    return 'Add func main() {}. Go starts here.'
  if (!size)
    return id === 'hello'
      ? 'Inside main, type fmt.Println("Hello, Go!")'
      : lesson.task
  return 'Run Go Drill Coach: Run and Check to verify. ' + lesson.task
}
const tests = {
  add: 'for _,c:=range [][3]int{{3,4,7},{-2,5,3},{0,0,0},{-3,-4,-7}} {if add(c[0],c[1])!=c[2]{t.Fatal(c)}}',
  count:
    'm:=counts([]string{"a","b","a"}); if len(m)!=2 || m["a"]!=2 || m["b"]!=1 || len(counts(nil))!=0 {t.Fatal(m)}',
  project:
    'for _,method:=range []string{"GET","POST","DELETE"} {w:=httptest.NewRecorder(); health(w,httptest.NewRequest(method,"/health",nil)); if method=="GET" {if w.Code!=200 || w.Body.String()!="ok"{t.Fatal(w.Code,w.Body.String())}} else if w.Code!=405 {t.Fatal(method,w.Code)}}',
  pair: 'for _,c:=range []struct{n []int;target,a,b int}{{[]int{3,3},6,0,1},{[]int{4,-1,7},6,1,2},{[]int{2},4,-1,-1},{nil,0,-1,-1}} {a,b:=pair(c.n,c.target);if a!=c.a || b!=c.b{t.Fatal(c,a,b)}}',
}
async function check(id, src) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'go-drill-'))
  try {
    await fs.writeFile(path.join(dir, 'main.go'), src)
    if (id === 'hello') {
      const executable = path.join(
        dir,
        process.platform === 'win32' ? 'practice.exe' : 'practice',
      )
      await go(['build', '-o', executable, 'main.go'], dir, '', 60000)
      const output = await go([], dir, '', 5000, executable)
      if (output !== 'Hello, Go!\n')
        throw Error(
          'Expected Hello, Go! and one newline. Got ' +
            JSON.stringify(output.slice(0, 120)),
        )
      return
    }
    if (!tests[id]) throw Error('Unknown lesson')
    const imports = id === 'project' ? 'import "net/http/httptest"' : ''
    const suite =
      'package main\nimport "testing"\n' +
      imports +
      '\nfunc TestCoach(t *testing.T){' +
      tests[id] +
      '}\n'
    await fs.writeFile(path.join(dir, 'coach_test.go'), suite)
    const report = await go(
      ['test', '-timeout=5s', '-count=1', 'main.go', 'coach_test.go'],
      dir,
      '',
      60000,
    )
    if (!/^ok\s/m.test(report)) throw Error(report)
  } finally {
    await fs.rm(dir, { recursive: true, force: true })
  }
}
Object.assign(module.exports, { lessons, inspect, guidance, check })
