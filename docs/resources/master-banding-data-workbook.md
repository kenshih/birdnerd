# Master Banding Data workbook reference

This extract records template metadata from the local workbook
`(Ken copy) MASTER BANDING DATA.xlsx`. It contains no field records.
Worksheet names and cell addresses show where to verify each workbook
observation in this copy.

## MASTER

The 50-column `MASTER` sheet and the two local CSV snapshots, including the
2026-06-11 snapshot, have the same [headers in the same order](../archives/research-notes.md#master-spreadsheet-structure).
The workbook gives no format version for this sheet.

- **H, Age NUMBER** and **I, Age** — The note on I1 pairs numeric age codes
  with abbreviations. The pairs are `0/U`, `1/AHY`, `2/HY`, `4/L`, `5/SY`,
  `6/ASY`, `7/TY` and `8/ATY`. The note gives no mapping for `9`.
  The CSVs also contain blank numbers paired with `U` and rows with both
  cells blank. The note does not specify which blanks are permitted.
- **AE, SS** — Column 31 records molt limits for secondaries. The sheet
  provides no validation list for this column. The [MAPS protocol](MAPSManual25.pdf#page=66)
  describes the observation under `SECONDS` on printed pages 60–63.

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

`R UPLOAD` has 60 columns. The validation prompt for G2:G3001 requests
an alphabetic age code, but the list reference in this copy is `#REF!`.
The exact set of accepted values remains unverified. No column represents
secondary molt limits.
