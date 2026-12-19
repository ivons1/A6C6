# A6C6 Service Explorer

Latvian-language workshop prototype for one Audi A6 C6 / Typ 4F. Explore 23 representative parts in three interactive assemblies and keep a local service log. The other 16 systems have explicit empty states. The original illustrations are demonstrations. They provide no verified fitment or OEM numbers.

![Desktop catalog](docs/screenshots/catalog.png)

## Run locally

Use Node.js 22.12+ and npm. The initial installation needs registry access.

```sh
git clone --branch feature/a6c6-001-prototype https://github.com/ivons1/A6C6.git
cd A6C6
npm ci
npm run dev
```

Open the local address printed by Vite, usually http://localhost:5173. Stop the server with Ctrl+C.

For offline use run `npm run build` and open `dist/index.html` in a recent browser. The file includes scripts, styles, icons, fonts and third-party notices. Copy that single file to another device for offline viewing. For a stable local HTTP origin run `npm run preview` after building. No backend, account or remote API is required.

LocalStorage is tied to the browser profile and origin. File URL storage and opening local HTML on Android depend on browser and file manager support. Moving a file, changing ports or clearing site data can make previous records unavailable. Use one tab and make JSON backups before changing environments.

## Workshop workflow

1. Select the car to enter the vehicle profile. No engine, year or transmission is preselected.
2. Select a system from the sidebar or the menu on smaller screens. Select a shape, numbered marker or entry under **Detaļas**. Use Tab and Enter or Space for keyboard selection.
3. Use **Pievienot ierakstu** to record completed work. Click a history row to edit it or delete it with confirmation. Add a new entry for every subsequent replacement.
4. Open search with Ctrl+K or the search button. Filter by status or history. Use **Pārskats** for totals.
5. Under **Dati**, export JSON for restore or CSV for spreadsheet use. VIN is excluded by default. Check all free text before sharing. Restoring replaces the entire profile and history after confirmation, including clearing VIN if it was omitted.

## Verify

Install Google Chrome locally or set `PW_CHANNEL` to an installed Playwright-supported Chromium channel. Run the build before the tests because browser tests open the production HTML offline.

```sh
npm run lint
npm run typecheck
npm run build
npm test
```

See the [data model](docs/architecture/A6C6_DATA_MODEL.md), [source assessment](docs/sources/PARTS_CATALOG_RESEARCH.md) and [implementation report](docs/A6C6_001_IMPLEMENTATION_REPORT.md).
