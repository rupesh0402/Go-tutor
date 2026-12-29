const lessons = [
  ...require('./lessons/basics'),
  ...require('./lessons/collections'),
  ...require('./lessons/types'),
  ...require('./lessons/backend'),
  ...require('./lessons/concurrency'),
  ...require('./lessons/algorithms'),
]
lessons.forEach(
  (l, i) => (l.name = String(i + 1).padStart(2, '0') + ' · ' + l.title),
)
module.exports = lessons
