import { describe, expect, it } from 'vitest';
import {
  normalizeWheelDirection,
  PAGE_COUNT,
  resolveNextPage,
  resolveSwipeDirection,
} from '../src/components/crystal-matrix/pager';

describe('Full-viewport single-wheel snap pager logic', () => {
  it('ignores tiny wheel noise below threshold and resolves discrete +/-1 steps', () => {
    expect(normalizeWheelDirection(0)).toBe(0);
    expect(normalizeWheelDirection(8)).toBe(0);
    expect(normalizeWheelDirection(-10)).toBe(0);
    expect(normalizeWheelDirection(24)).toBe(1);
    expect(normalizeWheelDirection(-40)).toBe(-1);
  });

  it('normalizes Windows DOM_DELTA_LINE (1) and DOM_DELTA_PAGE (2) wheel ticks', () => {
    expect(normalizeWheelDirection(3, 1)).toBe(1);
    expect(normalizeWheelDirection(-3, 1)).toBe(-1);
    expect(normalizeWheelDirection(1, 2)).toBe(1);
    expect(normalizeWheelDirection(-1, 2)).toBe(-1);
  });

  it('resolves vertical touch swipes cleanly', () => {
    expect(resolveSwipeDirection(300, 280)).toBe(0);
    expect(resolveSwipeDirection(300, 220)).toBe(1);
    expect(resolveSwipeDirection(220, 300)).toBe(-1);
  });

  it('clamps page index strictly within [0, PAGE_COUNT - 1]', () => {
    expect(PAGE_COUNT).toBe(6);
    expect(resolveNextPage(0, -1)).toBe(0);
    expect(resolveNextPage(0, 1)).toBe(1);
    expect(resolveNextPage(4, 1)).toBe(5);
    expect(resolveNextPage(5, 1)).toBe(5);
    expect(resolveNextPage(5, -1)).toBe(4);
    expect(resolveNextPage(2, 0)).toBe(2);
  });
});
