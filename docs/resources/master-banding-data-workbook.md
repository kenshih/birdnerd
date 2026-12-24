# Master Banding Data workbook reference

This reference records observations from a local copy of the Master Banding
Data Excel workbook (`(Ken copy) MASTER BANDING DATA.xlsx`) and two CSV
snapshots. It contains no field records. Worksheet names and cell addresses
let readers with that copy verify the observations. For BirdNerd's import rules,
see [Master-sheet CSV import v1](../apps/field/master-sheet-import.md).

## MASTER

The 50-column `MASTER` sheet and the two local CSV snapshots, including the
2026-06-11 snapshot, have the same [headers in the same order](../archives/research-notes.md#master-spreadsheet-structure).
The workbook gives no format version for this sheet.

- **B, Code IBP** and **C, Code BBL** — The note on `C1` and the formula
  in `C2:C316` pair `N` with `1` (new banding), `D` with `4` (destroyed)
  and `L` with `8` (lost). See [MAPS Manual 2025, printed p. 40](MAPSManual25.pdf#page=46)
  for the letters. These are the only pairs in either CSV snapshot.
  The formula has no mapping for `R` or `U`.
- **D, Band Size** — Every row in both snapshots has a size. Together
  they contain `0`, `0A`, `1`, `1A`, `1B`, `1D`, `2`, `3`, `3B`, `4`
  and `4A`. The [MAPS paper form](MAPSManual25.pdf#page=44) records the
  size once per page for new bands.
- **E, Band Number** — Each row in both snapshots has nine digits without
  a hyphen. Neither snapshot contains a leading zero or a repeated number
  within that snapshot. [MAPS](MAPSManual25.pdf#page=46) allows the last
  three digits on subsequent lines of a new-band sheet. Both CSVs give
  the full number on every line. [MAPS, printed p. 41](MAPSManual25.pdf#page=47)
  calls for a blank number for unbanded birds. Neither snapshot contains
  an unbanded row.
- **H, Age NUMBER** and **I, Age** — The note on I1 pairs numeric age codes
  with abbreviations. The pairs are `0/U`, `1/AHY`, `2/HY`, `4/L`, `5/SY`,
  `6/ASY`, `7/TY` and `8/ATY`. The note gives no mapping for `9`.
  The CSVs also contain blank numbers paired with `U` and rows with both
  cells blank. The note does not specify which blanks are permitted.
- **AE, SS** — Column 31 records molt limits for secondaries. The sheet
  provides no validation list for this column. The [MAPS protocol](MAPSManual25.pdf#page=66)
  describes the observation under `SECONDS` on printed pages 60–63.
- **AM–AO, Month, Day, Year** — Both CSV snapshots give a complete calendar
  date on every row. Months and days have one or two digits without leading
  zeros. Years have four digits. The [MAPS paper form](MAPSManual25.pdf#page=70)
  (printed p. 64) uses two digits each for month and day, puts the year
  at the top of the page and permits `>` for a repeated date.
- **AP, Capture Time** — Both CSV snapshots use three or four digits
  (`HMM` or `HHMM`). All 796 populated cells across the two snapshots
  include the final zero that the [MAPS paper form](MAPSManual25.pdf#page=70)
  preprints. [MAPS instructions for lost and destroyed bands](MAPSManual25.pdf#page=44)
  omit capture time. Each snapshot includes one lost band with a time.

### Blank capture times

| CSV snapshot | Bird captures with blank time | Lost or destroyed bands with blank time |
| --- | --- | --- |
| `MASTER-BANDING-DATA.csv` | 0 of 330 | 11 of 12 |
| June 11, 2026 | 1 of 465 | 14 of 15 |

### Recaptures and unbanded birds

The 2025 entry checklist on `MASTER LIST README` lists two `R` pages and
one `U` page in `A22:B24`. Their `IN MASTER` cells (`C22:C24`) are blank.
The [MAPS Manual 2025, printed pp. 37–38](MAPSManual25.pdf#page=43)
specifies separate recording sheets for new bandings, recaptures and
unbanded birds. The layout of any corresponding station CSVs is unconfirmed.

## SPECIES

In both CSV snapshots, each bird capture has a name in `Species Name` (F)
and a four-letter `ALPHA Code` (G). Lost and destroyed bands have
`BAND LOST` or `BAND DESTROYED` in F and a blank G. This matches the
[MAPS Manual 2025, printed p. 38](MAPSManual25.pdf#page=44) instructions
for band fates and [p. 41](MAPSManual25.pdf#page=47) for species identification.

The workbook uses two names for `PSWS`. The species list (`SPECIES!B834:D834`)
gives `Puget Sound White-crowned Sparrow` and `Zonotrichia leucophrys pugetensis`.
The `MASTER` sheet (columns F and G) pairs `Pugetensis White-crowned Sparrow`
with `PSWS`, as do all 39 occurrences in the 2026-06-11 CSV snapshot.

## BBL upload templates

`READ ME` cells A2 and A22 identify both Excel upload templates as
**2023-07-20**. The validation rules describe this workbook edition.
Both Age dropdowns allow an empty cell in Excel. Whether the BBL portal
accepts an upload with an empty Age remains unverified.

### New bandings

`BBL UPLOAD` has 58 columns. The note on G1 requests an alphabetic age code.
The validation list for G2:G2993 points to `LOOKUPS!B3:B10`, which contains
`U`, `AHY`, `HY`, `L`, `SY`, `ASY`, `TY` and `ATY`. The worksheet formula
reads the abbreviation from `MASTER` column I. No column represents secondary
molt limits.

### Recaptures

`READ ME!A21:A24` identifies `R UPLOAD` as a BBL recapture upload template.
It has 60 columns, including `Recapture Year`, `How Obtained` and
`Present Condition`. Its formulas format capture and weight times within
the sheet. None reference `MASTER`.

The validation prompt for G2:G3001 requests
an alphabetic age code, but the list reference in this copy is `#REF!`.
The exact set of accepted values remains unverified. No column represents
secondary molt limits.
