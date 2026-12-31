// Only the dedicated Docker workspace shares progress between extension hosts.
const fs = require('node:fs')
const path = require('node:path')
const { randomUUID } = require('node:crypto')
const keys = [
  'session',
  'history',
  'welcomed',
  'mastery',
  'beforeAssessment',
  'learner',
  'savedLearners',
]

function checkpoint(local, file, root) {
  function read() {
    let data
    try {
      data = JSON.parse(fs.readFileSync(file, 'utf8'))
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
      data = Object.fromEntries(keys.map((k) => [k, local.get(k)]))
    }
    for (const key of ['session', 'beforeAssessment']) {
      if (!data[key]) continue
      const uri = new URL(data[key].uri)
      const filename = path.resolve(decodeURIComponent(uri.pathname))
      if (
        uri.protocol !== 'file:' ||
        uri.host ||
        !filename.startsWith(root + path.sep)
      ) {
        delete data[key]
      } else {
        data[key].root = root
      }
    }
    return data
  }
  return {
    get(key, fallback) {
      return read()[key] ?? fallback
    },
    async update(key, value) {
      return this.updateMany({ [key]: value })
    },
    async updateMany(values) {
      const data = { ...read(), ...values }
      const tmp = file + '.' + randomUUID()
      fs.writeFileSync(tmp, JSON.stringify(data), { flag: 'wx', mode: 0o600 })
      fs.renameSync(tmp, file)
      for (const [key, value] of Object.entries(values))
        await local.update(key, value)
    },
  }
}
module.exports = checkpoint
