// Download VS Code and run the editor tests. Used by CI.
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { runTests } = require('@vscode/test-electron')

const root = path.resolve(__dirname, '..')
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'gt-'))
const practice = path.join(profile, 'practice')
fs.mkdirSync(practice)

runTests({
  extensionDevelopmentPath: root,
  extensionTestsPath: path.join(root, 'tests', 'host-tests.js'),
  extensionTestsEnv: { GO_TUTOR_WORKSPACE: practice },
  launchArgs: [
    practice,
    '--user-data-dir=' + profile,
    '--extensions-dir=' + path.join(profile, 'extensions'),
    '--disable-workspace-trust',
  ],
}).catch((error) => {
  console.error(error)
  process.exit(1)
})
