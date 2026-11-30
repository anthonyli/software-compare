# Compare

[简体中文](README.md) | **English**

[Live site](https://compare.sangmu.me) · [Previous address (redirects automatically)](https://compare.pageon.cc)

Compare desktop, mobile and web tools on price, free-tier limits, and features.

## What this is

Compare (软件对比) is a static site for comparing desktop, mobile and web tools on price, free-tier limits, platforms, and features. It covers productivity, AI, creation, development, fitness and outdoor activities. The brand mark is a letter-C monogram with the Compare wordmark; the Chinese product name is 软件对比.

The site is generated at build time with Astro. Anonymous likes and community ranking use Cloudflare Pages Functions and D1. GitHub Actions refreshes GitHub metadata daily; official-site facts are not automatically updated. Source code and data are available in the [GitHub repository](https://github.com/anthonyli/software-compare).

## AI agent access

To search the catalog from your agent, open the [setup guide](https://compare.sangmu.me/ai-agent/) and copy the MCP URL. The read-only `search_software` tool searches this public catalog without an account or API key.

## Running locally

Requires Node.js 22 and npm.

```bash
cd site
npm ci
npm run dev
```

The complete local site runs at `http://localhost:8787`, including the local votes database and API. Use `npm run build` to write `site/dist/`; `npm run preview` serves static files only. See [deployment instructions (Chinese)](site/README.md) for configuration and tests.

Site name, category groups, and UI copy live in `site/src/config.ts` and `site/src/i18n/`. Update raw data in the corresponding files at the repository root or in `categories/`.

## Data sources

Pricing, feature, platform, and license information comes from official product sites and upstream repositories. The initial data baseline is 2026-11-12 (Asia/Shanghai, UTC+8), with additions and revisions made in later batches. A product or category `collected_at` is a data-record date, not proof that every field was reverified that day; when a product has no separate date, display falls back to the category date. Consult `sources`, `docs/research/`, and commit history for the scope of a revision. Adding software does not automatically revalidate unchanged older fields. GitHub stars, latest stable releases, archive status, and latest push times are refreshed daily, with separate sync timestamps shown on the site. Prices, plans, and features can change by region, promotion, and version — official sites are authoritative. Fields that could not be confirmed are left blank or marked unknown. **Do not invent or rewrite product facts.**

The build reads:

- `data.json` (screen recorders, cleaners, and similar)
- `categories/*.json` (the remaining categories)
- `github-data.json` (checked-in fallback snapshot; production builds and the daily workflow refresh metadata without writing it back to Git, with separate timestamps)

`cleaners.csv` and `screen-recorders.csv` are optional tabular copies of those two categories. The build does not read them. Rebuild after data updates.

## License and contributions

This project is licensed under the [Apache License 2.0](LICENSE). Contributions are welcome: display fixes, translations, accessibility, and design improvements are all appreciated. When adding or changing product data, include a verifiable source and do not add unconfirmed prices or features.

GitHub metadata is refreshed before production builds and on the daily schedule, without automated snapshot commits. Actions cache provides a best-effort last-published fallback; if absent, the checked-in snapshot is used before fetching current data. Local offline builds may therefore have older metadata than the live site. See `site/README.md` for the workflow and failure behavior.
