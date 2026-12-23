const { test } = require('node:test');
const assert = require('node:assert');
const { parseMonthYear } = require('../src/utils/monthRange');

test('parseMonthYear returns the half-open range for December 2026', () => {
  assert.deepStrictEqual(parseMonthYear(12, 2026), {
    month: 12,
    year: 2026,
    start: '2026-12-01 00:00:00',
    end: '2027-01-01 00:00:00'
  });
});

test('parseMonthYear rejects invalid months and years', () => {
  for (const [month, year] of [
    [0, 2026],
    [13, 2026],
    ['abc', 2026],
    [1.5, 2026],
    [1, 1999],
    [1, 2101]
  ]) {
    assert.strictEqual(parseMonthYear(month, year), null);
  }
});

test('parseMonthYear defaults to the current month and year', () => {
  const now = new Date();
  const result = parseMonthYear();
  assert.strictEqual(result.month, now.getMonth() + 1);
  assert.strictEqual(result.year, now.getFullYear());
  assert.strictEqual(result.start, `${result.year}-${String(result.month).padStart(2, '0')}-01 00:00:00`);
});
