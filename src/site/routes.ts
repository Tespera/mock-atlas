import type { CountryCode } from '../core/types';
import type { Lang } from '../ui/i18n';

/** 网址里的国家段：国家代码小写（英国用 uk 而不是 ISO 的 gb，和用户搜索习惯一致） */
export const slugOf = (code: CountryCode) => code.toLowerCase();

const prefix = (lang: Lang) => (lang === 'en' ? '/en' : '');

export const homePath = (lang: Lang) => `${prefix(lang)}/`;
export const countryPath = (lang: Lang, code: CountryCode) => `${prefix(lang)}/${slugOf(code)}/`;
export const taxFreePath = (lang: Lang) => `${prefix(lang)}/us/tax-free/`;

/** 同一页面在另一种语言下的网址（中文无前缀，英文在 /en 下） */
export const switchLang = (path: string, to: Lang): string => {
  const bare = path.replace(/^\/en(?=\/)/, '');
  return to === 'en' ? `/en${bare}` : bare;
};
