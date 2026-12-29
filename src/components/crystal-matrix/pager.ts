export const PAGE_COUNT = 6;
export const WHEEL_LOCK_MS = 720;
export const WHEEL_MIN_DELTA = 12;
export const SWIPE_MIN_DELTA = 42;

export type PageDirection = -1 | 0 | 1;

/**
 * Converts a WheelEvent deltaY into a discrete single-page direction.
 * Normalizes DOM_DELTA_LINE (1, common on Windows mice/Firefox) and
 * DOM_DELTA_PAGE (2) into pixel-equivalent units so ±3 line ticks aren't dropped.
 */
export function normalizeWheelDirection(
  deltaY: number,
  deltaMode = 0,
  threshold = WHEEL_MIN_DELTA,
): PageDirection {
  let scaled = deltaY;
  if (deltaMode === 1) {
    scaled = deltaY * 40;
  } else if (deltaMode === 2) {
    scaled = deltaY * 800;
  }
  if (Math.abs(scaled) < threshold) return 0;
  return scaled > 0 ? 1 : -1;
}

/** Converts vertical touch drag (startY - endY) into a discrete page direction. */
export function resolveSwipeDirection(
  startY: number,
  endY: number,
  threshold = SWIPE_MIN_DELTA,
): PageDirection {
  const diff = startY - endY;
  if (Math.abs(diff) < threshold) return 0;
  return diff > 0 ? 1 : -1;
}

/** Clamps the next page index strictly within [0, Math.max(0, totalPages - 1)]. */
export function resolveNextPage(
  currentPage: number,
  direction: PageDirection,
  totalPages = PAGE_COUNT,
): number {
  if (totalPages <= 1) return 0;
  const maxIndex = totalPages - 1;
  const clampedCurrent = Math.max(0, Math.min(maxIndex, currentPage));
  if (direction === 0) return clampedCurrent;
  return Math.max(0, Math.min(maxIndex, clampedCurrent + direction));
}
