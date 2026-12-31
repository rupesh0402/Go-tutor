const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync, execFileSync } = require('node:child_process')
const { createHash } = require('node:crypto')
const repo = path.join(__dirname, '..')

function fixture(t) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'tutor menu '))
  t.after(() => fs.rmSync(home, { recursive: true, force: true }))
  for (const dir of ['bin', 'scripts', 'src'])
    fs.mkdirSync(path.join(home, dir))
  for (const file of [
    'start',
    'scripts/tools.lock',
    'package.json',
    'README.md',
    'LICENSE',
    'src/extension.js',
  ])
    fs.copyFileSync(path.join(repo, file), path.join(home, file))
  const write = (file, content) =>
    fs.writeFileSync(path.join(home, file), content, { mode: 0o755 })
  const mock = (file, body) => write('bin/' + file, '#!/bin/sh\n' + body + '\n')
  mock('uname', 'if [ "$1" = -s ]; then echo Linux; else echo x86_64; fi')
  mock('xdg-open', 'echo "$1" > "$HOME/url"')
  mock('curl', 'exit 90')
  const go = 'echo "go version go1.25.1 linux/amd64"'
  const code =
    'if [ "$1" = --version ]; then echo 1.91.0; else echo "$GO_TUTOR_WORKSPACE" > "$HOME/opened"; fi'
  mock('go', go)
  mock('gofmt', 'exit 0')
  mock('code', code)
  const run = (input) =>
    spawnSync('sh', ['start'], {
      cwd: home,
      input,
      encoding: 'utf8',
      env: { HOME: home, PATH: home + '/bin:/usr/bin:/bin' },
    })
  return { home, run, mock, write, base: path.join(home, '.go-tutor/local') }
}
test('inspect, cancel, invalid input and browser choice never install', (t) => {
  const { home, run, base } = fixture(t)
  const r = run('x\n4\n1\nn\n0\n')
  assert.equal(r.status, 0, r.stderr)
  assert.match(r.stdout, /No changes made/)
  assert.match(r.stdout, /Go: use installed/)
  assert.equal(run('3\n').status, 0)
  assert.match(
    fs.readFileSync(path.join(home, 'url'), 'utf8'),
    /^https:\/\/codespaces.new\//,
  )
  assert.ok(!fs.existsSync(base))
})
test('launch twice using installed tools and preserve the draft', (t) => {
  const { home, run, base } = fixture(t)
  const r = run('\ny\n')
  assert.equal(r.status, 0, r.stderr)
  assert.equal(
    fs.readFileSync(path.join(home, 'opened'), 'utf8').trim(),
    path.join(base, 'practice'),
  )
  const draft = path.join(base, 'practice/main.go')
  fs.writeFileSync(draft, 'draft')
  assert.equal(run('1\ny\n').status, 0)
  assert.equal(fs.readFileSync(draft, 'utf8'), 'draft')
  assert.ok(
    fs.existsSync(
      path.join(base, 'extensions/localcoach.go-drill-coach/src/extension.js'),
    ),
  )
})
test('private setup rejects tampering then recovers and reuses verified tools', (t) => {
  const { home, run, base, mock, write } = fixture(t)
  mock(
    'curl',
    'while [ "$1" != "-o" ]; do shift; done; cp "$HOME/archive" "$2"',
  )
  write('archive', 'invalid')
  assert.match(run('2\ny\n').stderr, /failed verification/)
  assert.ok(!fs.existsSync(path.join(home, 'opened')))
  fs.mkdirSync(path.join(home, 'release'))
  fs.cpSync(path.join(home, 'bin'), path.join(home, 'release/bin'), {
    recursive: true,
  })
  execFileSync('tar', ['-czf', 'archive', 'release'], { cwd: home })
  const sha = createHash('sha256')
    .update(fs.readFileSync(path.join(home, 'archive')))
    .digest('hex')
  write(
    'scripts/tools.lock',
    ['go', 'code']
      .map(
        (tool) =>
          tool +
          ' linux-amd64 ' +
          sha +
          ' https://example.invalid/archive.tar.gz\n',
      )
      .join(''),
  )
  const r = run('2\ny\n')
  assert.equal(r.status, 0, r.stderr)
  assert.ok(fs.existsSync(path.join(base, 'tools', 'go-' + sha, 'bin/go')))
  mock('curl', 'exit 90')
  assert.equal(run('2\ny\n').status, 0)
})
