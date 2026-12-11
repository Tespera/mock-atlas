/**
 * 安装为应用（PWA）的网页应用清单。按语言各一份：从中文页安装打开中文首页，从英文页安装打开英文首页。
 * 离线缓存见 serviceWorker.ts。
 */
import { homeCopy } from './copy';
import { SITE_NAME, THEME_COLOR } from './config';
import { homePath } from './routes';
import type { Lang } from '../ui/i18n';

export const manifestPath = (lang: Lang) => `${homePath(lang)}manifest.webmanifest`;

export function manifestOf(lang: Lang) {
  const start = homePath(lang);
  return {
    id: start,
    name: lang === 'zh' ? `${SITE_NAME} · 全球测试地址生成器` : `${SITE_NAME} · Random Address Generator`,
    short_name: SITE_NAME,
    description: homeCopy(lang).description,
    lang: lang === 'zh' ? 'zh-CN' : 'en',
    dir: 'ltr',
    start_url: start,
    scope: '/',
    display: 'standalone',
    background_color: THEME_COLOR,
    theme_color: THEME_COLOR,
    categories: ['developer', 'utilities'],
    // 图标由 pnpm icons 从 public/favicon.svg 生成，见 pwa-assets.config.ts
    icons: [
      { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/pwa-64x64.png', sizes: '64x64', type: 'image/png' },
      { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
      { src: '/maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
