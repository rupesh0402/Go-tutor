const js = require('@eslint/js')
const globals = require('globals')

module.exports = [
   { ignores: ['dist/**', 'node_modules/**', '.relay/**'] },
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: { sourceType: 'commonjs', globals: { ...globals.node, ...globals.browser } },
    rules: {
      'max-lines': ['error', 1000],
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-unused-vars': ['error', { ignoreRestSiblings: true }],
    },
  },
  { files: ['playground/worker.js'], languageOptions: { globals: { ...globals.worker, Go: 'readonly' } } },
]
