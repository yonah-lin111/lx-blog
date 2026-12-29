import { describe, expect, it } from 'vitest';
import { languageNames, localePath, locales } from '../src/config/i18n';
import { getThemeShowcase } from '../src/config/themeShowcase';

describe('i18n helpers and themeShowcase parity', () => {
  it('normalizes EN and ZH paths idempotently', () => {
    expect(localePath('en', '/')).toBe('/');
    expect(localePath('zh', '/')).toBe('/zh/');
    expect(localePath('en', '/themes/prism-os/')).toBe('/themes/prism-os/');
    expect(localePath('zh', '/themes/prism-os/')).toBe('/zh/themes/prism-os/');
    expect(localePath('en', '/zh/themes/prism-os/')).toBe('/themes/prism-os/');
    expect(localePath('zh', '/zh/themes/prism-os/')).toBe('/zh/themes/prism-os/');
    expect(localePath('en', '/zh/')).toBe('/');
  });

  it('defines language display names for every locale', () => {
    for (const locale of locales) {
      expect(languageNames[locale]).toBeTruthy();
    }
  });

  it('keeps EN and ZH themeShowcase structures strictly aligned', () => {
    const en = getThemeShowcase('en');
    const zh = getThemeShowcase('zh');

    expect(en.themes).toHaveLength(4);
    expect(zh.themes).toHaveLength(4);
    expect(en.themes.map((t) => t.id)).toEqual(zh.themes.map((t) => t.id));
    expect(en.themes.map((t) => t.path)).toEqual(zh.themes.map((t) => t.path));

    expect(en.posts).toHaveLength(6);
    expect(zh.posts).toHaveLength(6);
    expect(en.posts.map((p) => p.id)).toEqual(zh.posts.map((p) => p.id));
    expect(en.posts.map((p) => p.category)).toEqual(
      zh.posts.map((p) => p.category),
    );
    expect(en.posts.map((p) => p.code)).toEqual(zh.posts.map((p) => p.code));

    for (const post of [...en.posts, ...zh.posts]) {
      expect(post.title.trim().length).toBeGreaterThan(0);
      expect(post.excerpt.trim().length).toBeGreaterThan(0);
      expect(post.tags.length).toBeGreaterThan(0);
    }

    expect(en.hero.metrics).toHaveLength(zh.hero.metrics.length);
    expect(en.themeUi.prismOs.termHelpOutput.length).toBeGreaterThan(0);
    expect(zh.themeUi.prismOs.termHelpOutput.length).toBeGreaterThan(0);
  });
});
