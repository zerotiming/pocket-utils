/**
 * Resolve after `ms` milliseconds, or reject early if `signal` aborts.
 * @param {number} ms
 * @param {AbortSignal} [signal]
 * @returns {Promise<void>}
 */
export function sleep(ms, signal) {
  if (signal?.aborted) {
    return Promise.reject(signal.reason ?? new Error('Aborted'));
  }
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal.reason ?? new Error('Aborted'));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * Retry an async operation with exponential backoff.
 * @template T
 * @param {(attempt: number) => Promise<T> | T} fn
 * @param {{ retries?: number, delay?: number, backoff?: number, signal?: AbortSignal }} [options]
 * @returns {Promise<T>}
 */
export async function retry(fn, { retries = 3, delay = 100, backoff = 2, signal } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    if (signal?.aborted) throw signal.reason ?? new Error('Aborted');
    try {
      return await fn(attempt + 1);
    } catch (error) {
      lastError = error;
      if (attempt < retries) {
        await sleep(delay * backoff ** attempt, signal);
      }
    }
  }
  throw lastError;
}

/**
 * Reject with a timeout error if `promise` does not settle within `ms`.
 * @template T
 * @param {Promise<T>} promise
 * @param {number} ms
 * @param {string} [message='Operation timed out']
 * @returns {Promise<T>}
 */
export function timeout(promise, ms, message = 'Operation timed out') {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), ms);
    promise.then(
      (value) => { clearTimeout(timer); resolve(value); },
      (error) => { clearTimeout(timer); reject(error); },
    );
  });
}

/**
 * Map over items with bounded concurrency, preserving input order.
 * @template T, R
 * @param {readonly T[]} items
 * @param {(item: T, index: number) => Promise<R> | R} mapper
 * @param {{ concurrency?: number }} [options]
 * @returns {Promise<R[]>}
 */
export function pMap(items, mapper, { concurrency = Infinity } = {}) {
  if (!Number.isInteger(concurrency) || concurrency < 1) {
    throw new RangeError('concurrency must be a positive integer');
  }
  return (async () => {
    /** @type {R[]} */
    const results = new Array(items.length);
    let nextIndex = 0;

    const worker = async () => {
      while (nextIndex < items.length) {
        const index = nextIndex++;
        results[index] = await mapper(items[index], index);
      }
    };

    const workers = Array.from(
      { length: Math.min(concurrency, items.length) },
      () => worker(),
    );
    await Promise.all(workers);
    return results;
  })();
}
