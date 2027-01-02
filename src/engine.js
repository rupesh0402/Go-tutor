const { spawn } = require('node:child_process')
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
    GO111MODULE: 'on',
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
  signal,
) {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted()
    const group = process.platform !== 'win32'
    const child = spawn(executable, args, {
      cwd,
      detached: group,
      env: runnerEnv(process.env),
    })
    let stdout = '',
      stderr = '',
      failure,
      size = 0
    const stop = (reason) => {
      failure ||= reason
      if (child.pid) {
        try {
          if (group) process.kill(-child.pid, 'SIGKILL')
          else child.kill('SIGKILL')
        } catch (e) {
          if (e.code !== 'ESRCH') child.kill('SIGKILL')
        }
      }
    }
    const cancel = () => stop(new Error('Cancelled'))
    const timer = setTimeout(
      () => stop(new Error('Time limit exceeded')),
      timeout,
    )
    signal?.addEventListener('abort', cancel, { once: true })
    child.on('error', (error) => {
      failure ||= error
    })
    for (const stream of [child.stdout, child.stderr]) {
      stream.setEncoding('utf8')
      stream.on('data', (chunk) => {
        size += Buffer.byteLength(chunk)
        if (size > 65536) return stop(new Error('Output limit exceeded'))
        if (stream === child.stdout) stdout += chunk
        else stderr += chunk
      })
    }
    child.on('close', (code) => {
      clearTimeout(timer)
      signal?.removeEventListener('abort', cancel)
      if (failure) return reject(failure)
      if (code !== 0)
        return reject(
          new Error(stderr || stdout || 'Go exited with status ' + code),
        )
      resolve(stdout)
    })
    child.stdin.on('error', () => {})
    child.stdin.end(input)
  })
}

module.exports = { selected, runnerEnv, go }

const lessons = require('./lesson')
async function inspect(src) {
  if (process.env.GO_TUTOR_BROWSER === '1') {
    const data = JSON.parse(
      await go([], os.tmpdir(), src, 5000, '/home/coder/inspect'),
    )
    // Older practice containers lack map diagnostics. Only reparse affected buffers.
    const counts = data['shape:counts']
    if (data.schema === 2 && (!counts || 'hasReturn' in counts)) return data
  }
  return JSON.parse(
    await go(
      ['run', path.join(__dirname, 'inspect.go')],
      os.tmpdir(),
      src,
      30000,
    ),
  )
}
const objectives = {
  bill: [
    ['const', 'Declare a named constant for the fee inside bill.'],
    ['var', 'Use a local variable for the subtotal inside bill.'],
  ],
  sum: [
    ['loop', 'Use a for loop inside sum to accumulate one term at a time.'],
  ],
  clamp: [['if', 'Use an if statement inside clamp to handle the boundaries.']],
  label: [['switch', 'Use a switch inside label to select the string.']],
  filter: [['append', 'Use append inside filter to grow your result slice.']],
}
const signatures = {
  add: [['int', 'int'], ['int']],
  bill: [['int', 'int'], ['int']],
  mean: [['int', 'int'], ['float64']],
  even: [['int'], ['bool']],
  clamp: [['int'], ['int']],
  label: [['int'], ['string']],
  sum: [['int'], ['int']],
  positive: [['[]int'], ['int']],
  filter: [['[]int'], ['[]int']],
  clone: [['[]int'], ['[]int']],
  letters: [['string'], ['int']],
  count: [['[]string'], ['map[string]int']],
  find: [
    ['map[string]int', 'string'],
    ['int', 'bool'],
  ],
  bump: [['*int'], []],
  area: [['int', 'int'], ['int']],
  cli: [['[]string'], ['string', 'error']],
  receive: [['<-chan int'], ['int']],
}
function objective(id, info, transfer) {
  const l = transfer || lessons.lookup(id)
  const shape = info['shape:' + l.fn]
  if (!shape || info.error) return
  const expected = !transfer && signatures[id]
  if (
    expected &&
    [shape.inputs, shape.outputs].some(
      (types, i) => (types || []).join(',') !== expected[i].join(','),
    )
  )
    return (
      'Check the signature. Expected ' +
      l.signature +
      '. Your input types are (' +
      (shape.inputs || []).join(', ') +
      ') and results are (' +
      (shape.outputs || []).join(', ') +
      '). Parameter names may differ.'
    )
  if (!info['func:' + l.fn]) return
  const missing = objectives[id]?.find(([key]) => !shape[key])
  return transfer && missing
    ? 'Use ' + missing[0] + ' inside ' + l.fn + ' for this review.'
    : missing?.[1]
}
function guidance(id, src, info) {
  const lesson = lessons.lookup(id)
  if (!src.trim() || info.pkg !== 'main')
    return 'Go ignores // comments. A runnable program belongs to package main. Write that declaration on its own line below the comments.'
  if (id === 'hello' && !info.fmt)
    return /import\s+fmt\b/.test(src)
      ? 'Put double quotes around "fmt".'
      : 'Import "fmt" to make its printing functions available. An import gives you a tool. What calls it?'
  if (info.error) return info.error.split('\n')[0]
  const issue = objective(id, info)
  if (issue) return issue
  const fn = lesson.fn
  const size = info['func:' + fn]
  if (size === undefined && id === 'hello')
    return 'Go calls func main() after initialization. Its braces enclose the instructions to run. What would empty braces do?'
  if (size === undefined) return 'Declare ' + lesson.signature + ' { }'
  if (!size)
    return id === 'hello'
      ? 'Inside main, call fmt.Println with your greeting in quotes. Which characters should appear on screen?'
      : lesson.goal
  const shape = info['shape:' + fn]
  if (id === 'count' && shape) {
    if (shape.nilMap && (!shape.hasReturn || shape.nilWrite))
      return 'A declared map starts nil. Before the loop, use make(map[string]int) to create a map you can write to. Open Read first for a worked example.'
    if (shape.shadowRange === 'words')
      return 'Use for _, word := range words { … }. The slice is words. Each word is one string. The _ skips its position. What should change for this word?'
    if (shape.hasReturn === false)
      return 'The result type is map[string]int. After the loop, return the map you built so the caller can read the totals.'
  }
  return 'Ready to run.'
}
async function checkTests(dir, src, signal) {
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
  const report = await go(args, dir, '', 60000, undefined, signal)
  if (!report.includes('--- PASS: TestAllowed '))
    throw Error('Define and run TestAllowed without skipping it.')
  for (const age of [17, 18, 19]) {
    await write('(age>=18)!=(age==' + age + ')')
    try {
      await go(args, dir, '', 60000, undefined, signal)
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
async function check(id, src, review = false, signal, reviewVersion = 2) {
  const transfer =
    review &&
    reviewVersion === 2 &&
    require('./lessons/catalog/transfer').contract(id)
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'go-drill-'))
  try {
    await fs.writeFile(
      path.join(dir, 'go.mod'),
      'module example.com/grader\n\ngo 1.22\n',
    )
    if (objectives[id] || id === 'add') {
      const info = await inspect(src)
      const issue = objective(id, info, transfer)
      if (issue) throw Error('Practice goal · ' + issue)
    }
    if (id === 'table') return await checkTests(dir, src, signal)
    await fs.writeFile(path.join(dir, 'main.go'), src)
    if (id !== 'hello') {
      const base =
        lessons.lookup(id) ||
        require('./lessons/learning/interviews').lookup(id)
      const lesson = review
        ? require('./lessons/learning/adaptive').review(base, reviewVersion)
        : base
      if (!lesson?.test) throw Error('Unknown lesson')
      const suite = testSource(lesson)
      await fs.writeFile(path.join(dir, 'coach_test.go'), suite)
      const report = await go(
        ['test', '-timeout=5s', '-count=1', 'main.go', 'coach_test.go'],
        dir,
        '',
        60000,
        undefined,
        signal,
      )
      if (!/^ok\s/m.test(report)) throw Error(report)
    }
    if (['hello', 'invoice', 'flags'].includes(id)) {
      const executable = path.join(
        dir,
        process.platform === 'win32' ? 'practice.exe' : 'practice',
      )
      await go(
        ['build', '-o', executable, 'main.go'],
        dir,
        '',
        60000,
        undefined,
        signal,
      )
      const expected = {
        hello: transfer ? 'Go\nReady\n' : 'Hello, Go!\n',
        invoice: '2 22.5\n',
        flags: 'Hello, Ada!\n',
      }[id]
      const output = await go(
        id === 'flags' ? ['-name', 'Ada'] : [],
        dir,
        '',
        5000,
        executable,
        signal,
      )
      if (output !== expected)
        throw Error(
          'Expected ' +
            JSON.stringify(expected) +
            '. Got ' +
            JSON.stringify(output.slice(0, 120)),
        )
      return
    }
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
