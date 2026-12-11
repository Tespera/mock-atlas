import type { APIRoute } from 'astro';

import { COUNTRIES } from '../core/registry';
import { countryName } from '../site/copy';
import { GUIDES } from '../site/guides';
import { REPO_URL, SITE_URL } from '../site/config';
import { countryPath, taxFreePath } from '../site/routes';

/** 给大模型读的站点摘要（llmstxt.org 约定）：一句话定位 + 每个国家页的链接与要点 */
export const GET: APIRoute = () => {
  const url = (p: string) => new URL(p, SITE_URL).href;
  const lines = [
    '# MockAtlas',
    '',
    `> Free browser-based generator of realistic test addresses for ${COUNTRIES.length} countries and regions, with names, phone numbers, emails, optional ID numbers (valid check digits) and Luhn-valid test card numbers. Filter by state or province. All data is generated client-side and never uploaded. Intended for software development and testing.`,
    '',
    '## Country generators',
    '',
    ...COUNTRIES.map((c) => `- [${countryName('en', c.code)} address generator](${url(countryPath('en', c.code))}): ${GUIDES[c.code].format.en}; postcode ${GUIDES[c.code].postcode.en}. ${GUIDES[c.code].source.en}`),
    `- [US tax-free state address generator](${url(taxFreePath('en'))}): addresses only in Alaska, Delaware, Montana, New Hampshire and Oregon (no statewide sales tax).`,
    '',
    '## Source code',
    '',
    `- [MockAtlas on GitHub](${REPO_URL}): MIT-licensed source, README and FAQ.`,
    '',
    '## Chinese version',
    '',
    `- [全球地址生成器](${url('/')})`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
