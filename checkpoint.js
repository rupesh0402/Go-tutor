// Only the dedicated Docker workspace shares progress between extension hosts.
const fs = require('node:fs')
const path = require('node:path')
const { randomUUID } = require('node:crypto')
const keys = ['session', 'history', 'welcomed']

function checkpoint(local, file, root) {
  function read() {
    let data
    try {
      data = JSON.parse(fs.readFileSync(file, 'utf8'))
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
      data = Object.fromEntries(keys.map((k) => [k, local.get(k)]))
    }
    if (data.session) {
      const uri = new URL(data.session.uri)
      const filename = path.resolve(decodeURIComponent(uri.pathname))
      if (
        uri.protocol !== 'file:' ||
        uri.host ||
        !filename.startsWith(root + path.sep)
      ) {
        delete data.session
      } else {
        data.session.root = root
      }
    }
    return data
  }
  return {
    get(key, fallback) {
      return read()[key] ?? fallback
    },
    async update(key, value) {
      const data = read()
      data[key] = value
      const tmp = file + '.' + randomUUID()
      fs.writeFileSync(tmp, JSON.stringify(data), { flag: 'wx', mode: 0o600 })
      fs.renameSync(tmp, file)
      await local.update(key, value)
    },
  }
}
module.exports = checkpoint
