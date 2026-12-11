<p align="center">
  <a href="https://atlas.are.ink/"><img src="docs/assets/hero-zh.webp" alt="MockAtlas 全球地址生成器：生成的美国测试地址（姓名、街道、城市、州、邮编、电话、邮箱）、15 个国家列表、美国免税州分组，以及手机上的日本地址" width="100%" /></a>
</p>

<h1 align="center">MockAtlas：全球地址生成器，15 个国家的随机测试地址</h1>

<p align="center">
  <a href="https://atlas.are.ink/"><img src="https://img.shields.io/website?url=https%3A%2F%2Fatlas.are.ink&label=atlas.are.ink&up_message=online&color=f54e00" alt="在线使用：atlas.are.ink" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/Tespera/mock-atlas?color=blue" alt="MIT 许可证" /></a>
  <img src="https://img.shields.io/badge/countries-15-26251e" alt="15 个国家和地区" />
  <img src="https://img.shields.io/badge/backend-none-2ea44f" alt="无后端，在浏览器中运行" />
  <img src="https://img.shields.io/badge/PWA-offline-5a0fc8" alt="可安装、可离线的 PWA" />
  <img src="https://img.shields.io/badge/built%20with-Astro-ff5d01" alt="基于 Astro 构建" />
</p>

<p align="center">
  <a href="README.md">English</a> · <b>简体中文</b> ·
  <a href="https://atlas.are.ink/"><b>打开生成器</b></a> ·
  <a href="#支持的国家和地区">国家列表</a> ·
  <a href="#常见问题">常见问题</a> ·
  <a href="docs/development.md">开发文档</a>
</p>

**MockAtlas** 是一个免费、开源的**全球随机地址生成器**，用于软件开发和测试。它按各国真实的地址格式生成测试地址，覆盖 **15 个国家和地区**：美国、加拿大、英国、德国、挪威、澳大利亚、日本、韩国、中国台湾、中国香港、新加坡、印度、菲律宾、土耳其、尼日利亚。每条记录附带姓名、电话和邮箱，可选**校验位合规的身份证件号**和**通过 Luhn 校验的测试银行卡号**。其中 8 个国家使用 **OpenStreetMap 与 OpenAddresses 中的真实街道地址**，可以在地图上核对。所有数据都在浏览器里生成：无需注册、没有服务器、不上传任何内容。

**在线使用：[atlas.are.ink](https://atlas.are.ink/)** · [English](https://atlas.are.ink/en/)

## 亮点

- **15 个国家，各按各的格式。** 日本地址从邮编写到番地，韩国姓名姓在前，英国邮编形如 `M7 3DR`，加拿大形如 `T6L 7S2`。每个国家页都写明了它遵循的格式。
- **该真实的地方用真实数据。** 美国、英国、加拿大、挪威、澳大利亚、韩国、菲律宾、土耳其使用 OpenStreetMap 和 OpenAddresses 中的真实地址点（街道、门牌、邮编），点「地图核对」即可查看。
- **按州、省、县筛选。** 共 418 个区域，支持搜索。美国有一键**免税州**分组（阿拉斯加、特拉华、蒙大拿、新罕布什尔、俄勒冈）。
- **完整的测试身份。** 姓名、性别、年龄、区号与地区对应的电话、邮箱、出生日期、格式正确的当地证件号（SSN、NINO、SIN、My Number、Aadhaar、NRIC 等），以及测试银行卡（Visa、Mastercard、Amex、Discover）。
- **单个字段或整条记录一键复制。** 全键盘操作：`Space` 生成、`C` 复制全部、`S` 保存、`/` 搜索区域、`H` 历史。
- **历史与导出。** 把需要的记录存进历史，导出为 **CSV 或 JSON**。历史只保存在你的浏览器里。
- **隐私优先。** 纯静态站点、没有后端，数据在本地生成，不会离开你的设备。
- **可安装、可离线。** 可以安装成应用（PWA）。以应用打开时，进入某个国家后会在后台下载该国全部数据，断网也能继续用。
- **中英双语界面**，香港地址可选中文或英文写法。

## 支持的国家和地区

每个链接打开该国的生成器，页面附有地址、邮编和电话格式说明。

| 国家 / 地区 | 生成器 | 区域 | 地址数据 | 证件号 |
| --- | --- | --- | --- | --- |
| 🇺🇸 美国 | [美国地址生成器](https://atlas.are.ink/us/) · [免税州](https://atlas.are.ink/us/tax-free/) | 50 个州 | 真实地址（OpenAddresses） | SSN 社会安全号 |
| 🇨🇦 加拿大 | [加拿大地址生成器](https://atlas.are.ink/ca/) | 13 个省 / 地区 | 真实地址点（OSM） | SIN 社会保险号 |
| 🇬🇧 英国 | [英国地址生成器](https://atlas.are.ink/uk/) | 4 个地区 | 真实地址点（OSM） | NINO 国民保险号 |
| 🇩🇪 德国 | [德国地址生成器](https://atlas.are.ink/de/) | 16 个联邦州 | 当地格式，地名真实 | Steuer-ID 税号 |
| 🇳🇴 挪威 | [挪威地址生成器](https://atlas.are.ink/no/) | 15 个县 | 真实地址点（OSM） | 出生号（官方测试号段） |
| 🇦🇺 澳大利亚 | [澳大利亚地址生成器](https://atlas.are.ink/au/) | 8 个州 / 领地 | 真实地址点（OSM） | TFN 税务档案号 |
| 🇯🇵 日本 | [日本地址生成器](https://atlas.are.ink/jp/) | 47 个都道府县 | 真实邮编与町域（日本邮政） | My Number 个人编号 |
| 🇰🇷 韩国 | [韩国地址生成器](https://atlas.are.ink/kr/) | 17 个道 / 广域市 | 真实地址点（OSM） | RRN 居民登记号 |
| 🇹🇼 中国台湾 | [台湾地址生成器](https://atlas.are.ink/tw/) | 22 个县市 | 当地格式，地名真实 | 身份证字号 |
| 🇭🇰 中国香港 | [香港地址生成器](https://atlas.are.ink/hk/) | 3 个地区 | 当地格式，中文或英文 | HKID 香港身份证 |
| 🇸🇬 新加坡 | [新加坡地址生成器](https://atlas.are.ink/sg/) | 5 个区域 | 当地格式，地名真实 | NRIC / FIN |
| 🇮🇳 印度 | [印度地址生成器](https://atlas.are.ink/in/) | 30 个邦 | 真实 PIN 码与邮局（印度邮政） | Aadhaar |
| 🇵🇭 菲律宾 | [菲律宾地址生成器](https://atlas.are.ink/ph/) | 71 个省 | 真实地址点（OSM） | PhilSys 号码 |
| 🇹🇷 土耳其 | [土耳其地址生成器](https://atlas.are.ink/tr/) | 80 个省 | 真实地址点（OSM） | T.C. Kimlik 身份号 |
| 🇳🇬 尼日利亚 | [尼日利亚地址生成器](https://atlas.are.ink/ng/) | 37 个州 | 部分 OSM，其余按当地格式 | NIN 国家身份号 |

「当地格式」指地名真实、门牌随机，不对应真实住户。所有国家的姓名、电话、邮箱、证件号和卡号都是随机生成的。

## 适合谁用

- **开发者**：开发调试时填写注册、结账、收货表单。
- **测试工程师**：跨国家验证地址解析、校验和邮编规则。
- **设计与本地化团队**：检查长姓名、中日韩地址、姓在前的姓名顺序在版式里是否放得下。
- **演示与预发环境**：需要看起来真实的数据，而不是 `张三，某某路 123 号`。

> [!IMPORTANT]
> MockAtlas 用于测试和开发。请不要用它冒充他人、提交虚假信息，或绕过身份、税务、支付等审核。测试卡号只能通过 Luhn 校验，背后没有发卡行，无法完成支付。

## 工作原理

MockAtlas 是部署在 Cloudflare Pages 上的 [Astro](https://astro.build/) 静态站，没有任何服务端代码：

1. 首页和每个国家页在构建时以中英两种语言预渲染，格式说明、样例表和常见问题都是普通 HTML，方便阅读和搜索引擎收录。
2. 大体积地址库在构建时按一级区域拆分。选中某个区域后，浏览器只下载这一份数据（平均约 60 KB），在本地生成记录。
3. 证件号按各国真实的结构和校验位算法生成，卡号使用 Luhn 算法，能通过格式校验，但不对应任何真实的人或账户。
4. 由 Workbox 生成的 Service Worker 缓存页面和数据，已安装的应用因此可以离线使用。

## 常见问题

### MockAtlas 是什么？

MockAtlas 是一个免费、开源的网页工具，为 15 个国家和地区生成随机但真实可信的测试地址，附带姓名、电话、邮箱，以及可选的证件号和测试银行卡号。它完全在浏览器里运行，地址是 [atlas.are.ink](https://atlas.are.ink/)。

### 生成的地址是真实存在的吗？

美国、英国、加拿大、挪威、澳大利亚、韩国、菲律宾、土耳其的街道、门牌和邮编取自 OpenStreetMap 或 OpenAddresses 中的真实地址点，在地图上能找到。日本和印度使用真实的邮编和地名，番地或门牌随机。德国、中国台湾、中国香港、新加坡按当地格式用真实地名合成。姓名、电话、邮箱始终是随机的，不属于任何人。

### 美国哪些州免税？

阿拉斯加、特拉华、蒙大拿、新罕布什尔和俄勒冈五个州不征收州一级销售税。[美国免税州地址生成器](https://atlas.are.ink/us/tax-free/) 只在这五个州里生成地址。

### 证件号和信用卡号是有效的吗？

只在格式上有效。证件号遵循各国的结构和校验位（例如韩国 RRN、土耳其 T.C. Kimlik、新加坡 NRIC 的校验算法）；美国 SSN 按所选州的区号段生成，并避开公开的示例号；挪威出生号使用官方的合成测试号段。卡号能通过 Luhn 校验，但没有发卡行。它们都不对应真实的人或账户。

### 我的数据会被上传吗？

不会。记录在你的浏览器里生成，保存的历史也只存在浏览器本地存储中。本站仅收集匿名访问统计。

### 收费吗？需要注册吗？

完全免费，无需账号、无需注册、不限次数。

### 能批量导出吗？

可以。把需要的记录保存到历史，在历史面板里导出为 CSV 或 JSON。

### 能离线使用吗？

安装成应用后可以。在浏览器里把 MockAtlas 安装为应用（PWA），页面和脚本会被缓存；在已安装的应用里打开某个国家时，会在后台下载该国全部数据，此后该国所有区域都能离线生成。在普通浏览器标签页里，看过的区域可以离线使用。

### 有 API 或代码库吗？

没有。MockAtlas 是给人用的网页工具。如果要在代码里生成测试数据，请使用 Faker 之类的数据生成库。需要某个国家的真实格式地址、可以在地图上核对的真实地址点，或者只想快速拿一条记录粘贴进表单时，MockAtlas 更合适。

### 可以自己部署吗？

可以。它是纯静态站：运行 `pnpm install && pnpm build`，把 `dist/` 目录放到任意静态托管上即可。详见 [docs/development.md](docs/development.md)。

## 本地运行

需要 Node.js 24（见 `.node-version`）和 pnpm。

```bash
git clone https://github.com/Tespera/mock-atlas.git
cd mock-atlas
pnpm install
pnpm dev      # http://localhost:4321
pnpm build    # 类型检查并构建静态站到 dist/
pnpm smoke    # 用本地数据把每个国家 × 多个区域真实生成一遍并校验
```

项目结构、新增国家、PWA 和部署说明见 [docs/development.md](docs/development.md)。欢迎贡献，见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 数据来源与许可

- 地址数据 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，遵循开放数据库许可（ODbL 1.0）；以及 [OpenAddresses](https://openaddresses.io)。
- 日本邮编来自日本邮政，印度 PIN 码来自印度邮政。
- 7 个国家的地址与姓名数据和生成逻辑移植自 [hotbob011/real-random-taxfree-address](https://github.com/hotbob011/real-random-taxfree-address)（MIT）。
- 国旗来自 [country-flag-icons](https://github.com/catamphetamine/country-flag-icons)（MIT）。

完整的第三方声明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。代码以 [MIT 许可证](LICENSE) 发布；来自 OpenStreetMap 的地址数据仍遵循 ODbL。
