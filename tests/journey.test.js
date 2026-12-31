const test = require('node:test')
const assert = require('node:assert/strict')
const { check, lessons } = require('../src/engine')

test('mean reports the actual failing case and checks both zero positions', async () => {
  for (const [condition, error] of [
    ['a == 0', /mean\(0, 10\) got 0, want 5/],
    ['b == 0', /mean\(10, 0\) got 0, want 5/],
    ['a < 0', /mean\(-5, 2\) got 0, want -1.5/],
  ]) {
    await assert.rejects(
      check(
        'mean',
        'package main\nfunc mean(a,b int) float64 { if ' +
          condition +
          ' { return 0 }; return float64(a+b)/2 }',
      ),
      error,
    )
  }
})
