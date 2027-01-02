// Rebuild the notebook from per-learner counters. Never persist source or diagnostics.
const lessons = require('../../lesson')
const labels = {
  syntax: [
    'Syntax',
    'Match quotes, braces and parentheses around the reported line.',
  ],
  unused: [
    'Unused names',
    'Check imports and local bindings after a refactor.',
  ],
  undefined: [
    'Unknown names',
    'Trace the declaration and the scope where it is visible.',
  ],
  return: ['Missing result', 'Follow every branch to a return statement.'],
  types: [
    'Type mismatch',
    'Compare each argument and result with the declared type.',
  ],
  bounds: [
    'Bounds',
    'Trace the first and last valid index, then try empty input.',
  ],
  nil: [
    'Nil values',
    'Find the first operation that requires an initialized value.',
  ],
  alias: [
    'Shared storage',
    'Change a result element. Which input values should stay the same?',
  ],
  blocked: [
    'Blocked work',
    'Identify each waiting operation and what can release it.',
  ],
  behavior: [
    'Unexpected result',
    'Predict an ordinary result and a boundary result before running them.',
  ],
  compile: [
    'Build or practice goal',
    'Compare your function and the required signature and construct.',
  ],
  panic: [
    'Panic',
    'Reproduce the smallest input that reaches the failing line.',
  ],
}
function entries(history) {
  const passed = lessons.filter((l) => history[l.id]?.passes).length
  return lessons
    .flatMap((l) => {
      const row = history[l.id]
      const counts = Object.entries(row?.mistakes || {})
        .filter(([k, n]) => Object.hasOwn(labels, k) && n > 0)
        .sort((a, b) => b[1] - a[1])
      if (!counts.length) return []
      const total = counts.reduce((sum, [, n]) => sum + n, 0)
      const remaining = row.reviewDue - passed
      const due =
        row.reviewDue != null && (remaining <= 0 || passed === lessons.length)
      const status = due
        ? 'Review due'
        : row.reviewDue != null
          ? 'Review after ' +
            remaining +
            ' more lesson' +
            (remaining === 1 ? '' : 's')
          : row.independent
            ? 'Passed independently'
            : row.passes
              ? 'Passed with practice'
              : 'Still practicing'
      return [
        {
          id: l.id,
          label: l.name,
          total,
          due,
          description: status,
          detail: counts.map(([k, n]) => labels[k][0] + ' × ' + n).join(' · '),
          advice: labels[counts[0][0]][1],
          passed: !!row.passes,
          stats:
            row.attempts +
            ' attempts · ' +
            row.passes +
            ' passes · ' +
            row.independent +
            ' independent passes · ' +
            (row.reviews || 0) +
            ' reviews',
        },
      ]
    })
    .sort((a, b) => Number(b.due) - Number(a.due) || b.total - a.total)
}
async function open(ui, history, retry) {
  const list = entries(history)
  if (!list.length)
    return ui.showInformationMessage(
      'No mistakes recorded yet. Only failed manual lesson runs count.',
    )
  const entry = await ui.showQuickPick(list, {
    title: 'Mistake notebook · due reviews first',
    matchOnDetail: true,
  })
  if (!entry) return
  const action = entry.passed ? 'Independent retry' : 'Practice again'
  const detail = [
    entry.detail,
    entry.stats,
    entry.advice,
    entry.passed
      ? 'Try a fresh check without hints. A miss schedules review. Your previous lesson resumes afterward.'
      : 'Open a fresh practice folder. Your original file stays in place.',
  ].join('\n\n')
  const pick = await ui.showInformationMessage(
    entry.label,
    { modal: true, detail },
    action,
  )
  if (pick === action) return retry(entry)
}
module.exports = { entries, open }
