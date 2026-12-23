import assert from 'node:assert/strict';
import { formatPageRanges, parsePageRanges } from '../src/lib/page-ranges';

const ok = (input: string, count: number) => {
  const r = parsePageRanges(input, count);
  assert.equal(r.error, null, `${input}: ${r.error}`);
  return r.pages;
};

assert.deepEqual(ok('1-3, 7', 10), [1, 2, 3, 7]);
assert.deepEqual(ok(' 7 , 1 - 3,2,', 10), [1, 2, 3, 7], 'order, spaces, repeats and a trailing comma');
assert.deepEqual(ok('5-3', 10), [3, 4, 5], 'reversed range');
assert.deepEqual(ok('2–4', 10), [2, 3, 4], 'long dash from a phone keyboard');
assert.deepEqual(ok('', 10), []);

for (const bad of ['0', '11', '8-11', '1-', 'abc', '1.5', '-3', '1-2-3', '1-999999999999']) {
  assert.ok(parsePageRanges(bad, 10).error, `${bad} should be refused`);
}

assert.equal(formatPageRanges([1, 2, 3, 7]), '1-3, 7');
assert.equal(formatPageRanges([4]), '4');
assert.equal(formatPageRanges([]), '');
assert.deepEqual(ok(formatPageRanges([1, 3, 4, 9, 10]), 10), [1, 3, 4, 9, 10]);

console.log('page-ranges.test.ts: all checks passed');
