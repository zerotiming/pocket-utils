/**
 * Delay invoking `fn` until `wait` ms have elapsed since the last call.
 * Exposes `cancel()` and `flush()`.
 * @template {(...args: any[]) => any} F
 * @param {F} fn
 * @param {number} wait
 * @param {{ leading?: boolean }} [options]
 * @returns {F & { cancel: () => void, flush: () => void }}
 */
export function debounce(fn, wait, { leading = false } = {}) {
  let timer;
  let lastArgs;
  let lastThis;
  let leadingDone = false;

  const invoke = () => {
    const args = lastArgs;
    const ctx = lastThis;
    lastArgs = lastThis = undefined;
    return fn.apply(ctx, args);
  };

  /** @type {any} */
  const debounced = function (...args) {
    lastArgs = args;
    lastThis = this;
    const callNow = leading && !leadingDone;
    if (timer !== undefined) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = undefined;
      leadingDone = false;
      if (!leading || lastArgs !== undefined) invoke();
    }, wait);
    if (callNow) {
      leadingDone = true;
      return invoke();
    }
  };

  debounced.cancel = () => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
    lastArgs = lastThis = undefined;
    leadingDone = false;
  };

  debounced.flush = () => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
      leadingDone = false;
      if (lastArgs !== undefined) return invoke();
    }
  };

  return debounced;
}

/**
 * Invoke `fn` at most once per `wait` ms. Exposes `cancel()`.
 * @template {(...args: any[]) => any} F
 * @param {F} fn
 * @param {number} wait
 * @param {{ leading?: boolean, trailing?: boolean }} [options]
 * @returns {F & { cancel: () => void }}
 */
export function throttle(fn, wait, { leading = true, trailing = true } = {}) {
  let lastCall = 0;
  let timer;
  let lastArgs;
  let lastThis;

  /** @type {any} */
  const throttled = function (...args) {
    const now = Date.now();
    if (!lastCall && !leading) lastCall = now;
    const remaining = wait - (now - lastCall);

    if (remaining <= 0 || remaining > wait) {
      if (timer !== undefined) {
        clearTimeout(timer);
        timer = undefined;
      }
      lastCall = now;
      return fn.apply(this, args);
    }

    if (trailing && timer === undefined) {
      lastArgs = args;
      lastThis = this;
      timer = setTimeout(() => {
        lastCall = leading ? Date.now() : 0;
        timer = undefined;
        if (lastArgs !== undefined) {
          const result = fn.apply(lastThis, lastArgs);
          lastArgs = lastThis = undefined;
          return result;
        }
      }, remaining);
    }
  };

  throttled.cancel = () => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
    lastArgs = lastThis = undefined;
    lastCall = 0;
  };

  return throttled;
}

/**
 * Call `fn` at most once; subsequent calls return the first result.
 * @template {(...args: any[]) => any} F
 * @param {F} fn
 * @returns {F}
 */
export function once(fn) {
  let called = false;
  /** @type {unknown} */
  let result;
  return /** @type {F} */ (function (...args) {
    if (!called) {
      called = true;
      result = fn.apply(this, args);
      fn = /** @type {F} */ (() => result);
    }
    return result;
  });
}

/**
 * Cache results of `fn` by its arguments (or by `keyFn`).
 * @template {(...args: any[]) => any} F
 * @param {F} fn
 * @param {(...args: Parameters<F>) => unknown} [keyFn]
 * @returns {F & { cache: Map<unknown, ReturnType<F>>, clear: () => void }}
 */
export function memoize(fn, keyFn) {
  const cache = new Map();
  /** @type {any} */
  const memoized = function (...args) {
    const key = keyFn ? keyFn(...args) : args[0];
    if (cache.has(key)) return cache.get(key);
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
  memoized.cache = cache;
  memoized.clear = () => cache.clear();
  return memoized;
}
