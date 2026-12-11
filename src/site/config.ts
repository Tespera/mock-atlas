/** 站点正式地址：canonical、hreflang、sitemap、结构化数据都以它为准 */
export const SITE_URL = 'https://atlas.are.ink';

export const SITE_NAME = 'MockAtlas';

/**
 * 访问统计。两个 ID 都是公开信息（会出现在页面源码里），留空则不加载对应脚本。
 * 只在正式域名上上报，本地开发和预览部署不计入。
 */
export const ANALYTICS = {
  host: 'atlas.are.ink',
  umamiWebsiteId: '',
  umamiSrc: 'https://cloud.umami.is/script.js',
  gaMeasurementId: '',
};
