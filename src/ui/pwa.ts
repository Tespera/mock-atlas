import { Workbox } from 'workbox-window';

/**
 * 注册 Service Worker（生成见 site/serviceWorker.ts）。只在构建产物里注册，开发时不缓存，免得改了看不到。
 * workbox-window 默认等页面加载完再注册，不和首屏抢网速。
 */
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  const wb = new Workbox('/sw.js');
  wb.addEventListener('activated', (event) => {
    if (event.isUpdate) return;
    // 第一次安装时，本页和它已加载的数据都在 Service Worker 接管之前就取完了，补进缓存，断网后这一页也能打开
    const urls = [location.href, ...performance.getEntriesByType('resource').map((e) => e.name)].filter(
      (u) => new URL(u).origin === location.origin,
    );
    wb.messageSW({ type: 'CACHE_URLS', payload: { urlsToCache: urls } });
  });
  wb.register();
}
