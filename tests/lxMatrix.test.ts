import { describe, expect, it } from 'vitest';
import {
  LX_GRID,
  LX_GRID_COLS,
  LX_GRID_ROWS,
  LX_SLOT_TOKEN_MAP,
  getLxVoxelCells,
} from '../src/config/lxMatrix';

describe('LX 20x14 pixel matrix configuration', () => {
  it('maintains exact 20x14 grid dimensions', () => {
    expect(LX_GRID).toHaveLength(LX_GRID_ROWS);
    expect(LX_GRID_ROWS).toBe(14);
    expect(LX_GRID_COLS).toBe(20);
    for (const row of LX_GRID) {
      expect(row).toHaveLength(LX_GRID_COLS);
    }
  });

  it('maps every non-transparent slot to a valid CSS var and hex fallback', () => {
    const expectedNonTransparent = LX_GRID.join('').replace(/\./g, '').length;
    const cells = getLxVoxelCells();
    expect(cells).toHaveLength(expectedNonTransparent);
    expect(cells).toHaveLength(212);

    for (const cell of cells) {
      expect(cell.x).toBeGreaterThanOrEqual(0);
      expect(cell.x).toBeLessThan(LX_GRID_COLS);
      expect(cell.y).toBeGreaterThanOrEqual(0);
      expect(cell.y).toBeLessThan(LX_GRID_ROWS);
      expect(LX_SLOT_TOKEN_MAP[cell.slot]).toBeDefined();
      expect(cell.cssVar).toMatch(/^--lx-/);
      expect(cell.fallbackHex).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });
});
