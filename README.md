<p align="center">
  <a href="https://atlas.are.ink/en/"><img src="docs/assets/hero.webp" alt="MockAtlas random address generator: a generated United States test address with name, street, city, state, ZIP code, phone and email, the list of 15 countries, the US tax-free states group, and a Japanese address on a phone" width="100%" /></a>
</p>

<h1 align="center">MockAtlas: random address generator for 15 countries</h1>

<p align="center">
  <a href="https://atlas.are.ink/en/"><img src="https://img.shields.io/website?url=https%3A%2F%2Fatlas.are.ink&label=atlas.are.ink&up_message=online&color=f54e00" alt="Live site: atlas.are.ink" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/Tespera/mock-atlas?color=blue" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/countries-15-26251e" alt="15 countries and regions" />
  <img src="https://img.shields.io/badge/backend-none-2ea44f" alt="No backend: runs in the browser" />
  <img src="https://img.shields.io/badge/PWA-offline-5a0fc8" alt="Installable PWA that works offline" />
  <img src="https://img.shields.io/badge/built%20with-Astro-ff5d01" alt="Built with Astro" />
</p>

<p align="center">
  <b>English</b> · <a href="README.zh-CN.md">简体中文</a> ·
  <a href="https://atlas.are.ink/en/"><b>Open the generator</b></a> ·
  <a href="#supported-countries">Countries</a> ·
  <a href="#faq">FAQ</a> ·
  <a href="docs/development.md">Development</a>
</p>

**MockAtlas** is a free, open-source **random address generator** for software development and testing. It creates realistic test addresses in each country's real format for **15 countries and regions**: the United States, Canada, the United Kingdom, Germany, Norway, Australia, Japan, South Korea, Taiwan, Hong Kong, Singapore, India, the Philippines, Türkiye and Nigeria. Every record comes with a name, phone number and email, plus optional **ID numbers with valid check digits** and **Luhn-valid test card numbers**. Eight countries use **real street addresses from OpenStreetMap and OpenAddresses** that you can check on a map. Everything is generated in your browser: no sign-up, no server, nothing uploaded.

**Use it online: [atlas.are.ink](https://atlas.are.ink/en/)** (English) · [中文版](https://atlas.are.ink/)

## Highlights

- **15 countries, each in its own format.** Japanese addresses run from postcode to block number, Korean names put the family name first, UK postcodes look like `M7 3DR`, Canadian ones like `T6L 7S2`. Each country page explains the format it follows.
- **Real addresses where it matters.** US, UK, Canada, Norway, Australia, South Korea, the Philippines and Türkiye use real address points (street, house number, postcode) from OpenStreetMap and OpenAddresses, with a **View on map** link to check them.
- **Filter by state, province or county.** 418 regions in total, with search. The US has a one-click **tax-free states** group (Alaska, Delaware, Montana, New Hampshire, Oregon).
- **The whole test identity.** Name, gender, age, phone with a matching area code, email, date of birth, a national ID number in the right format (SSN, NINO, SIN, My Number, Aadhaar, NRIC and more) and a test card (Visa, Mastercard, Amex, Discover).
- **Copy one field or the whole record.** Keyboard first: `Space` generate, `C` copy all, `S` save, `/` search regions, `H` history.
- **History and export.** Save the records you need and export them as **CSV or JSON**. History stays in your browser.
- **Private by design.** A static site with no backend. Data is generated client-side and never leaves your device.
- **Installable and offline.** Install it as an app (PWA). Once installed, a country's full data set downloads in the background, so it keeps working without a connection.
- **English and Chinese** interface, with a Chinese or English address option for Hong Kong.

## Supported countries

Each link opens that country's generator with a short guide to its address, postcode and phone formats.

| Country / region | Generator | Regions | Address data | ID number |
| --- | --- | --- | --- | --- |
| 🇺🇸 United States | [US address generator](https://atlas.are.ink/en/us/) · [tax-free states](https://atlas.are.ink/en/us/tax-free/) | 50 states | Real addresses (OpenAddresses) | SSN |
| 🇨🇦 Canada | [Canada address generator](https://atlas.are.ink/en/ca/) | 13 provinces | Real address points (OSM) | SIN |
| 🇬🇧 United Kingdom | [UK address generator](https://atlas.are.ink/en/uk/) | 4 nations | Real address points (OSM) | National Insurance number |
| 🇩🇪 Germany | [Germany address generator](https://atlas.are.ink/en/de/) | 16 states | Local format, real place names | Steuer-ID |
| 🇳🇴 Norway | [Norway address generator](https://atlas.are.ink/en/no/) | 15 counties | Real address points (OSM) | Fødselsnummer (official test range) |
| 🇦🇺 Australia | [Australia address generator](https://atlas.are.ink/en/au/) | 8 states | Real address points (OSM) | Tax File Number |
| 🇯🇵 Japan | [Japan address generator](https://atlas.are.ink/en/jp/) | 47 prefectures | Real postcodes and town areas (Japan Post) | My Number |
| 🇰🇷 South Korea | [South Korea address generator](https://atlas.are.ink/en/kr/) | 17 provinces | Real address points (OSM) | Resident Registration Number |
| 🇹🇼 Taiwan | [Taiwan address generator](https://atlas.are.ink/en/tw/) | 22 counties | Local format, real place names | National ID |
| 🇭🇰 Hong Kong | [Hong Kong address generator](https://atlas.are.ink/en/hk/) | 3 regions | Local format, Chinese or English | HKID |
| 🇸🇬 Singapore | [Singapore address generator](https://atlas.are.ink/en/sg/) | 5 regions | Local format, real place names | NRIC / FIN |
| 🇮🇳 India | [India address generator](https://atlas.are.ink/en/in/) | 30 states | Real PIN codes and post offices (India Post) | Aadhaar |
| 🇵🇭 Philippines | [Philippines address generator](https://atlas.are.ink/en/ph/) | 71 provinces | Real address points (OSM) | PhilSys ID |
| 🇹🇷 Türkiye | [Türkiye address generator](https://atlas.are.ink/en/tr/) | 80 provinces | Real address points (OSM) | T.C. Kimlik No. |
| 🇳🇬 Nigeria | [Nigeria address generator](https://atlas.are.ink/en/ng/) | 37 states | Partly OSM, partly local format | NIN |

"Local format" means real place names with random house numbers that don't belong to real households. Names, phone numbers, emails, ID numbers and card numbers are always random, for every country.

## Who it's for

- **Developers** filling sign-up, checkout and shipping forms while building and debugging.
- **QA engineers** testing address parsing, validation and postcode rules across countries.
- **Designers and localisation teams** checking how long names, CJK addresses and family-name-first order fit a layout.
- **Demo and staging environments** that need realistic-looking data instead of `John Doe, 123 Main St`.

> [!IMPORTANT]
> MockAtlas is for testing and development. Don't use it to impersonate anyone, submit false information, or get around identity, tax or payment checks. Test card numbers only pass the Luhn check: there is no issuing bank behind them, so they can't make a payment.

## How it works

MockAtlas is a static [Astro](https://astro.build/) site hosted on Cloudflare Pages. There is no server-side code:

1. The home page and every country page are pre-rendered at build time in English and Chinese, with the format guide, sample table and FAQ in plain HTML for readers and search engines.
2. Large address databases are split by top-level region at build time. When you pick a region, the browser downloads only that region's file (about 60 KB on average) and generates the record locally.
3. ID numbers use each country's real structure and check-digit algorithm, and card numbers use the Luhn algorithm, so they pass format validation while matching no real person or account.
4. A Workbox service worker caches pages and data, which is what makes the installed app work offline.

## FAQ

### What is MockAtlas?

MockAtlas is a free, open-source web tool that generates random but realistic test addresses for 15 countries and regions, together with names, phone numbers, emails, optional ID numbers and test card numbers. It runs entirely in the browser at [atlas.are.ink](https://atlas.are.ink/en/).

### Are the generated addresses real?

For the US, the UK, Canada, Norway, Australia, South Korea, the Philippines and Türkiye, the street, house number and postcode come from real address points in OpenStreetMap or OpenAddresses, so they exist on a map. Japan and India use real postcodes and localities with random block or house numbers. Germany, Taiwan, Hong Kong and Singapore are synthesised in the local format from real place names. People's names, phone numbers and emails are always random and don't belong to anyone.

### Which US states are tax-free?

Alaska, Delaware, Montana, New Hampshire and Oregon have no statewide sales tax. The [US tax-free state address generator](https://atlas.are.ink/en/us/tax-free/) creates addresses only in those five states.

### Are the ID numbers and credit card numbers valid?

They are valid in format only. ID numbers follow each country's structure and check digit (for example the Korean RRN, Turkish T.C. Kimlik or Singapore NRIC checksum), and US SSNs use the area range of the chosen state while avoiding well-known example numbers. Norwegian numbers use the official synthetic test range. Card numbers pass the Luhn check but have no issuing bank. None of them belongs to a real person or account.

### Is my data uploaded anywhere?

No. Records are generated in your browser, and saved history stays in your browser's local storage. The site only collects anonymous visit statistics.

### Is it free? Do I need an account?

It is free, with no account, no sign-up and no usage limit.

### Can I export addresses in bulk?

Yes. Save the records you want to history, then export them as CSV or JSON from the history panel.

### Does it work offline?

Yes, as an installed app. Install MockAtlas from your browser (it's a PWA). Pages and scripts are cached, and when you open a country in the installed app its full data set downloads in the background, so every region of that country works offline. In a normal browser tab, regions you have already viewed work offline.

### Is there an API or a library?

No. MockAtlas is a web tool for people. If you need test data inside code, use a data library such as Faker. MockAtlas is the better fit when you need real-format addresses for a specific country, real address points you can verify on a map, or a quick record to paste into a form.

### Can I self-host it?

Yes. It is a static site: run `pnpm install && pnpm build` and serve the `dist/` folder from any static host. See [docs/development.md](docs/development.md).

## Run locally

Requires Node.js 24 (see `.node-version`) and pnpm.

```bash
git clone https://github.com/Tespera/mock-atlas.git
cd mock-atlas
pnpm install
pnpm dev      # http://localhost:4321
pnpm build    # type-check and build the static site to dist/
pnpm smoke    # generate every country × several regions from local data and validate
```

Project structure, adding a country, the PWA and deployment are covered in [docs/development.md](docs/development.md) (Chinese). Contributions are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md).

## Data sources and license

- Address data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the Open Database License (ODbL 1.0), and [OpenAddresses](https://openaddresses.io).
- Japanese postcodes from Japan Post; Indian PIN codes from India Post.
- Address and name data and the generation logic for seven countries are ported from [hotbob011/real-random-taxfree-address](https://github.com/hotbob011/real-random-taxfree-address) (MIT).
- Flags from [country-flag-icons](https://github.com/catamphetamine/country-flag-icons) (MIT).

Full notices are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). The code is released under the [MIT License](LICENSE). Address data derived from OpenStreetMap remains under the ODbL.
