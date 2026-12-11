/**
 * 各页面的标题、描述、正文与常见问题文案。
 * 事实性内容（格式、来源）来自 guides.ts，数字（区域数）由构建时计算后传入。
 */
import { COUNTRIES, countryOf } from '../core/registry';
import type { CountryCode, Localized } from '../core/types';
import type { Lang } from '../ui/i18n';
import { GUIDES } from './guides';

export interface Faq {
  q: string;
  a: string;
}

const pick = (lang: Lang, l: Localized) => l[lang];

/** 英文标题里用常见简称（人们搜的是 "US address"，不是 "United States address"） */
const SHORT_EN: Partial<Record<CountryCode, string>> = { US: 'US', UK: 'UK' };

export const countryName = (lang: Lang, code: CountryCode) =>
  lang === 'en' ? (SHORT_EN[code] ?? countryOf(code).name.en) : countryOf(code).name.zh;

const realCountries = () => COUNTRIES.filter((c) => c.realAddresses);

/* ---------- 首页 ---------- */

export function homeCopy(lang: Lang) {
  const n = COUNTRIES.length;
  return lang === 'zh'
    ? {
        title: `全球地址生成器 · ${n} 个国家的随机测试地址、姓名与电话 | MockAtlas`,
        description: `免费生成美国、日本、英国等 ${n} 个国家的随机测试地址，附姓名、电话、邮箱，可选证件号与测试银行卡。可按州 / 省筛选，美国免税州一键生成。数据只在你的浏览器里生成，不上传。`,
        h1: '全球测试地址生成器',
        lead: `MockAtlas 为开发、测试和设计人员生成符合当地格式的地址数据：${n} 个国家和地区，按州 / 省 / 县筛选，一键复制单个字段或整条记录。`,
      }
    : {
        title: `Random Address Generator for ${n} Countries – Test Addresses, Names & Phones | MockAtlas`,
        description: `Generate realistic test addresses for the US, Japan, the UK and ${n - 3} more countries, with names, phone numbers and emails, plus optional ID numbers and test cards. Filter by state or province. Everything runs in your browser.`,
        h1: 'Random address generator for testing',
        lead: `MockAtlas creates addresses in each country’s real format for developers, testers and designers: ${n} countries and regions, filterable by state or province, with one-click copy for any field or the whole record.`,
      };
}

export function homeFaq(lang: Lang): Faq[] {
  const real = realCountries().map((c) => countryName(lang, c.code));
  const synthetic = COUNTRIES.filter((c) => !c.realAddresses).map((c) => countryName(lang, c.code));
  const all = COUNTRIES.map((c) => countryName(lang, c.code));
  return lang === 'zh'
    ? [
        { q: 'MockAtlas 适合用来做什么？', a: '用于软件开发和测试：填充注册、收货、支付等表单，验证地址解析与校验逻辑，检查多语言和多地区排版，或为演示环境准备看起来真实的数据。请不要用它冒充他人或提交虚假信息。' },
        { q: '生成的地址是真实存在的吗？', a: `${real.join('、')} 的地址基于公开地理数据中的真实街道或邮编；${synthetic.join('、')} 的地址按当地格式合成。所有姓名、电话、邮箱都是随机生成的，不对应真实的人。` },
        { q: '支持哪些国家和地区？', a: `目前支持 ${all.length} 个：${all.join('、')}。每个国家都可以按州、省或县筛选。` },
        { q: '数据会被上传或保存到服务器吗？', a: '不会。地址、姓名、证件号等都在你的浏览器里生成，保存的历史记录也只存在浏览器本地。本站仅收集匿名访问统计。' },
        { q: '可以批量导出吗？', a: '可以。把需要的记录保存到历史后，在历史面板里一键导出 CSV 或 JSON。' },
        { q: '需要注册或付费吗？', a: '不需要，完全免费，打开即用。' },
      ]
    : [
        { q: 'What is MockAtlas for?', a: 'Software development and testing: filling sign-up, shipping and payment forms, checking address parsing and validation, reviewing multi-language layouts, or seeding demo environments with realistic data. Do not use it to impersonate anyone or submit false information.' },
        { q: 'Are the addresses real?', a: `Addresses for ${real.join(', ')} are based on real streets or postcodes from public geographic data; addresses for ${synthetic.join(', ')} are synthesised in the local format. Names, phone numbers and emails are always random and do not belong to real people.` },
        { q: 'Which countries are supported?', a: `${all.length} at the moment: ${all.join(', ')}. Every country can be filtered by state, province or county.` },
        { q: 'Is any data uploaded or stored on a server?', a: 'No. Addresses, names and ID numbers are generated in your browser, and saved history stays in your browser too. We only collect anonymous visit statistics.' },
        { q: 'Can I export in bulk?', a: 'Yes. Save the records you need to history, then export them as CSV or JSON from the history panel.' },
        { q: 'Do I need an account or to pay?', a: 'No. It is free and works without signing up.' },
      ];
}

/* ---------- 国家页 ---------- */

export function countryCopy(lang: Lang, code: CountryCode, regionCount: number) {
  const def = countryOf(code);
  const g = GUIDES[code];
  const name = countryName(lang, code);
  const regionTitle = pick(lang, def.regionTitle);
  return lang === 'zh'
    ? {
        title: `${name}地址生成器 · 随机${name}地址、姓名与电话 | MockAtlas`,
        description: `生成随机${name}测试地址：${g.format.zh}。${regionCount} 个${regionTitle}可选，附姓名、电话、邮箱，可选证件号与测试银行卡。数据只在浏览器里生成。`,
        h1: `${name}地址生成器`,
        lead: `一键生成符合${name}格式的测试地址，附姓名、电话和邮箱。可在 ${regionCount} 个${regionTitle}中筛选${def.subRegionTitle ? `，并继续细分到${def.subRegionTitle.zh}` : ''}。`,
      }
    : {
        title: `${name} Address Generator – Random ${name} Addresses, Names & Phones | MockAtlas`,
        description: `Generate random ${name} test addresses: ${lowerFirst(g.format.en)}. Pick from ${regionCount} ${pluralEn(def.regionTitle.en)}, with names, phone numbers and emails, plus optional ID numbers and test cards. Runs in your browser.`,
        h1: `${name} address generator`,
        lead: `Generate test addresses in the ${name} format, with names, phone numbers and emails. Filter by any of ${regionCount} ${pluralEn(def.regionTitle.en)}${def.subRegionTitle ? `, then narrow down by ${def.subRegionTitle.en.toLowerCase()}` : ''}.`,
      };
}

/** 句中引用格式说明时只把首字母变小写，保留 ZIP、England 等专有名词 */
const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

export const pluralEn = (word: string) => {
  const w = word.toLowerCase();
  if (w.endsWith('y')) return `${w.slice(0, -1)}ies`;
  return `${w}s`;
};

export function countryFaq(lang: Lang, code: CountryCode, regionCount: number): Faq[] {
  const def = countryOf(code);
  const g = GUIDES[code];
  const name = countryName(lang, code);
  const regionTitle = pick(lang, def.regionTitle);
  if (lang === 'zh') {
    const faq: Faq[] = [
      { q: `生成的${name}地址是真实的吗？`, a: `${g.source.zh}${def.realAddresses ? '结果里的「地图核对」可直接在 Google 地图上查看。' : ''}姓名、电话和邮箱都是随机生成的，不对应真实的人。` },
      { q: `${name}的邮编和电话是什么格式？`, a: `邮编：${g.postcode.zh}。电话：${g.phone.zh}。` },
      { q: `可以指定${regionTitle}生成吗？`, a: `可以。区域列表（手机上点「${regionTitle}」）列出了全部 ${regionCount} 个${regionTitle}，选中后只在该范围内生成${def.subRegionTitle ? `；选定后还可以继续选择${def.subRegionTitle.zh}` : ''}。` },
      { q: '能生成证件号和银行卡号吗？', a: '打开「身份信息」会生成出生日期、职业和当地证件号，号码符合编码规则、校验位有效；打开「银行卡」会生成通过 Luhn 校验的测试卡号。这些号码只适合测试表单校验，不能用于真实认证或支付。' },
      { q: '数据会被上传吗？', a: '不会。所有数据都在你的浏览器里生成，保存的历史也只存在浏览器本地。' },
    ];
    if (code === 'US') faq.splice(1, 0, { q: '美国哪些州免税？', a: '阿拉斯加、特拉华、蒙大拿、新罕布什尔和俄勒冈五个州不征收州一级销售税。在区域列表的「免税州」分组里可以只在这五个州中生成。' });
    return faq;
  }
  const faq: Faq[] = [
    { q: `Are the generated ${name} addresses real?`, a: `${g.source.en}${def.realAddresses ? ' Use “View on map” on any result to check it on Google Maps.' : ''} Names, phone numbers and emails are random and do not belong to real people.` },
    { q: `What format do ${name} postcodes and phone numbers use?`, a: `Postcode: ${g.postcode.en}. Phone: ${g.phone.en}.` },
    { q: `Can I generate an address in a specific ${def.regionTitle.en.toLowerCase()}?`, a: `Yes. The region list (tap “${def.regionTitle.en}” on mobile) shows all ${regionCount} ${pluralEn(def.regionTitle.en)}; pick one to generate only there${def.subRegionTitle ? `, then optionally pick a ${def.subRegionTitle.en.toLowerCase()}` : ''}.` },
    { q: 'Can it generate ID numbers and card numbers?', a: 'Turn on Identity for a date of birth, occupation and local ID number that follows the official format with valid check digits. Turn on Card for a test card number that passes the Luhn check. Use them only to test form validation, never for real verification or payment.' },
    { q: 'Is any data uploaded?', a: 'No. Everything is generated in your browser, and saved history stays in your browser too.' },
  ];
  if (code === 'US') faq.splice(1, 0, { q: 'Which US states have no sales tax?', a: 'Alaska, Delaware, Montana, New Hampshire and Oregon have no statewide sales tax. Use the Tax-free states group in the region list to generate addresses only in those five states.' });
  return faq;
}

/* ---------- 美国免税州页 ---------- */

export function taxFreeCopy(lang: Lang) {
  return lang === 'zh'
    ? {
        title: '美国免税州地址生成器 · 俄勒冈、特拉华等 5 州随机地址 | MockAtlas',
        description: '只在阿拉斯加、特拉华、蒙大拿、新罕布什尔、俄勒冈五个免州销售税的州生成随机测试地址，附姓名、电话、邮箱。真实街道地址，可在地图上核对。',
        h1: '美国免税州地址生成器',
        lead: '只在不征收州销售税的五个州里生成真实街道地址，适合测试结账页的税费计算、收货地址校验等场景。',
      }
    : {
        title: 'US Tax-Free State Address Generator – Oregon, Delaware & More | MockAtlas',
        description: 'Generate random test addresses only in the five US states with no statewide sales tax: Alaska, Delaware, Montana, New Hampshire and Oregon. Real street addresses with names, phones and emails.',
        h1: 'US tax-free state address generator',
        lead: 'Generates real street addresses only in the five states without a statewide sales tax, handy for testing checkout tax calculation and shipping address validation.',
      };
}

export function taxFreeFaq(lang: Lang): Faq[] {
  return lang === 'zh'
    ? [
        { q: '哪些州属于免税州？', a: '阿拉斯加（AK）、特拉华（DE）、蒙大拿（MT）、新罕布什尔（NH）和俄勒冈（OR）不征收州一级销售税。阿拉斯加和蒙大拿的部分地区仍有地方税，新罕布什尔对餐饮和住宿另行征税。' },
        { q: '可以只生成某一个免税州吗？', a: '可以。在区域列表的「免税州」分组里直接选择具体的州；选「随机免税州」则在五个州中随机。' },
        { q: '这些地址是真实的吗？', a: '是真实街道地址，来自开源项目 real-random-taxfree-address 的数据，可用「地图核对」在 Google 地图上查看。姓名和电话是随机生成的。' },
        { q: '税务规则会变化吗？', a: '会。这里的说明只用于理解测试数据，实际税率与规则以各州税务部门公布为准。' },
      ]
    : [
        { q: 'Which states are tax-free?', a: 'Alaska (AK), Delaware (DE), Montana (MT), New Hampshire (NH) and Oregon (OR) have no statewide sales tax. Parts of Alaska and Montana still levy local taxes, and New Hampshire taxes meals and rooms separately.' },
        { q: 'Can I generate addresses in just one of these states?', a: 'Yes. Pick a state in the Tax-free states group of the region list, or choose “Any tax-free state” to rotate across all five.' },
        { q: 'Are these real addresses?', a: 'Yes, they are real street addresses from the open-source real-random-taxfree-address dataset, and you can check them on Google Maps with “View on map”. Names and phone numbers are random.' },
        { q: 'Can tax rules change?', a: 'Yes. These notes only explain the test data; check each state’s revenue department for current rules and rates.' },
      ];
}
