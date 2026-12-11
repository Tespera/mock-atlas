import type { CountryCode, Localized } from '../core/types';

/**
 * 每个国家页的说明文字。描述的是「本工具生成的数据长什么样、从哪来」，
 * 都要能在生成器代码和 public/data 里找到依据；改生成逻辑或换数据源时同步改这里。
 */
export interface CountryGuide {
  /** 地址书写顺序 */
  format: Localized;
  /** 邮编格式 */
  postcode: Localized;
  /** 本工具输出的电话格式 */
  phone: Localized;
  /** 地址数据来源与真实程度 */
  source: Localized;
  /** 该国特有的说明（姓名顺序、多语言写法等） */
  extra?: Localized;
}

const SYNTHETIC: Localized = {
  zh: '按当地地址格式合成，地名真实，门牌组合随机，不对应真实住户。',
  en: 'Synthesised in the local format: place names are real, house numbers are random and do not belong to real households.',
};

const OSM: Localized = {
  zh: '地址取自 OpenStreetMap 中的真实地址点（街道、门牌、邮编），可在地图上核对。',
  en: 'Taken from real address points in OpenStreetMap (street, house number, postcode), so you can check them on a map.',
};

const SURNAME_FIRST: Localized = {
  zh: '姓名按当地习惯姓在前、名在后，复制「全名」时也按这个顺序。',
  en: 'Names follow the local order, family name first; the full name is copied in that order.',
};

export const GUIDES: Record<CountryCode, CountryGuide> = {
  US: {
    format: { zh: '门牌号 + 街道，城市，州缩写 + ZIP 邮编', en: 'House number and street, city, two-letter state code and ZIP code' },
    postcode: { zh: '5 位数字 ZIP 码', en: '5-digit ZIP code' },
    phone: { zh: '10 位号码（3 位区号 + 7 位），区号与所选州一致', en: '10 digits (3-digit area code + 7); the area code matches the state' },
    source: {
      zh: '街道级真实地址抽样自 OpenAddresses；免税州地址来自开源项目 real-random-taxfree-address。',
      en: 'Street-level real addresses sampled from OpenAddresses; tax-free state addresses come from the open-source real-random-taxfree-address project.',
    },
  },
  CA: {
    format: { zh: '门牌号 + 街道，城市，省份 + 邮编', en: 'House number and street, city, province and postal code' },
    postcode: { zh: '6 位字母数字交替、中间空格，如 T6L 7S2', en: '6 characters alternating letter and digit with a space, e.g. T6L 7S2' },
    phone: { zh: '(区号) XXX-XXXX，区号与省份对应', en: '(area code) XXX-XXXX; the area code matches the province' },
    source: {
      zh: '街道与邮编取自真实地址样本；样本缺少城市时按省份随机选取城市。',
      en: 'Street and postal code come from real address samples; when a sample has no city, one is picked from the province.',
    },
  },
  UK: {
    format: { zh: '门牌号 + 街道，城镇，邮编，构成国（England / Scotland / Wales / Northern Ireland）', en: 'House number and street, town, postcode, nation (England, Scotland, Wales or Northern Ireland)' },
    postcode: { zh: '外向码 + 内向码，如 M7 3DR', en: 'Outward and inward code, e.g. M7 3DR' },
    phone: { zh: '以 0 开头的 11 位国内号码', en: '11-digit national number starting with 0' },
    source: {
      zh: '邮编取自真实存在的英国邮编；街道和城镇按构成国随机组合，与邮编不一定对应。',
      en: 'Postcodes are real UK postcodes; street and town are combined at random within the nation and may not match the postcode.',
    },
  },
  DE: {
    format: { zh: '街道 + 门牌号，邮编 + 城市，联邦州', en: 'Street and house number, postcode and city, state' },
    postcode: { zh: '5 位数字 PLZ', en: '5-digit PLZ' },
    phone: { zh: '+49 开头的手机号', en: 'Mobile number starting with +49' },
    source: SYNTHETIC,
  },
  NO: {
    format: { zh: '街道 + 门牌号，4 位邮编 + 地名', en: 'Street and house number, 4-digit postcode and place name' },
    postcode: { zh: '4 位数字', en: '4 digits' },
    phone: { zh: '+47 开头的 8 位号码', en: '8-digit number with +47' },
    source: OSM,
    extra: {
      zh: '出生号（Fødselsnummer）使用挪威官方测试号段（出生月份加 80），校验位有效，不会与真实号码重复。',
      en: 'Fødselsnummer values use the official Norwegian test range (birth month plus 80), with valid check digits, so they never clash with real numbers.',
    },
  },
  AU: {
    format: { zh: '门牌号 + 街道，郊区 + 州缩写 + 邮编', en: 'House number and street, suburb, state code and postcode' },
    postcode: { zh: '4 位数字', en: '4 digits' },
    phone: { zh: '+61 4 开头的手机号', en: 'Mobile number with +61 4' },
    source: OSM,
  },
  JP: {
    format: { zh: '〒邮编 + 都道府县 + 市区町村 + 町域 + 番地，从大到小书写', en: 'Postcode, prefecture, municipality, town and block number, written from largest to smallest' },
    postcode: { zh: '7 位数字，写作 〒123-4567', en: '7 digits, written 〒123-4567' },
    phone: { zh: '以 0 开头的日本国内号码，如 03-XXXX-XXXX', en: 'Domestic number starting with 0, e.g. 03-XXXX-XXXX' },
    source: {
      zh: '邮编与町域来自日本邮政的邮编数据（KEN_ALL），番地为随机数字。',
      en: 'Postcodes and town areas come from Japan Post postcode data (KEN_ALL); block numbers are random.',
    },
    extra: SURNAME_FIRST,
  },
  KR: {
    format: { zh: '道 / 广域市 + 市郡区 + 路名 + 建筑号，邮编', en: 'Province or metropolitan city, district, road name and building number, postcode' },
    postcode: { zh: '5 位数字', en: '5 digits' },
    phone: { zh: '+82 10-XXXX-XXXX 手机号', en: 'Mobile number +82 10-XXXX-XXXX' },
    source: OSM,
    extra: SURNAME_FIRST,
  },
  TW: {
    format: { zh: '县市 + 乡镇市区 + 路街 + 号，邮递区号', en: 'County or city, township, road and number, postcode' },
    postcode: { zh: '5 位数字（3 + 2 码）', en: '5 digits (3 + 2)' },
    phone: { zh: '09XX-XXX-XXX 手机号', en: 'Mobile number 09XX-XXX-XXX' },
    source: SYNTHETIC,
    extra: SURNAME_FIRST,
  },
  HK: {
    format: { zh: '单位 + 楼层 + 大厦 + 街道 + 地区 + 区域，可选中文或英文写法', en: 'Flat, floor, building, street, district and region, in Chinese or English' },
    postcode: { zh: '香港不使用邮政编码', en: 'Hong Kong does not use postcodes' },
    phone: { zh: '+852 开头的 8 位号码', en: '8-digit number with +852' },
    source: SYNTHETIC,
    extra: {
      zh: '可切换中文地址或英文地址；英文写法下姓名按西式顺序（名在前）。',
      en: 'Switch between Chinese and English addresses; the English version uses Western name order.',
    },
  },
  SG: {
    format: { zh: '门牌 + 街道，#楼层-单位，Singapore + 邮编', en: 'Block and street, #floor-unit, Singapore and postcode' },
    postcode: { zh: '6 位数字', en: '6 digits' },
    phone: { zh: '+65 开头的 8 位号码', en: '8-digit number with +65' },
    source: SYNTHETIC,
  },
  IN: {
    format: { zh: '门牌，邮局所在地，地区（District），邦 + PIN 码', en: 'House number, post office locality, district, state and PIN code' },
    postcode: { zh: '6 位数字 PIN 码', en: '6-digit PIN code' },
    phone: { zh: '+91 开头的 10 位手机号', en: '10-digit mobile number with +91' },
    source: {
      zh: 'PIN 码与邮局名称来自印度邮政 PIN 码数据，门牌为随机数字。',
      en: 'PIN codes and post office names come from India Post PIN code data; house numbers are random.',
    },
  },
  PH: {
    format: { zh: '门牌 + 街道或 Purok，Barangay，城市，省 + 邮编', en: 'House number and street or purok, barangay, city, province and ZIP code' },
    postcode: { zh: '4 位数字', en: '4 digits' },
    phone: { zh: '+63 9 开头的手机号', en: 'Mobile number with +63 9' },
    source: OSM,
  },
  TR: {
    format: { zh: '门牌（no:）+ 街道（sokak / caddesi），街区（Mah.），区，省 + 邮编', en: 'Number (no:), street (sokak or caddesi), neighbourhood (Mah.), district, province and postcode' },
    postcode: { zh: '5 位数字', en: '5 digits' },
    phone: { zh: '+90 5 开头的手机号', en: 'Mobile number with +90 5' },
    source: OSM,
  },
  NG: {
    format: { zh: '门牌 + 街道，城市，州 + 邮编', en: 'House number and street, city, state and postcode' },
    postcode: { zh: '6 位数字', en: '6 digits' },
    phone: { zh: '+234 开头的手机号', en: 'Mobile number with +234' },
    source: {
      zh: '部分地址取自 OpenStreetMap，其余按真实城市与道路名合成。',
      en: 'Some addresses come from OpenStreetMap; the rest are synthesised from real city and road names.',
    },
  },
};

/** 美国免税州：只写长期稳定、无争议的事实，不写具体税率 */
export const TAX_FREE_STATES: { code: string; note: Localized }[] = [
  { code: 'AK', note: { zh: '无州销售税，部分市镇征收地方销售税', en: 'No state sales tax; some municipalities levy local sales tax' } },
  { code: 'DE', note: { zh: '无州或地方一般销售税', en: 'No state or local general sales tax' } },
  { code: 'MT', note: { zh: '无全州销售税，少数度假区征收地方度假税', en: 'No statewide sales tax; a few resort areas levy a local resort tax' } },
  { code: 'NH', note: { zh: '无一般销售税，餐饮和住宿另行征税', en: 'No general sales tax; meals and rooms are taxed separately' } },
  { code: 'OR', note: { zh: '无州或地方一般销售税', en: 'No state or local general sales tax' } },
];
