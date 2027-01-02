const definitions = require('./definitions')
const catalog = definitions.catalog(
  [
    ['src/lessons/basics.js', require('./lessons/catalog/basics')],
    ['src/lessons/collections.js', require('./lessons/catalog/collections')],
    ['src/lessons/types.js', require('./lessons/catalog/types')],
    ['src/lessons/backend.js', require('./lessons/catalog/backend')],
    ['src/lessons/concurrency.js', require('./lessons/catalog/concurrency')],
    ['src/lessons/algorithms.js', require('./lessons/catalog/algorithms')],
    ['src/lessons/language.js', require('./lessons/catalog/language')],
    ['src/lessons/runtime.js', require('./lessons/catalog/runtime')],
    ['src/lessons/systems.js', require('./lessons/catalog/systems')],
    ['src/lessons/debugging.js', require('./lessons/catalog/debugging')],
    ['src/lessons/refresher.js', require('./lessons/catalog/refresher')],
    ['src/lessons/production.js', require('./lessons/catalog/production')],
    ['src/lessons/engineering.js', require('./lessons/catalog/engineering')],
  ],
  definitions.lesson,
)
const all = [...catalog.values()]
const lookup = (id) => catalog.get(id)

// Each track builds on the previous one. Keep persisted IDs stable.
const tracks = {
  basics: 'hello add bill mean even clamp label sum',
  collections: 'positive filter clone letters count find',
  foundations: 'bump area cli receive',
  refresher: 'invoice audit batch window wallet',
  types: 'describe typed parse unique',
  concurrency: 'square send parallel pool merge retry',
  tools: 'reader cleanup stream flags table config transaction',
  language: 'boundsLab assertion reflecttags transform mockstore refactor',
  runtime: 'schedule retain escape collect allocations closedlab',
  systems: 'sqlquery dedupe quorum health incident',
  services: 'project jsonReply middleware client cache limiter observe server',
  debugging: 'snapshot phantom lostwrites blocked',
  interviews: 'search tree paths coins rain pair',
}
const lessons = Object.entries(tracks).flatMap(([track, ids]) =>
  ids.split(' ').map((id) => {
    const lesson = lookup(id)
    if (!lesson || lesson.track) throw Error('Invalid course ID: ' + id)
    lesson.track = track
    return lesson
  }),
)
if (lessons.length !== all.length) throw Error('Missing course lesson')
lessons.forEach(
  (l, i) => (l.name = String(i + 1).padStart(2, '0') + ' · ' + l.title),
)
lessons.lookup = lookup
lessons.all = all
module.exports = lessons
