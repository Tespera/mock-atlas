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

/** 与 site/serviceWorker.ts 里地址数据的缓存名一致 */
const DATA_CACHE = 'data';

const installed = () =>
  matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;

/**
 * 以已安装的 App 打开时，在后台把当前国家的全部地址数据补进缓存，断网后「随机」和任一区域都能生成。
 * 网页版不做：普通访客不该为没看的区域多下 1–3 MB。只补缓存里还没有的文件，已有的照常由 Service Worker 随用随更新。
 * 交给 Service Worker 下载（CACHE_URLS），文件按数据缓存的规则入库，计入条数和过期管理。
 */
export async function prefetchCountryData(code: string) {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator) || !installed()) return;
  if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
  const reg = await navigator.serviceWorker.ready;
  // 等页面空闲再开始，不和首次生成抢网速
  await new Promise((done) => ('requestIdleCallback' in window ? requestIdleCallback(done, { timeout: 5000 }) : setTimeout(done, 2000)));
  try {
    const manifest: Record<string, string[]> = await (await fetch('/data/offline.json')).json();
    const cache = await caches.open(DATA_CACHE);
    const urls = (manifest[code] ?? []).map((f) => new URL(`/data/${f}`, location.origin).href);
    const missing: string[] = [];
    for (const url of urls) if (!(await cache.match(url))) missing.push(url);
    if (missing.length) reg.active?.postMessage({ type: 'CACHE_URLS', payload: { urlsToCache: missing } });
  } catch {
    // 断网或清单取不到：下次以 App 打开时再补，不打扰用户
  }
}
