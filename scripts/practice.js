const { create, all } = require('../src/practice')

module.exports = { create, all }
if (require.main === module) {
  const id = process.argv[2]
  if (!id) console.log(all.map((q) => q.id).join('\n'))
  else {
    try {
      const dir = create(id)
      console.log('Edit ' + dir + '/main.go, then run go test in that folder.')
    } catch (error) {
      console.error(
        error.code === 'EEXIST'
          ? 'Folder already exists. Resume your work in practice-' +
              id +
              '/main.go.'
          : error.message,
      )
      process.exitCode = 1
    }
  }
}
