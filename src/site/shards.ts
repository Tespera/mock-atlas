/**
 * 大体积地址库的按区域拆分。
 *
 * 为什么：浏览器生成一条地址时，原来要把整个国家的地址库（1–3 MB）下载完；拆成「索引 + 每个区域一个文件」后，
 * 首次生成只需下载索引（几 KB）和选中区域的文件（几十 KB）。
 *
 * 真相源是仓库根目录 data/ 下的完整文件，不进 public/；拆分结果在构建时由 src/pages/data/[set]/[key].json.ts
 * 输出为 /data/<set>/<key>.json，开发服务器同样按需生成。构建期生成样例时也走这里（见 core/data.ts）。
 */
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

type Row = Record<string, any>;

export interface ShardIndex {
  /** 区域 id（文件名）→ 区域信息 */
  regions: { id: string; value: string; name: string; count: number; subs?: string[] }[];
  /** 源文件的元信息（来源、生成时间等），不含数据本身 */
  meta?: Record<string, unknown>;
}

interface ShardSet {
  source: string;
  /** 返回 { 区域 id: 行 }，以及索引里每个区域的展示信息 */
  split(src: any, ctx: { publicJson(file: string): Promise<any> }): Promise<{ index: ShardIndex; shards: Record<string, unknown> }>;
}

const readJson = async (dir: string, file: string) => JSON.parse(await readFile(join(process.cwd(), dir, file), 'utf8'));

const metaOf = (src: Row) => Object.fromEntries(Object.entries(src).filter(([k]) => k !== 'data'));

/** { data: { 州代码: 行[] } } 形式（美国真实地址、免税州地址） */
const byStateMap: ShardSet['split'] = async (src) => {
  const entries = Object.entries(src.data as Record<string, Row[]>).filter(([, rows]) => rows.length);
  return {
    index: { regions: entries.map(([code, rows]) => ({ id: code, value: code, name: code, count: rows.length })), meta: metaOf(src) },
    shards: Object.fromEntries(entries),
  };
};

/** OSM 扁平地址库：按一级区域分组，索引里带上二级区域列表（供下拉框使用） */
const osmSet = (source: string, regionKey: string, subKey: string, nameKey = regionKey): ShardSet => ({
  source,
  async split(rows: Row[]) {
    const groups = new Map<string, Row[]>();
    for (const row of rows) {
      const value = String(row[regionKey] ?? '');
      if (!value) continue;
      if (!groups.has(value)) groups.set(value, []);
      groups.get(value)!.push(row);
    }
    // 区域名可能是韩文、挪威文等，文件名用区域名的短哈希：既避开网址编码问题，又保证数据更新后同一区域文件名不变
    // （/data 有一天的缓存，若按序号命名，增删区域后旧缓存里的 r3 可能已是另一个区域）
    const idOf = (value: string) => createHash('sha1').update(value).digest('hex').slice(0, 8);
    const ordered = [...groups].sort(([a], [b]) => a.localeCompare(b));
    const regions = ordered.map(([value, list]) => ({
      id: idOf(value),
      value,
      name: String(list[0][nameKey] ?? value),
      count: list.length,
      subs: [...new Set(list.map((r) => r[subKey]).filter(Boolean).map(String))].sort((a, b) => a.localeCompare(b)),
    }));
    return { index: { regions }, shards: Object.fromEntries(ordered.map(([value, list]) => [idOf(value), list])) };
  },
});

export const SHARD_SETS: Record<string, ShardSet> = {
  'us-real': { source: 'usRealAddresses.json', split: byStateMap },
  'us-taxfree': { source: 'us_taxfree.min.json', split: byStateMap },
  'jp-real': {
    source: 'jpRealAreas.json',
    // 按 jpData.json 的都道府县键拆分；行里只有日文名，先建「日文名 → 键」对照
    async split(src, { publicJson }) {
      const jp = await publicJson('jpData.json');
      const keyOf = new Map(Object.entries(jp.prefectures as Record<string, any>).map(([k, p]) => [p.name.ja, k]));
      const groups: Record<string, Row[]> = {};
      for (const row of src.data as Row[]) {
        const key = keyOf.get(row.prefecture);
        if (key) (groups[key] ??= []).push(row);
      }
      return {
        index: { regions: Object.entries(groups).map(([k, rows]) => ({ id: k, value: k, name: k, count: rows.length })), meta: metaOf(src) },
        shards: groups,
      };
    },
  },
  'in-pin': {
    source: 'inPinAreas.json',
    async split(src) {
      const groups: Record<string, Row[]> = {};
      for (const row of src.data as Row[]) (groups[row.stateCode] ??= []).push(row);
      return {
        index: { regions: Object.entries(groups).map(([k, rows]) => ({ id: k, value: k, name: k, count: rows.length })), meta: metaOf(src) },
        shards: groups,
      };
    },
  },
  'osm-uk': osmSet('ukOsmAddressData.json', 'stateCode', 'city', 'state'),
  'osm-ca': osmSet('caOsmAddressData.json', 'stateCode', 'city', 'state'),
  'osm-au': osmSet('auOsmAddressData.json', 'stateCode', 'suburb', 'state'),
  'osm-kr': osmSet('krOsmAddressData.json', 'province', 'district'),
  'osm-no': osmSet('noOsmAddressData.json', 'province', 'city'),
  'osm-ph': osmSet('phOsmAddressData.json', 'province', 'city'),
  'osm-tr': osmSet('trOsmAddressData.json', 'province', 'district'),
};

const cache = new Map<string, ReturnType<ShardSet['split']>>();

/** 拆分结果（同一进程内只计算一次） */
export function splitSet(set: string) {
  let task = cache.get(set);
  if (!task) {
    const def = SHARD_SETS[set];
    if (!def) throw new Error(`unknown data set ${set}`);
    task = readJson('data', def.source).then((src) => def.split(src, { publicJson: (f) => readJson('public/data', f) }));
    cache.set(set, task);
  }
  return task;
}

/** 读取 `<set>/<key>.json`：key 为 index 时返回索引，否则返回该区域的行 */
export async function readShard(path: string): Promise<unknown> {
  const m = /^([a-z-]+)\/([^/]+)\.json$/.exec(path);
  if (!m || !SHARD_SETS[m[1]]) return undefined;
  const { index, shards } = await splitSet(m[1]);
  if (m[2] === 'index') return index;
  if (!(m[2] in shards)) throw new Error(`no shard ${path}`);
  return shards[m[2]];
}
