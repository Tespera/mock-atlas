import type { APIRoute } from 'astro';
import { manifestOf } from '../site/pwa';

export const GET: APIRoute = () =>
  new Response(JSON.stringify(manifestOf('zh')), { headers: { 'Content-Type': 'application/manifest+json' } });
