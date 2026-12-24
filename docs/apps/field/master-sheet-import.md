# Master-sheet CSV import v1

A master sheet records bird captures and lost or destroyed bands across
banding sessions. This specification defines which CSV files BirdNerd
accepts under v1 and how it interprets each row. The
[`master-import` field mappings](../../../packages/shared/field-mappings.csv)
define the constraints for individual columns.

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

To support existing banding records, BirdNerd [adopted the 50-column layout](https://github.com/kenshih/birdnerd/issues/18#issuecomment-7852624945)
shared by the `MASTER` worksheet of the Excel workbook `MASTER BANDING DATA.xlsx`
and [two CSV snapshots](../../resources/master-banding-data-workbook.md#master).

The table below defines the required v1 header. Read each group left to
right, then continue with the next group.

| Columns | Header names in required order |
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

## Capture code and band fate ([field-capture-code](../../../packages/shared/fields.md#field-capture-code))

Read `Code IBP`, `Code BBL`, `Species Name` and `ALPHA Code` together.
If the values indicate conflicting capture types or band fates, show the
conflicting values in preview. The operator must resolve the conflict
before approving the row or exclude it from the import.

- `R` in `Code IBP` indicates a recapture, while `1` in `Code BBL` indicates
  a new banding. Neither code takes precedence.
- `N` in `Code IBP` indicates a new banding, while `BAND LOST` in
  `Species Name` together with `8` in `Code BBL` indicates a lost band.
  This conflict requires review even when `ALPHA Code` is blank.

If `Code BBL` is `4` or `8` and `Code IBP`, `Species Name` and `ALPHA Code`
are all blank, the row is ambiguous. Before approval, the operator must
resolve whether the row records a bird capture or a lost or destroyed band,
or exclude the row.

When the row has no conflicting indicators, `D` or `L` in `Code IBP` is
sufficient to establish the band's fate. A marker in `Species Name` is also
sufficient on its own. Use the capture code below without warning about
the blank cells.

| Species Name | Code IBP | Code BBL | Capture code | Band fate |
| --- | --- | --- | --- | --- |
| `BAND DESTROYED` | `D` or blank | `4` or blank | `D` | Destroyed |
| `BAND LOST` | `L` or blank | `8` or blank | `L` | Lost |
| blank | `D` | `4` or blank | `D` | Destroyed |
| blank | `L` | `8` or blank | `L` | Lost |

### Missing capture code

For a bird capture with both `Code IBP` and `Code BBL` blank, leave the
capture code blank and show a nonblocking warning in preview. A band
number alone cannot establish a new banding, a recapture or a change
in deployment status.

### New bandings

When the row has no conflicting indicators, import each combination below
as a new banding. A blank in either code column requires no warning when
the other column identifies a new banding.

| Code IBP | Code BBL | BirdNerd capture code |
| --- | --- | --- |
| `N` | `1` | `1` |
| `N` | blank | `1` |
| blank | `1` | `1` |

## Species identification ([field-species](../../../packages/shared/fields.md#field-species))

For bird captures, use `ALPHA Code` to identify the species and `Species Name`
as a cross-check. The [MAPS Manual 2025, printed p. 41](../../resources/MAPSManual25.pdf#page=47)
allows abbreviated names.

When both cells are present and BirdNerd recognizes the code, compare the
supplied name with the common name for that code in
[BirdNerd's species list](../../../apps/field/src/data/species.ts). Ignore capitalization,
punctuation and whitespace in both names for this comparison. For example,
`California Scrub Jay` and `California Scrub-Jay` match without a warning.

If BirdNerd's common name begins with `Unspecified`, the CSV may omit
that word. For `UWCS`, both `White-crowned Sparrow` and
`Unspecified White-crowned Sparrow` match without a warning.

| Source row | Import result | Preview |
| --- | --- | --- |
| BirdNerd recognizes the code and the name is blank | Keep the supplied code. | No species warning. |
| The supplied name still differs from the recognized code's common name after comparison | Keep the supplied code. | Warn about the name mismatch. |
| The name is present and the code is blank | Leave the code blank, even if the name matches exactly one species. | Warn about the missing code. |
| Both the name and the code are blank | Leave both blank. | Warn that the species is missing. |
| The supplied code is absent from BirdNerd's species list | Keep the supplied code. | Warn that BirdNerd does not recognize the code. |

These warnings allow the operator to approve the row. For example, the
[June 2026 CSV](../../resources/master-banding-data-workbook.md#species)
pairs `PSWS` with `Pugetensis White-crowned Sparrow`. Keep `PSWS` and warn
that BirdNerd lists it as `Puget Sound White-crowned Sparrow`.

For lost or destroyed bands, leave blank species cells as supplied and
skip warnings for missing `Species Name` or `ALPHA Code`. The markers
`BAND LOST` and `BAND DESTROYED` in `Species Name` describe the
[band's fate](research-destroyed-bands.md#what-the-source-data-looks-like).

**Open issue** — Three captures in the June 2026 CSV use `WWVI` for Western
Warbling Vireo. IBP lists `WEWV`. Until [the code discrepancy](https://github.com/kenshih/birdnerd/issues/39)
is resolved, keep `WWVI` and show the unrecognized-code warning.

## Session date ([field-session-date](../../../packages/shared/fields.md#field-session-date))

Read `Month`, `Day` and `Year` together on every row, including lost and
destroyed bands. Accept one or two digits for the month and day and four
digits for the year. The three values must form a real calendar date.
Use that date in `YYYY-MM-DD` form when assigning the row to a Session.

If any part is missing or invalid, show the three source cells in preview.
The operator must correct the date before assigning the row to a Session
or exclude the row. Never infer a missing value from another row or roll
an impossible date into the next month.

| Month | Day | Year | Preview result |
| --- | --- | --- | --- |
| `2` | `6` | `2022` | Use `2022-02-06`. |
| `02` | `29` | `2024` | Use `2024-02-29`. |
| `2` | `29` | `2025` | Correct or exclude. 2025 is not a leap year. |
| `4` | blank | `2025` | Correct or exclude. The day is missing. |

## Capture time ([field-capture-time](../../../packages/shared/fields.md#field-capture-time))

If `Capture Time` is blank, leave the time unset. Show a nonblocking
missing-time warning in preview for bird captures only. Lost and
destroyed bands need no capture time.

Read a supplied time as a 24-hour time in `HMM` or `HHMM` form. The last
two digits are minutes. For a valid clock time (hours 0–23 and minutes
0–59), preserve the supplied hour and minute as `HH:MM`.

[MAPS](../../resources/MAPSManual25.pdf#page=70) asks banders to record
the start of the net run to the nearest ten minutes. If the supplied
minutes are not a multiple of ten, show a nonblocking warning in preview.
The operator can approve the original time. Never round it on import.

| Capture Time | BirdNerd time | Preview |
| --- | --- | --- |
| `810` | `08:10` | No interval warning. |
| `835` | `08:35` | Warn about the ten-minute interval. |
| `1340` | `13:40` | No interval warning. |

If a nonblank value has the wrong format or falls outside the clock
range, show the original value in preview. For example, `2580` is invalid.
Before approving the row, the operator must correct the time or explicitly
clear it. The operator may also exclude the row.

Check a correction against the same time and interval rules. Clearing
the value leaves the time unset and triggers the missing-time warning
only for a bird capture.

## Example file

The [example master CSV](../../../apps/field/src/utils/fixtures/master-sheet-import-v1.csv)
contains seven data rows. The first four are anonymized captures from the
[June 2026 snapshot](../../resources/master-banding-data-workbook.md#master).
Together they populate all 50 columns. They preserve the original code
combinations and blanks, with synthetic identifiers, dates, times,
measurements and notes. The last three rows are synthetic examples of a
sparse capture, a destroyed band and a lost band.

The synthetic times `835`, `725`, `755` and `715` exercise the ten-minute
warning. All four retain their original minutes.

Use these rows to check column coverage. The [field mappings](../../../packages/shared/field-mappings.csv)
record which values the format permits and which constraints remain open.
