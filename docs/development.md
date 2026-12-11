# 开发文档

面向维护者：本地运行、项目结构、新增国家、PWA 与部署。产品介绍见 [README.zh-CN.md](../README.zh-CN.md)，贡献流程见 [CONTRIBUTING.md](../CONTRIBUTING.md)。

## 运行

```bash
pnpm install
pnpm dev        # 开发（Astro）
pnpm build      # 类型检查 + 构建静态站到 dist/
pnpm preview    # 本地预览构建产物
pnpm smoke      # 用本地数据把每个国家 × 多个区域真实生成一遍并校验
pnpm icons      # 改了 public/favicon.svg 后重新生成各尺寸图标（产物提交到 public/）
```

## 风格

默认且唯一对外的风格是 **暖白**（编辑部式面板，参考 Cursor 的设计语言）。风格菜单默认隐藏，网址后加 `?styles` 可打开，切换其他保留风格：

- **明亮 / 深色 / 紧凑**（实用清单式）：每个字段一行「标签 + 值 + 复制按钮」，按钮始终可见，点完原地变成「已复制」；值是普通文本，可直接框选。紧凑为单列高密度版。系统字体、无装饰动画。
- **瑞士 / 邮件标签**：偏展示的版式，保留。

另外整页禁用了橡皮筋回弹（`overscroll-behavior: none`）。

## 国家

美国（50 州，免税州 AK / DE / MT / NH / OR 置顶并标记）、加拿大、英国、德国、挪威、澳大利亚、日本、韩国、
中国台湾、中国香港、新加坡、印度、菲律宾、土耳其、尼日利亚。

## 结构

```
public/data/        小体积数据（姓名库、各国区域表等），原样发布、按需加载
data/               大体积真实地址库，不直接发布：构建时按一级区域拆成 /data/<库>/<区域>.json，
                    页面先取地区目录（index.json），再只下载选中区域那一份（src/site/shards.ts）
src/pages/          路由：/（中文首页）、/<国家>/、/us/tax-free/，英文版在 /en/ 下；robots.txt、llms.txt
src/components/     App.astro（生成器骨架，构建时渲染）、CountryPage / HomePage（说明正文、样例、FAQ）
src/site/           站点配置（域名、统计 ID）、路由、各国说明文案 guides.ts、页面文案 copy.ts、构建期数据
src/main.ts         浏览器端：接管静态骨架，恢复 / 生成结果、复制、快捷键、历史
src/core/           生成逻辑：legacy.js（7 国，移植自上游）、osm.ts（英 / 加 / 澳 / 韩 / 菲 / 土 / 挪，OSM 真实地址点）、ng.ts、
                    identity.ts（各国证件号）、card.ts（银行卡）、registry.ts（国家注册表）
src/ui/             界面：sheet.ts（清单式）/ labelCard.ts（标签式）、区域图鉴、历史抽屉、i18n（中 / 英）、themes.ts（风格注册表）
scripts/smoke.ts    冒烟测试
scripts/osm/        从 OpenStreetMap 抽样英国、加拿大地址点的脚本（重新抽样：python3 -I scripts/osm/fetch_uk_ca.py）
```

新增国家：小数据放 `public/data/`，大地址库放 `data/` 并在 `src/site/shards.ts` 登记拆分方式 → `osm.ts` 加一个 spec（或写独立生成器）→ `registry.ts` 注册 →
`identity.ts` 补证件号 → `ui/flags.ts` 补国旗 → `site/guides.ts` 补该国说明（格式、邮编、电话、数据来源）。
国家页、站点地图、llms.txt 会随注册表自动生成。

`site/guides.ts` 描述的是「本工具生成的数据」：改生成逻辑或换数据源时要同步改，页面上的说法必须和实际输出一致。

## 安装为应用（PWA）

- 应用清单按语言各一份（`/manifest.webmanifest`、`/en/manifest.webmanifest`），图标以 `public/favicon.svg` 为唯一来源。
- Service Worker 在构建结束时由 Workbox 生成（`src/site/serviceWorker.ts`）：页面联网优先、断网用看过的版本；脚本样式预缓存；
  地址数据先用缓存再后台更新。网页版只缓存看过的区域；以已安装的 App 打开时，进入某国后在后台补齐该国全部数据
  （清单 `/data/offline.json` 构建时由真实生成逻辑推出），断网后该国任一区域和「随机」都能生成。开发模式下不注册。

## 关于身份与银行卡数据

- 证件号全部随机生成，格式与校验位合规，不对应任何真实身份。
- 美国 SSN 与原站一致：区号按州取 `usData.json` 的 `ssn_area_range`，没有区段数据的州随机取 1–899（排除 666），并避开几个公开示例号；挪威出生号使用税务局规定的合成号段（月份 +80）。
- 银行卡仅通过 Luhn 校验，没有真实发卡行，无法用于支付。

## 部署

部署在 Cloudflare Pages，连接本仓库，推送到 `main` 自动构建发布：

- 构建命令 `pnpm build`，输出目录 `dist`，Node 版本由 `.node-version` 指定。
- 自定义域名 `atlas.are.ink`（阿里云 DNS 上一条 CNAME 指向 `<项目名>.pages.dev`）。
- 缓存与安全响应头见 `public/_headers`；pages.dev 默认域名带 `noindex`，避免与正式域名重复收录。
- 访问统计（Umami、Google Analytics）的 ID 填在 `src/site/config.ts`，只在正式域名上加载。

旧地址 `are.ink/mock-atlas/`（GitHub Pages）由 `.github/workflows/deploy.yml` 发布跳转页，需手动运行。

## README 配图

`docs/assets/` 下的图由 `docs/assets/src/render.py` 生成：用本地构建产物 `dist/` 起一个临时服务器截真实页面（不计入线上访问统计），
再用 HTML 拼成浏览器窗口 + 手机的展示图。改了界面或想换截图时：

```bash
pnpm build
python3 docs/assets/src/render.py   # 需要 playwright 与 pillow
```

产物：`hero.webp`（英文 README）、`hero-zh.webp`（中文 README）、`social-preview.png`（1280×640，在 GitHub 仓库 Settings → Social preview 手动上传，GitHub 没有对应 API）。
生成结果是随机的，每次截到的地址不同，挑一张满意的提交即可。

## GitHub 仓库信息

仓库简介、主页、话题标签与 README 的说法要一致；改了国家数量、核心卖点时一并更新：

```bash
gh repo edit Tespera/mock-atlas --description "..." --homepage https://atlas.are.ink --add-topic <topic>
```
