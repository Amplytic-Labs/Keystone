/**
 * Convert hex color string to rgba format with alpha.
 * e.g., hexToRgba('#00855b', 0.2) → 'rgba(0, 133, 91, 0.2)'
 */
export function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
