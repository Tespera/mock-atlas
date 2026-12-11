const memory = new Map<string, Promise<unknown>>();

/** 构建期（生成静态页面时）直接读仓库里的 public/data，浏览器里走网络请求 */
async function readLocal(file: string): Promise<unknown> {
  const { readFile } = await import('node:fs/promises');
  const { join } = await import('node:path');
  return JSON.parse(await readFile(join(process.cwd(), 'public/data', file), 'utf8'));
}

async function fetchRemote(file: string): Promise<unknown> {
  const res = await fetch(`${import.meta.env?.BASE_URL ?? '/'}data/${file}`);
  if (!res.ok) throw new Error(`无法加载 ${file}（HTTP ${res.status}）`);
  return res.json();
}

/** 读取 public/data 下的 JSON；同一文件只请求一次（并发调用共享同一个 Promise）。 */
export function loadData<T = any>(file: string): Promise<T> {
  let task = memory.get(file);
  if (!task) {
    task = import.meta.env?.SSR ? readLocal(file) : fetchRemote(file);
    task.catch(() => memory.delete(file));
    memory.set(file, task);
  }
  return task as Promise<T>;
}
