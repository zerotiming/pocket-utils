/**
 * Constrain `value` to the inclusive range [min, max].
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clamp(value, min, max) {
  if (min > max) throw new RangeError('min must not exceed max');
  return Math.min(Math.max(value, min), max);
}

/**
 * Linear interpolation between `a` and `b` at factor `t`.
 * @param {number} a
 * @param {number} b
 * @param {number} t
 * @returns {number}
 */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Round `value` to `decimals` decimal places.
 * @param {number} value
 * @param {number} [decimals=0]
 * @returns {number}
 */
export function roundTo(value, decimals = 0) {
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 100) {
    throw new RangeError('decimals must be an integer between 0 and 100');
  }
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

/**
 * Sum a list of numbers (0 for an empty list).
 * @param {readonly number[]} values
 * @returns {number}
 */
export function sum(values) {
  return values.reduce((total, n) => total + n, 0);
}

/**
 * Arithmetic mean of a list of numbers (0 for an empty list).
 * @param {readonly number[]} values
 * @returns {number}
 */
export function mean(values) {
  return values.length === 0 ? 0 : sum(values) / values.length;
}
