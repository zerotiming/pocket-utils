# pocket-utils

A small, dependency-free collection of JavaScript utility functions for working with arrays, objects, strings, functions, numbers, and asynchronous code. Zero dependencies, ESM-only, Node 18+.

## Installation

Install directly from GitHub:

```sh
npm install github:zerotiming/pocket-utils
```

Or import the files directly:

```js
import { chunk, slugify, retry } from './src/index.js';
```

## API

### Arrays

| Function | Description |
| --- | --- |
| `chunk(array, size)` | Split into chunks of at most `size` items. |
| `unique(array, keyFn?)` | Deduplicate while preserving order; optional key selector. |
| `groupBy(array, keyFn)` | Group items into a plain object keyed by `keyFn(item)`. |
| `compact(array)` | Remove falsy values. |
| `flatten(array, depth = Infinity)` | Flatten nested arrays to the given depth. |
| `shuffle(array, rng?)` | Return a shuffled copy (Fisher-Yates). |
| `sample(array, rng?)` | Return a random element, or `undefined` if empty. |

### Objects

| Function | Description |
| --- | --- |
| `isPlainObject(value)` | Check for a plain object prototype. |
| `pick(object, keys)` | Copy only the listed own properties. |
| `omit(object, keys)` | Copy all own properties except the listed ones. |
| `get(object, path, fallback?)` | Read a nested value by dot/bracket path. |
| `deepClone(value)` | Recursive clone supporting circular refs, Dates, RegExps, Maps, and Sets. |
| `mergeDeep(target, ...sources)` | Recursive merge that rejects prototype-polluting keys. |

### Strings

| Function | Description |
| --- | --- |
| `slugify(input)` | Lowercase, ASCII, hyphen-separated slug. |
| `capitalize(input)` | Uppercase the first character. |
| `camelCase(input)` | Convert to camelCase. |
| `kebabCase(input)` | Convert to kebab-case. |
| `truncate(input, max, suffix = '…')` | Truncate to `max` characters. |
| `escapeHtml(input)` | Escape `& < > " '`. |

### Functions

| Function | Description |
| --- | --- |
| `debounce(fn, wait, { leading })` | Delay calls until `wait` ms of quiet; has `cancel()` and `flush()`. |
| `throttle(fn, wait, { leading, trailing })` | At most one call per `wait` ms; has `cancel()`. |
| `once(fn)` | Call `fn` once and cache its result. |
| `memoize(fn, keyFn?)` | Cache results by first argument or custom key; has `cache` and `clear()`. |

### Numbers

| Function | Description |
| --- | --- |
| `clamp(value, min, max)` | Constrain to an inclusive range. |
| `lerp(a, b, t)` | Linear interpolation. |
| `roundTo(value, decimals)` | Round to a fixed number of decimal places. |
| `sum(values)` / `mean(values)` | Sum or average a list of numbers. |

### Async

| Function | Description |
| --- | --- |
| `sleep(ms, signal?)` | Abortable delay. |
| `retry(fn, { retries, delay, backoff, signal })` | Retry with exponential backoff. |
| `timeout(promise, ms, message?)` | Reject if a promise takes too long. |
| `pMap(items, mapper, { concurrency })` | Map with bounded concurrency, preserving order. |

## Examples

```js
import { chunk, groupBy, slugify, pMap, retry } from 'pocket-utils';

chunk([1, 2, 3, 4, 5], 2);            // [[1, 2], [3, 4], [5]]
groupBy(['a', 'bb', 'c'], s => s.length); // { 1: ['a', 'c'], 2: ['bb'] }
slugify('Café au Lait!');              // 'cafe-au-lait'

const pages = await pMap([1, 2, 3], id =>
  retry(() => fetchPage(id), { retries: 3, delay: 50 }),
  { concurrency: 2 }
);
```

## Tests

```sh
npm test
```

## License

Licensed under the MIT-No Deepseek v4.1 Flash License (MITND). See [LICENSE](./LICENSE) for the full terms, including the exclusion of the Restricted Party defined in Section 2.
