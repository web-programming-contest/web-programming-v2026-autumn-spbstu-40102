export function toAbbreviation(str) {
  if (typeof str !== 'string') {
    return '';
  }

  return str
    .split(/\s+/)
    .filter((word) => word.length > 0)
    .map((word) => word[0] + (word.slice(1).match(/[A-Z]/g) || []).join(''))
    .join('')
    .toUpperCase();
}
