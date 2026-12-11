import type { Localized } from '../core/types';

export type Lang = 'zh' | 'en';

const DICT = {
  'theme': { zh: '风格', en: 'Style' },
  'copy': { zh: '复制', en: 'Copy' },
  'copiedShort': { zh: '已复制', en: 'Copied' },
  'fullName': { zh: '全名', en: 'Full name' },
  'secName': { zh: '姓名', en: 'Name' },
  'secAddress': { zh: '地址', en: 'Address' },
  'secContact': { zh: '联系方式', en: 'Contact' },
  'tagline': { zh: '全球地址生成器', en: 'Global address generator' },
  'countries': { zh: '国家 / 地区', en: 'Countries' },
  'history': { zh: '历史', en: 'History' },
  'search': { zh: '搜索', en: 'Search' },
  'generate': { zh: '生成地址', en: 'Generate' },
  'generating': { zh: '生成中…', en: 'Generating…' },
  'copyAll': { zh: '复制全部', en: 'Copy all' },
  'save': { zh: '保存', en: 'Save' },
  'saved': { zh: '已保存', en: 'Saved' },
  'map': { zh: '地图核对', en: 'View on map' },
  'recordNo': { zh: '编号', en: 'No.' },
  'countryPicker': { zh: '国家 / 地区', en: 'Country' },
  'identity': { zh: '身份信息', en: 'Identity' },
  'card': { zh: '银行卡', en: 'Card' },
  'copied': { zh: '已复制', en: 'Copied' },
  'copiedAll': { zh: '已复制全部信息', en: 'Copied everything' },
  'copyFailed': { zh: '复制失败，请手动选择', en: 'Copy failed' },
  'savedToast': { zh: '已存入历史', en: 'Saved to history' },
  'removedToast': { zh: '已从历史移除', en: 'Removed from history' },
  'shipTo': { zh: '收件人', en: 'Ship to' },
  'firstName': { zh: '名', en: 'First name' },
  'lastName': { zh: '姓', en: 'Last name' },
  'gender': { zh: '性别', en: 'Gender' },
  'male': { zh: '男', en: 'Male' },
  'female': { zh: '女', en: 'Female' },
  'phone': { zh: '电话', en: 'Phone' },
  'email': { zh: '邮箱', en: 'Email' },
  'street': { zh: '街道', en: 'Street' },
  'city': { zh: '城市', en: 'City' },
  'district': { zh: '区 / 辖区', en: 'District' },
  'postcode': { zh: '邮编', en: 'Postcode' },
  'fullAddress': { zh: '完整地址', en: 'Full address' },
  'dob': { zh: '出生日期', en: 'Date of birth' },
  'age': { zh: '年龄', en: 'Age' },
  'occupation': { zh: '职业', en: 'Occupation' },
  'cardBrand': { zh: '卡组织', en: 'Network' },
  'cardNumber': { zh: '卡号', en: 'Number' },
  'expiry': { zh: '有效期', en: 'Valid thru' },
  'cvv': { zh: '安全码', en: 'CVV' },
  'holder': { zh: '持卡人', en: 'Cardholder' },
  'random': { zh: '随机', en: 'Random' },
  'anyOf': { zh: '不限 · 随机', en: 'Any · random' },
  'noMatch': { zh: '没有匹配项', en: 'No match' },
  'historyEmpty': { zh: '还没有保存的地址', en: 'Nothing saved yet' },
  'historyEmptyHint': { zh: '生成后点「保存」，它们只存在你的浏览器里。', en: 'Hit Save after generating. Stored in this browser only.' },
  'exportCsv': { zh: '导出 CSV', en: 'Export CSV' },
  'exportJson': { zh: '导出 JSON', en: 'Export JSON' },
  'clearAll': { zh: '清空', en: 'Clear all' },
  'clearConfirm': { zh: '再点一次确认', en: 'Tap again to confirm' },
  'cleared': { zh: '历史已清空', en: 'History cleared' },
  'close': { zh: '关闭', en: 'Close' },
  'remove': { zh: '移除', en: 'Remove' },
  'loadError': { zh: '生成失败', en: 'Generation failed' },
  'retry': { zh: '重试', en: 'Retry' },
  'offlineHint': { zh: '连不上网络。离线时只能生成看过的国家和地区，联网后点重试。', en: 'Can’t reach the network. Offline, only countries and regions you’ve already viewed work. Retry once you’re back online.' },
  'taxFree': { zh: '免税', en: 'TAX-FREE' },
  'taxFreeLong': { zh: '免税州', en: 'Tax-free state' },
  'source': { zh: '开源在 GitHub', en: 'Open source on GitHub' },
  'footer': { zh: '地址等数据都在你的浏览器里生成，不会上传。本站仅收集匿名访问统计（Umami、Google Analytics）。', en: 'All data is generated in your browser and never uploaded. We only collect anonymous visit statistics (Umami, Google Analytics).' },
  'shortcuts': { zh: '快捷键', en: 'Shortcuts' },
  'kGenerate': { zh: '生成', en: 'generate' },
  'kCopy': { zh: '复制全部', en: 'copy all' },
  'kSave': { zh: '保存', en: 'save' },
  'kSearch': { zh: '搜索区域', en: 'search' },
  'kHistory': { zh: '历史', en: 'history' },
  'idNote': { zh: '证件号按各国编码规则生成，校验位有效。', en: 'ID numbers follow each country’s format, with valid check digits.' },
  'cardNote': { zh: '卡号通过 Luhn 校验。', en: 'Card numbers pass the Luhn check.' },
  'stats': { zh: '个区域', en: 'regions' },
} satisfies Record<string, Localized>;

export type Key = keyof typeof DICT;

let current: Lang = 'zh';

// 页面语言由网址决定（中文无前缀、英文在 /en 下），<html lang> 在构建时写好，这里只切换文案
export const setLang = (lang: Lang) => {
  current = lang;
};

/**
 * 构建静态页面时按指定语言同步渲染一段 HTML。
 * 渲染函数读的是模块级当前语言，fn 里不能有 await，否则别的页面可能在中途改掉语言。
 */
export function withLang<T>(lang: Lang, fn: () => T): T {
  const prev = current;
  current = lang;
  try {
    return fn();
  } finally {
    current = prev;
  }
}
export const getLang = (): Lang => current;
export const t = (key: Key): string => DICT[key][current];
export const loc = (l: Localized): string => l[current] || l.en;
