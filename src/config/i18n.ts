export const locales = ['en', 'zh'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

export const htmlLang: Record<Locale, string> = {
  en: 'en',
  zh: 'zh-CN',
};

export const languageNames: Record<Locale, string> = {
  en: 'EN',
  zh: '中文',
};

export interface SiteCopy {
  siteName: string;
  description: string;
  languageLabel: string;
  brandLabel: string;
}

const copyByLocale: Record<Locale, SiteCopy> = {
  en: {
    siteName: 'lx blog',
    description: 'A static Astro blog with the LX Crystal Matrix 3D voxel pixel theme.',
    languageLabel: 'Language',
    brandLabel: 'LX pixel mark',
  },
  zh: {
    siteName: 'lx 博客',
    description: '使用 Astro 与 LX Crystal Matrix 3D 体素像素主题构建的静态博客。',
    languageLabel: '语言切换',
    brandLabel: 'LX 像素字标',
  },
};

export function getCopy(locale: Locale): SiteCopy {
  return copyByLocale[locale];
}

/** 按 Astro i18n 约定生成站内路径：默认英语无前缀，其它语言带前缀。 */
export function localePath(locale: Locale, path = '/'): string {
  let normalized = path.startsWith('/') ? path : `/${path}`;
  for (const item of locales) {
    if (item === defaultLocale) continue;
    const prefix = `/${item}`;
    if (normalized === prefix || normalized === `${prefix}/`) {
      normalized = '/';
    } else if (normalized.startsWith(`${prefix}/`)) {
      normalized = normalized.slice(prefix.length);
    }
  }
  if (locale === defaultLocale) {
    return normalized;
  }
  return `/${locale}${normalized === '/' ? '/' : normalized}`;
}
