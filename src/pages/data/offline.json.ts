import type { APIRoute } from 'astro';

import { allCountryCodes, offlineFilesOf } from '../../site/build';

/** 各国离线生成要用的数据文件清单（{ 国家代码: 相对 /data/ 的文件[] }），只有已安装的 App 会读，见 ui/pwa.ts */
export const GET: APIRoute = async () => {
  const out: Record<string, string[]> = {};
  for (const code of allCountryCodes()) out[code] = await offlineFilesOf(code);
  return new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
