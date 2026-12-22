/** @type {Set<string>} */
const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Check whether a value is a plain object (plain prototype only).
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
export function isPlainObject(value) {
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

/**
 * Return a copy of `object` containing only `keys`.
 * @template {object} T
 * @param {T} object
 * @param {readonly (keyof T)[]} keys
 * @returns {Partial<T>}
 */
export function pick(object, keys) {
  /** @type {Partial<T>} */
  const result = {};
  for (const key of keys) {
    if (Object.hasOwn(object, key)) {
      result[key] = object[key];
    }
  }
  return result;
}

/**
 * Return a copy of `object` without `keys`.
 * @template {object} T
 * @param {T} object
 * @param {readonly (keyof T)[]} keys
 * @returns {Partial<T>}
 */
export function omit(object, keys) {
  const excluded = new Set(keys);
  /** @type {Partial<T>} */
  const result = {};
  for (const key of Reflect.ownKeys(object)) {
    if (!excluded.has(key) && Object.hasOwn(object, key)) {
      Object.defineProperty(result, key, Object.getOwnPropertyDescriptor(object, key));
    }
  }
  return result;
}

/**
 * Read a nested value by dot/bracket path, returning `fallback` if missing.
 * @param {unknown} object
 * @param {string} path
 * @param {unknown} [fallback]
 * @returns {unknown}
 */
export function get(object, path, fallback) {
  const parts = path
    .replace(/\[(\d+)\]/g, '.$1')
    .split('.')
    .filter(Boolean);
  let current = object;
  for (const part of parts) {
    if (current === null || current === undefined || !Object.hasOwn(Object(current), part)) {
      return fallback;
    }
    current = /** @type {Record<string, unknown>} */ (current)[part];
  }
  return current === undefined ? fallback : current;
}

/**
 * Recursively clone plain objects, arrays, Dates, RegExps, Maps, and Sets,
 * preserving circular references.
 * @template T
 * @param {T} value
 * @returns {T}
 */
export function deepClone(value) {
  /** @type {WeakMap<object, unknown>} */
  const seen = new WeakMap();

  const clone = (/** @type {any} */ input) => {
    if (input === null || typeof input !== 'object') return input;
    if (seen.has(input)) return seen.get(input);

    if (input instanceof Date) return new Date(input.getTime());
    if (input instanceof RegExp) return new RegExp(input.source, input.flags);
    if (input instanceof Map) {
      const result = new Map();
      seen.set(input, result);
      for (const [k, v] of input) result.set(clone(k), clone(v));
      return result;
    }
    if (input instanceof Set) {
      const result = new Set();
      seen.set(input, result);
      for (const v of input) result.add(clone(v));
      return result;
    }
    if (Array.isArray(input)) {
      /** @type {unknown[]} */
      const result = [];
      seen.set(input, result);
      for (const item of input) result.push(clone(item));
      return result;
    }

    const result = Object.create(Object.getPrototypeOf(input));
    seen.set(input, result);
    for (const key of Reflect.ownKeys(input)) {
      const descriptor = Object.getOwnPropertyDescriptor(input, key);
      if (descriptor && 'value' in descriptor) {
        Object.defineProperty(result, key, { ...descriptor, value: clone(descriptor.value) });
      } else if (descriptor) {
        Object.defineProperty(result, key, descriptor);
      }
    }
    return result;
  };

  return clone(value);
}

/**
 * Recursively merge own enumerable properties of sources into `target`.
 * Rejects prototype-polluting keys; never mutates the sources.
 * @template {Record<string, any>} T
 * @param {T} target
 * @param {...Record<string, any>} sources
 * @returns {T}
 */
export function mergeDeep(target, ...sources) {
  const isMergeable = (/** @type {unknown} */ v) =>
    isPlainObject(v) || Array.isArray(v);

  const mergeInto = (/** @type {any} */ dest, /** @type {any} */ src) => {
    for (const key of Object.keys(src)) {
      if (UNSAFE_KEYS.has(key)) continue;
      const value = src[key];
      if (isMergeable(value)) {
        const base = isPlainObject(value) ? (isPlainObject(dest[key]) ? dest[key] : {}) :
          (Array.isArray(dest[key]) ? dest[key] : []);
        dest[key] = mergeInto(Array.isArray(value) ? base.slice() : { ...base }, value);
      } else {
        dest[key] = value;
      }
    }
    return dest;
  };

  let result = isPlainObject(target) ? { ...target } : target;
  for (const source of sources) {
    if (isPlainObject(source)) {
      result = mergeInto(result, source);
    }
  }
  return result;
}
