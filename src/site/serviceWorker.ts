/**
 * 构建结束后由 Workbox 生成 /sw.js（页面端注册见 ui/pwa.ts）。缓存策略：
 * - 页面：联网优先，断网时用看过的版本；不预缓存，避免更新后还先看到旧页面。
 * - 脚本和样式：随 Service Worker 预缓存，装好后第一次断网也能打开看过的页面。
 * - 地址数据：先用缓存立即出结果，后台再更新。网页版只缓存看过的区域；以已安装的 App 打开时，
 *   页面会把当前国家的全部数据补进来（ui/pwa.ts），所以条数上限按全站数据文件数（约 370）留足余量。
 * - 字体：文件名带内容哈希，用到时缓存，之后一直用缓存。
 * 单独成文件：astro.config 引用它，不能连带加载地址库等站点代码。
 */
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import { generateSW } from 'workbox-build';

const DAY = 86400;

export function serviceWorker(): AstroIntegration {
  return {
    name: 'mock-atlas:service-worker',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const outDir = fileURLToPath(dir);
        const { count, size, warnings } = await generateSW({
          globDirectory: outDir,
          swDest: join(outDir, 'sw.js'),
          globPatterns: ['_astro/*.{js,css}', 'favicon.svg', 'favicon.ico'],
          inlineWorkboxRuntime: true,
          sourcemap: false,
          // 新版本装好立即接管：页面联网优先、脚本文件名带哈希，新旧版本不会混用出错
          skipWaiting: true,
          clientsClaim: true,
          cleanupOutdatedCaches: true,
          runtimeCaching: [
            {
              // 所有页面都是以 / 结尾的目录地址；页面端补缓存（CACHE_URLS）发来的请求不是 navigate，按地址判断
              urlPattern: ({ url, request, sameOrigin }) => sameOrigin && (request.mode === 'navigate' || url.pathname.endsWith('/')),
              handler: 'NetworkFirst',
              options: { cacheName: 'pages', networkTimeoutSeconds: 4, expiration: { maxEntries: 60 } },
            },
            {
              urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith('/data/'),
              handler: 'StaleWhileRevalidate',
              options: { cacheName: 'data', expiration: { maxEntries: 1000, maxAgeSeconds: 30 * DAY } },
            },
            {
              urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith('/_astro/'),
              handler: 'CacheFirst',
              options: { cacheName: 'assets', expiration: { maxEntries: 120, maxAgeSeconds: 365 * DAY } },
            },
          ],
        });
        warnings.forEach((w) => logger.warn(w));
        logger.info(`sw.js: precached ${count} files (${(size / 1024).toFixed(0)} KB)`);
      },
    },
  };
}
