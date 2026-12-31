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
  The note does not specify which blanks are permitted. See
  [Age and How Aged](#age-and-how-aged) for the effect of blank inputs.
- **J–L, How Aged IBP, How Aged BBL, How Aged IBP 2** — The note on
  `K1` and the formula in `K2` translate the first criterion from J to K.
  Column L holds a second IBP criterion. There is no second BBL column.
- **M, WRP** — The [WRP lookup table](#wrp) lists molt cycle codes.
- **R–U, Skull, Cloacal Protuberance, Brood Patch, Fat** — All four cells
  are blank on every lost or destroyed band row in both CSV snapshots.
- **AB–AI, Molt Limits & Plumage** — Seven [feather fields and one
  non-feather field](#molt-limits-and-plumage) follow the order in
  [MAPS, printed p. 60](MAPSManual25.pdf#page=66).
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

### Overlap between CSV snapshots

Each of the 342 data rows in `MASTER-BANDING-DATA.csv` has a counterpart
with the same band number and date among the 480 rows in the June 11,
2026 snapshot. All 50 cells match for 341 rows. The only difference in
the remaining pair is `Note` (column AT, logical CSV row 250 in both
files), which was blank in the earlier snapshot and populated in June.

The [legacy importer](../../apps/field/src/utils/applyMasterImport.ts)
skips an existing band number and date pair without comparing notes.
See [Record matching and repeat imports](../apps/field/master-sheet-import.md#record-matching-and-repeat-imports).

### Bander

Every populated `Bander` cell (`MASTER!A`) in both snapshots contains two
uppercase letters. The earlier snapshot has initials on all 342 rows.
In the June snapshot, 438 of 465 captures and all 15 lost or destroyed
bands have initials. The sheet has no separate Master Bander column.

The 27 blank cells in the June snapshot occur at `GCFS` on three dates.
One date has 1 blank in 4 rows, another has 14 in 32, and the third has
blanks on all 12 rows.

Of the 15 lost or destroyed bands in the June snapshot, 13 have a
[Station](#station). In all 13 cases the same initials appear on a
capture at that Station on the same date.

The June snapshot records `JV` on 55 captures and two destroyed bands.
Neither snapshot contains `JVD`. That spelling comes from the
[legacy crew lookup](../../apps/field/src/utils/applyMasterImport.ts).

The June snapshot contains 129 distinct combinations of recorded Station,
date and nonblank initials. Of the 45 Station and date pairs,
39 include `HD` and 34 of those also include other initials. The
[legacy importer](../../apps/field/src/utils/applyMasterImport.ts)
assigns `HD` as Master Bander when creating a Session for any such pair.

### Age and How Aged

`LOOKUPS!B34:B59` lists 26 distinct BBL How Aged codes. Columns C–E
give descriptions, comments and applicable age classes. This list is
broader than the set of codes the `MASTER!K2` formula can produce.

On `MASTER`, the Age formula in `I2` tests the number in H for zero
before testing for a blank. A blank can therefore produce `U`. The
How Aged formula in `K2` converts a blank J to `NA` (Not attempted).
Both formulas return blanks for destroyed bands (`Code BBL` = `4`).
Neither makes that exception for lost bands (`8`).

Each CSV snapshot contains the following combinations. The snapshots
overlap, so the counts are per snapshot.

| Row type | Age NUMBER | Age | How Aged IBP | How Aged BBL | Rows |
| --- | --- | --- | --- | --- | --- |
| Capture | blank | `U` | blank | `NA` | 15 |
| Lost band | blank | `U` | blank | `NA` | 2 |
| Capture | `0` | `U` | `O` | `OT` | 1 |
| Capture | `2` | `HY` | blank | `NA` | 1 |

In the workbook, 15 captures and two lost bands have blank H and J
and formula results `U` and `NA`. For those captures, the CSV values
alone cannot establish whether anyone attempted to age the bird.
[MAPS, printed p. 42](MAPSManual25.pdf#page=48) distinguishes an
inconclusive attempt (`0`) from no attempt (`9`). Neither CSV contains `9`.
The `HY` / `NA` pairing also conflicts with `LOOKUPS!D48` (“Age U only”).

The conversion to BBL can lose detail. Both juvenile plumage (`J`) and
other plumage (`P`) produce `PL`. Each snapshot contains five captures
with `J` and `PL`. [MAPS, printed pp. 49–50](MAPSManual25.pdf#page=55)
distinguishes the two criteria and orders criteria by importance.

The formula in `K2` maps only `S` (skull) to `SK`. It maps both `O`
(other) and `W` (wing length) to `OT`, and `T` (tail length) to `TL`.
[MAPS, printed p. 50](MAPSManual25.pdf#page=56) explicitly excludes
`W` and `T` as How Aged codes. The same page defines `V` for an age
updated after photographic review. The formula has no conversion for `V`.

### WRP

`LOOKUPS!A179:A300` lists 122 distinct codes, with descriptions in column B.
It includes `DCA` at A237 and `UCU` at A298. Both CSV snapshots have a
WRP code on every capture and a blank on every lost or destroyed band.
[MAPS, printed p. 45](MAPSManual25.pdf#page=51) makes WRP optional.

| CSV snapshot | Bird captures | Captures with `DCA` | Captures with `UCU` |
| --- | --- | --- | --- |
| `MASTER-BANDING-DATA.csv` | 330 | 5 | 1 |
| June 11, 2026 | 465 | 20 | 1 |

[MAPS, printed pp. 46–47](MAPSManual25.pdf#page=52) uses a hyphen
after an adjunct prefix, as in `H-FCF`, `A-FCF` and `M-FCF`. The lookup
table and both snapshots omit the hyphen (`HFCF`, `AFCF`, `MFCF`).
All 164 prefixed codes in the June snapshot use this compact form.

Each snapshot contains the same 62 captures with `HFCF`. Of those,
60 have `2` / `HY` in `Age NUMBER` / `Age`. The other two, both from
December 2024, have `1` / `AHY`.

`LOOKUPS!A185` lists `FCF` without a prefix. Each snapshot contains
nine captures with this code, all aged `2` / `HY`. One was in August
2025 and eight were in October 2025.

Every capture in both snapshots has at least one recorded observation
in `Body Molt IBP`, `FF Molt IBP`, `Juv. Body Plumage` or the seven
[feather fields](#molt-limits-and-plumage). For example, one June
capture with `AFCF` has only `Body Molt IBP` = `0` and `FF Molt IBP` = `N`
among those ten columns.

### Sex and How Sexed

`LOOKUPS!B15:B17` lists `M`, `F` and `U`. The `Sex` column also contains
`X` at `MASTER!N27`. [MAPS, printed pp. 50–51](MAPSManual25.pdf#page=56)
distinguishes `X` (not attempted) from `U` (attempted but indeterminable).

| CSV snapshot | Bird captures | M | F | U | X | Blank |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `MASTER-BANDING-DATA.csv` | 330 | 86 | 48 | 191 | 1 | 4 |
| June 11, 2026 | 465 | 144 | 69 | 247 | 1 | 4 |

Neither snapshot contains numeric sex codes. All lost and destroyed
bands have a blank `Sex` in both snapshots.

The formula in `MASTER!P2` can produce `NA` from a blank `How Sexed IBP`
without consulting `Sex`. In both snapshots, every capture with a blank
primary IBP criterion also has a blank secondary criterion. The June 11,
2026 snapshot contains 253 such captures.

| Sex | How Sexed BBL is `NA` | How Sexed BBL is blank |
| --- | ---: | ---: |
| `M` | 1 | 0 |
| `F` | 2 | 0 |
| `U` | 243 | 2 |
| `X` | 1 | 0 |
| Blank | 4 | 0 |

Each snapshot also contains two captures with `Sex` = `U`, primary
criteria `C` / `CL` and a blank `How Sexed IBP 2`. The one capture with
`Sex` = `X` in each snapshot has both IBP criteria blank and `NA` in
`How Sexed BBL`.

In each snapshot, two lost bands have `NA` in `How Sexed BBL` with
`Sex` and both IBP criteria blank. All other lost and destroyed bands
have all four cells blank.

The note on `MASTER!P1` and formula in `P2` map `F` to `FF` and omit
`J`. [MAPS, printed p. 51](MAPSManual25.pdf#page=57) excludes `F`
(feather wear) from How Sexed and includes `J` (juvenile plumage).
At `MASTER!O185`, the primary IBP criterion is `U`. The conversion
formula in `P185` has no match for `U` and its last `IF` omits the
fallback value. Excel returns the Boolean `FALSE`, which appears as
the text `FALSE` in the CSV's `How Sexed BBL` column. The separate
`Sex` cell contains `F` (female).

Each CSV snapshot contains three captures outside the MAPS How Sexed
code list. One has `U` / `FALSE` in the primary IBP / BBL columns. The
other two have `C` / `CL` with `F` or `L` in `How Sexed IBP 2`.

Three captures in the June 11, 2026 snapshot have a valid `How Sexed IBP`
criterion and a blank `How Sexed BBL`. The IBP codes are `C`, `P` and `O`,
each occurring once. The earlier snapshot has no such captures.

Six June captures use `O` (Other) for How Sexed. Two of the four with
primary `O` and one of the two with secondary `O` have a blank `Note`.

The [new-band upload template](#new-bandings) lists 18 How Sexed codes
in `LOOKUPS!B64:B81`. Seven are absent from [Field's choices](../../packages/shared/src/bandingCodes.ts)
(`HOW_SEXED_CODES`). Neither CSV snapshot uses any of these seven in
`How Sexed BBL`.

| Code | Workbook meaning |
| --- | --- |
| `BO` | Behavioral observation |
| `DN` | DNA/chromosome analysis |
| `FF` | Flight feathers (remiges), condition or color |
| `FS` | Feather shape (primaries or tail) |
| `IC` | Inconclusive, conflicting |
| `LL` | Laparotomy/laparoscopy |
| `RC` | Sexed upon recapture |

`LOOKUPS!B66:D66` defines `CC` as “Combination of characteristics/measurements.”
The comment says to describe in Remarks the characteristics or measurements
that would be insufficient individually. The next row lists `CL` (Cloaca).
The note on `MASTER!P1` and the formula in `P2` translate MAPS `C` to
`CL`. Neither CSV snapshot contains `CC` in `How Sexed BBL`.

### Skull

`MASTER!R` contains no formulas. In both CSV snapshots, every recorded
Skull score is numeric. Neither snapshot contains a letter code or a
score of `0`.

In the June 11, 2026 snapshot, 380 of 465 captures have a blank Skull,
78 have a score from `1` through `6` and seven have `8`. All 14 captures
that cite skull in either How Aged position have a score from `2` through
`6`.

### Cloacal Protuberance

`MASTER!S` contains no formulas. Both CSV snapshots contain only scores
from `0` through `3` and blanks. Of the 465 captures in the June 11, 2026
snapshot, 373 have `0`, 58 have `1`, 19 have `2`, ten have `3` and five
have a blank.

In each snapshot, every capture citing CP for aging or sexing has a
recorded score. Two captures have a score of `0` with `C` / `CL` as the
primary sexing criterion. One has Sex `M` and the other has Sex `U`.

The June 11, 2026 snapshot contains two Hermit Thrushes (`HETH`,
*Catharus guttatus*) with CP `1` and Sex `M`. Both cite `C` / `CL` as the
sole sexing criterion. See the [MAPS restriction on CP in thrushes](../apps/field/master-sheet-import.md#cp-score-of-one-cited-for-aging-or-sexing-a-thrush).

### Brood Patch

`MASTER!T` contains no formulas. Both CSV snapshots contain only scores
from `0` through `5` and blanks. Of the 465 captures in the June 11, 2026
snapshot, 448 have `0`, five have `1`, three each have `2` and `3`, one has
`4`, two have `5` and three have a blank.

Neither snapshot cites BP for aging. Every capture citing BP for sexing
has a score from `1` through `5`, including all 12 such captures in June.

### Fat

`MASTER!U` contains no formulas. Both CSV snapshots contain scores from
`0` through `5` and blanks. Neither contains a letter code or either of
the two highest [MAPS scores](MAPSManual25.pdf#page=62), `6` and `7`.
Of the 465 captures in the June 11, 2026 snapshot, 167 have `0`, 141 have
`1`, 90 have `2`, 43 have `3`, 15 have `4`, five have `5` and four have a blank.

### Body Molt

`MASTER!V` (`Body Molt IBP`) contains no formulas. The note on W1
(`Body Molt BBL`) maps `0` to `N` and positive scores to `Y`. The formula
in W2 returns a blank for `Code BBL` = `4`. Otherwise its zero test also
returns `N` for an empty V cell, so `N` alone cannot establish a score of `0`.

Both snapshots contain only numeric scores `0–4` and blanks in V. In the
June 11, 2026 snapshot, 331 captures have `0/N`, 37 have `1/Y`, 33 have
`2/Y`, 42 have `3/Y` and 21 have `4/Y`. The remaining capture and three
lost bands have a blank IBP cell paired with `N`. Both cells are blank
on the other lost band and all 11 destroyed bands.

### Flight Feather Molt

`MASTER!X` (`FF Molt IBP`) contains no formulas. The formula in Y2
(`FF Molt BBL`) returns a blank for `Code BBL` = `4`. Otherwise it returns
`NA` for a blank X cell, `N` for `N` and `Y` for `A`, `S` or `J`. An
unmatched value such as `0` falls through the final `IF` and produces `FALSE`.

In the June 11, 2026 snapshot, 429 captures have `N/N`, 28 have `S/Y`
and six have `A/Y`. Each snapshot also contains one capture with `0/FALSE`
and one with a blank IBP cell paired with `NA`. Two lost bands in each
snapshot also have blank IBP paired with `NA`. Both cells are blank on
all other lost or destroyed band rows.

In June, all six captures with `A` and 17 of the 28 with `S` have a
blank `Note`. The other 11 have text in `Note`. These counts measure
only whether a note is present.

All 18 June captures citing molt (`M`) in either IBP aging criterion
have a Body Molt score of `2–4`. Eleven have `S` in `FF Molt IBP` and
seven have `N`.

All 11 June captures with `HY` and symmetric flight feather molt (`S`)
have WRP `FPF` (first preformative molt). The five adults with heavy
body molt (`4`) and no flight feather molt (`N`) have prealternate molt
codes (`FPA` on three and `DPA` on two).

The [BBL upload templates](#bbl-upload-templates) list only `Y` and `N`
in the Flight Feather Molt dropdowns (`BBL UPLOAD!AL2:AL2993` and
`R UPLOAD!AN2:AN3001`). The new banding template reads `MASTER!Y`
directly, including any formula output outside that list.

### Flight Feather Wear

`MASTER!Z` contains recorded scores without formulas. Both CSV snapshots
use only digits `0` through `5` and blanks. The counts below cover captures
only. All lost and destroyed band rows have a blank in this column.

| CSV snapshot | 0 | 1 | 2 | 3 | 4 | 5 | Blank |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `MASTER-BANDING-DATA.csv` | 34 | 132 | 79 | 55 | 20 | 7 | 3 |
| June 11, 2026 | 38 | 188 | 120 | 79 | 25 | 9 | 6 |

In the June snapshot, one capture cites feather wear for aging (`F` / `FF`)
and has a score of `1`. Of 94 hatch-year captures, 23 have scores of `3`
or higher. One was captured in August, four in September, four in October
and 14 in December. None of the 23 cites feather wear for aging.

### Juvenile Body Plumage

`MASTER!AA` contains recorded values without formulas. The counts below
cover captures only. All lost and destroyed band rows have a blank in
this column.

| CSV snapshot | 0 | 1 | 2 | 3 | Blank | J |
| --- | --- | --- | --- | --- | --- | --- |
| `MASTER-BANDING-DATA.csv` | 120 | 6 | 0 | 2 | 201 | 1 |
| June 11, 2026 | 120 | 6 | 0 | 4 | 334 | 1 |

In both snapshots, the capture with `J` in `Juv. Body Plumage` has age
`5` / `SY`, WRP `AFCF` and primary aging criterion `P`.

In the June snapshot, five captures cite juvenile plumage (`J`) for
aging. Three have positive scores. The other two have a score of `0`,
age `HY` and a second aging criterion of `L` (molt limit).

Of the ten June captures with positive juvenile body plumage scores,
nine have age `HY` and one has age `U`. All six with partial juvenile
plumage scored `1`. Two have a Body Molt score of `3` and four have `4`.

### Molt Limits and Plumage

`MASTER!AB:AI` contains recorded values without formulas or validation
lists. Column AC (`S covs`) has no note defining which coverts it includes.
There is no separate alula column. Column AE (`SS`) corresponds to
`SECONDS` in [MAPS, printed p. 60](MAPSManual25.pdf#page=66).

Of 330 captures in `MASTER-BANDING-DATA.csv`, 247 have a value in
`S covs`. In the June snapshot, 376 of 465 do. In each snapshot, three
distinct captures have values outside the [MAPS feather codes](MAPSManual25.pdf#page=67).
One has `P` in `P covs`, one has `JF` in `P covs` and one has `L?` in
`Body Plum`. Neither snapshot contains `X` in any of the seven feather
fields. The June snapshot has 23 captures with `M` in at least one of
those fields and 12 with `U`, all in `Body Plum`.

Six June captures have `A` in `Tert`. Four have WRP `FPA` (first
prealternate molt), one has `FCA` (first cycle alternate plumage) and
one has `DCA` (definitive cycle alternate plumage).

In each snapshot, six captures have a value in `MASTER!AI` (`Non-Feath`).
Three have `J` and three have `N`. One of the three `J` captures and all
three `N` captures have a blank `Note`. The remaining 459 June captures
have a blank `Non-Feath`. All eight fields are blank on every lost or
destroyed band row in both snapshots.

In the June snapshot, 434 captures have `L` or `P` in either IBP aging
criterion. One of them has all seven feather fields blank (age `SY`,
primary criterion `P`). Another has only `JF` in `P covs`. In
`MASTER-BANDING-DATA.csv`, all 299 captures citing `L` or `P` have at
least one populated feather field, including the capture with `JF`.

Of 230 June captures aged `SY`, `ASY`, `TY` or `ATY`, only the `SY`
capture with primary criterion `P` described above has all eight fields
blank. In `MASTER-BANDING-DATA.csv`, all 112 captures in those age
classes have at least one entry.

Three June captures aged `SY` cite `L` (molt limit) as the primary
aging criterion. Two also cite `P` in `How Aged IBP 2`. The third has
no second criterion. In `MASTER-BANDING-DATA.csv`, the only `SY`
capture citing `L` also cites `P`.

### Wing and Body Mass

`MASTER!AJ` (Wing) uses Excel's General format. `MASTER!AK` (Body Mass)
displays one decimal place. In both CSV snapshots, every recorded wing
chord is a whole number of millimetres and every recorded mass has one
decimal place in grams. See [MAPS Manual 2025, printed p. 64](MAPSManual25.pdf#page=70)
for measurement procedures.

| CSV snapshot | Captures | Blank Wing | Blank Body Mass | Both blank |
| --- | ---: | ---: | ---: | ---: |
| `MASTER-BANDING-DATA.csv` | 330 | 2 | 8 | 2 |
| June 11, 2026 | 465 | 4 | 12 | 4 |

Both measurements are blank on every lost or destroyed band row in
both snapshots.

One June capture cites wing length as its only sexing criterion
(`W` in `How Sexed IBP`, `WL` in `How Sexed BBL`, blank `How Sexed IBP 2`).
Its `Wing` cell is populated. No capture in `MASTER-BANDING-DATA.csv`
cites wing length for sexing.

### Bird Status

The note on `MASTER!AL1` distinguishes `000` (released unbanded) from
`---` (mortality). It also lists `300` (normal banded bird), `500`
(stressed or injured) and `318` (banded and bled). The note is a local
key. [MAPS, printed p. 64](MAPSManual25.pdf#page=70) also uses `000`
for birds that died before release.

| CSV snapshot | Captures with `300` | `318` | `700` | Blank Status |
| --- | ---: | ---: | ---: | ---: |
| `MASTER-BANDING-DATA.csv` | 326 | 4 | 0 | 12 |
| June 11, 2026 | 458 | 5 | 2 | 15 |

All captures have a Status. Both `Status` and `Disposition` are blank on
every lost or destroyed band row in both snapshots. Neither snapshot
contains `000` or `---` in `Status`.

The June snapshot contains one capture with `Status` = `318`, blank
`Disposition` and a blank `Note`.

### Disposition

In each snapshot, five captures have a value in `Disposition` (`MASTER!AS`).
All five have `Status` = `300`. Two record `S` with a blank `Note`. The other
three record `L`, lowercase `w` and `O`, each with a note.

### Blank capture times

| CSV snapshot | Bird captures with blank time | Lost or destroyed bands with blank time |
| --- | --- | --- |
| `MASTER-BANDING-DATA.csv` | 0 of 330 | 11 of 12 |
| June 11, 2026 | 1 of 465 | 14 of 15 |

### Station

All 342 rows in `MASTER-BANDING-DATA.csv` record `GCFS` in `Station`
(`MASTER!AQ`). In the June 11, 2026 snapshot, 463 captures record `GCFS`
and two record `LIWI`. Of the 15 lost or destroyed bands, 13 record `GCFS`.
One lost band and one destroyed band have a blank Station. On each of
those dates, every other row records `GCFS`.

### Net

`Net` (`MASTER!AR`) contains both numeric and alphanumeric labels.
The snapshots overlap. Read each row of the table independently.

| CSV snapshot | Single digit | Two digits | Alphanumeric | Blank on captures | Blank on lost or destroyed bands |
| --- | ---: | ---: | ---: | ---: | ---: |
| `MASTER-BANDING-DATA.csv` | 66 | 27 | 236 | 1 of 330 | 12 of 12 |
| June 11, 2026 | 199 | 27 | 236 | 3 of 465 | 15 of 15 |

All populated labels are at `GCFS`. The June snapshot includes `1`–`9`,
`12`, `13` and `T1`–`T7`. In each snapshot, 63 captures use `T4` and one
uses `t4`. No other labels differ only in case. Neither snapshot uses
leading zeros or the MAPS unknown marker `?`.

The June capture at `GCFS` with a blank Net has `Status` = `300` and no
note. Both captures at `LIWI` have a blank Net, [`Status` = `700`](bbl-bird-status-codes.md)
and notes describing rehabilitation.

### Note

The comment on `MASTER!AT1` asks for the written note instead of its
number on the paper sheet. It suggests `ADD NOTE` as a temporary
placeholder until the back of the sheet is available.

In the June 11, 2026 snapshot, 53 of 465 captures and one of 15 lost or
destroyed bands (a lost band) have a note. Seven capture notes have
surrounding whitespace. After trimming, 15 exceed 50 characters and the
longest has 236. Six contain commas and two contain double quotes.

Each of the two overlapping CSV snapshots contains three captures with
a single digit as the entire note. Neither snapshot contains `ADD NOTE`
as the entire note, an embedded line break in a note, or the standalone
markers `NM` or `QS` in note text.

### Feather Pull and Blood Sample

The workbook derives two BBL flags on `MASTER`. Neither formula covers
every positive case in the corresponding protocol.

| Column | Shared formula at row 2 | Cases that also produce `N` |
| --- | --- | --- |
| `Feather Pull BBL` (`AV2:AV316`) | `IF(AU2="I","Y","N")` | `Feather Pull` (`AU`) codes `O`, `X` and `C` all indicate [feathers collected](MAPSManual25.pdf#page=71). |
| `Blood Sample BBL` (`AW2:AW316`) | `IF(AL2 = "318", "Y","N")` | `Status` (`AL`) code `319` also indicates [blood sampling](bbl-bird-status-codes.md#raw-cnp-page-dump-of-source). |

The CSV snapshots overlap. Counts below cover captures only. Every
`I` pairs with Feather Pull BBL `Y`, and every other observed Feather Pull
value pairs with `N`. Blood Sample BBL is `Y` exactly when Status is `318`.

| CSV snapshot | Captures | Feather Pull blank | `I` | `N` | `n` | Blood Sample BBL `Y` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `MASTER-BANDING-DATA.csv` | 330 | 310 | 20 | 0 | 0 | 4 |
| June 11, 2026 | 465 | 435 | 27 | 1 | 2 | 5 |

One June capture has both flags set to `Y`. Both June captures with
`Status` = `700` have `Blood Sample BBL` = `N`. All lost or destroyed band
rows in both snapshots have blank Feather Pull and Feather Pull BBL `N`.
Blood Sample BBL is `N` on those rows except for two blanks in June.

### BBL submission state

`BBL submit?` (`MASTER!AX`) contains `Yes` on all 342 rows of
`MASTER-BANDING-DATA.csv` and all 480 rows of the June 11, 2026 snapshot,
including lost and destroyed bands.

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

`READ ME!A2:A6` identifies the 2023-07-20 USGS Bird Banding Lab upload
template and gives the Bander Portal address. `READ ME!B17` directs
readers to the lookup worksheets for code definitions. The note on
`BBL UPLOAD!J1` (How Sexed) points to those definitions, and the dropdown
for `J2:J2993` uses `LOOKUPS!B64:B81`. This copy gives no separate
citation for the definition of `CC`.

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
