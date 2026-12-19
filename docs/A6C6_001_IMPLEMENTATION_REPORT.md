# A6C6-001 implementation report

## Scope

The initial main commit `a731c8c3ee3a1ba8d041a179074690aa9f409786` contained a heading-only README and no application or build configuration. The prototype was built on `feature/a6c6-001-prototype` with React, TypeScript, Vite, original SVG art and LocalStorage.

- Latvian responsive catalog with 19 systems, three demonstration assemblies and 23 components. The other 16 systems provide navigation back to populated groups.
- Selectable graphics, numbered targets, assembly list, keyboard support, hover labels, drag, zoom, reset, expanded view and color status legend.
- Configurable single vehicle, per-part details, chronological history, repeat replacements, editing and confirmed deletion.
- Search through catalog labels and stored service references and notes. Filters distinguish past replacement evidence from current condition.
- Dashboard with repair counts, costs and latest events. Empty history produces zero totals.
- Versioned JSON backup and validated restore, service CSV, VIN opt-in and local persistence. Production output is one self-contained HTML file.

## Verification on Windows

Tested with Node 26.15.0, npm 11.21.3 and Chrome 159.0.8154.110. Development server smoke test rendered the selected shock absorber. Production browser tests ran offline against the built file.

| Check | Final result |
| --- | --- |
| npm run lint | Passed |
| npm run typecheck | Passed |
| npm run build | Passed, approximately 672 kB including fonts |
| npm test | 22 passed, 0 failed |

Coverage includes startup, category navigation, all three assemblies and all 23 callouts, keyboard and pointer controls, absent OEM data, service create/edit/delete, cancellation, repeat events, refresh persistence, configuration, search and status filtering, costs and counts, version handling, malformed input, privacy defaults, both downloads, JSON restore and a 390 × 844 touch viewport.

An early build referenced unavailable font subpaths. Switching to the bundled Inter entry resolved it. An initial lint run preceded the tests directory. The first browser run found an overlapping brake callout and a shortcut startup timing issue. The final suite passed after repositioning the marker and synchronizing shortcut initialization with the rendered app. Rollup warns about two dependency comments in Zod and strips the misplaced annotations. No build errors remain.

## Limitations and known issues

- No known remaining failures in the tested scenarios. Physical Android, other browsers, assistive technology and multi-tab editing were not verified.
- This is a representative catalog. Several callouts group more than one physical piece. No side-specific variants, licensed manufacturer drawings, verified numbers, repair instructions or automated compatibility checks are supplied.
- Storage is unencrypted, origin-specific and subject to browser quotas. Concurrent tabs can overwrite each other's changes. JSON restore replaces the complete snapshot. No multi-vehicle management, synchronization or account recovery is included.
- Cost summaries assume EUR and completed work. The workflow does not handle planned jobs, taxes or invoices separately.

## Screenshots

[Desktop suspension](screenshots/catalog.png) · [Front brakes](screenshots/brakes.png) · [Engine cooling](screenshots/cooling.png) · [Mobile layout](screenshots/mobile.png)

## Next phase

Pilot the front brake system with a licensed regional reference, actual vehicle configuration and reviewed applicability rules. Preserve existing IDs during migration. Test backup recovery, storage and touch targets on workshop Android hardware before expanding the catalog. See the [source assessment](sources/PARTS_CATALOG_RESEARCH.md).
