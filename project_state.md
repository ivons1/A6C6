# A6C6 — Project state

Updated: 2026-12-19
Repository: https://github.com/ivons1/A6C6
Purpose: interactive Audi A6 C6 (Typ 4F) parts diagrams and workshop replacement history; Latvian UI.

## Current checkpoint

- A6C6-001 implemented; owner acceptance pending.
- Active branch: `feature/a6c6-001-prototype`; [Draft PR #1](https://github.com/ivons1/A6C6/pull/1), not merged at this checkpoint.
- Implementation baseline: `ad591414fc8be1b4571b46fb7029456aebd058fe` (documentation commits may follow).
- React / TypeScript / Vite, SVG, LocalStorage, single-file offline HTML.
- 19 systems, 3 demonstration diagrams, 23 selectable components, service history, search, dashboard, JSON/CSV.
- Codex reported 22/22 tests, lint, typecheck and build passing; not independently rerun. OEM fitment unverified; 16 systems lack diagrams; physical Android QA pending.
- Local checkout reported by Codex: `C:\AAAA\A6C6`; current local HEAD and uncommitted changes must be checked locally.

## Read next (same active branch)

- [README](README.md): launch, workflow and storage caveats.
- [Implementation report](docs/A6C6_001_IMPLEMENTATION_REPORT.md): delivered scope, test evidence, limitations and screenshots.
- [Data model](docs/architecture/A6C6_DATA_MODEL.md): architecture and stable IDs.
- [Catalog research](docs/sources/PARTS_CATALOG_RESEARCH.md): sources and licensing constraints.
- [Next steps](docs/NEXT_STEPS.md): prioritized remaining work and acceptance gates.

## Resume instructions for any agent

Read the linked files, verify current GitHub branch/HEAD and PR status, and check local status if local access exists. Report discrepancies rather than assuming this snapshot is live. First pending action: owner visual/functional QA of A6C6-001. Do not merge or deploy without approval. Preserve existing service history and never invent OEM data. After material changes, update this short index and relevant linked documents. No separate state-management software is required.
