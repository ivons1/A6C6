# A6C6 data model

## Catalog and presentation

- `src/catalog.ts` defines systems, their assemblies, parts, optional part references and source metadata. A system can have many assemblies. The prototype supplies one named group per system. An empty parts array produces the unavailable view.
- Each part has an immutable assembly-prefixed key such as `front-shock`. The item order assigns the displayed position number. Reordering changes positions only. Never recycle keys for different physical items.
- `src/diagrams/Art.tsx` contains original SVG groups, transformations and leader coordinates keyed by part ID. `Diagram.tsx` renders the shape and numbered target together. The preview reuses the same geometry. Global search, the assembly list and keyboard controls all resolve the same object.
- `src/main.tsx` owns the current view and saved snapshot. Forms submit candidate changes. The UI updates after validation and a successful LocalStorage write.

## Saved state

`src/service.ts` defines strict version 1 schemas and derives TypeScript types from them. One JSON object under the origin-local key `a6c6.v1` contains the following fields.

| Field | Meaning |
| --- | --- |
| version | Integer 1. Unknown versions fail closed. |
| vehicle | Single profile with ID `local`, fixed Audi, A6 and C6 / Typ 4F, optional year, body, engine description and code, displacement in cm³, gearbox type and code, drive, VIN and odometer. Empty strings mean unspecified. |
| events | Array of completed service events. New records are prepended. Each event has a unique ID, vehicleId, partId, ISO calendar date, mileage in km, type, status, previous and current manufacturer, OEM and aftermarket text, quantity, unit price, labor, workshop and notes. |

Catalog definitions, view settings and calculated totals stay outside the snapshot. The profile warning clears once year, body, engine designation, drive and gearbox type are supplied. Profile entry never establishes fitment. Vehicle odometer and historic event readings are independent.

Latest status comes from descending date, then mileage, then input order. Editing preserves ID and array position. Deleting recalculates from remaining events. A replacement is evidenced by type Nomaiņa or status Nomainīta. Replacement counts use distinct parts and consider all dates. Inspection and fault counts use latest status. No recorded replacement leaves the real history unknown. Prices use EUR with at most two decimal places. Calculations multiply integer cents by quantity and add each labor charge once.

## Trust boundaries and migration

The JSON export uses the same schema with optional VIN. By default the VIN field is omitted and occurrences of the configured VIN in text are redacted. CSV is a quoted UTF-8 service table with spreadsheet formula guards. Check free text for other personal information. Files and LocalStorage are unencrypted.

A restore checks file size, parses JSON, checks types, keys, IDs, dates, numeric bounds, enums and references, then asks before replacing the entire snapshot. Text renders through React text nodes. No imported HTML or SVG is evaluated. Invalid existing storage blocks edits until a valid restore. Use one tab at a time.

For new versions, implement and test a pure migration before schema validation. Retain the old snapshot until the migrated copy passes checks. Add vehicle-specific applicability, source licenses and dated reference mappings independently of service events. Preserve retired IDs as aliases or archived parts. When splitting a generic part into left/right variants, keep the old event under the generic ID until its actual position is established.
