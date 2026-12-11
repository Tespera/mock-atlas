const memory = new Map<string, Promise<unknown>>();

/**
 * 在浏览器外（构建静态页、冒烟测试）运行时直接读仓库里的数据，不走网络。
 * 写成与 import.meta.env.SSR 比较：浏览器构建里它被替换成 false，整段本地读取代码会被打包器剔除。
 */
const offline = import.meta.env?.SSR !== false && typeof window === 'undefined';

async function readLocal(file: string): Promise<unknown> {
  // 拆分后的地址库（<set>/<key>.json）现场从 data/ 下的完整文件计算；其余文件在 public/data
  const { readShard } = await import('../site/shards');
  const shard = await readShard(file);
  if (shard !== undefined) return shard;
  const { readFile } = await import('node:fs/promises');
  const { join } = await import('node:path');
  return JSON.parse(await readFile(join(process.cwd(), 'public/data', file), 'utf8'));
}

/** 连不上网络（离线且没缓存过该文件）：界面据此给出离线说明，而不是浏览器的原始报错 */
export class NetworkError extends Error {
  constructor(file: string) {
    super(`network unavailable: ${file}`);
    this.name = 'NetworkError';
  }
}

async function fetchRemote(file: string): Promise<unknown> {
  const res = await fetch(`${import.meta.env?.BASE_URL ?? '/'}data/${file}`).catch(() => {
    throw new NetworkError(file);
  });
  if (!res.ok) throw new Error(`无法加载 ${file}（HTTP ${res.status}）`);
  return res.json();
}

/** 构建期记录某段生成过程读了哪些文件，用于给页面生成预加载提示 */
let recorder: Set<string> | null = null;
export function recordLoads<T>(fn: () => Promise<T>): Promise<{ result: T; files: Set<string> }> {
  const files = new Set<string>();
  recorder = files;
  return fn().then(
    (result) => ((recorder = null), { result, files }),
    (err) => {
      recorder = null;
      throw err;
    },
  );
}

/** 读取数据文件（public/data 下的文件或拆分后的 <set>/<key>.json）；同一文件只请求一次 */
export function loadData<T = any>(file: string): Promise<T> {
  recorder?.add(file);
  let task = memory.get(file);
  if (!task) {
    task = offline ? readLocal(file) : fetchRemote(file);
    task.catch(() => memory.delete(file));
    memory.set(file, task);
  }
  return task as Promise<T>;
}
