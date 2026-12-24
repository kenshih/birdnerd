# Master-sheet CSV import v1

A master sheet records bird captures and lost or destroyed bands across
banding sessions. This specification defines which CSV files BirdNerd
accepts under v1 and how it interprets each row. The
[`master-import` field mappings](../../../packages/shared/field-mappings.csv)
define the constraints for individual columns.

## Preview outcomes

The header and field rules below specify when each outcome applies.

| Outcome | Effect on import |
| --- | --- |
| **File error** | Reject the entire file before importing any rows. Identify the problem in preview. |
| **Row error** | The operator must correct the data or exclude the row. The corrected row must pass validation before approval. |
| **Review required** | The operator must explicitly resolve an ambiguity or conflict before approving the affected rows, or exclude them. |
| **Warning** | The operator may approve the row without changing the flagged value. |

For each row issue, show the CSV row number, column names, original
values and required action, if any. Report every affected cell. For
example, “Row 12, Band Size — unrecognized code ‘0Z’. Correct the code
or exclude the row.”

Revalidate corrections. A warning never overrides a row error or
pending review. Blocked or excluded rows cannot create or amend
inventory or produce Banding Records. Other valid rows remain eligible
for import.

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

**File error** — A required header is missing, repeated or out of order.

| Example | Preview result |
| --- | --- |
| Insert `Local notes` between `PP` and `SS` | Accept. List `Local notes` once and read secondary molt limits from `SS`. |
| Replace `SS` with `Local notes` | **File error** — Required header `SS` is missing. |
| Append a second `Age` | **File error** — Required header `Age` is repeated. |
| Swap `Age NUMBER` and `Age` | **File error** — `Age NUMBER` must precede `Age`. |
| Supply the 49-column BirdNerd IBP export | **File error** — Required header `BBL submit?` is missing. |

## Capture code and band fate ([field-capture-code](../../../packages/shared/fields.md#field-capture-code))

Read `Code IBP`, `Code BBL`, `Species Name` and `ALPHA Code` together.

**Review required** — The values indicate conflicting capture types or
band fates. Show the conflicting values together so the operator can
resolve the conflict.

- `R` in `Code IBP` indicates a recapture, while `1` in `Code BBL` indicates
  a new banding. Neither code takes precedence.
- `N` in `Code IBP` indicates a new banding, while `BAND LOST` in
  `Species Name` together with `8` in `Code BBL` indicates a lost band.
  This conflict requires review even when `ALPHA Code` is blank.

**Review required** — If `Code BBL` is `4` or `8` and `Code IBP`, `Species Name`
and `ALPHA Code` are all blank, the operator must determine whether the
row records a bird capture or a lost or destroyed band.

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

For a bird capture with both `Code IBP` and `Code BBL` blank, preserve the
blank capture code.

- **Warning** — A band number is present. The number alone cannot establish
  a new banding, a recapture or a change in deployment status.
- **Review required** — The [band number is also blank](#missing-band-number).

### New bandings

When the row has no conflicting indicators, import each combination below
as a new banding. A blank in either code column requires no warning when
the other column identifies a new banding.

| Code IBP | Code BBL | BirdNerd capture code |
| --- | --- | --- |
| `N` | `1` | `1` |
| `N` | blank | `1` |
| blank | `1` | `1` |

## Band size and number ([field-band-size](../../../packages/shared/fields.md#field-band-size), [field-band-number](../../../packages/shared/fields.md#field-band-number))

Read both cells as text. Preserve the entire size code, including a leading
zero or letter suffix. For example, `0` and `0A` are distinct sizes.

Accept nine digits in `Band Number`, with an optional single hyphen after
the fourth digit. Check the original cell before matching against inventory.
Use all nine digits for comparison, including leading zeros. Display the
number with the hyphen.

**Review required** — For any other nonblank format, the operator must
review the original value before matching. Never discard other characters,
guess a missing zero or borrow digits from a preceding row. The
[MAPS paper convention](../../resources/MAPSManual25.pdf#page=46) of writing
only the last three digits relies on page context that the CSV lacks.

| Band Number | Preview result |
| --- | --- |
| `097212345` | Display `0972-12345` and compare using `097212345`. |
| `0972-12345` | Use the same nine digits as above. |
| `97212345` | **Review required** — The eight digits may reflect a lost leading zero. |
| `097-212345` | **Review required** — The hyphen follows the third digit. |
| `A097212345` | **Review required** — Preserve the letter. |

### Missing band number

When `Band Number` is blank, apply the [capture code and band fate
rules](#capture-code-and-band-fate-field-capture-code) first. For example,
`BAND LOST` in `Species Name` can establish a lost band even when both
code columns are blank.

| Row classification | Preview result |
| --- | --- |
| Explicitly unbanded bird | Leave the number blank without a missing-number warning. |
| New banding, recapture, lost band or destroyed band | **Row error** — Supply the correct band number or exclude the row. |
| Bird capture with no capture code | **Review required** — Never infer that the bird was unbanded. |

### Band number on an unbanded bird

**Review required** — If a row explicitly identifies an unbanded bird
and `Band Number` is nonblank, show both values as a conflict. Neither
takes precedence, even if the number matches a Band in inventory.

### Missing band size

When `Band Size` is blank, use the operator's Band selection to decide
whether to warn. Never infer a size from the species.

| Band selection | Preview result |
| --- | --- |
| Existing managed Band with a known size | Retain the inventory size, including `0`, without warning. |
| New managed Band or existing managed Band with no recorded size | **Warning** — Leave the size unset. |
| Foreign band or explicitly unbanded bird | Leave the size blank without warning. |

### Unrecognized band size

**Row error** — A nonblank `Band Size` is absent from
[`BAND_SIZE_CODES`](../../../apps/field/src/data/codes.ts). Require a recognized
code before comparing sizes or proposing an inventory amendment. Never
clear the code automatically or substitute the inventory size.

### Conflicting band sizes

**Review required** — Nonblank sizes for the same Band differ across
CSV rows or from the matched inventory entry. Show each size and its
source. The operator decides which size to keep. Neither inventory nor
CSV row order takes precedence.

For example, sizes `0` and `0A` conflict even if one row uses `097212345`
and the other uses `0972-12345`. A blank adds no conflicting value.
Apply the [missing size rule](#missing-band-size) to that row.

### Filling a missing inventory size

If an existing managed Band has no recorded size and the CSV supplies
a recognized size, propose a [Band amendment](../../../schemas/workspace/band-fields-amended.v1.yaml)
in preview. Show the Band number, proposed size and source rows. Propose
one amendment per Band after resolving any [size conflicts](#conflicting-band-sizes).

The amendment sets only `band_size` and requires explicit operator
approval. Approving the CSV row alone leaves the inventory size unset.

## Species identification ([field-species](../../../packages/shared/fields.md#field-species))

For bird captures, use `ALPHA Code` to identify the species and `Species Name`
as a cross-check. The [MAPS Manual 2025, printed p. 41](../../resources/MAPSManual25.pdf#page=47)
allows abbreviated names.

**Row error** — A nonblank `ALPHA Code` is absent from
[`SPECIES_LIST`](../../../apps/field/src/data/species.ts). Require a recognized
code or exclude the row, even if the name matches a known species.
Never silently clear a code or substitute one based on the name.

When both cells are present and BirdNerd recognizes the code, compare the
supplied name with the common name for that code. Ignore capitalization,
punctuation and whitespace in both names for this comparison. For example,
`California Scrub Jay` and `California Scrub-Jay` match without a warning.

If BirdNerd's common name begins with `Unspecified`, the CSV may omit
that word. For `UWCS`, both `White-crowned Sparrow` and
`Unspecified White-crowned Sparrow` match without a warning.

| Bird capture | Preview result |
| --- | --- |
| BirdNerd recognizes the code and the name is blank | Keep the supplied code without a species warning. |
| The supplied name still differs from the recognized code's common name after comparison | **Warning** — Report the mismatch and keep the supplied code. |
| The name is present and the code is blank | **Warning** — Leave the code blank, even if the name matches exactly one species. |
| Both the name and the code are blank | **Warning** — Report the missing species and leave both cells blank. |

For example, the [June 2026 CSV](../../resources/master-banding-data-workbook.md#species)
pairs `PSWS` with `Pugetensis White-crowned Sparrow`. Keep `PSWS` and warn
that BirdNerd lists it as `Puget Sound White-crowned Sparrow`.

For lost or destroyed bands, leave blank species cells as supplied and
skip warnings for missing `Species Name` or `ALPHA Code`. The markers
`BAND LOST` and `BAND DESTROYED` in `Species Name` describe the
[band's fate](research-destroyed-bands.md#what-the-source-data-looks-like).

**Open issue** — Three captures in the June 2026 CSV use `WWVI` for Western
Warbling Vireo. IBP lists `WEWV`. BirdNerd currently recognizes neither
code. Report a **Row error** on each affected row. Do not substitute `WEWV` or
`WAVI` automatically. [Issue #39](https://github.com/kenshih/birdnerd/issues/39)
tracks the species-list decision.

## Session date ([field-session-date](../../../packages/shared/fields.md#field-session-date))

Read `Month`, `Day` and `Year` together on every row, including lost and
destroyed bands. Accept one or two digits for the month and day and four
digits for the year. The three values must form a real calendar date.
Use that date in `YYYY-MM-DD` form when assigning the row to a Session.

**Row error** — Any part is missing or the three cells form an invalid
date. Show all three source cells. Require a valid date before assigning
the row to a Session. Never infer a missing value from another row or
roll an impossible date into the next month.

| Month | Day | Year | Preview result |
| --- | --- | --- | --- |
| `2` | `6` | `2022` | Use `2022-02-06`. |
| `02` | `29` | `2024` | Use `2024-02-29`. |
| `2` | `29` | `2025` | **Row error** — 2025 is not a leap year. |
| `4` | blank | `2025` | **Row error** — The day is missing. |

## Capture time ([field-capture-time](../../../packages/shared/fields.md#field-capture-time))

**Warning** — A bird capture has a blank `Capture Time`. Leave the time
unset. Lost and destroyed bands need no capture time or missing-time warning.

Read a supplied time as a 24-hour time in `HMM` or `HHMM` form. The last
two digits are minutes. For a valid clock time (hours 0–23 and minutes
0–59), preserve the supplied hour and minute as `HH:MM`.

**Warning** — A valid time falls between ten-minute marks.
[MAPS](../../resources/MAPSManual25.pdf#page=70) asks banders to record
the start of the net run to the nearest ten minutes. Preserve the
original time without rounding on import.

| Capture Time | BirdNerd time | Preview |
| --- | --- | --- |
| `810` | `08:10` | No interval warning. |
| `835` | `08:35` | **Warning** — The time falls between ten-minute marks. |
| `1340` | `13:40` | No interval warning. |

**Row error** — A nonblank value has the wrong format or falls outside
the clock range. For example, `2580` is invalid. The operator must
correct the time, explicitly clear it or exclude the row.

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
