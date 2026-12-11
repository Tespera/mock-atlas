import { loadData } from './data';
import { generateEmail, randomElement, randomInt, weightedElement } from './rng';
import type { AddressDraft, CountryCode, Gender, RegionGroup, RegionOption } from './types';

/** 来自 OpenStreetMap 的扁平地址库（英国 / 加拿大 / 澳洲 / 韩国 / 菲律宾 / 土耳其 / 挪威）。 */
interface OsmRow {
  unit?: string;
  houseNumber?: string;
  streetName?: string;
  streetAddress: string;
  suburb?: string;
  locality?: string;
  barangay?: string;
  neighborhood?: string;
  district?: string;
  city?: string;
  province?: string;
  state?: string;
  stateCode?: string;
  postalCode: string;
  lat?: number;
  lon?: number;
}

interface NameBook {
  firstNames: { male: any[]; female: any[] };
  lastNames: any[];
  mobilePrefixes?: string[];
}

interface OsmSpec {
  code: CountryCode;
  /** 拆分后的地址库名（/data/<set>/index.json + 每个一级区域一个文件，见 site/shards.ts） */
  set: string;
  namesFile: string;
  /** 一级 / 二级筛选所用的行字段 */
  regionKey: keyof OsmRow;
  subKey: keyof OsmRow;
  regionZh?: Record<string, string>;
  /** 姓名库不是 NameBook 结构时的转换（英国、加拿大沿用通用西式姓名库） */
  adaptNames?: (raw: any) => NameBook;
  build(row: OsmRow, names: NameBook): AddressDraft;
}

const western = (raw: any): NameBook => ({ firstNames: raw.nameGroups.western.first, lastNames: raw.nameGroups.western.last });

const pickGender = (): Gender => (Math.random() < 0.5 ? 'male' : 'female');

/** 土耳其语 / 挪威语字符转 ASCII，用于邮箱 */
const ascii = (s: string) =>
  s.replace(/[çğıöşüİæøå]/gi, (ch) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', İ: 'i', æ: 'ae', ø: 'o', å: 'a' })[ch.toLowerCase()] ?? ch);

const AU_ZH: Record<string, string> = {
  NSW: '新南威尔士州', VIC: '维多利亚州', QLD: '昆士兰州', WA: '西澳大利亚州',
  SA: '南澳大利亚州', TAS: '塔斯马尼亚州', ACT: '澳大利亚首都领地', NT: '北领地',
};

const KR_ZH: Record<string, string> = {
  서울특별시: '首尔特别市', 부산광역시: '釜山广域市', 대구광역시: '大邱广域市', 인천광역시: '仁川广域市',
  광주광역시: '光州广域市', 대전광역시: '大田广域市', 울산광역시: '蔚山广域市', 세종특별자치시: '世宗特别自治市',
  경기도: '京畿道', 강원특별자치도: '江原特别自治道', 충청북도: '忠清北道', 충청남도: '忠清南道',
  전북특별자치도: '全北特别自治道', 전라북도: '全罗北道', 전라남도: '全罗南道', 경상북도: '庆尚北道',
  경상남도: '庆尚南道', 제주특별자치도: '济州特别自治道',
};

const NO_ZH: Record<string, string> = {
  Oslo: '奥斯陆', Rogaland: '罗加兰', 'Møre og Romsdal': '默勒-鲁姆斯达尔', Nordland: '诺尔兰',
  Østfold: '东福尔', Akershus: '阿克什胡斯', Buskerud: '布斯克吕', Innlandet: '内陆', Vestfold: '西福尔',
  Telemark: '泰勒马克', Agder: '阿格德尔', Vestland: '韦斯特兰', Trøndelag: '特伦德拉格',
  Troms: '特罗姆斯', Finnmark: '芬马克',
};

const UK_ZH: Record<string, string> = { ENG: '英格兰', SCT: '苏格兰', WLS: '威尔士', NIR: '北爱尔兰' };

const CA_ZH: Record<string, string> = {
  AB: '艾伯塔省', BC: '不列颠哥伦比亚省', MB: '马尼托巴省', NB: '新不伦瑞克省', NL: '纽芬兰与拉布拉多省', NS: '新斯科舍省', NT: '西北地区', NU: '努纳武特地区', ON: '安大略省', PE: '爱德华王子岛省', QC: '魁北克省', SK: '萨斯喀彻温省', YT: '育空地区',
};

/** 加拿大各省在用的电话区号，电话号码的区号与地址所在省份一致 */
const CA_AREA_CODES: Record<string, number[]> = {
  AB: [403, 587, 780, 825],
  BC: [236, 250, 604, 672, 778],
  MB: [204, 431],
  NB: [236, 428, 506],
  NL: [709],
  NS: [782, 902],
  NT: [867],
  NU: [867],
  ON: [226, 249, 289, 343, 365, 416, 437, 519, 548, 613, 647, 705, 742, 807, 905],
  PE: [782, 902],
  QC: [367, 418, 438, 450, 514, 579, 581, 819, 873],
  SK: [306, 639, 474],
  YT: [867],
};

const SPECS: Partial<Record<CountryCode, OsmSpec>> = {
  UK: {
    code: 'UK',
    set: 'osm-uk',
    namesFile: 'namesData.json',
    regionKey: 'stateCode',
    subKey: 'city',
    regionZh: UK_ZH,
    adaptNames: western,
    build(row, names) {
      const gender = pickGender();
      const firstName = randomElement(names.firstNames[gender]);
      const lastName = randomElement(names.lastNames);
      return {
        firstName, lastName, gender,
        // 英国手机号：07 开头共 11 位
        phone: `07${randomElement(['4', '5', '7', '8', '9'])}${randomInt(10, 99)} ${randomInt(100000, 999999)}`,
        email: generateEmail(firstName, lastName),
        street: row.streetAddress, city: row.city ?? '', region: row.state ?? '', regionCode: row.stateCode ?? '',
        district: '', postcode: row.postalCode,
        fullAddress: `${row.streetAddress}, ${row.city} ${row.postalCode}, United Kingdom`,
        coords: row.lat != null && row.lon != null ? { lat: row.lat, lon: row.lon } : undefined,
      };
    },
  },
  CA: {
    code: 'CA',
    set: 'osm-ca',
    namesFile: 'namesData.json',
    regionKey: 'stateCode',
    subKey: 'city',
    regionZh: CA_ZH,
    adaptNames: western,
    build(row, names) {
      const gender = pickGender();
      const firstName = randomElement(names.firstNames[gender]);
      const lastName = randomElement(names.lastNames);
      const area = randomElement(CA_AREA_CODES[row.stateCode ?? ''] ?? [613]);
      return {
        firstName, lastName, gender,
        phone: `(${area}) ${randomInt(200, 999)}-${randomInt(1000, 9999)}`,
        email: generateEmail(firstName, lastName),
        street: row.streetAddress, city: row.city ?? '', region: row.state ?? '', regionCode: row.stateCode ?? '',
        district: '', postcode: row.postalCode,
        fullAddress: `${row.streetAddress}, ${row.city}, ${row.stateCode} ${row.postalCode}, Canada`,
        coords: row.lat != null && row.lon != null ? { lat: row.lat, lon: row.lon } : undefined,
      };
    },
  },
  AU: {
    code: 'AU',
    set: 'osm-au',
    namesFile: 'auNamesData.json',
    regionKey: 'stateCode',
    subKey: 'suburb',
    regionZh: AU_ZH,
    build(row, names) {
      const gender = pickGender();
      const firstName = randomElement(names.firstNames[gender]);
      const lastName = randomElement(names.lastNames);
      const street = row.unit ? `${row.unit}/${row.streetAddress}` : row.streetAddress;
      const mobile = randomElement(names.mobilePrefixes ?? ['0400']);
      return {
        firstName, lastName, gender,
        phone: `+61 ${mobile.slice(1)} ${randomInt(100, 999)} ${randomInt(100, 999)}`,
        email: generateEmail(firstName, lastName),
        street, city: row.suburb ?? '', region: row.state ?? '', regionCode: row.stateCode ?? '',
        district: '', postcode: row.postalCode,
        fullAddress: `${street}, ${row.suburb} ${row.stateCode} ${row.postalCode}, Australia`,
      };
    },
  },
  KR: {
    code: 'KR',
    set: 'osm-kr',
    namesFile: 'krNamesData.json',
    regionKey: 'province',
    subKey: 'district',
    regionZh: KR_ZH,
    build(row, names) {
      const gender = pickGender();
      const first = randomElement(names.firstNames[gender]);
      const last = weightedElement(names.lastNames);
      const locality = row.locality ?? '';
      return {
        firstName: first.name, lastName: last.name, gender,
        phone: `+82 10-${randomInt(1000, 9999)}-${randomInt(1000, 9999)}`,
        email: generateEmail(first.romanized, last.romanized),
        street: row.streetAddress, city: row.district ?? '', region: row.province ?? '', regionCode: '',
        district: locality, postcode: row.postalCode,
        fullAddress: [row.province, row.district, locality, row.streetAddress, row.postalCode, '대한민국']
          .filter(Boolean).join(' '),
        coords: row.lat != null && row.lon != null ? { lat: row.lat, lon: row.lon } : undefined,
      };
    },
  },
  NO: {
    code: 'NO',
    set: 'osm-no',
    namesFile: 'noNamesData.json',
    regionKey: 'province',
    subKey: 'city',
    regionZh: NO_ZH,
    build(row, names) {
      const gender = pickGender();
      const firstName = randomElement(names.firstNames[gender]);
      const lastName = randomElement(names.lastNames);
      return {
        firstName, lastName, gender,
        phone: `+47 ${randomElement(['4', '9'])}${randomInt(10, 99)} ${randomInt(10, 99)} ${randomInt(100, 999)}`,
        email: generateEmail(ascii(firstName), ascii(lastName)),
        street: row.streetAddress, city: row.city ?? '', region: row.province ?? '', regionCode: '',
        district: '', postcode: row.postalCode,
        fullAddress: `${row.streetAddress}, ${row.postalCode} ${row.city}, Norway`,
        coords: row.lat != null && row.lon != null ? { lat: row.lat, lon: row.lon } : undefined,
      };
    },
  },
  PH: {
    code: 'PH',
    set: 'osm-ph',
    namesFile: 'phNamesData.json',
    regionKey: 'province',
    subKey: 'city',
    build(row, names) {
      const gender = pickGender();
      const firstName = randomElement(names.firstNames[gender]);
      const lastName = randomElement(names.lastNames);
      const barangay = row.barangay ?? '';
      const mobile = randomElement(names.mobilePrefixes ?? ['905']);
      return {
        firstName, lastName, gender,
        phone: `+63 ${mobile} ${randomInt(100, 999)} ${randomInt(1000, 9999)}`,
        email: generateEmail(firstName, lastName),
        street: row.streetAddress, city: row.city ?? '', region: row.province ?? '', regionCode: '',
        district: barangay, postcode: row.postalCode,
        fullAddress: [row.streetAddress, barangay, row.city, `${row.province} ${row.postalCode}`, 'Philippines']
          .filter(Boolean).join(', '),
      };
    },
  },
  TR: {
    code: 'TR',
    set: 'osm-tr',
    namesFile: 'trNamesData.json',
    regionKey: 'province',
    subKey: 'district',
    build(row, names) {
      const gender = pickGender();
      const firstName = randomElement(names.firstNames[gender]);
      const lastName = randomElement(names.lastNames);
      const hood = row.neighborhood ?? '';
      const mobile = randomElement(names.mobilePrefixes ?? ['505']);
      return {
        firstName, lastName, gender,
        phone: `+90 ${mobile} ${randomInt(100, 999)} ${randomInt(10, 99)} ${randomInt(10, 99)}`,
        email: generateEmail(ascii(firstName), ascii(lastName)),
        street: row.streetAddress, city: row.district ?? '', region: row.province ?? '', regionCode: '',
        district: hood, postcode: row.postalCode,
        fullAddress: [row.streetAddress, hood && `${hood} Mah.`, row.district, `${row.province} ${row.postalCode}`, 'Türkiye']
          .filter(Boolean).join(', '),
      };
    },
  },
};

interface OsmIndex {
  regions: { id: string; value: string; name: string; count: number; subs?: string[] }[];
}

const indexOf = (spec: OsmSpec) => loadData<OsmIndex>(`${spec.set}/index.json`);

export async function osmRegions(code: CountryCode): Promise<RegionGroup[]> {
  const spec = SPECS[code]!;
  const { regions } = await indexOf(spec);
  const items: RegionOption[] = regions
    .map(({ value, name }) => ({
      value,
      label: { zh: spec.regionZh?.[value] ?? name, en: name },
      hint: spec.regionKey === 'stateCode' ? value : spec.regionZh?.[value] ? name : undefined,
    }))
    .sort((a, b) => a.label.en.localeCompare(b.label.en));
  return [{ id: 'all', title: { zh: '全部地区', en: 'All regions' }, items }];
}

export async function osmSubRegions(code: CountryCode, region: string): Promise<RegionOption[]> {
  const { regions } = await indexOf(SPECS[code]!);
  const subs = new Set(regions.filter((r) => !region || region === 'RANDOM' || r.value === region).flatMap((r) => r.subs ?? []));
  return [...subs].sort((a, b) => a.localeCompare(b)).map((v) => ({ value: v, label: { zh: v, en: v } }));
}

/** 按记录数加权抽一个区域，保持与「在全部地址里随机抽一条」相同的分布 */
function pickWeighted<T extends { count: number }>(items: T[]): T {
  let n = Math.random() * items.reduce((sum, it) => sum + it.count, 0);
  for (const it of items) if ((n -= it.count) < 0) return it;
  return items[items.length - 1];
}

export async function generateOsm(
  code: CountryCode,
  region: string,
  subRegion: string,
): Promise<AddressDraft> {
  const spec = SPECS[code]!;
  const anyRegion = !region || region === 'RANDOM';
  const anySub = !subRegion || subRegion === 'RANDOM';
  const [index, rawNames] = await Promise.all([indexOf(spec), loadData<any>(spec.namesFile)]);
  const names: NameBook = spec.adaptNames ? spec.adaptNames(rawNames) : rawNames;
  const candidates = index.regions.filter(
    (r) => (anyRegion || r.value === region) && (anySub || r.subs?.includes(subRegion)),
  );
  if (!candidates.length) throw new Error('所选地区暂无可用地址数据');
  const rows = await loadData<OsmRow[]>(`${spec.set}/${pickWeighted(candidates).id}.json`);
  const pool = anySub ? rows : rows.filter((row) => String(row[spec.subKey]) === subRegion);
  if (!pool.length) throw new Error('所选地区暂无可用地址数据');
  return spec.build(randomElement(pool), names);
}
