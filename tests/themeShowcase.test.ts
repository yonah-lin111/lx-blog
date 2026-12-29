import { describe, expect, it } from 'vitest';
import { languageNames, localePath, locales } from '../src/config/i18n';
import { getThemeShowcase } from '../src/config/themeShowcase';

describe('i18n helpers and Crystal Matrix homepage parity', () => {
  it('normalizes EN and ZH paths idempotently', () => {
    expect(localePath('en', '/')).toBe('/');
    expect(localePath('zh', '/')).toBe('/zh/');
    expect(localePath('en', '/posts/demo/')).toBe('/posts/demo/');
    expect(localePath('zh', '/posts/demo/')).toBe('/zh/posts/demo/');
    expect(localePath('en', '/zh/posts/demo/')).toBe('/posts/demo/');
    expect(localePath('zh', '/zh/posts/demo/')).toBe('/zh/posts/demo/');
    expect(localePath('en', '/zh/')).toBe('/');
  });

  it('defines language display names for every locale', () => {
    for (const locale of locales) {
      expect(languageNames[locale]).toBeTruthy();
    }
  });

  it('keeps EN and ZH 6-screen pixel-block intro structures strictly aligned', () => {
    const en = getThemeShowcase('en');
    const zh = getThemeShowcase('zh');

    expect(en.pages).toHaveLength(6);
    expect(zh.pages).toHaveLength(6);
    expect(en.pages.map((p) => p.index)).toEqual(['01', '02', '03', '04', '05', '06']);
    expect(zh.pages.map((p) => p.index)).toEqual(['01', '02', '03', '04', '05', '06']);

    expect(en.about.pillars).toHaveLength(3);
    expect(zh.about.pillars).toHaveLength(3);
    expect(en.about.metrics).toHaveLength(4);
    expect(zh.about.metrics).toHaveLength(4);
    expect(en.stack.blocks).toHaveLength(4);
    expect(zh.stack.blocks).toHaveLength(4);
    expect(en.optics.specs).toHaveLength(3);
    expect(zh.optics.specs).toHaveLength(3);
    expect(en.outro.badges).toHaveLength(4);
    expect(zh.outro.badges).toHaveLength(4);

    expect(en.highlights.items).toHaveLength(3);
    expect(zh.highlights.items).toHaveLength(3);
    expect(en.highlights.items.map((item) => item.id)).toEqual(
      zh.highlights.items.map((item) => item.id),
    );

    for (const item of [...en.highlights.items, ...zh.highlights.items]) {
      expect(item.title.trim().length).toBeGreaterThan(0);
      expect(item.summary.trim().length).toBeGreaterThan(0);
    }

    expect(en.themeUi.crystalMatrix.modeMonolith).toBeTruthy();
    expect(en.themeUi.crystalMatrix.modeHelix).toBeTruthy();
    expect(en.themeUi.crystalMatrix.modeOrbit).toBeTruthy();
    expect(en.themeUi.crystalMatrix.modeWave).toBeTruthy();
    expect(en.themeUi.crystalMatrix.modeVortex).toBeTruthy();
    expect(en.themeUi.crystalMatrix.modeZeroG).toBeTruthy();
    expect(zh.themeUi.crystalMatrix.modeMonolith).toBeTruthy();
    expect(zh.themeUi.crystalMatrix.modeHelix).toBeTruthy();
    expect(zh.themeUi.crystalMatrix.modeOrbit).toBeTruthy();
    expect(zh.themeUi.crystalMatrix.modeWave).toBeTruthy();
    expect(zh.themeUi.crystalMatrix.modeVortex).toBeTruthy();
    expect(zh.themeUi.crystalMatrix.modeZeroG).toBeTruthy();
  });
});
