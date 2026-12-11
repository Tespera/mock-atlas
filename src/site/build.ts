/**
 * 只在构建静态页面时运行：区域数量、样例数据、结构化数据都从真实生成逻辑里取，
 * 页面上写的数字和样例永远与工具实际输出一致。
 */
import { recordLoads } from '../core/data';
import { COUNTRIES, countryOf, generateRecord } from '../core/registry';
import type { AddressRecord, CountryCode, RegionGroup } from '../core/types';
import { countRegions } from '../ui/atlas';
import type { Lang } from '../ui/i18n';
import { REPO_URL, SITE_NAME, SITE_URL } from './config';
import { SHARD_SETS, splitSet } from './shards';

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

/**
 * 页面首次打开就一定会请求的数据文件，写进 <link rel="preload"> 让浏览器和页面脚本并行下载，
 * 不必等脚本执行后再一个个去要。按默认设置（身份、银行卡开启）多生成几次取交集：
 * 每次都用到的（地区目录、姓名库等）才预加载，随机抽中的单个地区文件不预加载。
 */
const preloadCache = new Map<string, Promise<string[]>>();

export function preloadsOf(code: CountryCode, region = 'RANDOM'): Promise<string[]> {
  const key = `${code}:${region}`;
  let task = preloadCache.get(key);
  if (!task) {
    task = (async () => {
      let common: Set<string> | undefined;
      for (let i = 0; i < 6; i++) {
        const { files } = await recordLoads(async () => {
          await countryOf(code).loadRegions();
          await generateRecord(code, { region, subRegion: '', variant: 'zh', identity: true, card: true });
        });
        common = common ? new Set([...common].filter((f: string) => files.has(f))) : files;
      }
      return [...(common ?? [])].sort();
    })();
    preloadCache.set(key, task);
  }
  return task;
}

/**
 * 一个国家离线生成要用到的全部数据文件（相对 /data/），供已安装的 App 进入该国后一次补齐（见 ui/pwa.ts）。
 * 不手写清单：把每个区域、每种写法都真实生成几次，记下读过的文件；读到某个拆分地址库的任一分片，就把该库的
 * 全部分片都算上——「随机」可能抽到任何区域，几次抽样覆盖不全。以后加国家或改数据来源，清单自动跟着变。
 */
export async function offlineFilesOf(code: CountryCode): Promise<string[]> {
  const def = countryOf(code);
  const values = (await regionsOf(code)).flatMap((g) => g.items.map((o) => o.value));
  const variants = def.variants?.map((v) => v.value) ?? ['zh'];
  const files = new Set<string>();
  for (const region of values) {
    for (const variant of variants) {
      for (let i = 0; i < (region === 'RANDOM' ? 8 : 2); i++) {
        const run = await recordLoads(async () => {
          await def.loadRegions();
          if (def.loadSubRegions) await def.loadSubRegions(region);
          // 个别区域本就生成不出地址（会提示用户），照样记下它读过的文件
          await generateRecord(code, { region, subRegion: '', variant, identity: true, card: true }).catch(() => undefined);
        });
        run.files.forEach((f) => files.add(f));
      }
    }
  }
  for (const file of [...files]) {
    const set = file.split('/')[0];
    if (!file.includes('/') || !SHARD_SETS[set]) continue;
    const { shards } = await splitSet(set);
    for (const key of Object.keys(shards)) files.add(`${set}/${key}.json`);
  }
  return [...files].sort();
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
    sameAs: [REPO_URL],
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
