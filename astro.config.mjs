import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';

// GitHub 用户站地址；后续替换为实际用户名即可。
export default defineConfig({
  site: 'https://yonah-lin111.github.io',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'zh'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  integrations: [mdx(), react()],
});
