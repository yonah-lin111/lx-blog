import { describe, expect, it } from 'vitest';
import { getCopy, languageNames, localePath, locales } from '../src/config/i18n';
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

  it('defines language display names and site copy for every locale', () => {
    for (const locale of locales) {
      expect(languageNames[locale]).toBeTruthy();
      const copy = getCopy(locale);
      expect(copy.siteName.trim().length).toBeGreaterThan(0);
      expect(copy.description.trim().length).toBeGreaterThan(0);
      expect(copy.languageLabel.trim().length).toBeGreaterThan(0);
      expect(copy.brandLabel.trim().length).toBeGreaterThan(0);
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

    for (const bundle of [en, zh]) {
      for (const page of bundle.pages) {
        expect(page.label.trim().length).toBeGreaterThan(0);
      }
      for (const value of Object.values(bundle.themeUi.crystalMatrix)) {
        expect(value.trim().length).toBeGreaterThan(0);
      }
    }
  });
});
