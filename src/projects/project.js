const fs = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')
const { go } = require('../engine')
const { catalog, identify } = require('./catalog')

async function write(dir, name, text) {
  const file = path.join(dir, name)
  await fs.mkdir(path.dirname(file), { recursive: true })
  await fs.writeFile(file, text, { flag: 'wx' })
}

// Only catalog paths enter the generated workspace or temporary module.
async function prepare(dir, spec, names, blank = false) {
  await write(dir, 'go.mod', 'module example.com/' + spec.id + '\n\ngo 1.22\n')
  for (const name of names) {
    const contents =
      blank && spec.sources.includes(name)
        ? ''
        : (spec.files?.[name] ??
          (await fs.readFile(path.join(__dirname, spec.id, name))))
    await write(dir, name, contents)
  }
}

async function create(root, spec = catalog[0], blank = false) {
  const dir = await fs.mkdtemp(path.join(root, spec.id + '-'))
  await prepare(
    dir,
    spec,
    [...spec.sources, 'PROJECT.md', spec.test, ...(spec.assets || [])],
    blank,
  )
  if (spec.files) {
    const tool =
      process.env.GO_TUTOR_BROWSER === '1' ? '/usr/local/go/bin/gofmt' : 'gofmt'
    const templates = spec.ticket
      ? spec.sources
      : spec.chapter && spec.file.endsWith('.go')
        ? [spec.file]
        : []
    await go(['-w', spec.test, ...templates], dir, '', 10000, tool)
  }
  return dir
}

async function readSources(dir) {
  const spec = identify(dir)
  if (!spec || !(await fs.lstat(dir)).isDirectory())
    throw Error('Open a generated project.')
  const snapshot = {}
  for (const name of spec.sources) {
    let file = dir
    const components = name.split('/')
    for (const segment of components.slice(0, -1)) {
      file = path.join(file, segment)
      if (!(await fs.lstat(file)).isDirectory())
        throw Error('Expected regular project directory for ' + name)
    }
    file = path.join(file, components.at(-1))
    const stat = await fs.lstat(file)
    if (!stat.isFile() || stat.size > 256 * 1024)
      throw Error('Expected a regular source file up to 256 KiB: ' + name)
    snapshot[name] = await fs.readFile(file, 'utf8')
  }
  return snapshot
}

async function checkRegression(snapshot, signal, spec) {
  const { test, file, bad } = spec.mutation
  for (const broken of [false, true]) {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'coach-regression-'))
    try {
      await prepare(dir, spec, [spec.test])
      for (const name of spec.sources)
        await write(dir, name, broken && name === file ? bad : snapshot[name])
      const report = await go(
        [
          'test',
          '-count=1',
          '-timeout=5s',
          '-v',
          '-run',
          '^' + test + '$',
          '.',
        ],
        dir,
        '',
        60000,
        undefined,
        signal,
      ).catch((error) => {
        if (
          broken &&
          error.message.includes('--- FAIL: ' + test + ' ') &&
          !error.message.includes('panic:')
        )
          return null
        throw error
      })
      if (broken && report !== null)
        throw Error(
          test +
            ' missed the original bug. Add an input that distinguishes the broken version.',
        )
      if (!broken && !report.includes('--- PASS: ' + test + ' '))
        throw Error('Write ' + test + ' and run it without skipping.')
    } finally {
      await fs.rm(dir, { recursive: true, force: true })
    }
  }
}
function recipeChecks(snapshot, spec) {
  if (!spec.chapter) return
  for (const [name, need] of [
    ['Dockerfile', [/^FROM /im, /go build/, /COPY --from=/i, /ENTRYPOINT/i]],
    [
      '.github/workflows/test.yml',
      [
        /pull_request/,
        /actions\/checkout/,
        /actions\/setup-go/,
        /go test/,
        /go vet/,
      ],
    ],
  ]) {
    if (spec.sources.includes(name)) {
      const lines = snapshot[name].replace(/^\s*#.*$/gm, '')
      if (!need.every((re) => re.test(lines)))
        throw Error(
          'Check ' +
            name +
            ' against PROJECT.md. The coach checks for required steps only.',
        )
    }
  }
}
async function grade(snapshot, signal, spec = catalog[0]) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'grade-' + spec.id + '-'))
  try {
    await prepare(dir, spec, [spec.test, 'grader_test.go'])
    for (const name of spec.sources) await write(dir, name, snapshot[name])
    const run = (args) => go(args, dir, '', 60000, undefined, signal)
    const report = await run(['test', '-count=1', '-timeout=5s', '.'])
    if (!/^ok\s/m.test(report)) throw Error('Tests did not complete.')
    recipeChecks(snapshot, spec)
    if (spec.mutation) await checkRegression(snapshot, signal, spec)
    const binary = path.join(
      dir,
      process.platform === 'win32' ? 'report.exe' : 'report',
    )
    await run(['build', '-o', binary, '.'])
    if (spec.stdout === undefined) return
    const actual = await go([], dir, spec.stdin, 5000, binary, signal)
    if (actual !== spec.stdout)
      throw Error(
        'Check main. Expected ' +
          JSON.stringify(spec.stdout) +
          ', got ' +
          JSON.stringify(actual.slice(0, 100)),
      )
  } finally {
    await fs.rm(dir, { recursive: true, force: true })
  }
}

module.exports = { create, readSources, grade, identify, catalog }
