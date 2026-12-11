import { COUNTRIES, countryOf } from '../core/registry';
import type { CountryCode } from '../core/types';
import { countryPath } from '../site/routes';
import { esc } from './dom';
import { flag } from './flags';
import { getLang, loc, t, type Key } from './i18n';

/**
 * 页面骨架里会随状态变化的片段。构建时由 Astro 渲染进静态 HTML，浏览器里状态变化时再用同一函数重绘，
 * 保证两边输出一致（不出现首屏闪变）。
 */

/** 国家列表：真实链接，搜索引擎能顺着爬到每个国家页 */
export const countryListHtml = (active: CountryCode): string =>
  COUNTRIES.map(
    (c, i) => `<li><a class="country" href="${countryPath(getLang(), c.code)}" data-code="${c.code}"${c.code === active ? ' aria-current="page"' : ''}>
      <span class="idx mono">${String(i + 1).padStart(2, '0')}</span><span class="flag">${flag(c.code)}</span>
      <span class="nm">${esc(loc(c.name))}</span><span class="cd mono">${c.code}</span></a></li>`,
  ).join('');

/** 窄屏国家选择按钮里的当前国家 */
export const countryPickerHtml = (code: CountryCode): string => `${flag(code)}<span>${esc(loc(countryOf(code).name))}</span>`;

export const hintLineHtml = (): string =>
  ([['Space', 'kGenerate'], ['C', 'kCopy'], ['S', 'kSave'], ['/', 'kSearch'], ['H', 'kHistory']] as [string, Key][])
    .map(([k, label]) => `<span><kbd>${k}</kbd>${esc(t(label))}</span>`)
    .join('');

/** 香港等有多种地址写法的国家：中文 / 英文切换 */
export function variantHtml(code: CountryCode, selected: string): string {
  const variants = countryOf(code).variants;
  return variants
    ? variants.map((v) => `<button type="button" data-variant="${v.value}" aria-pressed="${v.value === selected}">${esc(loc(v.label))}</button>`).join('')
    : '';
}
