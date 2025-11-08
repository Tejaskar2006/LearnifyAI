/**
 * Utility function for combining CSS classes
 * @param {...string|object|Array} inputs - CSS classes to combine
 * @returns {string} Combined CSS classes
 */
export function cn(...inputs) {
  const classes = []

  for (const input of inputs) {
    if (!input) continue

    if (typeof input === 'string') {
      classes.push(input)
    } else if (Array.isArray(input)) {
      classes.push(cn(...input))
    } else if (typeof input === 'object') {
      for (const [key, value] of Object.entries(input)) {
        if (value) {
          classes.push(key)
        }
      }
    }
  }

  return classes.filter(Boolean).join(' ')
}
