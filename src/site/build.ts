/**
 * 只在构建静态页面时运行：区域数量、样例数据、结构化数据都从真实生成逻辑里取，
 * 页面上写的数字和样例永远与工具实际输出一致。
 */
import { COUNTRIES, countryOf, generateRecord } from '../core/registry';
import type { AddressRecord, CountryCode, RegionGroup } from '../core/types';
import { countRegions } from '../ui/atlas';
import type { Lang } from '../ui/i18n';
import { SITE_NAME, SITE_URL } from './config';

const regionCache = new Map<CountryCode, Promise<RegionGroup[]>>();

export const regionsOf = (code: CountryCode) => {
  let task = regionCache.get(code);
  if (!task) regionCache.set(code, (task = countryOf(code).loadRegions()));
  return task;
};

export const regionCountOf = async (code: CountryCode) => countRegions(await regionsOf(code));

/** 每个国家 / 区域组合只生成一次，中英文页面共用同一批样例 */
const sampleCache = new Map<string, Promise<AddressRecord[]>>();

export function samplesOf(code: CountryCode, region = 'RANDOM', count = 5): Promise<AddressRecord[]> {
  const key = `${code}:${region}:${count}`;
  let task = sampleCache.get(key);
  if (!task) {
    task = (async () => {
      const out: AddressRecord[] = [];
      // 逐条生成：老生成器内部共享随机状态，并发没有收益
      for (let i = 0; i < count; i++)
        out.push(await generateRecord(code, { region, subRegion: '', variant: 'zh', identity: false, card: false }));
      return out;
    })();
    sampleCache.set(key, task);
  }
  return task;
}

export const allCountryCodes = () => COUNTRIES.map((c) => c.code);

/* ---------- 结构化数据 ---------- */

export const absolute = (path: string) => new URL(path, SITE_URL).href;

export function webAppLd(opts: { lang: Lang; name: string; description: string; path: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: opts.name,
    url: absolute(opts.path),
    description: opts.description,
    inLanguage: opts.lang === 'zh' ? 'zh-CN' : 'en',
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
    publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
  };
}

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: absolute(it.path) })),
});

export const faqLd = (faq: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});
