# Master-sheet CSV import v1

BirdNerd imports the `MASTER` worksheet saved as a CSV. Version 1 identifies
BirdNerd's import contract. The workbook gives no edition for this worksheet.
The [workbook note](../../resources/master-banding-data-workbook.md#master)
records the source of the header. The [field mappings](../../../packages/shared/field-mappings.csv)
describe individual columns under `master-import`.

## CSV quoting

Separate cells with commas. For single-line cells, double quotes are optional
unless the value contains a comma or a double quote. In either case, enclose
the entire cell in double quotes and double each literal double quote inside
it. Apply the same rules to the header.

| CSV cell | Decoded value |
| --- | --- |
| `Lincoln's Sparrow` | `Lincoln's Sparrow` |
| `"Example capture, weighed before release"` | `Example capture, weighed before release` |
| `"Recorded ""I"" for feather pull"` | `Recorded "I" for feather pull` |

**Open issue** — Should v1 accept line breaks inside quoted cells? The
[legacy importer](../../../apps/field/src/utils/masterSheetImport.ts)
splits rows at line breaks before it reads the quotes.

## Required header

Read each group left to right, then continue with the next group.

| Columns | Header names in workbook order |
| --- | --- |
| 1–5 | `Bander`, `Code IBP`, `Code BBL`, `Band Size`, `Band Number` |
| 6–10 | `Species Name`, `ALPHA Code`, `Age NUMBER`, `Age`, `How Aged IBP` |
| 11–15 | `How Aged BBL`, `How Aged IBP 2`, `WRP`, `Sex`, `How Sexed IBP` |
| 16–20 | `How Sexed BBL`, `How Sexed IBP 2`, `Skull`, `Cloacal Protuberance`, `Brood Patch` |
| 21–25 | `Fat`, `Body Molt IBP`, `Body Molt BBL`, `FF Molt IBP`, `FF Molt BBL` |
| 26–30 | `Flight Feather Wear`, `Juv. Body Plumage`, `P covs`, `S covs`, `PP` |
| 31–35 | `SS`, `Tert`, `Rec`, `Body Plum`, `Non-Feath` |
| 36–40 | `Wing`, `Body Mass`, `Status`, `Month`, `Day` |
| 41–45 | `Year`, `Capture Time`, `Station`, `Net`, `Disposition` |
| 46–50 | `Note`, `Feather Pull`, `Feather Pull BBL`, `Blood Sample BBL`, `BBL submit?` |

## Header validation

The planned Event-backed preview checks that each of the 50 names appears
exactly once, in the relative order above.
An unrecognized column may appear anywhere. Ignore its cells and list its
name once in the file's import preview. Read each known column's values at
its position in the supplied file. The requirement applies even to columns
whose data cells are blank.

If a known header is missing, repeated, or out of order, reject the file
before importing rows and identify the header problem in the preview.

| Example | Preview result |
| --- | --- |
| Insert `Local notes` between `PP` and `SS` | Accept. List `Local notes` once and read secondary molt limits from `SS`. |
| Replace `SS` with `Local notes` | Reject. Required header `SS` is missing. |
| Append a second `Age` | Reject. Required header `Age` is repeated. |
| Swap `Age NUMBER` and `Age` | Reject. `Age NUMBER` must precede `Age`. |
| Supply the 49-column BirdNerd IBP export | Reject. Required header `BBL submit?` is missing. |

## Example file

The [example master CSV](../../../apps/field/src/utils/fixtures/master-sheet-import-v1.csv)
contains seven data rows. The first four are anonymized captures from the
[June 2026 snapshot](../../resources/master-banding-data-workbook.md#master).
Together they populate all 50 columns. They preserve the original code
combinations and blanks, with synthetic identifiers, dates, times,
measurements and notes. The last three rows are synthetic examples of a
sparse capture, a destroyed band and a lost band.

Use these rows to check column coverage. The [field mappings](../../../packages/shared/field-mappings.csv)
record which values the format permits and which constraints remain open.
