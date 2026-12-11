# Contributing to MockAtlas

Thanks for helping improve MockAtlas. Issues and pull requests are welcome in English or Chinese (中文同样欢迎).

## Before you start

- **Wrong data or a broken page:** open a [bug report](https://github.com/Tespera/mock-atlas/issues/new?template=bug_report.yml). Include the page URL, the record you got (copy it with `C`) and what you expected, for example the correct postcode format.
- **A new country or region:** open a [country request](https://github.com/Tespera/mock-atlas/issues/new?template=country_request.yml). Open data sources for real addresses (OpenStreetMap coverage, a national postcode file) make a country much easier to add.
- **Larger changes:** open an issue first so we can agree on the approach.
- **Security issues:** don't open a public issue. See [SECURITY.md](SECURITY.md).

## Development setup

Requires Node.js 24 (see `.node-version`) and pnpm.

```bash
git clone https://github.com/Tespera/mock-atlas.git
cd mock-atlas
pnpm install
pnpm dev      # http://localhost:4321
pnpm build    # type-check + static build to dist/
pnpm smoke    # generate every country × several regions and validate
```

Project structure, how to add a country, the PWA and deployment are described in [docs/development.md](docs/development.md) (Chinese).

## Pull request checklist

- [ ] `pnpm build` and `pnpm smoke` pass.
- [ ] If you changed how a country is generated or where its data comes from, the country guide in `src/site/guides.ts` still matches the actual output. The site must never describe data differently from what it generates.
- [ ] User-facing changes are reflected in **both** `README.md` and `README.zh-CN.md`.
- [ ] New third-party code or data is credited in `THIRD_PARTY_NOTICES.md` with its license.
- [ ] Generated data stays fictional: no real people's names, phone numbers, emails, ID numbers or card numbers.

## README images

The images in `docs/assets/` are screenshots of the real site, rendered by a script:

```bash
pnpm build
python3 -m pip install playwright pillow && python3 -m playwright install chromium
python3 docs/assets/src/render.py
```

## License

By contributing you agree that your contributions are licensed under the [MIT License](LICENSE).
