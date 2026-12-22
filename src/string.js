/**
 * Convert a string to a lowercase, hyphen-separated slug.
 * @param {string} input
 * @returns {string}
 */
export function slugify(input) {
  return input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Uppercase the first character of a string.
 * @param {string} input
 * @returns {string}
 */
export function capitalize(input) {
  return input.length === 0 ? input : input[0].toUpperCase() + input.slice(1);
}

/**
 * Convert a string to camelCase.
 * @param {string} input
 * @returns {string}
 */
export function camelCase(input) {
  return input
    .replace(/[-_\s]+(.)?/g, (_, char) => (char ? char.toUpperCase() : ''))
    .replace(/^(.)/, (char) => char.toLowerCase());
}

/**
 * Convert a string to kebab-case.
 * @param {string} input
 * @returns {string}
 */
export function kebabCase(input) {
  return input
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();
}

/**
 * Truncate a string to `max` characters, appending `suffix` when cut.
 * @param {string} input
 * @param {number} max
 * @param {string} [suffix='…']
 * @returns {string}
 */
export function truncate(input, max, suffix = '…') {
  if (!Number.isInteger(max) || max < 0) {
    throw new RangeError('max must be a non-negative integer');
  }
  if (input.length <= max) return input;
  const limit = Math.max(0, max - suffix.length);
  return input.slice(0, limit) + suffix;
}

/**
 * Escape characters with special meaning in HTML.
 * @param {string} input
 * @returns {string}
 */
export function escapeHtml(input) {
  return input.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char]);
}
