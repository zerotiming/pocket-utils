/**
 * Split an array into consecutive chunks of at most `size` elements.
 * @template T
 * @param {readonly T[]} array
 * @param {number} size
 * @returns {T[][]}
 */
export function chunk(array, size) {
  if (!Number.isInteger(size) || size < 1) {
    throw new RangeError('size must be a positive integer');
  }
  const result = [];
  for (let i = 0; i < array.length; i += size) {
    result.push(array.slice(i, i + size));
  }
  return result;
}

/**
 * Remove duplicate values, preserving first-seen order. Uses SameValueZero
 * equality; pass `keyFn` to deduplicate by a derived key.
 * @template T, K
 * @param {readonly T[]} array
 * @param {(item: T) => K} [keyFn]
 * @returns {T[]}
 */
export function unique(array, keyFn) {
  const seen = new Set();
  const result = [];
  for (const item of array) {
    const key = keyFn ? keyFn(item) : item;
    if (!seen.has(key)) {
      seen.add(key);
      result.push(item);
    }
  }
  return result;
}

/**
 * Group items into a plain object keyed by the result of `keyFn`.
 * @template T, K extends PropertyKey
 * @param {readonly T[]} array
 * @param {(item: T) => K} keyFn
 * @returns {Record<K, T[]>}
 */
export function groupBy(array, keyFn) {
  /** @type {Map<PropertyKey, T[]>} */
  const groups = new Map();
  for (const item of array) {
    const key = keyFn(item);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  return /** @type {Record<K, T[]>} */ (Object.fromEntries(groups));
}

/**
 * Remove falsy values (`false`, `0`, `''`, `null`, `undefined`, `NaN`).
 * @template T
 * @param {readonly T[]} array
 * @returns {Exclude<T, false | 0 | '' | null | undefined>[]}
 */
export function compact(array) {
  return array.filter(Boolean);
}

/**
 * Flatten nested arrays up to `depth` levels (default: fully flat).
 * @param {readonly unknown[]} array
 * @param {number} [depth=Infinity]
 * @returns {unknown[]}
 */
export function flatten(array, depth = Infinity) {
  const result = [];
  const walk = (items, level) => {
    for (const item of items) {
      if (Array.isArray(item) && level > 0) {
        walk(item, level - 1);
      } else {
        result.push(item);
      }
    }
  };
  walk(array, depth);
  return result;
}

/**
 * Return a shuffled copy using the Fisher-Yates algorithm.
 * @template T
 * @param {readonly T[]} array
 * @param {() => number} [rng=Math.random]
 * @returns {T[]}
 */
export function shuffle(array, rng = Math.random) {
  const copy = array.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Pick a random element from a non-empty array.
 * @template T
 * @param {readonly T[]} array
 * @param {() => number} [rng=Math.random]
 * @returns {T | undefined}
 */
export function sample(array, rng = Math.random) {
  if (array.length === 0) return undefined;
  return array[Math.floor(rng() * array.length)];
}
