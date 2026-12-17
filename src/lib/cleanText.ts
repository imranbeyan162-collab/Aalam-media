/** Anything a visitor sends becomes a trimmed string of at most `max` characters. */
export function cleanText(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}
