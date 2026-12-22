import test from 'node:test';
import assert from 'node:assert/strict';
import {
  chunk, unique, groupBy, compact, flatten, shuffle, sample,
  isPlainObject, pick, omit, get, deepClone, mergeDeep,
  slugify, capitalize, camelCase, kebabCase, truncate, escapeHtml,
  debounce, throttle, once, memoize,
  clamp, lerp, roundTo, sum, mean,
  sleep, retry, timeout, pMap,
} from '../src/index.js';

test('array utilities', () => {
  assert.deepEqual(chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
  assert.throws(() => chunk([1], 0), RangeError);
  assert.deepEqual(unique([1, 2, 1, 3, 2]), [1, 2, 3]);
  assert.deepEqual(unique([{ id: 1 }, { id: 1 }, { id: 2 }], (x) => x.id),
    [{ id: 1 }, { id: 2 }]);
  assert.deepEqual(groupBy(['a', 'bb', 'c'], (s) => s.length), { 1: ['a', 'c'], 2: ['bb'] });
  assert.deepEqual(compact([0, 1, false, 2, '', null, undefined, NaN]), [1, 2]);
  assert.deepEqual(flatten([1, [2, [3, [4]]]], 2), [1, 2, 3, [4]]);
  assert.deepEqual(flatten([1, [2, [3]]]), [1, 2, 3]);
  assert.deepEqual(shuffle([1, 2, 3, 4], () => 0.5).sort(), [1, 2, 3, 4]);
  assert.equal(sample([], () => 0), undefined);
  assert.equal(sample(['x', 'y'], () => 0.9), 'y');
});

test('object utilities', () => {
  assert.equal(isPlainObject({}), true);
  assert.equal(isPlainObject(Object.create(null)), true);
  assert.equal(isPlainObject(new Date()), false);
  assert.deepEqual(pick({ a: 1, b: 2, c: 3 }, ['a', 'c']), { a: 1, c: 3 });
  assert.deepEqual(omit({ a: 1, b: 2 }, ['a']), { b: 2 });
  assert.equal(get({ a: [{ b: 7 }] }, 'a[0].b'), 7);
  assert.equal(get({ a: 1 }, 'a.b.c', 'fallback'), 'fallback');

  const circular = { name: 'root' };
  circular.self = circular;
  circular.date = new Date('2026-01-01T00:00:00Z');
  circular.map = new Map([['k', new Set([1, 2])]]);
  const cloned = deepClone(circular);
  assert.notEqual(cloned, circular);
  assert.equal(cloned.self, cloned);
  assert.equal(cloned.date.getTime(), circular.date.getTime());
  assert.deepEqual(cloned.map.get('k'), new Set([1, 2]));

  const merged = mergeDeep({ a: { x: 1 } }, { a: { y: 2 }, b: 3 });
  assert.deepEqual(merged, { a: { x: 1, y: 2 }, b: 3 });
  const polluted = mergeDeep({}, JSON.parse('{"__proto__":{"polluted":true}}'));
  assert.equal(({}).polluted, undefined);
  assert.equal(Object.hasOwn(polluted, '__proto__'), false);
});

test('string utilities', () => {
  assert.equal(slugify('Café au Lait! 42'), 'cafe-au-lait-42');
  assert.equal(capitalize('hello'), 'Hello');
  assert.equal(capitalize(''), '');
  assert.equal(camelCase('hello-world_on_test'), 'helloWorldOnTest');
  assert.equal(kebabCase('helloWorld CSS_File'), 'hello-world-css-file');
  assert.equal(truncate('hello world', 6), 'hello…');
  assert.equal(truncate('short', 10), 'short');
  assert.throws(() => truncate('x', -1), RangeError);
  assert.equal(escapeHtml('<a href="x">&\'</a>'), '&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;');
});

test('function utilities', async () => {
  const calls = [];
  const fn = debounce((x) => calls.push(x), 15);
  fn(1);
  fn(2);
  fn(3);
  fn.flush();
  assert.deepEqual(calls, [3]);
  fn(4);
  fn.cancel();
  await sleep(25);
  assert.deepEqual(calls, [3]);

  let count = 0;
  const th = throttle(() => ++count, 20);
  th(); th(); th();
  assert.equal(count, 1);
  await sleep(30);
  assert.equal(count, 2);
  th.cancel();

  let called = 0;
  const onlyOnce = once((x) => { called++; return x * 2; });
  assert.equal(onlyOnce(4), 8);
  assert.equal(onlyOnce(9), 8);
  assert.equal(called, 1);

  let computed = 0;
  const mem = memoize((n) => { computed++; return n * n; });
  assert.equal(mem(5), 25);
  assert.equal(mem(5), 25);
  assert.equal(computed, 1);
  mem.clear();
  assert.equal(mem(5), 25);
  assert.equal(computed, 2);
});

test('number utilities', () => {
  assert.equal(clamp(15, 0, 10), 10);
  assert.equal(clamp(-5, 0, 10), 0);
  assert.equal(lerp(10, 20, 0.25), 12.5);
  assert.equal(roundTo(1.005, 2), 1.01);
  assert.equal(sum([1, 2, 3]), 6);
  assert.equal(mean([1, 2, 3]), 2);
  assert.equal(mean([]), 0);
});

test('async utilities', async () => {
  await sleep(5);
  const ac = new AbortController();
  const pending = sleep(1000, ac.signal);
  ac.abort();
  await assert.rejects(pending);

  let attempts = 0;
  const value = await retry(async () => {
    if (++attempts < 3) throw new Error('nope');
    return 'ok';
  }, { delay: 1 });
  assert.equal(value, 'ok');
  assert.equal(attempts, 3);
  await assert.rejects(retry(() => { throw new Error('always'); }, { retries: 1, delay: 1 }), /always/);

  await assert.rejects(timeout(sleep(100), 5, 'too slow'), /too slow/);
  assert.equal(await timeout(Promise.resolve(42), 50), 42);

  const result = await pMap([1, 2, 3, 4], async (n) => {
    await sleep(5 - n);
    return n * 10;
  }, { concurrency: 2 });
  assert.deepEqual(result, [10, 20, 30, 40]);
  assert.throws(() => pMap([1], (x) => x, { concurrency: 0 }), RangeError);
});
