import { describe, expect, it } from 'vitest';
import { languageNames, localePath, locales } from '../src/config/i18n';
import { getThemeShowcase } from '../src/config/themeShowcase';

describe('i18n helpers and Crystal Matrix showcase parity', () => {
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

  it('keeps EN and ZH Crystal Matrix showcase structures strictly aligned', () => {
    const en = getThemeShowcase('en');
    const zh = getThemeShowcase('zh');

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
    expect(en.themeUi.crystalMatrix.modeMonolith).toBeTruthy();
    expect(zh.themeUi.crystalMatrix.modeMonolith).toBeTruthy();
    expect(en.themeUi.crystalMatrix.modeZeroG).toBeTruthy();
    expect(zh.themeUi.crystalMatrix.modeZeroG).toBeTruthy();
    expect(en.themeUi.crystalMatrix.modeWave).toBeTruthy();
    expect(zh.themeUi.crystalMatrix.modeWave).toBeTruthy();
  });
});
