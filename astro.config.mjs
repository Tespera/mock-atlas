import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

import { SITE_URL } from './src/site/config.ts';
import { serviceWorker } from './src/site/serviceWorker.ts';

export default defineConfig({
  site: SITE_URL,
  // 所有页面都是 /xx/ 目录形式；统一带尾斜杠，避免同一页面出现两个网址
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    sitemap({
      filter: (page) => !page.endsWith('/404/'),
      i18n: { defaultLocale: 'zh', locales: { zh: 'zh-CN', en: 'en' } },
    }),
    serviceWorker(),
  ],
  vite: { build: { target: 'es2022' } },
});
