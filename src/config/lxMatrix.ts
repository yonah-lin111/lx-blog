export type LxPixelSlot = '.' | 'k' | 'p' | 'n' | 'b' | 'c' | 'w';

export interface LxVoxelCell {
  x: number;
  y: number;
  slot: Exclude<LxPixelSlot, '.'>;
  cssVar: string;
  fallbackHex: string;
}

/** LX 20×14 品牌像素字标（沿用 lx-tui 造型，唯一真相源） */
export const LX_GRID: readonly string[] = [
  '.kkk...kkkkk....kkkk',
  'kppbk..kccck...kpppk',
  'kppbk..kbbbk...kppnk',
  'kppbk..kbbbk..kppnnk',
  'kppbk..kkbbbbkppnnk.',
  'kppbk...kbbbkppnnk..',
  'kppbk....kbkppnnk...',
  'kppbk....kbkppnk....',
  'kppbk....kppnnknpk..',
  'kppbk...kppnnknnpk..',
  'kppbk..kppnnknnnnpk.',
  'kppbkppkpppnkk.knnnk',
  'kbbbbbkpnnkk...knnnk',
  'kkkkkkkkkkk.....kkkk',
] as const;

export const LX_GRID_COLS = 20;
export const LX_GRID_ROWS = 14;

export const LX_SLOT_TOKEN_MAP: Record<
  Exclude<LxPixelSlot, '.'>,
  { cssVar: string; fallbackHex: string }
> = {
  k: { cssVar: '--lx-ink', fallbackHex: '#1a1a2e' },
  p: { cssVar: '--lx-pink', fallbackHex: '#e8a6c4' },
  n: { cssVar: '--lx-pink-deep', fallbackHex: '#b85a8a' },
  b: { cssVar: '--lx-sky', fallbackHex: '#8fc7e8' },
  c: { cssVar: '--lx-cyan', fallbackHex: '#7cc4fa' },
  w: { cssVar: '--lx-white', fallbackHex: '#ffffff' },
};

/** 展开非透明像素单元格列表，供 Canvas 与 Three.js InstancedMesh 使用。 */
export function getLxVoxelCells(): LxVoxelCell[] {
  const cells: LxVoxelCell[] = [];
  LX_GRID.forEach((row, y) => {
    for (let x = 0; x < row.length; x += 1) {
      const ch = row[x] as LxPixelSlot;
      if (ch === '.') continue;
      const token = LX_SLOT_TOKEN_MAP[ch];
      cells.push({
        x,
        y,
        slot: ch,
        cssVar: token.cssVar,
        fallbackHex: token.fallbackHex,
      });
    }
  });
  return cells;
}
