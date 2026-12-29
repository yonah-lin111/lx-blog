import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const DIST_DIR = resolve(process.cwd(), 'dist');

function readDistFile(relPath: string): string {
  return readFileSync(join(DIST_DIR, relPath), 'utf-8');
}

describe('Astro static build output verification (Crystal Matrix)', () => {
  it('generates EN and ZH homepages and removes legacy /themes/ preview routes', () => {
    expect(existsSync(DIST_DIR)).toBe(true);
    expect(existsSync(join(DIST_DIR, 'index.html'))).toBe(true);
    expect(existsSync(join(DIST_DIR, 'zh/index.html'))).toBe(true);
    expect(existsSync(join(DIST_DIR, 'themes'))).toBe(false);
    expect(existsSync(join(DIST_DIR, 'zh/themes'))).toBe(false);
  });

  it('renders Crystal Matrix theme attributes, bilingual lang tags, and language switcher links', () => {
    const enHome = readDistFile('index.html');
    const zhHome = readDistFile('zh/index.html');

    expect(enHome).toContain('<html lang="en" data-theme="crystal-matrix">');
    expect(enHome).toContain('class="crystal-lang-switch"');
    expect(enHome).toContain('href="/zh/"');
    expect(enHome).toContain('CrystalMatrixIsland');
    expect(enHome).toContain('<noscript>');
    expect(enHome).toContain('Pixel clarity meets refractive 3D glass.');

    expect(zhHome).toContain('<html lang="zh-CN" data-theme="crystal-matrix">');
    expect(zhHome).toContain('class="crystal-lang-switch"');
    expect(zhHome).toContain('href="/"');
    expect(zhHome).toContain('CrystalMatrixIsland');
    expect(zhHome).toContain('<noscript>');
    expect(zhHome).toContain('像素秩序与 3D 折射玻璃的交汇。');
  });

  it('emits Three.js InstancedMesh bundle for the Crystal Matrix interactive island', () => {
    const astroDir = join(DIST_DIR, '_astro');
    const jsFiles = readdirSync(astroDir).filter((f) => f.endsWith('.js'));
    const hasThreeVoxelBundle = jsFiles.some((file) => {
      const content = readFileSync(join(astroDir, file), 'utf-8');
      return content.includes('InstancedMesh') || content.includes('WebGLRenderer');
    });

    expect(hasThreeVoxelBundle).toBe(true);
  });

  it('uses pure transparency without backdrop-filter blur in compiled dist CSS', () => {
    const astroDir = join(DIST_DIR, '_astro');
    const cssFiles = readdirSync(astroDir).filter((f) => f.endsWith('.css'));
    expect(cssFiles.length).toBeGreaterThan(0);

    let hasPreserve3d = false;
    for (const file of cssFiles) {
      const css = readFileSync(join(astroDir, file), 'utf-8');
      expect(css, `unexpected backdrop-filter in ${file}`).not.toMatch(/backdrop-filter\s*:/i);
      if (css.includes('preserve-3d')) hasPreserve3d = true;
    }
    expect(hasPreserve3d).toBe(true);
  });
});
