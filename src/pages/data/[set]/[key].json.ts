import type { APIRoute, GetStaticPaths } from 'astro';

import { SHARD_SETS, readShard, splitSet } from '../../../site/shards';

/** 输出按区域拆分后的地址库：/data/<set>/index.json 与 /data/<set>/<区域>.json，说明见 site/shards.ts */
export const getStaticPaths: GetStaticPaths = async () => {
  const paths = [];
  for (const set of Object.keys(SHARD_SETS)) {
    const { shards } = await splitSet(set);
    for (const key of ['index', ...Object.keys(shards)]) paths.push({ params: { set, key } });
  }
  return paths;
};

export const GET: APIRoute = async ({ params }) =>
  new Response(JSON.stringify(await readShard(`${params.set}/${params.key}.json`)), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
