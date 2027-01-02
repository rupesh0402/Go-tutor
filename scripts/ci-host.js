// Download VS Code and run the editor tests. Used by CI.
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { runTests } = require('@vscode/test-electron')

const root = path.resolve(__dirname, '..')
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'gt-'))
const practice = path.join(profile, 'practice')
fs.mkdirSync(practice)
// Keep the isolated test window independent of signed-in chat providers.
fs.mkdirSync(path.join(profile, 'User'))
fs.writeFileSync(
  path.join(profile, 'User', 'settings.json'),
  JSON.stringify({
    'chat.disableAIFeatures': true,
    'telemetry.telemetryLevel': 'off',
  }),
)

// Editor terminals may pass this flag through and launch Code as plain Node.
delete process.env.ELECTRON_RUN_AS_NODE
runTests({
  vscodeExecutablePath: process.env.VSCODE_EXECUTABLE_PATH || undefined,
  extensionDevelopmentPath: root,
  extensionTestsPath: path.join(root, 'tests', 'host-tests.js'),
  extensionTestsEnv: { GO_TUTOR_WORKSPACE: practice },
  launchArgs: [
    practice,
    '--user-data-dir=' + profile,
    '--extensions-dir=' + path.join(profile, 'extensions'),
    '--disable-workspace-trust',
    '--disable-extension=GitHub.copilot-chat',
  ],
}).catch((error) => {
  console.error(error)
  process.exit(1)
})
