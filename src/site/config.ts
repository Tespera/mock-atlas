/** 站点正式地址：canonical、hreflang、sitemap、结构化数据都以它为准 */
export const SITE_URL = 'https://atlas.are.ink';

export const SITE_NAME = 'MockAtlas';

/** 源码仓库：页脚链接、结构化数据 sameAs、llms.txt 都指向它 */
export const REPO_URL = 'https://github.com/Tespera/mock-atlas';

/** 浏览器地址栏 / 安装后应用窗口与启动画面的底色，取暖白主题的页面底色 */
export const THEME_COLOR = '#efeee8';

/**
 * 访问统计。两个 ID 都是公开信息（会出现在页面源码里），留空则不加载对应脚本。
 * 只在正式域名上上报，本地开发和预览部署不计入。
 */
export const ANALYTICS = {
  host: 'atlas.are.ink',
  umamiWebsiteId: '2c5c4d99-1e64-4735-b3b2-bc53ffcb488c',
  umamiSrc: 'https://cloud.umami.is/script.js',
  gaMeasurementId: 'G-LJBFR1QVKP',
};

/** Google Search Console 所有权验证（网址前缀资源 https://atlas.are.ink/）。验证通过后也要一直保留，删掉会失去验证 */
export const GOOGLE_SITE_VERIFICATION = 'T2_-CgTJgzJcu7SAlRtj-tn1gYHAfl51G6334y9iLB8';
