export const PAGE_COUNT = 6;
export const WHEEL_LOCK_MS = 720;
export const WHEEL_MIN_DELTA = 12;
export const SWIPE_MIN_DELTA = 42;

export type PageDirection = -1 | 0 | 1;

/** Converts a wheel deltaY into a discrete single-page direction. */
export function normalizeWheelDirection(
  deltaY: number,
  threshold = WHEEL_MIN_DELTA,
): PageDirection {
  if (Math.abs(deltaY) < threshold) return 0;
  return deltaY > 0 ? 1 : -1;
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

/** Clamps the next page index strictly within [0, totalPages - 1]. */
export function resolveNextPage(
  currentPage: number,
  direction: PageDirection,
  totalPages = PAGE_COUNT,
): number {
  if (totalPages <= 1 || direction === 0) return Math.max(0, currentPage);
  const next = currentPage + direction;
  if (next < 0) return 0;
  if (next >= totalPages) return totalPages - 1;
  return next;
}
