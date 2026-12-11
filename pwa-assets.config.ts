/**
 * 站点图标：以 public/favicon.svg（主题橙定位图标）为唯一来源，生成 favicon.ico、PWA 图标、可裁切图标和 iOS 主屏图标。
 * 改了 favicon.svg 后运行 pnpm icons，并把 public/ 下生成的 png / ico 一起提交。
 */
import { defineConfig, minimal2023Preset as preset } from '@vite-pwa/assets-generator/config';

// 与暖白主题的页面底色一致；可裁切图标和 iOS 图标不能透明，需要铺底色
const background = '#efeee8';

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...preset,
    // 透明图标：定位图标本身是细长的，四周留得比默认少一点，主屏上不至于显小
    transparent: { ...preset.transparent, padding: 0.05 },
    maskable: { ...preset.maskable, resizeOptions: { background } },
    apple: { ...preset.apple, resizeOptions: { background } },
  },
  images: ['public/favicon.svg'],
});
