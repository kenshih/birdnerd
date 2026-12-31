# Master-sheet CSV import v1

A master sheet records bird captures and lost or destroyed bands across
banding sessions. This specification defines which CSV files BirdNerd
accepts under v1 and how it interprets each row. The
[`master-import` field mappings](../../../packages/shared/field-mappings.csv)
define the constraints for individual columns.

## Preview outcomes

The rules below specify when each outcome applies.

| Outcome | Effect on import |
| --- | --- |
| **File error** | Reject the entire file before importing any rows. Identify the problem in preview. |
| **Row error** | Correct the source sheet or Workspace data outside import and preview again, or exclude the row. The operator cannot override the error. |
| **Review required** | The data may be valid. The operator must choose among valid matches or interpretations without editing the data, or exclude the affected rows. |
| **Warning** | The operator may approve the row without changing the flagged value. |
| **Already recorded** | [Report the matching Records](#repeat-import-outcomes) and skip the matching rows without appending Events. |

For each row issue, show the CSV row number, column names, original
values and required action, if any. Report every affected cell. For
example, “Row 12, Band Size — unrecognized code ‘0Z’. Correct the code
or exclude the row.”

Number logical CSV rows starting with the header as row 1. A
[quoted cell](#csv-quoting) can span several lines. For example, if the
first capture has a two-line note, the next capture is still row 3.

Preview shows problems and accepts choices and exclusions. It cannot
edit CSV cells or merge changes into existing Banding Records. For
example, correct conflicting age codes in the spreadsheet. If two
Banders share the supplied initials, select the matching Bander in preview.

Revalidate corrections. A warning never overrides a row error or
pending review. Blocked or excluded rows cannot create or amend
inventory or produce Banding Records. Other valid rows remain eligible
for import.

## Revalidation at approval

Preview works offline using the Workspace data on the device. Approval
requires connectivity. On each approval attempt, run a fresh Workspace
sync immediately before revalidation. If the device is offline or sync
fails, explain why approval is blocked and append no import Events.
The operator can retry after reconnecting or resolving the sync problem.

### Successful Workspace sync

Before revalidation, confirm all four conditions for the target Workspace
on the approving device.

- All pending local Events have been exchanged across all outbound batches.
- The device has received and applied all available remote Events.
- No [deferred Events](../../adr/0018-operational-event-catalog.md#event-admission) remain.
- No Event was rejected in any batch during this approval attempt.

Earlier rejections retained for diagnostics do not by themselves block
approval. The [sync coordinator](../../../packages/sync-state/src/index.ts)
can report `idle` between outbound batches, so that status alone cannot
establish that sync is complete.

### Rechecking the plan

After a successful sync, recheck the plan against the updated Workspace
before appending any import Events. Proceed if matching, validation,
reference resolution and proposed changes are unchanged. Unrelated
Workspace edits do not require another preview.

If any result changes, stop the entire approval before writing any Events.
Refresh the affected rows, explain what changed and require approval of
the updated plan. Within the current import, ask the operator to revisit
only choices the change invalidated. Never carry review decisions over
to a later import.

For example, if a single proposed capture now has one active
[exact match](#exact-matches) after sync, mark it **Already recorded**
and remove any proposed changes needed only by that row. Revalidation
cannot detect Events the approving device has yet to receive.

### Concurrent approvals

Submit the approved plan with the revision of the target Workspace's
Event Log used for revalidation. The revision identifies the state of
that Workspace at the end of sync. Activity in another Workspace has
no effect on it.

The server must check the revision and append the entire import in
[one atomic operation](../../adr/0014-liveness-first-command-groups.md).
No other write to that Workspace may intervene between the check and
the append. Apply the usual [Event admission rules](../../adr/0018-operational-event-catalog.md#event-admission)
to every Event. If the revision has changed or any Event fails admission,
append none of the import Events, including prerequisite changes.

If the revision has changed, sync and [recheck the plan](#rechecking-the-plan)
before retrying. For example, if two operators approve the same new
capture against the same revision, only the first approval can add it.
After sync, the second operator sees **Already recorded**.

The current [Event append operation](../../../supabase/migrations/20260821013452_phase_31_operational_catalog.sql)
returns individual receipts for batches of up to 100 Events. V1 requires
server support for atomic approval even when an import exceeds that
batch size.

### Interrupted approval

If the device loses confirmation after submitting an import, report
**Approval unconfirmed**. The server may have committed the import.
Before retrying, [sync the Workspace](#successful-workspace-sync) and
check the server's Event Log for every original Event ID, including
prerequisite Events. Verify that the accepted Events match the submitted
content.

| Result | Action |
| --- | --- |
| All Events match | Report success without appending anything, even if the Workspace revision has since changed. |
| No Events found | The request may still be in progress. Revalidate before retrying the same plan with the original Event IDs and content. |
| Only some Events match, or an ID has different content | Stop and report the inconsistency. Never submit the remaining Events separately. |
| Verification unavailable | Keep approval unconfirmed until verification succeeds. |

Retries must use the [atomic approval check](#concurrent-approvals).
Never generate fresh Event IDs to retry an unconfirmed submission.

### Recovery after an app restart

Before sending an approval request, save the complete request in
[IndexedDB](tech-specifications.md#local-storage-indexeddb) on the
approving device. Include the target Workspace, the revision used for
validation and the original Events with their IDs and content. If the
save fails, stop before submission and explain why.

Keep the pending request separate from the ordinary outbound Event
queue so background sync cannot submit parts of the import independently.
After a restart, resume [verification](#interrupted-approval) for the
original operator in the target Workspace before attempting a retry.
Verify the saved request against the server's Event Log without asking
for the CSV. If revalidation requires a fresh preview, ask the operator
to select the CSV again. Retry the pending request only if the
revalidated plan still matches it.

Remove the saved request only after confirming that the server accepted
the entire import or definitively rejected it. Retain no separate import
history or copy of the source CSV.

## Banding Record provenance

The planned `banding-record.created` Event carries an optional
`payload.source` alongside `record_id`, `session_id` and `fields`.
It records how the Record originated for audit purposes. The Event
actor identifies who created it.

| `payload.source` | Meaning |
| --- | --- |
| `field-entry` | An operator entered the Record directly in BirdNerd. |
| `master-sheet-import` | An approved master-sheet import created the Record. |
| Absent | Origin unspecified. Preserve this when replaying historical Events. |

The creation Event's `payload.source` annotation is immutable. Later
edits leave it unchanged. Ignore this annotation when [matching
Records](#exact-matches) or deciding whether to import a row.

The [current creation schema](../../../schemas/workspace/banding-record-created.v2.yaml)
does not yet support `source`. Add it during import implementation
following the [Event evolution guidance](../../agents/event-evolution.md).

## Record matching and repeat imports

**V1 import can create Banding Records but never modifies existing ones.**
Even with operator approval, import cannot amend, deactivate or reactivate
a Record. A row missing from a later file has no effect on the Record.
Import leaves [existing Band sizes](#existing-band-with-no-recorded-size)
unchanged. Separate rules govern [Session crew additions](#session-crew-and-leadership).

The [v1 header](#required-header) has no persistent row identifier.
Use the filename and logical CSV row number only to locate a row in
the current file. Renaming the file, sorting it or inserting or deleting
other rows must leave the match for an unchanged row intact.

### Exact matches

Validate each incoming row independently and resolve its references
before matching. A match cannot bypass a row error or pending review.
Use the same comparison for other rows in the CSV and current Banding
Records in the Workspace, regardless of how those Records were created.
Each preview is independent of earlier CSV snapshots and review decisions.

An exact match requires agreement on every normalized BirdNerd value
the import would supply, including the resolved Station and Session date.
When several columns describe one field, compare the resulting value
once. For example, two rows with `Age NUMBER` = `2` agree on age when
one has `Age` = `HY` and the other leaves `Age` blank. Both yield `2` (HY).

Validate [Band Size](#band-size-and-number-field-band-size-field-band-number)
against inventory before matching. Size belongs to the Band, so a size
warning alone does not prevent an exact Banding Record match.

If the field rules leave a supported field unset, it matches only an
unset value. Ignore fields outside the v1 format, extra CSV columns and
the values of `Feather Pull BBL`, `Blood Sample BBL` and `BBL submit?`.

| Incoming CSV | Current BirdNerd value | Effect on comparison |
| --- | --- | --- |
| [`Age NUMBER` = `2`, `Age` = `HY`](#age-field-age) | Age `2` (HY) | Match |
| [`Capture Time` = `810`](#capture-time-field-capture-time) | `08:10` | Match |
| Blank [`Note`](#note-field-notes) | Populated note | Prevents an exact match |
| No Tail column in v1 | Populated Tail | Ignored |

### Repeat import outcomes

Group incoming rows by [exact match](#exact-matches). For each group,
compare its row count with the number of distinct **active** Banding
Records that match in the Workspace. Count each Record once, regardless
of how many Events contributed to it.

| Incoming rows | Active exact matches | Preview outcome |
| --- | --- | --- |
| One | None | Check for [deactivated Records](#deactivated-records) and [possible matches](#checking-for-possible-matches). Eligible if all checks pass. |
| Two or more | None | **Review required** — Check for [deactivated Records](#deactivated-records) and confirm whether the rows represent distinct observations. |
| One or more | Same count | **Already recorded** — Skip the whole group without appending Events. |
| One or more | Different, nonzero count | **Review required** — Show both counts and review the whole group. |

Show the logical CSV row numbers and matching Records together. For
example, two unbanded birds can have identical observations. Two such
rows and two active matches are already recorded. Two rows and one
Record, or one row and two Records, require review. Never automatically
create Records to make up a difference or remove existing Records.

### Deactivated Records

**Review required** — If there are no active exact matches but one or
more [deactivated Records](../../adr/0005-removal-is-not-physical-deletion.md)
match exactly, show those Records and their inactive status. The operator
may confirm a distinct observation, exclude the incoming row or reactivate
the existing Record outside import and preview again. Import never
reactivates a Record.

If one incoming row matches both an active and a deactivated Record,
count only the active match. Report **Already recorded** and skip the row.

### Corrections on reimport

If the row describes an existing observation, never create a second
Record to apply a correction. Correct the source sheet or edit the
Record through normal BirdNerd entry, then preview again. The operator
may also exclude the row. An unresolved difference will appear again
on the next import.

### Checking for possible matches

For each row without an exact Record match, apply the rules below to
both existing Records and nonidentical rows in the same CSV. Show all
matches together with the logical row numbers of the incoming rows.
Show differing values side by side.
An **Already recorded** row remains skipped even when shown for
comparison.

The operator may confirm separate encounters, correct the data or exclude
rows. Check [capture and band-fate conflicts](#capture-and-band-fate-conflicts)
and [competing new bandings](#competing-new-bandings) independently.

### Possible matches for banded birds

For a banded capture, look for other incoming captures and existing
Banding Records with the same normalized
[`Band Number`](#band-size-and-number-field-band-size-field-band-number)
and [Session date](#session-date-field-session-date).

**Review required** — Show all matches, even if the Station or capture
time differs. Create a Record only for a confirmed separate encounter.
Never skip a row on band number and date alone.

For example, a [later CSV snapshot](../../resources/master-banding-data-workbook.md#overlap-between-csv-snapshots)
adds a `Note` to a capture with the same band number and date. If the
current Record has a blank note, show both values and follow the
[correction rules](#corrections-on-reimport).

The same band on a different date may represent a separate encounter.
Check for [competing new bandings](#competing-new-bandings)
independently, regardless of the date.

### Possible matches for unbanded birds

For an explicitly unbanded capture, look for other explicitly unbanded
rows and existing explicitly unbanded Records at the same
[resolved Station](#station-field-station) on the same
[Session date](#session-date-field-session-date). A
[blank band number](#missing-band-number) alone does not establish
that a bird was unbanded.

**Review required** — If any candidates exist, show them all. Display
species, capture time and Net side by side for the incoming row
and each candidate. Include candidates even when these values differ
or are blank. Create a Record only for a confirmed distinct observation.

### Possible matches for lost or destroyed bands

**Review required** — For a lost or destroyed band, show all other
incoming rows and existing Records reporting a lost or destroyed band with
the same normalized [band number](#band-size-and-number-field-band-size-field-band-number),
regardless of date or Station. Compare the reported fates, dates,
Stations and notes side by side.

For example, review a lost band reported again on a different date,
a lost band later reported as destroyed, or a destroyed band with a
revised note. Import cannot replace the earlier fate.

### Capture and band-fate conflicts

**Review required** — A capture and a lost or destroyed band share the
same normalized [band number](#band-size-and-number-field-band-size-field-band-number),
regardless of date or Station. Check incoming rows against one another
and against existing Banding Records in the Workspace. Apply this check
whether the incoming row reports the capture or the band fate.

Show the capture and fate together with their dates and Stations. The
operator must resolve the conflict or exclude the affected incoming rows.
An older encounter imported later can change the Band's current status
because [inventory status](../../adr/0018-operational-event-catalog.md#inventory-and-band-selection)
depends on Event ordering.

### Competing new bandings

**Review required** — Two distinct Records would each identify a
[new banding](#new-bandings) with the same managed Band, regardless of
date or Station. After resolving the Band ID, compare proposed new
bandings with one another and with active Records in the Workspace.
Show the competing claims together. The operator must resolve the
[Band-Allocation Conflict](../../../CONTEXT.md#band-allocation-conflict)
or exclude the affected incoming rows before approval.

A row [already recorded](#repeat-import-outcomes) adds no
deployment claim. A [recapture](../../adr/0018-operational-event-catalog.md#inventory-and-band-selection)
also adds no deployment claim, even on the day of banding. Check for
[possible matches](#possible-matches-for-banded-birds) separately.

## CSV quoting

Separate cells with commas. Enclose a cell in double quotes if it contains
a comma, a double quote or a line break. Double each literal double quote
inside the cell. Quoting is optional for other values. Apply the same
rules to the header and to extra columns.

Only line breaks outside quoted cells end a row. Preserve line breaks
inside quoted cells when decoding the CSV, then apply each field's rules.

| CSV cell | Decoded value |
| --- | --- |
| `Lincoln's Sparrow` | `Lincoln's Sparrow` |
| `"Example capture, weighed before release"` | `Example capture, weighed before release` |
| `"Recorded ""I"" for feather pull"` | `Recorded "I" for feather pull` |

**File error** — Malformed quoting makes row boundaries ambiguous.
For example, if a quoted cell remains open at the end of the file,
reject the file instead of guessing where the next row starts.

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
name once in the file's import preview. Locate each known column by its
position in the supplied file. Headers remain required even when the
cells are blank or v1 ignores their values, as with
[`Feather Pull BBL`](#feather-pull-field-feather-pull),
[`Blood Sample BBL`](#blood-sample-field-blood-sample) and
[`BBL submit?`](#bbl-submission-state).

**File error** — A required header is missing, repeated or out of order.

| Example | Preview result |
| --- | --- |
| Insert `Local notes` between `PP` and `SS` | Accept. List `Local notes` once and read secondary molt limits from `SS`. |
| Replace `SS` with `Local notes` | **File error** — Required header `SS` is missing. |
| Append a second `Age` | **File error** — Required header `Age` is repeated. |
| Swap `Age NUMBER` and `Age` | **File error** — `Age NUMBER` must precede `Age`. |
| Supply the 49-column BirdNerd IBP export | **File error** — Required header `BBL submit?` is missing. |

## Bander ([field-bander](../../../packages/shared/fields.md#field-bander))

Use `Bander` to identify the bander or person taking the data for that
row. Store the resolved Bander's `bander_id` on the Banding Record.
The User Account performing the import remains the author of the Events.

### Bander initials format

Trim surrounding whitespace and convert lowercase letters to uppercase
without warning. Accept two or three letters (`A`–`Z`). For example,
read ` jv ` as `JV` and keep all three letters in `JVD`.

**Row error** — A nonblank value fails this format after normalization.
Do not remove internal spaces or punctuation, or truncate longer values.

### Blank Bander initials

If `Bander` is blank, leave `bander_id` unset. Never infer the Bander
from neighboring rows, the Session crew, the Master Bander or the
User Account performing the import.

**Warning** — A bird capture has blank initials. Lost and destroyed
bands need no missing-initials warning.

### Bander roster lookup

Match the complete normalized initials against the initials of People
linked to Banders in the target Workspace. Use the same resolved Bander
for the record and the Session crew. Do not apply aliases or offer an
import-specific mapping to different initials.

**Row error** — No Bander matches the supplied initials. This includes
a matching Person with no Bander role when no other match exists. Never
create a Person or Bander automatically. Correct the initials or have an
[Admin](../../adr/0018-operational-event-catalog.md) configure the roster,
then revalidate the row. Otherwise, exclude it.

For example, if the roster includes `JVD` but no `JV`, reject every
[`JV` row](../../resources/master-banding-data-workbook.md#bander).

**Warning** — Exactly one Bander matches, but the Bander, the linked
Person or both are inactive. Identify each inactive entry in preview.
On approval, use the Bander for the record and Session crew without
reactivating either entry.

**Review required** — More than one Bander matches the initials. Show
all matches, including inactive ones. The operator must select a matching
Bander for the affected row or exclude it. Never choose automatically
based on role, active status or Session crew membership.

### Bander on lost or destroyed bands

Accept [supplied initials](../../resources/master-banding-data-workbook.md#bander)
without a warning for the band fate. Apply the same roster lookup and
Session crew rules as for bird captures.

### Session crew and leadership

For both new and existing Sessions, add each resolved Bander from
approved records to the Session crew. Preserve existing crew members.
Emit at most one [crew addition](../../../schemas/workspace/session-crew-member-added.v1.yaml)
per `(session_id, bander_id)` pair, and none if the Bander is already on
the crew. Blocked or excluded rows cannot add crew members.

The initials do not establish who led the Session. Leave `master_bander_id`
unset on new Sessions and preserve it on existing Sessions. This applies
even when [`HD` appears on a row](../../resources/master-banding-data-workbook.md#bander).

## Capture code and band fate ([field-capture-code](../../../packages/shared/fields.md#field-capture-code))

Read `Code IBP`, `Code BBL`, `Species Name` and `ALPHA Code` together.

**Row error** — The values indicate conflicting capture types or
band fates. Show the conflicting values together. Require the source
to identify one encounter type or band fate.

- `R` in `Code IBP` indicates a recapture, while `1` in `Code BBL` indicates
  a new banding. Neither code takes precedence.
- `N` in `Code IBP` indicates a new banding, while `BAND LOST` in
  `Species Name` together with `8` in `Code BBL` indicates a lost band.
  This conflict blocks the row even when `ALPHA Code` is blank.

**Row error** — `Code BBL` is `4` or `8` and `Code IBP`, `Species Name`
and `ALPHA Code` are all blank. The [workbook](../../resources/master-banding-data-workbook.md#master)
uses these numbers for destroyed and lost bands, while BirdNerd also
uses them for [recaptures](research-destroyed-bands.md#the-collision-that-makes-this-a-real-design-decision).
The source must distinguish a capture from a band fate before inventory matching.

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

### Condition fields on lost or destroyed bands

On a lost or destroyed band row, leave blank cells in the following
columns unset without warning.

- `Skull`, `Cloacal Protuberance`, `Brood Patch`, `Fat`, `Flight Feather Wear`
  and `Juv. Body Plumage`
- All seven [feather tracts](#feather-tract-codes) (`P covs`, `S covs`,
  `PP`, `SS`, `Tert`, `Rec`, `Body Plum`) and [`Non-Feath`](#non-feather-parts)
- `Wing` and `Body Mass`
- `Status` and `Disposition`
- [`Feather Pull`](#feather-pull-field-feather-pull)

**Row error** — Any nonblank value in these columns conflicts
with the reported band fate. This includes a score of `0`, a `Skull`
score of `8` and `U` in any Molt Limits & Plumage field. Even `U` records
that a bird was examined. Both `000` and `---` in `Status` describe a bird
and conflict with a band fate. Show each value alongside the fate.
Never clear the observations or reclassify the row automatically.

**Row error** — Also flag each value that is invalid for its column.
For example, `Skull` = `7` on a lost band triggers two errors. Report
the invalid score and the conflict with the band fate.

Apply the separate rules for [age](#age-and-aging-criteria-on-lost-or-destroyed-bands),
[sex](#sex-and-sexing-criteria-on-lost-or-destroyed-bands),
[Body Molt](#body-molt-on-lost-or-destroyed-bands) and
[Flight Feather Molt](#flight-feather-molt-on-lost-or-destroyed-bands).
Workbook formulas can populate these columns when no bird was examined.
Also check [WRP](#wrp-on-lost-or-destroyed-bands) and [Net](#net-field-net).
A valid [Capture Time](#capture-time-field-capture-time) is allowed.

### Missing capture code

For a bird capture with both `Code IBP` and `Code BBL` blank, never infer
a new banding, a recapture or a change in deployment status from the
Band number alone.

- **Warning** — [Inventory matching](#matching-an-existing-band) identifies
  a managed Band. Associate the Record with that Band and preserve the
  blank capture code. Report any inventory warnings separately.
- **Row error** — No Band matches the supplied number. Show the number
  and ask the operator to correct the spreadsheet or resolve the Band
  in Field Data → Inventory, then preview again. Otherwise, exclude the
  row. Never infer that the Band is foreign or offer to receive it for
  this row.
- **Row error** — The [band number is also blank](#missing-band-number).

### New bandings

When the row has no conflicting indicators, import each combination below
as a new banding. A blank in either code column requires no warning when
the other column identifies a new banding.

| Code IBP | Code BBL | BirdNerd capture code |
| --- | --- | --- |
| `N` | `1` | `1` |
| `N` | blank | `1` |
| blank | `1` | `1` |

### New banding with an unbanded release or mortality

**Row error** — For any of the three [new banding combinations](#new-bandings),
flag the row if either condition holds.

- `Status` is `000` or `---`.
- The normalized `Disposition` is `D` or `P` (death) or `R` (band removed
  and bird released bandless).

Show the capture codes, band number, Status and Disposition together.
Never infer death from `000` alone, split the row automatically, mark the Band as
destroyed or change its deployment status based on these indicators.

For example, `Code IBP` = `N`, `Code BBL` = `1`, `Status` = `300` and
`Disposition` = `R` block the row because the new banding implies
deployment while `R` records removal. Also show the independent
[release Status warning](#release-status-with-a-band-removed). The row
error applies regardless of Status.

[MAPS, printed pp. 39–40](../../resources/MAPSManual25.pdf#page=45)
records a death immediately after banding as an unbanded capture and a
separate destroyed band. The bird's `Disposition` describes the death.
The separate row uses `Code IBP` = `D` for the destroyed band. A recapture
mortality retains the band number on the encounter record and falls
outside this new-banding check.

## Band size and number ([field-band-size](../../../packages/shared/fields.md#field-band-size), [field-band-number](../../../packages/shared/fields.md#field-band-number))

Read both cells as text. Preserve the entire size code, including a leading
zero or letter suffix. For example, `0` and `0A` are distinct sizes.

Accept nine digits in `Band Number`, with an optional single hyphen after
the fourth digit. Check the original cell before matching against inventory.
Use all nine digits for comparison, including leading zeros. Display the
number with the hyphen.

**Row error** — Any other nonblank format blocks inventory matching.
Show the original value. Never discard other characters,
guess a missing zero or borrow digits from a preceding row. The
[MAPS paper convention](../../resources/MAPSManual25.pdf#page=46) of writing
only the last three digits relies on page context that the CSV lacks.

| Band Number | Preview result |
| --- | --- |
| `097212345` | Display `0972-12345` and compare using `097212345`. |
| `0972-12345` | Use the same nine digits as above. |
| `97212345` | **Row error** — The eight digits may reflect a lost leading zero. |
| `097-212345` | **Row error** — The hyphen follows the third digit. |
| `A097212345` | **Row error** — The letter is outside the supported format. Never strip it. |

### Missing band number

When `Band Number` is blank, apply the [capture code and band fate
rules](#capture-code-and-band-fate-field-capture-code) first. For example,
`BAND LOST` in `Species Name` can establish a lost band even when both
code columns are blank.

| Row classification | Preview result |
| --- | --- |
| Explicitly unbanded bird | Leave the number blank without a missing-number warning. |
| New banding, recapture, lost band or destroyed band | **Row error** — Supply the correct band number or exclude the row. |
| Bird capture with no capture code | **Row error** — Supply the missing number or identify the bird as unbanded in the source. Never infer an unbanded capture from blanks. |

### Band number on an unbanded bird

**Row error** — If a row explicitly identifies an unbanded bird
and `Band Number` is nonblank, show both values as a conflict. Neither
takes precedence, even if the number matches a Band in inventory.

### Matching an existing Band

After validating the CSV number, compare all nine digits against
[normalized Band numbers](../../../packages/banding/src/bandInventory.ts)
in the target Workspace. Include both active and inactive Bands.
Use the selected Band's ID and number for the
[managed selection](../../adr/0018-operational-event-catalog.md#inventory-and-band-selection).
If the only match is active, use it without a matching warning.

**Row error** — Two or more active Bands match the same normalized
number. Show the conflicting inventory entries and their Band IDs.
Resolve the [Band-Number Conflict](../../../CONTEXT.md#band-number-conflict)
in Field Data → Inventory by correcting or deactivating the incorrect
entry, then preview again. Otherwise, exclude the affected rows.
Preview cannot select among the competing IDs or offer to receive
another Band with that number.

**Warning** — Exactly one active Band and one or more inactive Bands
match. Use the active Band. Show the selected Band and identify each
inactive match in preview. Leave the inactive Bands unchanged. Compare
the CSV size only with the selected Band's size.

**Row error** — One or more inactive Bands match and no active Band
matches. Show the inactive entries. Verify the number in the source and
check Field Data → Inventory. If a Band was deactivated by mistake,
reactivate the correct entry there and preview again. Otherwise, correct
the source or exclude the row. Import cannot select an inactive Band,
reactivate it or offer a replacement through bulk receipt.

Check [size conflicts](#conflicting-band-sizes), [capture and band-fate
conflicts](#capture-and-band-fate-conflicts) and [competing new bandings](#competing-new-bandings)
independently. Apply the [missing inventory rules](#receiving-missing-managed-bands)
only when neither active nor inactive Bands match.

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
code before comparing sizes. Never clear the code automatically or
substitute the inventory size.

### Conflicting band sizes

**Row error** — Nonblank sizes for the same Band differ across CSV
rows or from the matched inventory entry. Show each size with its CSV
row number or inventory source. Neither inventory nor CSV row order
takes precedence. Preview cannot override a recorded size.

Verify the Band's size. Correct the spreadsheet or use **Correct** on
the Band in Field Data → Inventory, then preview again. Otherwise,
exclude the affected rows.

For example, sizes `0` and `0A` conflict even if one row uses `097212345`
and the other uses `0972-12345`. A blank adds no conflicting value.
Apply the [missing size rule](#missing-band-size) to that row.

### Existing Band with no recorded size

**Warning** — The CSV supplies a recognized size for an existing managed
Band whose inventory size is blank. Show the Band number and supplied
size. Import leaves the inventory size unset and stores no copy of the
size on the Banding Record. [Conflicting CSV sizes](#conflicting-band-sizes)
still block the affected rows.

For example, “Row 42, Band Size — the CSV reports `1B` for Band
`0972-12345`. Import will leave its inventory size blank. To record
`1B`, select **Correct** in Field Data → Inventory, then preview again.”

## Receiving missing managed Bands

When a Band number has no match in Workspace inventory, use the row's
capture type or band fate to determine the next step. Never infer whether a Band is
[managed or foreign](../../adr/0018-operational-event-catalog.md#inventory-and-band-selection)
from its absence in inventory.

### Eligibility for bulk receipt

| [Row classification](#capture-code-and-band-fate-field-capture-code) | Preview outcome when no Band matches |
| --- | --- |
| New banding | **Review required** — Eligible for bulk receipt. |
| Lost or destroyed band | **Review required** — Eligible for bulk receipt. |
| Recapture | **Row error** — [Resolve outside import](#recapture-with-no-inventory-match). |
| [Missing capture code](#missing-capture-code) with a Band number | **Row error** — Correct the source or resolve the Band in Inventory before retrying. |
| Explicitly unbanded bird | N/A. No Band to receive. |

**Receive all** applies only to eligible proposals. It cannot resolve a
recapture or a row with a missing capture code in the same preview, even
when another row proposes the same Band number.

### Recapture with no inventory match

**Row error** — Reject the recapture. Show the number and explain how
to resolve it in Field. Preview cannot receive a Band for this row or
classify it as foreign.

For example, “Row 42, Band Number — no inventory match for `0972-12345`.
Verify the number and sync the Workspace. If your Workspace manages this
Band and it is still missing, receive it in **Field Data → Inventory**,
then preview the CSV again. If the Band is foreign, exclude this row.
If the encounter is missing from **Field Data → Records**, enter it there
using **Foreign recapture**.”

Field stores a foreign number on the [individual Banding Record](../../../schemas/workspace/banding-record-created.v2.yaml).
Entering a foreign encounter creates no inventory entry for a later import
to match. Never receive a foreign Band into managed inventory.

### Approving bulk receipt

An [active Contributor or Admin](../../adr/0017-operational-workspace-authority.md)
can explicitly choose to receive the proposed Bands in bulk.

Show the number of distinct Bands proposed for receipt. Before choosing
**Receive all**, the operator can inspect each normalized Band number,
the [size](#missing-band-size) supplied by the CSV and the contributing
row numbers. Leave the choice unselected by default. A row that depends
on a proposed bulk receipt cannot proceed without that choice.

Include only rows that could create Records once the operator confirms
receipt. Rows blocked for other reasons, excluded rows and **Already
recorded** rows contribute neither a Band nor a size. Recalculate the
list after exclusions. For example, excluding the last row that needs a
Band removes its proposed receipt. [Recheck the plan](#rechecking-the-plan)
if inventory changes before approval.

Selecting **Receive all** changes only the preview. On [atomic approval](#concurrent-approvals),
append one [`band.received` Event](../../../schemas/workspace/band-received.v1.yaml)
per new managed Band with its number and recognized size when supplied.
All approved Records for that Band reference the same new Band ID.

The [v1 header](#required-header) has no Band Type column. Omit
`band_type` from each receipt without warning. Never infer the type
from the size or apply the [legacy importer's](../../../apps/field/src/utils/applyMasterImport.ts)
`Standard` default.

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

## Age ([field-age](../../../packages/shared/fields.md#field-age))

For bird captures, use `Age NUMBER` as the authoritative age code and
`Age` as a cross-check. When `Age` is blank, accept a recognized
`Age NUMBER` without an age warning.

**Row error** — A nonblank code in either column is unrecognized for
that column, even if the other code is valid. Require correction or
exclude the row. Never use the other cell to bypass the error.

For example, `9` paired with `U` is a row error. MAPS defines `9` as
“not attempted,” but v1 cannot preserve that distinction. Until the
[open question about `9`](../../../packages/shared/fields.md#field-age)
is resolved, do not convert it to `0`, `U` or blank.

**Row error** — Both codes are recognized but indicate different ages.
Show both interpretations and the abbreviation expected for `Age NUMBER`.
For example, `6` requires `ASY` when the abbreviation is supplied. If the
source says `6` / `SY`, verify the age and correct the spreadsheet before
import. If the bird was SY, the correct number is `5`.

When `Age NUMBER` is blank and `Age` contains a recognized abbreviation,
use the [age key](../../resources/master-banding-data-workbook.md#master)
to derive the age without a warning. Keep an unknown age distinct from
an unrecorded age.

| Age NUMBER | Age | Preview result |
| --- | --- | --- |
| `6` | blank | Use `6` (ASY) without an age warning. |
| blank | `ASY` | Use `6` without an age warning. |
| `0` | blank | Keep `U` (unknown) without an age warning. |
| `0` | `U` | Keep `U` (unknown) without an age warning. |
| blank | `U` | Keep `U` (unknown) without an age warning. |
| blank | blank | Leave age unset. **Warning** — A bird capture is missing age. |

The [workbook formula](../../resources/master-banding-data-workbook.md#age-and-how-aged)
can produce `U` from a blank number. Do not infer from `U` alone whether
the bander attempted to age the bird.

For adults aged more specifically than `AHY`, check for a recorded
[Molt Limits & Plumage observation](#adults-aged-more-specifically-than-ahy).

### Age and aging criteria on lost or destroyed bands

Once the [band's fate](#capture-code-and-band-fate-field-capture-code)
is established, leave age and both aging criteria unset without warning
when all five cells are blank or when they match this workbook pattern.

| Age NUMBER | Age | How Aged IBP | How Aged BBL | How Aged IBP 2 |
| --- | --- | --- | --- | --- |
| blank | `U` | blank | `NA` | blank |

The [workbook formulas](../../resources/master-banding-data-workbook.md#age-and-how-aged)
can supply `U` (unknown) and `NA` (not attempted) even when no bird was captured.

**Row error** — Any other combination of the five cells on a lost
or destroyed band conflicts with the reported fate. For example, a lost
band with age `6` / `ASY` and primary criterion `P` / `PL` may be a
misclassified capture. Show the fate and all five cells together. Never
discard the aging data or reclassify the row automatically.

## How Aged ([field-how-aged](../../../packages/shared/fields.md#field-how-aged))

For bird captures, use `How Aged IBP` as the authoritative primary
criterion when supplied. `How Aged BBL` is a cross-check on that same
criterion. If `How Aged BBL` is blank, accept a recognized `How Aged IBP`
code without warning. Keep `How Aged IBP 2` as the second criterion.

Accept the full [MAPS How Aged code set](../../resources/MAPSManual25.pdf#page=55)
in either IBP column. This includes `V` (age updated after photographic
review), even though the [workbook](../../resources/master-banding-data-workbook.md#age-and-how-aged)
has no BBL conversion for it.

For `How Aged BBL`, recognize all 26 codes in the
[workbook lookup table](../../resources/master-banding-data-workbook.md#age-and-how-aged),
including codes unavailable in Field's entry form. Recognition alone
does not establish an equivalent IBP criterion.

**Row error** — A nonblank code in `How Aged IBP`, `How Aged BBL` or
`How Aged IBP 2` is unrecognized for that column. Require correction
or exclude the row, even if the other codes are valid. For example,
if the primary pair is `S` / `SK` and the second criterion is `Z`,
report the error on `How Aged IBP 2`. Never drop the second criterion
to import the row.

**Row error** — [MAPS](../../resources/MAPSManual25.pdf#page=56) prohibits
`W` (wing length) and `T` (tail length) in both `How Aged IBP` and
`How Aged IBP 2`. Require correction or exclude the row, even when the
[workbook conversion](../../resources/master-banding-data-workbook.md#age-and-how-aged)
matches the supplied BBL code (`W` / `OT` or `T` / `TL`).

Preserve the distinction between juvenile body plumage (`J`) and other
plumage (`P`) in either position. The [workbook](../../resources/master-banding-data-workbook.md#age-and-how-aged)
translates both to `PL`. A primary pair of `J` / `PL` or `P` / `PL`
therefore agrees. The BBL code alone cannot distinguish them.
When either resolved criterion is `L` or `P`, check for a
[recorded feather observation](#molt-limit-or-plumage-cited-for-aging).
For `SY` aged by `L`, also check for a [second distinct criterion](#second-year-birds-aged-by-molt-limit).

**Row error** — Both primary codes are recognized but indicate
different criteria. Show both interpretations and the expected BBL
code when one exists. For example, if `S` (skull) is paired with `PL`
(plumage), show that `S` corresponds to `SK`.

### Missing primary IBP code

When `How Aged IBP` is blank and a recognized `How Aged BBL` code
identifies exactly one IBP criterion with the same meaning, use that
criterion without warning. For example, `SK` gives `S` (skull).
Never guess between [multiple possible source codes](../../resources/master-banding-data-workbook.md#age-and-how-aged).

For `NA`, apply the [missing criterion rules](#missing-aging-criteria).
For an ambiguous BBL criterion or one without an IBP equivalent, apply
the following rule according to the [storage used for new Records](tech-specifications.md#ibp-vs-bbl-storage-strategy).

| Storage for this criterion | Preview outcome |
| --- | --- |
| BBL | **Warning** — Keep the BBL code unchanged if Field can preserve its meaning. Otherwise report a **Row error**. |
| IBP | **Row error** — Require a source-supported IBP criterion or exclude the row. Never substitute a BBL code in an IBP field. |

For example, `PL` alone records plumage of unspecified type. With BBL
storage keep `PL` and warn. After the move to IBP, the source must
distinguish `J` from `P`. Never infer `W` from `OT` or invent an IBP
equivalent for `AM` (auxiliary marker).

### Secondary criterion without a primary

**Row error** — `How Aged IBP 2` contains a recognized criterion
but neither primary column supplies one. This includes a blank
`How Aged IBP` paired with a blank or `NA` in `How Aged BBL`.
[MAPS](../../resources/MAPSManual25.pdf#page=55) places a single criterion
in the first position.

Correct the position or supply the missing primary criterion in the
spreadsheet. Never reorder criteria automatically.

### Duplicate aging criteria

**Warning** — The resolved primary criterion and `How Aged IBP 2`
identify the same criterion. Preserve both entries in order and count
them as one distinct criterion for validation.

For example, `S` and `SK` in the two primary columns describe one skull
assessment. A second `S` in `How Aged IBP 2` triggers the warning. The same
rule applies when the primary `S` comes from `SK` alone.

### Unknown age with recorded criteria

When age is `U` (unknown), keep any valid aging criteria in their
recorded order. An [inconclusive aging attempt](../../resources/MAPSManual25.pdf#page=48)
can still have a recorded criterion. For example, keep age `U` and
primary criterion `O` (Other) for `0` / `U` with `O` / `OT`. The
combination alone requires no warning.

### Other aging criterion without a note

**Warning** — Either resolved aging criterion is `O` (Other) and
[`Note`](#note-field-notes) is blank after trimming. Keep the criterion
and flag the missing explanation, even when age is unknown.
[MAPS, printed p. 50](../../resources/MAPSManual25.pdf#page=56)
requires a note explaining how the bird was aged.

### Missing aging criteria

**Warning** — A bird capture has a known age but no recorded aging
criterion. [MAPS](../../resources/MAPSManual25.pdf#page=55) requires at
least one criterion for a known age. Keep the age, leave both criteria
unset and report the missing criterion.

When both IBP criteria are blank, treat `NA` in `How Aged BBL` as a
missing criterion. The [workbook formula](../../resources/master-banding-data-workbook.md#age-and-how-aged)
can generate `NA` from a blank primary criterion, so it does not establish
whether the bander attempted to age the bird.

| Age NUMBER | Age | Preview result |
| --- | --- | --- |
| blank | `U` | Keep age `U` and leave both aging criteria unset without warning. |
| `2` | `HY` | **Warning** — Keep age `2` and leave both aging criteria unset. |

## WRP ([field-wrp](../../../packages/shared/fields.md#field-wrp))

For bird captures, accept and preserve all 122 codes in the
[`master-import` WRP mapping](../../../packages/shared/field-mappings.csv).
A code missing from [Field's selection list](../../../packages/shared/src/bandingCodes.ts)
requires no warning on that basis alone. For example, keep `DCA` and
`UCU` as recorded in the [station CSVs](../../resources/master-banding-data-workbook.md#wrp).

Accept the compact spelling or a single hyphen between an adjunct
prefix (`H`, `A` or `M`) and the three-character core, as in
[MAPS, printed pp. 46–47](../../resources/MAPSManual25.pdf#page=52).
Remove that hyphen before lookup. Keep the recognized compact code
without a warning for the spelling. For example, `H-FCF` and `HFCF`
both yield `HFCF`.

**Row error** — A nonblank `WRP` code is unrecognized after this
normalization. Examples include `HF-CF` (misplaced hyphen), `H--FCF`
(extra hyphen) and `H-DCB` (unrecognized combination). Require correction
or exclude the row. This includes `OT` (Other), which Field offers for
entry but the master-import mapping omits. Never substitute a blank
or an unknown code such as `UUU`.

Leave a blank `WRP` unset without a warning. [MAPS, printed pp. 45–46](../../resources/MAPSManual25.pdf#page=51)
makes WRP optional and describes how it differs from calendar age.
Never infer WRP from age or age from WRP. If a capture has a WRP code
but both age columns are blank, the [missing age warning](#age-field-age)
still applies.

### WRP and calendar age

Preserve `FCF` without warning when the prefix is absent. [MAPS, printed
p. 46](../../resources/MAPSManual25.pdf#page=52) requests an `H` or `A`
prefix for known FCFs during the MAPS season. Import accepts the
[unprefixed code](../../resources/master-banding-data-workbook.md#wrp)
year-round. For example, keep `FCF` with age `2` (HY) without adding `H`.

**Warning** — The [resolved age](#age-field-age) contradicts the WRP
prefix. Show the conflict and keep both observations. If the age columns
disagree, recheck the pairing after the [age error](#age-field-age) is corrected.

| Normalized WRP | Prefix meaning | Resolved ages that trigger the warning |
| --- | --- | --- |
| `HFCF` | Hatch year | `1` (AHY), `5` (SY), `6` (ASY), `7` (TY), `8` (ATY) |
| `AFCF` | After hatch year | `2` (HY), `4` (L) |

Only these pairings trigger this warning. [MAPS, printed p. 46](../../resources/MAPSManual25.pdf#page=52)
describes the prefixes during the MAPS season. Apply the same check
outside that season, as in the [December 2024 captures](../../resources/master-banding-data-workbook.md#wrp).

### WRP without supporting observations

**Warning** — A capture has a recognized `WRP` code but all ten of
the following observations are unset after resolving the row.

- [Body Molt](#body-molt-field-body-molt)
- [Flight Feather Molt](#flight-feather-molt-field-flight-feather-molt)
- [Juvenile Body Plumage](#juvenile-body-plumage-field-juvenile-body-plumage)
- The seven [feather tract fields](#feather-tract-codes)

[MAPS, printed p. 49](../../resources/MAPSManual25.pdf#page=55) requires
support for the WRP determination. Check only whether an observation
was recorded. A score of `0`, Flight Feather Molt `N` or a feather tract
code of `U` counts. A BBL flag alone or `Non-Feath` alone does not.
Preserve WRP and leave missing observations unset.

### WRP on lost or destroyed bands

Leave a blank `WRP` unset without warning on a [lost or destroyed band](#capture-code-and-band-fate-field-capture-code).

**Row error** — Any nonblank `WRP` conflicts with the reported
band fate, even an explicit unknown such as `UUU`. Show the original
value alongside the fate. Never clear WRP or reclassify the row automatically.
If the code is also unrecognized, report the row error as well.

## Sex ([field-sex](../../../packages/shared/fields.md#field-sex))

For bird captures, keep the letter code or convert its [MAPS numeric
equivalent](../../resources/MAPSManual25.pdf#page=57) to the same letter
without warning. This includes [the station's `X` values](../../resources/master-banding-data-workbook.md#sex-and-how-sexed)
even though Field's selector omits that code.

| Sex in CSV | Import as | Meaning |
| --- | --- | --- |
| `M` or `4` | `M` | Male |
| `F` or `5` | `F` | Female |
| `U` or `0` | `U` | Attempted but indeterminable |
| `X` or `9` | `X` | Not attempted |

**Row error** — Any other nonblank `Sex` value requires correction or
exclusion of the row.

**Warning** — A bird capture has a blank `Sex`. Leave it unset and
preserve any valid [sexing criteria](#how-sexed-field-how-sexed) in
their recorded order. Never infer sex from a criterion. For example,
keep `C` (cloacal protuberance) without filling in `M`. This combination
triggers only the missing-Sex warning. Other validation rules still apply.

### Sex and sexing criteria on lost or destroyed bands

Once the [band's fate](#capture-code-and-band-fate-field-capture-code)
is established, leave sex and both sexing criteria unset without warning
when all four cells are blank or when they match this [workbook pattern](../../resources/master-banding-data-workbook.md#sex-and-how-sexed).

| Sex | How Sexed IBP | How Sexed BBL | How Sexed IBP 2 |
| --- | --- | --- | --- |
| blank | blank | `NA` | blank |

**Row error** — Any other combination may indicate a misclassified
capture. Show the reported fate and all four cells together. Never discard the
sexing data or reclassify the row automatically.

## How Sexed ([field-how-sexed](../../../packages/shared/fields.md#field-how-sexed))

For bird captures, use `How Sexed IBP` as the authoritative primary
criterion when supplied. Use `How Sexed BBL` to cross-check that same
criterion. If the BBL cell is blank, keep a valid primary IBP criterion
without warning, as in the [June captures](../../resources/master-banding-data-workbook.md#sex-and-how-sexed).
Keep `How Sexed IBP 2` as the secondary criterion.

Accept the nine [MAPS How Sexed codes](../../resources/MAPSManual25.pdf#page=57)
in both `How Sexed IBP` and `How Sexed IBP 2`. The [field mappings](../../../packages/shared/field-mappings.csv)
include `J` (juvenile plumage) even though the [workbook formula](../../resources/master-banding-data-workbook.md#sex-and-how-sexed)
has no BBL conversion for it.

**Row error** — Any other nonblank code in either IBP column requires
correction or exclusion of the row. Identify the offending column and
value. Never discard an invalid second criterion to import the first.

MAPS explicitly excludes `S` (skull), `L` (molt limit), `M` (molt) and
`F` (feather wear). The workbook's conversion of `F` to `FF` does not
make `F` valid. Likewise, `U` is a valid [Sex](#sex-field-sex) code
but is invalid in either IBP criterion column.

### How Sexed BBL

Accept the 11 codes in the [`master-import` mapping](../../../packages/shared/field-mappings.csv)
for `How Sexed BBL`. Preserve `CC` as recorded. Its [meaning remains
unresolved](../../../packages/shared/fields.md#field-how-sexed), so do not
translate it to `CL` or infer an IBP criterion from it.

**Row error** — Report `BO`, `DN`, `FF`, `FS`, `IC`, `LL` and `RC` as
unsupported How Sexed BBL codes. The [workbook lookup table](../../resources/master-banding-data-workbook.md#sex-and-how-sexed)
includes these seven codes, but v1 rejects the row even if both IBP
criteria are valid. Require correction or exclusion. Never drop or
substitute the unsupported code to import the row.

**Row error** — Report any other nonblank value outside the 11 mapped
codes as unrecognized, including [`FALSE` from the workbook formula](../../resources/master-banding-data-workbook.md#sex-and-how-sexed).
Require correction or exclusion. Never clear the value automatically.
For example, when `How Sexed IBP` is `U` and `How Sexed BBL` is `FALSE`,
flag both cells on the same row.

### Blank How Sexed IBP

When `How Sexed IBP` is blank and a supported `How Sexed BBL` code
identifies exactly one equivalent IBP criterion, use that criterion
without warning. Examples include `BP` → `B` (brood patch), `EY` → `E`
(eye color) and `WL` → `W` (wing length).

Keep [`CC` unchanged](#how-sexed-bbl). For `NA` or a blank BBL cell,
apply the [missing sexing criteria rules](#missing-sexing-criteria).

For any other supported BBL code with multiple possible IBP equivalents
or none, apply the [same storage rule as How Aged](#missing-primary-ibp-code).
For example, `PL` alone cannot establish whether the bander used juvenile
plumage (`J`) or other plumage (`P`). With BBL storage, keep `PL` and
warn. After the move to IBP, report a **Row error**.

### Missing sexing criteria

When `How Sexed IBP` is blank and `How Sexed BBL` is blank or `NA`,
leave the primary criterion unset. The [workbook formula](../../resources/master-banding-data-workbook.md#sex-and-how-sexed)
can generate `NA` from a blank IBP cell. Preserve [Sex](#sex-field-sex)
independently. For example, keep `U` even when the BBL cell says `NA`.

If `How Sexed IBP 2` is also blank, leave both criteria unset. Missing
criteria alone do not block import. For bird captures, use the
[normalized Sex](#sex-field-sex) to determine the preview outcome.

| Sex | Preview outcome when both criteria are missing |
| --- | --- |
| `M` or `F` | **Warning** — Keep the recorded sex and report the missing sexing criterion. |
| `U` or `X` | Keep the code without a missing-criterion warning. |
| Blank | Report only the missing-Sex warning. |

### Other sexing criterion without a note

**Warning** — Either resolved sexing criterion is `O` (Other) and
`Note` is empty or contains only whitespace. Keep the criterion and
flag the missing explanation. [MAPS, printed p. 51](../../resources/MAPSManual25.pdf#page=57)
requires an explanatory note. Import checks only that text is present.

### Sex conflicts with a sexing criterion

[MAPS, printed p. 51](../../resources/MAPSManual25.pdf#page=57) associates
cloacal protuberance with adult males and brood patch with adult females.

**Warning** — Flag the following conflicts when the criterion appears
in either position. Apply this check after resolving the criteria.

| Normalized Sex | Conflicting criterion |
| --- | --- |
| `F` | `C` (cloacal protuberance) |
| `M` | `B` (brood patch) |

Show the conflict and preserve both the recorded sex and the criteria.
Never change either automatically.

### Unknown sex with recorded criteria

When [Sex](#sex-field-sex) resolves to `U` (attempted but indeterminable),
keep `U` and any valid sexing criteria in their recorded order. The
combination alone requires no warning. For example, keep `U` and the
primary criterion `C` for the [captures with `C` / `CL`](../../resources/master-banding-data-workbook.md#sex-and-how-sexed).

### Recorded criteria when sex determination was not attempted

**Row error** — [Sex](#sex-field-sex) resolves to `X` (source
`X` or `9`) and the row includes a primary or secondary sexing criterion.
Show all four source cells. Never change `X` to `U` or discard a criterion
automatically.

With both IBP cells blank, a blank or `NA` in `How Sexed BBL` counts as
[missing criteria](#missing-sexing-criteria). Keep `X` without warning
in that case.

### Secondary sexing criterion without a primary

**Row error** — `How Sexed IBP 2` contains a valid criterion,
`How Sexed IBP` is blank and `How Sexed BBL` is blank or `NA`.
Supply the missing primary criterion or correct the position in the spreadsheet.
Never reorder the criteria automatically.

### Duplicate sexing criteria

**Warning** — The resolved primary criterion and `How Sexed IBP 2`
identify the same criterion. Preserve both entries in order and count
them as one distinct criterion for validation.

For example, `C` and `CL` in the primary columns describe one assessment.
A second `C` in `How Sexed IBP 2` triggers the warning.

### Conflicting primary sexing criteria

**Row error** — Both primary codes are recognized but indicate
different criteria. Show both meanings and the expected BBL code
when one exists.

For example, `C` (cloacal protuberance) corresponds to [`CL` in the
workbook](../../resources/master-banding-data-workbook.md#sex-and-how-sexed).
If `How Sexed BBL` contains `PL` (plumage) instead, flag the mismatch.

## Skull ([field-skull](../../../packages/shared/fields.md#field-skull))

Accept only the single-digit [MAPS Skull scores](../../resources/MAPSManual25.pdf#page=58)
`0` through `6` and `8`. Preserve `0` (no pneumatization) and `8` (examined
but indeterminable) as distinct observations.

**Row error** — Any other nonblank value, including `7` or a MAPS letter
code, requires correction or exclusion. V1 does not convert letters to
scores. For example, the operator must correct `N` to `0` if they confirm
that the bander observed no pneumatization.

### Missing Skull

Leave a blank `Skull` unset. On a bird capture, issue a **Warning** only
if either resolved [How Aged](#how-aged-field-how-aged) criterion is
skull (IBP `S`, BBL `SK`). Keep the recorded age and criteria. The operator
may approve the row without supplying a score.

### Indeterminable Skull cited for aging

**Warning** — A bird capture has a known [age](#age-field-age), either
resolved [How Aged](#how-aged-field-how-aged) criterion is skull (IBP
`S`, BBL `SK`), and `Skull` is `8`. Keep the age, both criteria and the
score. The bander could not determine the extent of pneumatization.

With [unknown age](#unknown-age-with-recorded-criteria) (`U`), the same
combination can describe an inconclusive aging attempt. Keep it without
warning. A score of `8` alone never triggers this warning.

## Cloacal Protuberance ([field-cloacal-protuberance](../../../packages/shared/fields.md#field-cloacal-protuberance))

Accept only the single-digit [MAPS scores](../../resources/MAPSManual25.pdf#page=59)
`0` through `3`. Preserve `0` (no enlargement).

**Row error** — Any other nonblank value requires correction or exclusion.
This includes the MAPS letter codes `N`, `S`, `M` and `L`. V1 does not
convert them to numeric scores.

### Missing Cloacal Protuberance

Leave a blank `Cloacal Protuberance` unset. On a bird capture, issue a
**Warning** for the missing score only if a resolved [How Aged](#how-aged-field-how-aged)
or [How Sexed](#how-sexed-field-how-sexed) criterion cites CP (IBP `C`,
BBL `CL`) in either position. Keep the recorded age, sex and criteria.

### CP score of zero cited for aging or sexing

**Warning** — When `Cloacal Protuberance` is `0`, ask the operator to
verify the evidence for each determination that meets the conditions
below. Check both criterion positions after resolving the codes.

| CP cited as a criterion (IBP `C`, BBL `CL`) | Warn when |
| --- | --- |
| How Aged | The resolved age is known. |
| How Sexed | The resolved sex is `M` or `F`. |

Evaluate age and sex independently. An unknown result (`U`) can reflect
an inconclusive attempt and needs no warning for that determination.
Preserve the score, age, sex and criteria.

[MAPS, printed p. 67](../../resources/MAPSManual25.pdf#page=73) cautions
that absence of a CP alone is inconclusive. For some species, the
[angle of the cloaca](../../resources/MAPSManual25.pdf#page=60) may also
help a bander determine sex.

### Female with a positive CP score

**Warning** — [Sex](#sex-field-sex) resolves to `F` and the CP score is
`1`, `2` or `3`, unless the [resolved species](#species-identification-field-species)
is Wrentit (`WREN`). Preserve both observations.

[MAPS, printed pp. 53–54](../../resources/MAPSManual25.pdf#page=59)
describes CP development in female Wrentits. The exception applies only
to the score. If the bander cites CP to determine sex, apply the
[sexing criterion check](#sex-conflicts-with-a-sexing-criterion) separately.

### Positive CP score in a young bird

**Warning** — The [resolved age](#age-field-age) is `HY` (Hatching Year)
or `L` (Local) and the CP score is `1`, `2` or `3`. Apply this check even
when CP was not cited for aging or sexing. [MAPS, printed p. 54](../../resources/MAPSManual25.pdf#page=60)
states that immature birds do not develop a CP. Preserve both the age
and the score.

### CP score of one cited for aging or sexing a thrush

**Warning** — The [resolved species](#species-identification-field-species)
belongs to *Catharus*, *Hylocichla*, *Turdus* or *Ixoreus*, the CP score
is `1`, and either resolved aging or sexing criterion cites CP (IBP `C`,
BBL `CL`). Check both primary and secondary criteria.

Explain that [MAPS, printed pp. 53–54](../../resources/MAPSManual25.pdf#page=59)
prohibits using CP `1` to age or sex birds in these genera. Preserve the
score, age, sex and criteria. A score of `1` without a CP criterion does
not trigger this warning.

## Brood Patch ([field-brood-patch](../../../packages/shared/fields.md#field-brood-patch))

Accept only the single-digit [MAPS scores](../../resources/MAPSManual25.pdf#page=61)
`0` through `5`. Preserve `0` (examined, no brood patch). Score `5` means
molting, with new pinfeathers emerging.

**Row error** — Any other nonblank value requires correction or exclusion.
This includes the MAPS letter codes `N`, `S`, `V`, `H`, `W` and `M`. V1
does not convert them to numeric scores.

### Missing Brood Patch

Leave a blank `Brood Patch` unset. On a bird capture, issue a **Warning**
for the missing score only if a resolved [How Aged](#how-aged-field-how-aged)
or [How Sexed](#how-sexed-field-how-sexed) criterion cites brood patch
(IBP `B`, BBL `BP`) in either position. Keep the recorded age, sex and criteria.

### BP score of zero cited for aging or sexing

**Warning** — When `Brood Patch` is `0`, ask the operator to verify the
evidence for each determination below. Check both primary and secondary
criteria after resolving the codes.

| Brood patch cited as a criterion (IBP `B`, BBL `BP`) | Warn when |
| --- | --- |
| How Aged | The resolved age is known. |
| How Sexed | The resolved sex is `M` or `F`. |

Evaluate age and sex independently. An unknown result (`U`) needs no
warning for that determination. Preserve the score, age, sex and criteria.
[MAPS, printed p. 67](../../resources/MAPSManual25.pdf#page=73) cautions
that absence of a brood patch alone is inconclusive.

### Male with a full brood patch

**Warning** — [Sex](#sex-field-sex) resolves to `M` and the BP score is
`3`, unless the [resolved species](#species-identification-field-species)
is a cuckoo, kingfisher, woodpecker, Clark's Nutcracker (`CLNU`) or
Wrentit (`WREN`). [MAPS, printed p. 66](../../resources/MAPSManual25.pdf#page=72)
identifies these exceptions because males can develop full brood patches.
Preserve both observations.

Score `4` describes a [regressing brood patch](../../resources/MAPSManual25.pdf#page=61)
and does not trigger this warning. Apply the [sexing criterion check](#sex-conflicts-with-a-sexing-criterion)
separately if the bander cites brood patch to determine sex.

### Positive BP score in a young bird

**Warning** — The [resolved age](#age-field-age) is `HY` (Hatching Year)
or `L` (Local) and the BP score is `1` through `5`. Apply this check even
when BP was not cited for aging or sexing. Preserve both observations.

[MAPS, printed p. 50](../../resources/MAPSManual25.pdf#page=56) states
that hatching-year birds do not develop brood patches. Naturally bare
skin in juveniles can [resemble a brood patch scored `1` or `4`](../../resources/MAPSManual25.pdf#page=60).

## Fat ([field-fat](../../../packages/shared/fields.md#field-fat))

Accept only the single-digit [MAPS scores](../../resources/MAPSManual25.pdf#page=62)
`0` through `7`. Preserve `0` (no visible fat). Leave a blank unset without
warning. On a bird capture, no other field changes how the score is
interpreted. For [lost or destroyed bands](#condition-fields-on-lost-or-destroyed-bands),
any recorded score is a row error.

**Row error** — Any other nonblank value requires correction or exclusion.
This includes the MAPS letter codes `N`, `T`, `L`, `H`, `F`, `B`, `G` and
`V`. V1 does not convert them to numeric scores.

## Body Molt ([field-body-molt](../../../packages/shared/fields.md#field-body-molt))

In `Body Molt IBP`, accept only the single-digit [MAPS scores](../../resources/MAPSManual25.pdf#page=63)
`0` through `4`. Preserve the score exactly, including `0` (no body molt).
For example, `1` means trace even though Field currently labels it “Light molt”.

**Row error** — Any other nonblank `Body Molt IBP` value requires correction
or exclusion. This includes the MAPS letter equivalents `N`, `T`, `L`, `M`
and `H`.

Accept `Y`, `N` or blank in `Body Molt BBL`.

**Row error** — Any other nonblank `Body Molt BBL` value requires correction
or exclusion, even when the IBP score is valid.

On any row, leave Body Molt unset without warning when `Body Molt IBP`
is blank and `Body Molt BBL` is blank or `N`.
The [station workbook formula](../../resources/master-banding-data-workbook.md#body-molt)
can produce `N` from a blank cell. Never infer a score of `0` from `N` alone.

### Body Molt on lost or destroyed bands

**Row error** — A nonblank IBP cell or a BBL value other than
blank or `N` conflicts with the band fate.
Even an explicit IBP `0` records an examination. Show both cells alongside
the fate.
Also report a **Row error** for each invalid code.

### Body Molt on captures

Keep a valid IBP score without warning when BBL agrees (`0/N` or `1–4/Y`)
or is blank.

**Row error** — `Body Molt IBP` is blank and `Body Molt BBL` is `Y`.
The flag indicates active molt but gives no intensity. Never infer a score.
If the flag is correct, supply the missing score (`1–4`) in the source.

**Row error** — The two codes disagree (`0` with `Y`, or `1–4`
with `N`). Show both values and the BBL flag expected for the IBP
score (`N` for `0`, `Y` for `1–4`). Never overwrite either value.

## Flight Feather Molt ([field-flight-feather-molt](../../../packages/shared/fields.md#field-flight-feather-molt))

In `FF Molt IBP`, accept only the [MAPS letter codes](../../resources/MAPSManual25.pdf#page=64)
`N`, `A`, `S` and `J`. Preserve `N` (no flight feather molt) separately
from a blank.

**Row error** — Any other nonblank `FF Molt IBP` value requires correction
or exclusion. This includes the MAPS numeric equivalents `0–3`. Never
convert `0` to `N` automatically.

Accept `Y`, `N` or blank in `FF Molt BBL`. Also accept `NA` only when
`FF Molt IBP` is blank. The [station workbook formula](../../resources/master-banding-data-workbook.md#flight-feather-molt)
can generate `NA` from a blank IBP cell.

**Row error** — Flag `NA` paired with any nonblank `FF Molt IBP` value
and any other unsupported BBL value, including `FALSE`. For `0/FALSE`,
report both invalid cells. Require correction or exclusion.

On any row, leave Flight Feather Molt unset without warning when
`FF Molt IBP` is blank and `FF Molt BBL` is blank or `NA`.

### Flight Feather Molt on lost or destroyed bands

**Row error** — A nonblank IBP cell or a BBL value other than
blank or `NA` conflicts with the band fate. This includes an explicit
`N` in either cell. Show both cells alongside the fate. Also report a
**Row error** for each invalid code.

### Flight Feather Molt on captures

When `FF Molt BBL` is blank or agrees (`N/N`, `A/Y`, `S/Y` or `J/Y`),
keep the valid IBP category. The pair itself needs no warning.

**Warning** — `FF Molt IBP` is blank and `FF Molt BBL`
is `N`. Show both cells and leave Flight Feather Molt unset. Do not infer
an IBP code from the BBL flag.

**Row error** — `FF Molt IBP` is blank and
`FF Molt BBL` is `Y`. The flag cannot distinguish `A`, `S` and `J`.
If the flag is correct, supply the missing category in the source.
Never infer the category.

**Row error** — The two codes disagree (`N/Y`, `A/N`, `S/N` or `J/N`).
Show both values and the BBL flag expected for the IBP category
(`N` for `N`, `Y` for `A`, `S` or `J`). Never overwrite either value.

### Flight feather molt without a note

**Warning** — After resolving the capture's Flight Feather Molt category,
warn if it is `A` or `S` and `Note` is blank. Keep the category.
[MAPS, printed p. 58](../../resources/MAPSManual25.pdf#page=64) asks
banders to note whether molt involves primaries, secondaries or both.
Check only for a missing note. Do not interpret the text of a supplied
note. This warning excludes `J` because it records initial feather growth.

### Molt cited for aging

**Warning** — On a capture, either resolved [How Aged](#how-aged-field-how-aged)
criterion cites molt (`M`) but neither of the following observations
supports it after resolving both molt fields.

- [Body Molt](#body-molt-field-body-molt) is `1–4`.
- Flight Feather Molt is `S` (symmetric).

Either observation alone is sufficient for this check.
[MAPS, printed p. 50](../../resources/MAPSManual25.pdf#page=56) describes
pinfeathers and symmetric flight feather loss as signs of active molt.
Keep the age, both criteria and the recorded molt observations.

### Age and molt patterns

**Warning** — After resolving [Age](#age-field-age) and Flight Feather
Molt, flag `J` with an adult age (`1/AHY`, `5/SY`, `6/ASY`, `7/TY` or
`8/ATY`). [MAPS, printed p. 58](../../resources/MAPSManual25.pdf#page=64)
reserves `J` for fledglings growing their first flight feathers. Keep
both the age and the molt category.

Neither combination below triggers a warning on its own.

- Hatch year (`HY`) with symmetric flight feather molt (`S`).
- Adult (`AHY`, `SY`, `ASY`, `TY` or `ATY`) with heavy body molt (`4`)
  but no symmetric flight feather molt.

The [MAPS aging guidelines, printed p. 66](../../resources/MAPSManual25.pdf#page=72)
depend on species and molt strategy. The [June captures](../../resources/master-banding-data-workbook.md#flight-feather-molt)
illustrate both patterns. Apply the [aging criterion check](#molt-cited-for-aging)
independently.

## Flight Feather Wear ([field-flight-feather-wear](../../../packages/shared/fields.md#field-flight-feather-wear))

Accept only the single-digit [MAPS scores](../../resources/MAPSManual25.pdf#page=65)
`0` through `5`. Preserve `0` (no wear). Leave a blank unset without
warning by default. On [lost or destroyed bands](#condition-fields-on-lost-or-destroyed-bands),
any recorded score is a row error.

**Row error** — Any other nonblank value requires correction or exclusion.
This includes the MAPS letter codes `N`, `S`, `L`, `M`, `H` and `X`.
V1 does not convert them to numeric scores.

### Flight feather wear cited for aging

**Warning** — On a capture, either resolved [How Aged](#how-aged-field-how-aged)
criterion cites feather wear (`F`) but `Flight Feather Wear` is blank.
Keep the age and both criteria. Leave the score unset.

Any valid score, including `0`, satisfies this check. MAPS defines
[`F` as the degree of wear](../../resources/MAPSManual25.pdf#page=56)
and explains how [fresh flight feathers](../../resources/MAPSManual25.pdf#page=64)
can help determine age.

### Age and flight feather wear

Do not warn solely because a hatch-year bird (`HY`) has a wear score of
`3` or higher. [MAPS, printed p. 66](../../resources/MAPSManual25.pdf#page=72)
describes this as a general indicator of adulthood during the breeding
season. The [station CSVs](../../resources/master-banding-data-workbook.md#flight-feather-wear)
also include captures later in the year.

## Juvenile Body Plumage ([field-juvenile-body-plumage](../../../packages/shared/fields.md#field-juvenile-body-plumage))

In `Juv. Body Plumage`, accept only the single-digit [MAPS scores](../../resources/MAPSManual25.pdf#page=66)
`0` through `3`. Preserve `0` (no juvenile body plumage remaining).
Leave a blank unset without warning by default. On
[lost or destroyed bands](#condition-fields-on-lost-or-destroyed-bands),
any recorded score is a row error.

**Row error** — Any other nonblank value requires correction or exclusion.
This includes the MAPS letter codes `N`, `L`, `G` and `F` and the
[`J` found in both station CSVs](../../resources/master-banding-data-workbook.md#juvenile-body-plumage).
Do not infer a score from `J` or from the bird's age.

### Juvenile plumage cited for aging

**Warning** — On a capture, either resolved [How Aged](#how-aged-field-how-aged)
criterion cites juvenile plumage (`J`) but `Juv. Body Plumage` is blank
or `0`. [MAPS, printed p. 49](../../resources/MAPSManual25.pdf#page=55)
requires a positive score (`1`, `2` or `3`) for this criterion. Preserve
the age, both criteria and the score as recorded. Leave a blank unset.

### Juvenile body plumage in adults

**Warning** — The resolved [age](#age-field-age) is `AHY`, `SY`, `ASY`,
`TY` or `ATY` and `Juv. Body Plumage` is `1`, `2` or `3`. Preserve both
observations. [MAPS, printed p. 60](../../resources/MAPSManual25.pdf#page=66)
scores adult birds as `0` even when they retain juvenile wing coverts
or flight feathers.

### Partial juvenile plumage and body molt

**Warning** — On a capture, `Juv. Body Plumage` is `1` or `2` but the
resolved [Body Molt](#body-molt-field-body-molt) score is blank or `0`.
[MAPS, printed p. 60](../../resources/MAPSManual25.pdf#page=66) states
that birds in partial juvenile plumage must be in molt. Preserve both
observations. Leave a missing Body Molt score unset.

## Molt Limits & Plumage ([field-molt-limits-primary-coverts](../../../packages/shared/fields.md#field-molt-limits-primary-coverts), [field-molt-limits-secondary-coverts](../../../packages/shared/fields.md#field-molt-limits-secondary-coverts), [field-molt-limits-primaries](../../../packages/shared/fields.md#field-molt-limits-primaries), [field-molt-limits-secondaries](../../../packages/shared/fields.md#field-molt-limits-secondaries), [field-molt-limits-tertials](../../../packages/shared/fields.md#field-molt-limits-tertials), [field-molt-limits-rectrices](../../../packages/shared/fields.md#field-molt-limits-rectrices), [field-molt-limits-body-plumage](../../../packages/shared/fields.md#field-molt-limits-body-plumage), [field-molt-limits-non-feather](../../../packages/shared/fields.md#field-molt-limits-non-feather))

On [lost or destroyed bands](#condition-fields-on-lost-or-destroyed-bands),
any entry in these eight columns is a row error. Also report a row
error for each invalid code.

### Feather tract codes

For each of `P covs`, `S covs`, `PP`, `SS`, `Tert`, `Rec` and `Body Plum`,
accept one [MAPS code](../../resources/MAPSManual25.pdf#page=66) from
`J`, `L`, `F`, `B`, `R`, `M`, `A`, `N`, `X` or `U`. Preserve the code
in the corresponding tract. Leave a blank (unexamined) unset. Preserve
`U` (examined but uncertain) as an observation.

[`R` (Retained)](../../resources/MAPSManual25.pdf#page=67) means juvenile
and basic feathers occur together in the same tract.
[`M` (Mixed)](../../resources/MAPSManual25.pdf#page=68) means multiple
generations of basic feathers occur in the same tract. Preserve both
codes without a species-based warning. MAPS describes typical use in
woodpeckers, and other species can also show these patterns.

On a capture, accept `A` (alternate) in [`Tert`](../../../packages/shared/fields.md#field-molt-limits-tertials)
without warning. Keep the observation in `Tert` independently of `Body Plum`.

**Row error** — Flag any nonblank value outside the ten accepted codes
for correction or exclusion. [MAPS, printed p. 92](../../resources/MAPSManual25.pdf#page=98)
specifies one character per tract. Do not split `JF`, strip the question
mark from `L?` or interpret `P` as a tract code. All three occur in the
[station CSVs](../../resources/master-banding-data-workbook.md#molt-limits-and-plumage).

### Auxiliary preformative feathers

Accept `X` (auxiliary preformative) in any of the seven feather fields
for any species, even though the [2026 summary](../../resources/research-banding-codes-reconciliation.md#4-molt-limits--plumage)
omits it. Species and feather tract alone trigger no warning.

**Warning** — On a capture, at least one feather field contains `X` and
the resolved [age](#age-field-age) is `AHY`, `SY`, `ASY`, `TY` or `ATY`.
[MAPS, printed p. 62](../../resources/MAPSManual25.pdf#page=68) describes
`X` for hatch-year birds. Preserve the age and every recorded tract code.

### Secondary coverts

Copy the accepted `S covs` code unchanged into `molt_limits_s_covs`.
[MAPS, printed p. 60](../../resources/MAPSManual25.pdf#page=66) includes
the alula in this group. The [master sheet](../../resources/master-banding-data-workbook.md#molt-limits-and-plumage)
has no separate alula column. Leave `molt_limits_alula` unset even when
`S covs` is populated.

### Non-feather parts

In `Non-Feath`, preserve `J` (juvenile characteristics), `N` (non-juvenile
characteristics) or `U` (examined but uncertain). Leave a blank unset.
[MAPS, printed pp. 60–62](../../resources/MAPSManual25.pdf#page=66)
describes `J` and `N` as the usual codes for non-feathered parts and
[printed p. 63](../../resources/MAPSManual25.pdf#page=69) explicitly
allows `U`.

**Row error** — Any other nonblank value requires correction or exclusion,
including `L`, `F`, `B`, `R`, `M`, `A` and `X` from the feather fields.

### Non-feather observation without a note

**Warning** — On a capture, `Non-Feath` is `J`, `N` or `U` and `Note`
is empty or contains only whitespace. Preserve the observation. Check
only for the presence of a note. [MAPS, printed p. 90](../../resources/MAPSManual25.pdf#page=96)
requires a note whenever the electronic `NF` field is used.

### Molt limit or plumage cited for aging

**Warning** — On a capture, either resolved [How Aged](#how-aged-field-how-aged)
criterion is `L` (molt limit) or `P` (other plumage) and all seven
[feather tract fields](#feather-tract-codes) are blank. Preserve the age
and both criteria. Leave missing observations unset.

[MAPS, printed pp. 49–50](../../resources/MAPSManual25.pdf#page=55)
requires an entry in at least one of the seven fields. `Non-Feath` alone
cannot satisfy this check. A feather code of `U` counts as an examination.
An invalid code remains a row error. Recheck after correction.

A bird aged by molt limit need not have `L` in a feather field. For
example, `J` in `P covs` and `F` in `S covs` can indicate a limit
[between tracts](../../resources/MAPSManual25.pdf#page=69).

### Adults aged more specifically than AHY

**Warning** — On a capture, the resolved [age](#age-field-age) is
`SY`, `ASY`, `TY` or `ATY` and all eight Molt Limits & Plumage fields
are blank. Preserve the age and leave the observations unset.

[MAPS, printed p. 50](../../resources/MAPSManual25.pdf#page=56) requires
at least one entry for these ages. A valid `Non-Feath` code alone
satisfies this age check, as does `U` in any of the eight fields.

If the [`L` or `P` check](#molt-limit-or-plumage-cited-for-aging) also
finds missing observations, show one warning explaining both reasons.
For example, a bird aged `SY` by `P` needs a recorded observation for its
age, and the plumage criterion requires that observation in one of the
seven feather fields.

### Second-year birds aged by molt limit

**Warning** — On a capture with resolved [age](#age-field-age) `SY`,
`L` (molt limit) is the only distinct [How Aged](#how-aged-field-how-aged)
criterion. Preserve the age and the recorded criteria in their original
order. [MAPS, printed p. 50](../../resources/MAPSManual25.pdf#page=56)
requires another criterion to explain how the bander ruled out `HY`.

Check after resolving both criteria. Accept a different criterion in
either position. For example, `L` with `P` and `P` with `L` both qualify.
Two entries of `L` [count as one criterion](#duplicate-aging-criteria).

## Wing and Body Mass ([field-wing-chord](../../../packages/shared/fields.md#field-wing-chord), [field-body-mass](../../../packages/shared/fields.md#field-body-mass))

Read `Wing` as unflattened wing chord in millimetres and `Body Mass`
in grams. On a capture, leave either or both [blank measurements](../../resources/master-banding-data-workbook.md#wing-and-body-mass)
unset. A missing measurement alone needs no warning. Preserve the other
measurement if present.

On [lost or destroyed bands](#condition-fields-on-lost-or-destroyed-bands),
any nonblank value in either column is a row error.

### Measurement values

After trimming surrounding whitespace, each nonblank `Wing` or `Body Mass`
cell must contain a single finite number greater than zero.

- **Row error** — The cell is malformed, for example `75mm`, `18.5g`,
  `~75` or `unknown`. Never extract a numeric prefix or treat the cell as blank.
- **Row error** — The measurement is zero or negative. Never interpret
  `0` or `0.0` as a missing measurement.

### Measurement precision

**Warning** — On a capture, flag a valid `Wing` value that includes a
fraction of a millimetre or a valid `Body Mass` value that falls between
tenths of a gram. Preserve the measurement without rounding.

Check the value, ignoring trailing decimal zeros. For example, accept
`75.0` mm and `18.50` g silently. Warn for `75.5` mm and `18.53` g.
[MAPS, printed p. 64](../../resources/MAPSManual25.pdf#page=70) specifies
0.5 g increments for spring scales and 0.1 g for electronic balances.
The CSV does not identify the scale, so use 0.1 g for this check.

### Species-specific measurement ranges

**Warning** — On a capture, check each valid measurement independently
against [Field's reference ranges](../../../apps/field/src/data/measurement-ranges.json)
for the [resolved species](#species-identification-field-species). Use
`wing` for `Wing` and `weight` for `Body Mass`. Apply the same
[range check](../../../apps/field/src/utils/validation.ts) as Field
(`measurementWarning`) using the [normalized Sex](#sex-field-sex).

| Sex | Warn when |
| --- | --- |
| `M` or `F` | The measurement falls outside the range for that sex. |
| `U`, `X` or blank | The measurement falls outside both the male and female ranges. |

Include both endpoints in each range. Skip the check if any required
range lacks a minimum or maximum. Preserve the recorded value even
when it falls outside the expected range.

### Wing length cited for sexing

**Warning** — On a capture, `Wing` is blank and either resolved
[How Sexed](#how-sexed-field-how-sexed) criterion is `W` (wing length).
This includes a primary `W` [derived from BBL `WL`](#blank-how-sexed-ibp).
Leave `Wing` unset and preserve the recorded sex and both criteria.
[MAPS, printed p. 51](../../resources/MAPSManual25.pdf#page=57) identifies
wing chord as the measurement used for `W`.

### Sex determined by wing length alone

**Warning** — On a capture, [Sex](#sex-field-sex) resolves to `M` or
`F` and `W` is the only distinct [How Sexed](#how-sexed-field-how-sexed)
criterion. A primary `W` and its BBL equivalent `WL` count as one
criterion, as do [duplicate entries of `W`](#duplicate-sexing-criteria).
Preserve the determination and the criteria.

Remind the operator that [MAPS, printed p. 64](../../resources/MAPSManual25.pdf#page=70)
allows wing length alone when wing lengths for the sexes overlap little
or when population-specific wing chord data support the determination.
The CSV cannot establish what evidence the bander used. Warn even if
the measurement falls within the expected range for the recorded sex.

## Bird Status ([field-bird-status](../../../packages/shared/fields.md#field-bird-status))

For lost or destroyed bands, apply the [condition field rules](#condition-fields-on-lost-or-destroyed-bands)
to both `Status` and `Disposition`.

### Supported Status codes

Read `Status` as text. V1 accepts `000`, `300`, `301`, `318`, `319`, `500`,
`700` and `---`. Preserve `000` and `---` as distinct codes, including all
three zeros. Neither code means blank.

On captures, also use `Status` to determine [Blood Sample](#blood-sample-field-blood-sample).

**Row error** — Flag any other nonblank value. This includes codes
recognized by MAPS or BBL but unsupported in v1, such as `325`, `333`,
`334` and `380`. Show the original code and identify it as unsupported.
Never pad `0` or `00` to `000`. For example, “Row 12, Status — incomplete
code ‘00’. Verify and correct the code or exclude the row.”

The [station key](../../resources/master-banding-data-workbook.md#bird-status)
uses `000` for a live unbanded release and `---` for mortality.
[MAPS, printed pp. 64–65](../../resources/MAPSManual25.pdf#page=70) also
uses `000` for death before release. Never infer mortality from `000`
alone. A `Disposition` of `D` (death from a cause other than predation)
or `P` (predator-caused death) identifies mortality. Preserve `000` or
`---` with either code. Check separately for a
[conflicting new banding](#new-banding-with-an-unbanded-release-or-mortality)
or a [release Status paired with mortality](#release-status-with-a-mortality-disposition).

### Blank Status on captures

Leave a blank `Status` unset. Never infer `300` or `000` from the capture code.

- **Warning** — A banded bird has no recorded Status.
- For an explicitly unbanded bird, a blank Status alone needs no warning.
  This follows the [station's entry guidance](../../resources/research-banding-codes-reconciliation.md#reconciliation-table).

### Bird Status or Disposition without a note

**Warning** — On a bird capture, flag an empty or whitespace-only `Note`
when either condition applies.

- `Status` is populated and differs from `300`.
- `Disposition` is populated.

Include each applicable reason in the [row's missing-note warning](#missing-note-warning).
Preserve the recorded values. As in [Field validation](../../../apps/field/src/utils/validation.ts)
(`validateRecord`), check only whether the note contains text.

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
Accept a valid time on these rows and apply the same interval check.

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
the clock range. For example, `2580` is invalid. Correct or clear the
time in the source sheet or exclude the row.

Check a correction against the same time and interval rules. Clearing
the value leaves the time unset and triggers the missing-time warning
only for a bird capture.

## Station ([field-station](../../../packages/shared/fields.md#field-station))

Use `Station` together with the [Session date](#session-date-field-session-date)
to assign each row to a Session.

Trim surrounding whitespace and convert lowercase letters to uppercase
without warning. For example, read ` gcfs ` as `GCFS`.

**Row error** — `Station` is blank, including on a lost or destroyed band
row. Never infer the Station from neighboring rows or from other activity
on the same date. This applies even when [all other rows for that date](../../resources/master-banding-data-workbook.md#station)
name the same Station.

**Row error** — A nonblank code fails BirdNerd's
[`agency_code` format](../../../schemas/workspace/station-created.v1.yaml)
after normalization. Require exactly four letters (`A`–`Z`).
For example, reject `GCF`, `GC1S` and `GC FS`.

Match the normalized code against `agency_code` on both active and
inactive Stations in the target Workspace. If exactly one Station
matches, use its `station_id` for the Session.

**Warning** — The only matching Station is inactive. Allow the operator
to approve the row without reactivating the Station.

**Review required** — Multiple Stations match the same code. Show the
matches in [preview](https://github.com/kenshih/birdnerd/issues/18) for
explicit resolution. Never select a Station solely because it is active.
Whether Station configuration should enforce unique codes remains
[open](https://github.com/kenshih/birdnerd/issues/49).

**Row error** — No Station matches. Report the unrecognized code on each
affected row. Never match by name or create a placeholder Station. If the code
is correct, an [Admin](../../adr/0018-operational-event-catalog.md) must
configure the Station before the row can pass revalidation.

For example, if the Workspace recognizes only `GCFS`, reject both
[`LIWI` captures in the June snapshot](../../resources/master-banding-data-workbook.md#station).
Continue validating the `GCFS` rows.

## Net ([field-net](../../../packages/shared/fields.md#field-net))

Trim surrounding whitespace. If `Net` is blank, leave `net_id` unset.

**Warning** — A bird capture has a blank `Net`, unless `Status` is
[`700` (rehabilitated)](../../resources/bbl-bird-status-codes.md).
Lost and destroyed bands need no Net or missing-Net warning.

**Row error** — A lost or destroyed band row has a nonblank `Net`,
including `?`. Show the value alongside the band fate. Never clear the
value or change the fate automatically. Apply the Net checks below as
well. An unmatched label also produces a **Row error**.

**Warning** — A trimmed `?` means [the Net is unknown](../../resources/MAPSManual25.pdf#page=71).
Skip Net lookup and creation. Leave `net_id` unset
and explain in preview that the saved Record cannot distinguish an
explicitly unknown Net from a blank. Do not also warn about a blank Net.

Read Net labels as text within the [Station](#station-field-station)
identified for the row. Accept numeric and alphanumeric labels such as
[`1`, `13` and `T4`](../../resources/master-banding-data-workbook.md#net)
without a format warning.

Preserve leading zeros. Treat `1` and `01` as distinct labels even when
only one of them is configured at the Station. Never pad a label or
convert it to a number.

Compare labels case-insensitively across all active and inactive Nets
at the resolved Station. For a unique match, use the Net's `net_id`
and keep its configured spelling.
For example, [`t4`](../../resources/master-banding-data-workbook.md#net)
matches `T4` at the same Station without a warning for capitalization.

**Warning** — The only matching Net is inactive. Allow the operator to
approve the row without reactivating the Net.

**Review required** — Multiple Nets at that Station match when case is
ignored. Show all matches, even if only one is active or one matches
the CSV spelling exactly.

**Row error** — No configured Net at the resolved Station matches the
supplied label. Show both `Station` and `Net` in preview. Never use a Net
from another Station or create one automatically. Correct the label or
have an [Admin](../../adr/0018-operational-event-catalog.md) configure the
Net at that Station, then revalidate the row. Otherwise, exclude it.

## Disposition ([field-disposition](../../../packages/shared/fields.md#field-disposition))

Trim surrounding whitespace. Leave a blank unset. Convert lowercase
letters to uppercase before validation and store the uppercase code.
For example, import [the station's `w`](../../resources/master-banding-data-workbook.md#disposition)
as `W` without a warning for capitalization.

**Row error** — After normalization, any nonblank value outside the
14 supported codes requires correction or exclusion.

Accept and preserve these codes as defined in the
[MAPS Manual 2025, printed p. 65](../../resources/MAPSManual25.pdf#page=71).

| Disposition | Meaning |
| --- | --- |
| `B` | Body injury. |
| `D` | Death from a cause other than predation. |
| `E` | Eye injury. |
| `F` | Fouled feathers, typically from oil. |
| `I` | Ill or diseased. |
| `L` | Leg injury. |
| `M` | Malformed, for example crossed mandibles. |
| `O` | Old (healed) injury. |
| `P` | Predator-caused death. |
| `R` | Band removed and bird released bandless. MAPS reserves this for a leg injury when the other leg cannot be banded. |
| `S` | Stress or shock. |
| `T` | Tongue injury. |
| `W` | Wing injury preventing flight. |

Also accept `X` (Ectoparasite) from the
[2026 MAPS summary, p. 1](../../resources/MAPS-Materials-MAPS-Banding-Codes-Summary-2026.pdf#page=1).
Preserve `X` without a warning for the code itself. The missing note and
band-fate rules below still apply.

Read `R` in `Disposition` independently of `R` in `Code IBP` (recapture).
Check for a [conflicting new banding](#new-banding-with-an-unbanded-release-or-mortality)
even when Status is blank.

Preserve `M` as recorded. Never infer mortality from it or recode it as
`D` or `P` based on [Field's incorrect label](https://github.com/kenshih/birdnerd/issues/47).
Apply the [missing note warning](#bird-status-or-disposition-without-a-note)
on captures and the [condition field rules](#condition-fields-on-lost-or-destroyed-bands)
on lost or destroyed band rows.

### Status 500 without a Disposition

**Warning** — On a bird capture with `Status` = `500` and a blank
`Disposition`, keep `500` and leave `Disposition` unset. If `Note` is also
blank, show the [missing note warning](#bird-status-or-disposition-without-a-note)
separately. A note cannot supply the missing disposition code.

### Disposition for a reported mortality

On a bird capture with `Status` = `---`, check the normalized `Disposition`
against [MAPS, printed pp. 64–65](../../resources/MAPSManual25.pdf#page=70).
MAPS calls for `D` or `P` when a bird dies before release.

| Disposition | Preview for Status `---` |
| --- | --- |
| `D` or `P` | Keep both codes. The mortality is classified. |
| Blank | **Warning** — Missing mortality classification. Keep `---` and leave Disposition unset. |
| `B`, `E`, `F`, `I`, `L`, `M`, `O`, `S`, `T`, `W` or `X` | **Warning** — The condition can coexist with death but leaves the mortality unclassified. Keep both codes. |
| `R` | **Row error** — A live release after band removal conflicts with death. Show both values together. |

Never infer `D` or `P`. Apply the
[missing note warning](#bird-status-or-disposition-without-a-note) separately.
These checks do not apply to `000` alone because it can also describe
a live unbanded release. In particular, `000` with `R` is consistent.

### Release Status with a mortality Disposition

**Row error** — On a bird capture, `Status` = `300`, `301`, `318`,
`319`, `500` or `700` indicates release, while a normalized `Disposition`
of `D` or `P` indicates death. Show both values together. Neither takes
precedence.

### Release Status with a band removed

**Warning** — On a bird capture, flag a normalized `Disposition` of `R`
with `Status` = `300`, `301`, `318`, `319`, `500` or `700`. Keep both codes.
Never infer a change to Band inventory from this combination.

[Field's labels](../../../packages/shared/src/bandingCodes.ts) describe
release with a metal band, while `R` records release without one.
[BBL Note 2](../../resources/bbl-bird-status-codes.md#raw-cnp-page-dump-of-source)
explains that the presence of a federal leg band does not determine
the status or additional information code.

### Healthy Status with an injury, illness, deformity or stress

**Warning** — On a bird capture, flag the combination when both conditions hold.

- `Status` is `300`, `301`, `318` or `319`.
- After normalization, `Disposition` is `B`, `E`, `I`, `L`, `M`, `O`, `S`, `T` or `W`.

[MAPS, printed p. 65](../../resources/MAPSManual25.pdf#page=71) recommends
`500` for injured birds. The [BBL definition of status 5](../../resources/bbl-bird-status-codes.md#raw-cnp-page-dump-of-source)
includes old injuries as well as new ones. Show both codes and keep both
values. Never substitute `500` automatically. Apply the
[missing note warning](#bird-status-or-disposition-without-a-note) independently.

## Note ([field-notes](../../../packages/shared/fields.md#field-notes))

On captures and lost or destroyed band rows, read [`Note`](../../resources/master-banding-data-workbook.md#note)
as the written note. After [CSV decoding](#csv-quoting), trim surrounding
whitespace. Leave `notes` unset if the result is empty. Otherwise, preserve
the remaining text exactly, including punctuation, internal spacing
and embedded line breaks.

Treat a number or `ADD NOTE` like any other nonblank note. Keep it
without warning. Missing-note checks test only whether text is present.

[MAPS, printed p. 65](../../resources/MAPSManual25.pdf#page=71) uses
`NM` (non-MAPS record) and `QS` (uncertain species identification) in
the paper `NOTE NUMBER` field. The master sheet has no such column.
Keep `NM` and `QS` in `Note` as ordinary text without warning. Never
change the Session protocol or species identification based on note text.

The [MAPS electronic submission format, printed pp. 90–92](../../resources/MAPSManual25.pdf#page=96)
uses `NOTE` for the note number and `NOTES` for the text. The 50-character
width of `NOTES` applies at export. Never truncate a master sheet note or
warn about its length during import.

### Missing note warning

When a capture has a blank `Note`, show **one nonblocking warning per row**
if any of the following rules apply. List every applicable reason in that
warning and keep unrelated warnings separate.

- [How Aged](#other-aging-criterion-without-a-note) or [How Sexed](#other-sexing-criterion-without-a-note)
- [Flight Feather Molt](#flight-feather-molt-without-a-note)
- [Non-Feath](#non-feather-observation-without-a-note)
- [Bird Status or Disposition](#bird-status-or-disposition-without-a-note)

For example, a capture with `FF Molt IBP` = `S`, `Status` = `500`,
`Disposition` = `L` and a blank `Note` gets one missing-note warning
listing all three reasons.

## Feather Pull ([field-feather-pull](../../../packages/shared/fields.md#field-feather-pull))

Use only `Feather Pull`. On a capture, preserve the
[MAPS collection code](../../resources/MAPSManual25.pdf#page=71)
(`O`, `X`, `I` or `C`) on the Banding Record. Blank means no feathers
were pulled at this capture.

**Row error** — Any other nonblank `Feather Pull` value requires correction
or exclusion. This includes `N` and `n`. If the operator confirms that
no feathers were pulled, clear the source cell and revalidate. Never convert
these values to blank automatically.

On [lost or destroyed bands](#condition-fields-on-lost-or-destroyed-bands),
leave a blank `Feather Pull` unset without warning. Any nonblank value
is a row error. Also report any invalid code.

Require the `Feather Pull BBL` header but ignore its values on every row.
Never validate the flag, use it to fill a blank or report a discrepancy.
The [workbook formula](../../resources/master-banding-data-workbook.md#feather-pull-and-blood-sample)
returns `N` even for `O`, `X` and `C`. On a capture, keep `X` paired with
`N` without warning. A blank paired with `Y` still means no feathers
were pulled.

The [current boolean](../../../schemas/workspace/banding-record-created.v2.yaml)
cannot preserve this detail. Importing captures with a collection code
requires the [representation change in issue #50](https://github.com/kenshih/birdnerd/issues/50).

## Blood Sample ([field-blood-sample](../../../packages/shared/fields.md#field-blood-sample))

Require the `Blood Sample BBL` header but ignore its calculated values
on every row. Never validate the flag, use it to fill a blank or report
a discrepancy. Leave Blood Sample unset on lost or destroyed band rows.

On a capture, derive Blood Sample from [`Status`](#supported-status-codes)
without adding a warning. Apply the existing Status checks independently.

| Status | `blood_sample` |
| --- | --- |
| `318`, `319` | `true` |
| `300`, `301`, `500` | `false` |
| `700`, `000`, `---`, blank | Unset |

[BBL additional information codes](../../resources/bbl-bird-status-codes.md#raw-cnp-page-dump-of-source)
`18` and `19` both indicate blood sampling. The
[workbook formula](../../resources/master-banding-data-workbook.md#feather-pull-and-blood-sample)
checks only for `318`, so a capture with `319` and a calculated `N` still
records a blood sample.

BBL allows for blood sampling during rehabilitation but prohibits codes
`18` and `19` with status `7`. Leave the result unset for `700` even
when the calculated flag is `N`. Neither `000` nor `---` establishes
whether a sample was taken.

## BBL submission state

Require the `BBL submit?` header and ignore its values on every row.
BirdNerd does not store submission state. A blank, `Yes` or any other
value has no effect on preview, row eligibility or duplicate detection.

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

The `OATI` capture has `Sex` = `U` and a synthetic `Wing` of `76` mm.
It exceeds both [reference ranges](#species-specific-measurement-ranges).
Warn and keep the measurement.

The capture with `Status` = `300` and `Disposition` = `L` triggers the
[healthy Status warning](#healthy-status-with-an-injury-illness-deformity-or-stress).
Keep both codes.

The capture with [`Feather Pull`](#feather-pull-field-feather-pull) = `I`
and `Feather Pull BBL` = `Y` retains `I` (an inner and an outer rectrix).

Use these rows to check column coverage. The [field mappings](../../../packages/shared/field-mappings.csv)
record which values the format permits and which constraints remain open.
