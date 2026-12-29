const { execFile } = require('node:child_process')
const fs = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')

function selected(session, uri) {
  return Boolean(session && !session.paused && session.uri === uri)
}

// Keep login tokens and editor integration settings out of managed Go checks.
function runnerEnv(env) {
  const allowed = [
    'HOME',
    'USER',
    'PATH',
    'TMPDIR',
    'TEMP',
    'TMP',
    'SYSTEMROOT',
    'SystemRoot',
    'USERPROFILE',
    'LOCALAPPDATA',
    'APPDATA',
    'GOROOT',
    'GOCACHE',
    'LANG',
    'LC_ALL',
  ]
  return {
    ...Object.fromEntries(
      allowed.filter((k) => env[k]).map((k) => [k, env[k]]),
    ),
    GOENV: 'off',
    GOWORK: 'off',
    GOFLAGS: '',
    GOTOOLCHAIN: 'local',
    GOPROXY: 'off',
    GO111MODULE: 'off',
  }
}

function go(
  args,
  cwd,
  input,
  timeout,
  executable = process.env.GO_TUTOR_BROWSER === '1'
    ? '/usr/local/go/bin/go'
    : 'go',
) {
  return new Promise((resolve, reject) => {
    const child = execFile(
      executable,
      args,
      {
        cwd,
        timeout,
        maxBuffer: 65536,
        env: runnerEnv(process.env),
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

module.exports = { selected, runnerEnv }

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
  const fn = lesson.fn
  const size = info['func:' + fn]
  if (size === undefined && id === 'hello')
    return 'Add func main() {}. Go starts here.'
  if (size === undefined) return 'Declare ' + lesson.signature + ' { }'
  if (!size)
    return id === 'hello'
      ? 'Inside main, type fmt.Println("Hello, Go!")'
      : lesson.goal
  return id === 'hello'
    ? 'Save, type go run main.go in the lesson terminal, then Run and Check.'
    : 'Save, type go test -v in the lesson terminal, then Run and Check.'
}
async function checkTests(dir, src) {
  await fs.writeFile(path.join(dir, 'age_test.go'), src)
  const args = [
    'test',
    '-v',
    '-run',
    '^TestAllowed$',
    '-timeout=5s',
    '-count=1',
    'age.go',
    'age_test.go',
  ]
  const write = (expr) =>
    fs.writeFile(
      path.join(dir, 'age.go'),
      'package main\nfunc allowed(age int)bool{return ' + expr + '}\n',
    )
  await write('age>=18')
  const report = await go(args, dir, '', 60000)
  if (!report.includes('--- PASS: TestAllowed '))
    throw Error('Define and run TestAllowed without skipping it.')
  for (const age of [17, 18, 19]) {
    await write('(age>=18)!=(age==' + age + ')')
    try {
      await go(args, dir, '', 60000)
    } catch (error) {
      if (
        error.message.includes('--- FAIL: TestAllowed ') &&
        !error.message.includes('panic:')
      )
        continue
      throw error
    }
    throw Error('Your test missed an incorrect result at age ' + age)
  }
}
function testSource(lesson) {
  const imports = lesson.imports
    .map((p) => 'import ' + JSON.stringify(p))
    .join('\n')
  return (
    'package main\nimport "testing"\n' +
    imports +
    '\nfunc TestCoach(t *testing.T){' +
    lesson.test +
    '}\n' +
    lesson.support +
    '\n'
  )
}
async function formattedTest(l) {
  const tool =
    process.env.GO_TUTOR_BROWSER === '1' ? '/usr/local/go/bin/gofmt' : 'gofmt'
  return go([], os.tmpdir(), testSource(l), 10000, tool)
}
async function check(id, src, review = false) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'go-drill-'))
  try {
    if (id === 'table') return await checkTests(dir, src)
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
    const base = lessons.find((l) => l.id === id)
    const lesson = review ? require('./lessons/adaptive').review(base) : base
    if (!lesson?.test) throw Error('Unknown lesson')
    const suite = testSource(lesson)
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
Object.assign(module.exports, {
  lessons,
  inspect,
  guidance,
  check,
  formattedTest,
})
