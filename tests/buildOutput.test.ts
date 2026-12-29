import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const DIST_DIR = resolve(process.cwd(), 'dist');

const EXPECTED_PAGES = [
  'index.html',
  'zh/index.html',
  'themes/index.html',
  'zh/themes/index.html',
  'themes/prism-os/index.html',
  'zh/themes/prism-os/index.html',
  'themes/daylight-loupe/index.html',
  'zh/themes/daylight-loupe/index.html',
  'themes/dither-stage/index.html',
  'zh/themes/dither-stage/index.html',
  'themes/crystal-matrix/index.html',
  'zh/themes/crystal-matrix/index.html',
] as const;

const NON_THREE_PAGES = [
  'index.html',
  'zh/index.html',
  'themes/index.html',
  'zh/themes/index.html',
  'themes/prism-os/index.html',
  'zh/themes/prism-os/index.html',
  'themes/daylight-loupe/index.html',
  'zh/themes/daylight-loupe/index.html',
] as const;

const THREE_PAGES = [
  'themes/dither-stage/index.html',
  'zh/themes/dither-stage/index.html',
  'themes/crystal-matrix/index.html',
  'zh/themes/crystal-matrix/index.html',
] as const;

function readDistFile(relPath: string): string {
  return readFileSync(join(DIST_DIR, relPath), 'utf-8');
}

function collectReferencedAssetFiles(html: string): Set<string> {
  const visited = new Set<string>();
  const queue: string[] = [];
  const assetRegex = /\/_astro\/([A-Za-z0-9._-]+\.js)/g;

  for (const match of html.matchAll(assetRegex)) {
    queue.push(match[1]);
  }

  while (queue.length > 0) {
    const file = queue.pop();
    if (!file || visited.has(file)) continue;
    visited.add(file);

    const fullPath = join(DIST_DIR, '_astro', file);
    if (!existsSync(fullPath)) continue;
    const content = readFileSync(fullPath, 'utf-8');
    const importRegex = /["']\.\/([A-Za-z0-9._-]+\.js)["']/g;
    for (const match of content.matchAll(importRegex)) {
      if (!visited.has(match[1])) {
        queue.push(match[1]);
      }
    }
  }

  return visited;
}

describe('Astro static build output verification', () => {
  it('generates all 12 expected static HTML pages', () => {
    expect(existsSync(DIST_DIR)).toBe(true);
    for (const page of EXPECTED_PAGES) {
      expect(existsSync(join(DIST_DIR, page)), `missing ${page}`).toBe(true);
    }
  });

  it('preserves legacy / and /zh/ homepage structure with zero regression', () => {
    const enHome = readDistFile('index.html');
    const zhHome = readDistFile('zh/index.html');

    expect(enHome).toContain('<html lang="en"');
    expect(enHome).toContain('class="site-shell"');
    expect(enHome).toContain('class="panel"');
    expect(enHome).toContain('href="/zh/"');

    expect(zhHome).toContain('<html lang="zh-CN"');
    expect(zhHome).toContain('class="site-shell"');
    expect(zhHome).toContain('class="panel"');
    expect(zhHome).toContain('href="/"');
  });

  it('wires accurate bilingual lang attributes and cross-locale links on all theme pages', () => {
    const slugs = [
      'prism-os',
      'daylight-loupe',
      'dither-stage',
      'crystal-matrix',
    ] as const;

    for (const slug of slugs) {
      const enHtml = readDistFile(`themes/${slug}/index.html`);
      const zhHtml = readDistFile(`zh/themes/${slug}/index.html`);

      expect(enHtml).toContain('<html lang="en"');
      expect(enHtml).toContain(`data-theme="${slug}"`);
      expect(enHtml).toContain(`href="/zh/themes/${slug}/"`);

      expect(zhHtml).toContain('<html lang="zh-CN"');
      expect(zhHtml).toContain(`data-theme="${slug}"`);
      expect(zhHtml).toContain(`href="/themes/${slug}/"`);
    }
  });

  it('isolates Three.js chunks strictly to dither-stage and crystal-matrix routes', () => {
    const astroDir = join(DIST_DIR, '_astro');
    const jsFiles = readdirSync(astroDir).filter((f) => f.endsWith('.js'));
    const threeChunkNames = new Set(
      jsFiles.filter((file) => {
        const content = readFileSync(join(astroDir, file), 'utf-8');
        return (
          content.includes('WebGLRenderer') ||
          content.includes('InstancedMesh') ||
          content.includes('THREE.WebGLRenderer')
        );
      }),
    );

    expect(threeChunkNames.size).toBeGreaterThan(0);

    for (const page of NON_THREE_PAGES) {
      const html = readDistFile(page);
      const refs = collectReferencedAssetFiles(html);
      for (const threeChunk of threeChunkNames) {
        expect(
          refs.has(threeChunk),
          `unexpected Three.js chunk ${threeChunk} referenced by ${page}`,
        ).toBe(false);
      }
    }

    for (const page of THREE_PAGES) {
      const html = readDistFile(page);
      const refs = collectReferencedAssetFiles(html);
      const usesThree = [...threeChunkNames].some((chunk) => refs.has(chunk));
      expect(usesThree, `expected Three.js chunk to be used by ${page}`).toBe(
        true,
      );
    }
  });
});
