/**
 * Formats an opportunity view count cleanly for UI badges:
 * - Default: comma-separated exact count (`3,420`)
 * - Compact (`compact = true`): shortened `3.4k` for 1,000+ views in tight 64px thumbnails
 */
export function formatViewCount(count: number | undefined, compact = false): string {
  const safeCount = Math.max(0, Math.round(count ?? 0));
  if (compact && safeCount >= 1000) {
    const thousands = safeCount / 1000;
    return `${thousands >= 10 ? thousands.toFixed(0) : thousands.toFixed(1).replace(/\.0$/, '')}k`;
  }
  return safeCount.toLocaleString('en-US');
}
