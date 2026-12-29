const fs = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')
const { go } = require('../engine')

const template = path.join(__dirname, 'wordfreq')
const sources = ['main.go', 'words.go']
const files = [...sources, 'PROJECT.md', 'words_test.go']
const moduleText = 'module example.com/wordfreq\n\ngo 1.22\n'

function isProject(dir) {
  return /^wordfreq-[a-zA-Z0-9]{6}$/.test(path.basename(dir))
}

async function create(root) {
  const dir = await fs.mkdtemp(path.join(root, 'wordfreq-'))
  await fs.writeFile(path.join(dir, 'go.mod'), moduleText)
  for (const name of files)
    await fs.copyFile(path.join(template, name), path.join(dir, name))
  return dir
}

// Read only regular, bounded source files. Never follow a link to another exercise.
async function readSources(dir) {
  if (!isProject(dir) || !(await fs.lstat(dir)).isDirectory())
    throw Error('Open a generated Word Frequency project.')
  const snapshot = {}
  for (const name of sources) {
    const file = path.join(dir, name)
    const stat = await fs.lstat(file)
    if (!stat.isFile() || stat.size > 256 * 1024)
      throw Error('Expected a regular source file up to 256 KiB: ' + name)
    snapshot[name] = await fs.readFile(file, 'utf8')
  }
  return snapshot
}

async function grade(snapshot, signal) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'grade-wordfreq-'))
  try {
    await fs.writeFile(path.join(dir, 'go.mod'), moduleText)
    for (const name of sources)
      await fs.writeFile(path.join(dir, name), snapshot[name])
    for (const name of ['words_test.go', 'grader_test.go'])
      await fs.copyFile(path.join(template, name), path.join(dir, name))
    const report = await go(
      ['test', '-count=1', '-timeout=5s', '.'],
      dir,
      '',
      60000,
      undefined,
      signal,
    )
    if (!/^ok\s/m.test(report)) throw Error('Tests did not complete.')
    const binary = path.join(
      dir,
      process.platform === 'win32' ? 'report.exe' : 'report',
    )
    await go(['build', '-o', binary, '.'], dir, '', 60000, undefined, signal)
    const actual = await go([], dir, 'Go code GO\n', 5000, binary, signal)
    if (actual !== 'code 1\ngo 2\n')
      throw Error(
        'Check main. Expected "code 1\\ngo 2\\n", got ' +
          JSON.stringify(actual.slice(0, 100)),
      )
  } finally {
    await fs.rm(dir, { recursive: true, force: true })
  }
}

module.exports = { create, readSources, grade, isProject, sources }
