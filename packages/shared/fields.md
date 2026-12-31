# Banding field reference

This document defines the banding data fields in BirdNerd. Each entry
describes one observation or fact that can appear in several forms across
paper records, application data and external files.

See the [shared reference guide](README.md#stable-references) for identifier
and linking conventions.

## Sources and representations

**Scientific protocol and paper forms**

The [2025 MAPS Manual](../../docs/resources/MAPSManual25.pdf) is the primary
authority for field definitions and recording procedures. Figure 7 (printed
p. 43) illustrates the standard MAPS banding sheet.

The paper forms used at Galindo Creek and Mitchell Canyon follow the MAPS
model. The [comparison with a local sheet](../../docs/resources/research-maps-banding-sheet-fields.md)
documents variations in the Disposition legend.

**BirdNerd representation**

The [Field entry form](../../apps/field/src/pages/OperationalWorkspacePage.tsx)
captures observations. BirdNerd records them as immutable Events, as described
in [ADR 0018](../../docs/adr/0018-operational-event-catalog.md).

- [Banding Record creation](../../schemas/workspace/banding-record-created.v2.yaml)
- [Banding Record amendment](../../schemas/workspace/banding-record-fields-amended.v2.yaml)
- [Session creation](../../schemas/workspace/session-created.v2.yaml)
- [Session amendment](../../schemas/workspace/session-fields-amended.v1.yaml)
- [Station creation](../../schemas/workspace/station-created.v1.yaml)
- [Station amendment](../../schemas/workspace/station-fields-amended.v1.yaml)
- [Net creation](../../schemas/workspace/net-created.v1.yaml)
- [Net amendment](../../schemas/workspace/net-fields-amended.v1.yaml)
- [Person creation](../../schemas/workspace/person-created.v1.yaml)
- [Person amendment](../../schemas/workspace/person-fields-amended.v1.yaml)
- [Bander creation](../../schemas/workspace/bander-created.v1.yaml)
- [Bander amendment](../../schemas/workspace/bander-fields-amended.v1.yaml)
- [Band receipt](../../schemas/workspace/band-received.v1.yaml)
- [Band amendment](../../schemas/workspace/band-fields-amended.v1.yaml)

**External representations**

One field can span multiple columns. Different formats can also use different
codes for the same scientific concept.

| Target | Format |
| --- | --- |
| `master-import` | Master Banding Data (CSV) |
| `ibp-export` | IBP MAPS Master List |
| `bbl-new-export` | BBL New Bandings |
| `bbl-recapture-export` | BBL Recaptures |

Look up the field ID in [field-mappings.csv](field-mappings.csv) to find its
external columns and constraints. The [mapping guide](README.md#external-field-mappings)
explains the columns, versions and evidence.

## Examples

- **One field, two columns.** In the [IBP example](../../apps/field/src/utils/fixtures/event-agency-export.ibp.csv),
  `Age NUMBER` and `Age` represent the same observation. The [legacy import tests](../../apps/field/src/utils/masterSheetImport.test.ts)
  show how the old importer handled blank and unknown ages.
- **One field, different coverage.** The IBP example includes `SS`. The
  [BBL new-banding](../../apps/field/src/utils/fixtures/event-agency-export.bbl.csv)
  and [BBL recapture](../../apps/field/src/utils/fixtures/event-agency-export.recap.csv)
  examples omit it. The [projection export tests](../../apps/field/src/utils/projectionAgencyExport.test.ts)
  check the output against all three examples.

## Writing an entry

Use the [stable field identifier](README.md#stable-references) as the heading.
Keep the order below. Include **Decisions** and **Open Issues** only when
applicable. Link to a lexicon term inline when it clarifies the description.

```md
### field-example

**Field name** describes what is recorded and for which subject.

- **Citation Source** — Link to the authority and give the edition and printed page or section.
- **Entity Field** — Link the BirdNerd property path to its schema or type.
- **Value Domain** — Describe the possible observations, including units or scale. Distinguish blank from unknown.
- **Decisions**
  - Link to the rationale for a local convention or deliberate departure from the standard.
- **Open Issues**
  - State the question or compare the expected result with what BirdNerd does today.
```

For **Value Domain**, describe the observation in the bander's terms. For
a measurement, give the quantity and unit, such as body mass in grams.
For categories, link to any applicable code tables without copying them.
Keep storage types under **Entity Field**.

Record format requirements in [field-mappings.csv](field-mappings.csv).
When a decision or question concerns one format, include its target ID in
the field entry. Use sample files and code as evidence of observed behavior.

## Citing evidence

Put a citation with the claim it supports, whether that claim concerns a
field, a term, or a code. Follow the [MAPS Manual 2025](../../docs/resources/MAPSManual25.pdf)
for field definitions and procedures. The [2026 code summary](../../docs/resources/MAPS-Materials-MAPS-Banding-Codes-Summary-2026.pdf)
is a quick reference. For BBL status codes, see the
[BBL reference and original source](../../docs/resources/bbl-bird-status-codes.md).

When sources disagree, link the relevant [research](../../docs/resources/research-banding-codes-reconciliation.md)
and distinguish the published rule from BirdNerd's choice. Cite the specific
[ADR](../../docs/adr/) or issue comment that records the choice. If the
question is still open, say so.

## Band Fields

### field-band-number

**Band Number** identifies the physical band across encounters.

- **Citation Source** — [MAPS Manual 2025, printed pp. 40–41](../../docs/resources/MAPSManual25.pdf#page=46), BAND NUMBER.
- **Entity Field** — [`band.received.band_number`](../../schemas/workspace/band-received.v1.yaml), [`band.fields-amended.fields.band_number`](../../schemas/workspace/band-fields-amended.v1.yaml) and [`banding-record.*.fields.band_selection.band_number`](../../schemas/workspace/banding-record-created.v2.yaml).
- **Value Domain** — The identifier issued for a band, including any leading zeros. MAPS specifies nine characters and leaves the number blank for an unbanded bird.
- **Decisions**
  - [ADR 0018](../../docs/adr/0018-operational-event-catalog.md#inventory-and-band-selection) pairs a managed Band ID with a snapshot of the number. A foreign selection carries the number alone. An unbanded selection carries no number.
  - `master-import` — The [v1 number rule](../../docs/apps/field/master-sheet-import.md#band-size-and-number-field-band-size-field-band-number) accepts nine digits with an optional hyphen after the fourth digit. Other nonblank formats are row errors before inventory matching.
  - `master-import` — [Inventory matching](../../docs/apps/field/master-sheet-import.md#matching-an-existing-band) includes inactive Bands. If every match is inactive, block the row. Import cannot reactivate a Band or receive another with that number.
  - `master-import` — If exactly one active Band matches alongside inactive Bands, use the active Band and warn about the inactive matches. Leave them unchanged.
  - `master-import` — Multiple active matches are a [Band-Number Conflict](../../CONTEXT.md#band-number-conflict). Block the affected rows until the conflict is resolved in Inventory or the rows are excluded.
  - `master-import` — A [blank number](../../docs/apps/field/master-sheet-import.md#missing-band-number) is valid only for an explicitly unbanded bird. A [number on an explicitly unbanded bird](../../docs/apps/field/master-sheet-import.md#band-number-on-an-unbanded-bird) is a row error.
- **Open Issues**
  - [Issue #53](https://github.com/kenshih/birdnerd/issues/53) — How should Inventory maintain one active Band per normalized number while preserving encounter history? Deactivating a duplicate clears the number conflict, but a deployment on that ID can leave the surviving Band appearing available.
  - [Issue #52](https://github.com/kenshih/birdnerd/issues/52) — Should a foreign Band have its own Inventory entry and a foreign flag so later encounters can reference the same Band ID? Today a [foreign recapture](../../docs/apps/field/master-sheet-import.md#recapture-with-no-inventory-match) stores the number only on the Banding Record.
  - `master-import` — The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) (`formatBandNumber`) strips all nondigits, so `A097212345` and `097212345` identify the same Band. [Inventory matching](../banding/src/bandInventory.ts) (`normalizeBandNumber`) retains letters but strips misplaced hyphens.
  - `master-import` — The legacy importer (`buildImportPlan`) accepts blank numbers without review even for new bandings, recaptures and lost or destroyed bands.
  - `master-import` — With `Code IBP` = `U`, `Code BBL` blank and a valid band number, the legacy importer leaves the capture code blank and proposes a deployed Band without warning.
  - `master-import` — [Legacy duplicate detection](../../apps/field/src/utils/applyMasterImport.ts) uses band number and date. Two different unbanded birds on the same date share that key, so the importer skips the second. Account for this case when defining repeat-import rules.

### field-band-size

**Band Size** records the size of the physical band.

- **Citation Source** — [MAPS Manual 2025, printed p. 38](../../docs/resources/MAPSManual25.pdf#page=44), Page headings and other notations.
- **Entity Field** — [`band.received.fields.band_size`](../../schemas/workspace/band-received.v1.yaml) and [`band.fields-amended.fields.band_size`](../../schemas/workspace/band-fields-amended.v1.yaml).
- **Value Domain** — A [band diameter code](src/lexicon.ts) (`term-band-size`). Blank means no size was recorded. `0` is a size. See [`BAND_SIZE_CODES`](../../apps/field/src/data/codes.ts) for Field's choices.
- **Decisions**
  - `master-import` — A [blank size](../../docs/apps/field/master-sheet-import.md#missing-band-size) preserves any known inventory size. Never infer the size of a physical band from the bird's species.
  - `master-import` — [Unrecognized sizes](../../docs/apps/field/master-sheet-import.md#unrecognized-band-size) block the row. Preview identifies the supplied code so the operator can correct it or exclude the row.
  - `master-import` — A physical band has one size. [Conflicting nonblank sizes](../../docs/apps/field/master-sheet-import.md#conflicting-band-sizes) across CSV rows or between the CSV and inventory are row errors. Correct the source or inventory outside import, or exclude the affected rows.
  - `master-import` — If the CSV supplies a recognized size for an [existing Band with no recorded size](../../docs/apps/field/master-sheet-import.md#existing-band-with-no-recorded-size), warn and leave the size unset. Record the size through Inventory.
- **Open Issues**
  - `master-import` — The [source snapshots](../../docs/resources/master-banding-data-workbook.md#master) show only the sizes used. The full set of permitted codes remains unverified.
  - `master-import` — For a new Band, the [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) (`buildImportPlan`) silently accepts an unrecognized size such as `0Z`. V1 requires a blocking error.
  - `master-import` — The legacy importer warns about a blank size before checking inventory. The [preview](../../apps/field/src/utils/applyMasterImport.ts) retains that warning even when the matched Band has a known size.
  - `master-import` — If two rows give different sizes for the same number, the legacy importer silently keeps the first size. If the CSV size differs from an existing Band's size, it silently keeps the inventory size.
  - `master-import` — The legacy importer [skips existing Bands](../../apps/field/src/utils/applyMasterImport.ts) without warning when the CSV supplies a size missing from inventory.

## Banding Record Fields

### field-age

**Age** records the bird's age class at capture.

- **Citation Source** — The [MAPS Manual 2025, printed p. 42](../../docs/resources/MAPSManual25.pdf#page=48)
  defines age classes.
- **Entity Field** — [`banding-record.*.fields.age`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — MAPS age classes use the hatch year relative to the capture year, with a separate Local class for young birds incapable of sustained flight. A blank means no age was recorded. See [`codes-age`](src/bandingCodes.ts) (`AGE_CODES`).
- **Decisions**
  - `master-import` — [Import v1](../../docs/apps/field/master-sheet-import.md#age-field-age) retains the [legacy distinction](https://github.com/kenshih/birdnerd/commit/029f2a5b8262e72b56f384689f3a32f42f2ad29c) between unknown age (`U`) and unrecorded age (blank).
- **Open Issues**
  - `master-import` — MAPS distinguishes an inconclusive attempt (`0`) from no attempt (`9`). The workbook age key and BirdNerd's age choices omit `9`, and [neither CSV snapshot](../../docs/resources/master-banding-data-workbook.md#age-and-how-aged) contains it. Confirm whether the sheet permits `9` and how to preserve that distinction.
  - `ibp-export` — Confirm the required age columns and whether [unknown age](../../docs/resources/round-trip-findings.md#by-design-app-stores-a-normalized-subset) should be blank, `0`, or `U` in `Age NUMBER`.
  - `bbl-new-export` and `bbl-recapture-export` — Both [upload templates](../../docs/resources/master-banding-data-workbook.md#bbl-upload-templates) request an alphabetic age code. [BirdNerd](../../apps/field/src/utils/agencyExport.ts) writes the stored code directly, so `6` stays `6` instead of `ASY`. Confirm the recapture code list and whether either upload permits blank age.

### field-bander

**Bander** identifies the bander or person taking the data for an individual record.

- **Citation Source** — [MAPS Manual 2025, printed p. 40](../../docs/resources/MAPSManual25.pdf#page=46), BANDER’S INITIALS.
- **Entity Field** — [`banding-record.*.fields.bander_id`](../../schemas/workspace/banding-record-created.v2.yaml) references a [Bander](../../schemas/workspace/bander-created.v1.yaml) linked by `person_id` to a Person. The roster stores initials in [`person.*.fields.initials`](../../schemas/workspace/person-created.v1.yaml).
- **Value Domain** — The individual credited on the record. Blank means no individual was recorded.
- **Decisions**
  - `master-import` — [Import v1](../../docs/apps/field/master-sheet-import.md#bander-field-bander) keeps record attribution separate from Session leadership and Event authorship.
  - `master-import` — [MAPS electronic submission, printed p. 89](../../docs/resources/MAPSManual25.pdf#page=95) specifies two characters for `BI`. The [master import](../../docs/apps/field/master-sheet-import.md#bander-initials-format) accepts two or three letters to accommodate [BirdNerd roster initials](../../docs/apps/field/tech-specifications.md#person).
  - `master-import` — [Blank initials](../../docs/apps/field/master-sheet-import.md#blank-bander-initials) leave the Bander unset. Warn only on captures. [MAPS, printed p. 38](../../docs/resources/MAPSManual25.pdf#page=44) omits initials from the fields for lost and destroyed bands.
  - `master-import` — [Roster lookup](../../docs/apps/field/master-sheet-import.md#bander-roster-lookup) requires matching initials. Unrecognized Banders are row errors. Import does not apply aliases or create roster entries.
  - `master-import` — Initials can identify multiple Banders. Require the operator to choose among the matches or exclude the row.
  - `master-import` — Accept a unique match with a warning if the Bander or linked Person is inactive. Historical participation does not reactivate either roster entry.
  - `master-import` — Accept [initials on lost or destroyed band rows](../../docs/apps/field/master-sheet-import.md#bander-on-lost-or-destroyed-bands) as record attribution. Both [station CSVs](../../docs/resources/master-banding-data-workbook.md#bander) supply them on every such row.
  - `master-import` — Each resolved Bander on an approved record joins the [Session crew](../../docs/apps/field/master-sheet-import.md#session-crew-and-leadership) once, including for existing Sessions.
- **Open Issues**
  - `master-import` — The [legacy parser](../../apps/field/src/utils/masterSheetImport.ts) trims initials but preserves case and accepts any nonblank text.
  - `master-import` — The [legacy lookup](../../apps/field/src/utils/applyMasterImport.ts) maps `JV` to `JVD` for crew participation while the record retains `JV`. It also [creates missing roster entries](../../apps/field/src/utils/applyMasterImport.test.ts) for new Sessions.
  - `master-import` — The legacy crew lookup keeps only the last Person for each set of initials and the last Bander for each Person. It hides ambiguous matches.
  - `master-import` — The [legacy importer](../../apps/field/src/utils/applyMasterImport.ts) assigns a Master Bander to new Sessions based solely on the [presence of `HD`](../../docs/resources/master-banding-data-workbook.md#bander).
  - `master-import` — The legacy importer creates crew entries only for new Sessions. It skips crew additions for existing Sessions.

### field-bird-status

**Bird Status** describes the bird's condition at release or death before release and any associated markers or procedures.

- **Citation Source** — [MAPS Manual 2025, printed pp. 64–65](../../docs/resources/MAPSManual25.pdf#page=70), STATUS and DISP, and the [BBL status and additional information codes](../../docs/resources/bbl-bird-status-codes.md).
- **Entity Field** — [`banding-record.*.fields.status`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — BBL combines a one-digit status with a two-digit additional information code. MAPS also uses `000` for an unbanded bird or a bird that died before release. Blank means no status was recorded. See [`codes-bird-status`](src/bandingCodes.ts) (`BIRD_STATUS_CODES`) for Field's choices.
- **Decisions**
  - `master-import` — [Import v1](../../docs/apps/field/master-sheet-import.md#bird-status-field-bird-status) preserves `000` and the [station's mortality code](../../docs/resources/master-banding-data-workbook.md#bird-status) `---` separately. Disposition `D` or `P` identifies mortality when Status alone is ambiguous.
- **Open Issues**
  - Field omits `000` from the selector. The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) preserves it with an unrecognized-code warning. See [bug #46](https://github.com/kenshih/birdnerd/issues/46).
  - `master-import` — The legacy importer warns and retains unsupported codes. [Import v1](../../docs/apps/field/master-sheet-import.md#supported-status-codes) blocks the row for incomplete codes such as `00` and for valid agency codes outside the supported set.
  - `master-import` — The legacy importer silently leaves a blank Status unset for all captures. [Import v1](../../docs/apps/field/master-sheet-import.md#blank-status-on-captures) also warns for banded birds.

### field-blood-sample

**Blood Sample** records whether a blood sample was taken from the bird at this capture.

- **Citation Source** — [BBL additional information codes](../../docs/resources/bbl-bird-status-codes.md#raw-cnp-page-dump-of-source) `18` (blood sample) and `19` (blood sample with auxiliary markers).
- **Entity Field** — [`banding-record.*.fields.blood_sample`](../../schemas/workspace/banding-record-created.v2.yaml) (nullable boolean)
- **Value Domain** — Sample taken or no sample taken. An unrecorded result is distinct from a recorded negative.
- **Decisions**
  - `master-import` — [Import v1](../../docs/apps/field/master-sheet-import.md#blood-sample-field-blood-sample) derives sampling from [Bird Status](#field-bird-status). Ignore the [calculated BBL flag](../../docs/resources/master-banding-data-workbook.md#feather-pull-and-blood-sample), which misses `319` and cannot establish a negative for rehabilitated birds (`700`).
- **Open Issues**
  - `master-import` — The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) reads only `Blood Sample BBL` for this observation.
  - [Bug #51](https://github.com/kenshih/birdnerd/issues/51) — [Field validation](../../apps/field/src/utils/validation.ts) suggests `334` alongside `318` and `319` for blood sampling. A [validation test](../../apps/field/src/utils/validation.test.ts) expects no warning for `334`. BBL code `34` describes a bird taken from an artificial nest structure with auxiliary markers.

### field-body-mass

**Body Mass** records the bird's mass at capture.

- **Citation Source** — [MAPS Manual 2025, printed p. 64](../../docs/resources/MAPSManual25.pdf#page=70), BODY MASS.
- **Entity Field** — [`banding-record.*.fields.body_mass`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — Mass in grams. MAPS specifies the nearest 0.1 g with an electronic balance or the nearest 0.5 g with a spring scale. Blank means no mass was recorded.
- **Decisions**
  - `master-import` — [Import v1](../../docs/apps/field/master-sheet-import.md#measurement-precision) preserves historical measurements finer than 0.1 g with a warning. The sheet does not identify the scale.
- **Open Issues**
  - `master-import` — The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) (`num`) accepts zero and negative masses, reads `18.5g` as `18.5` and silently drops `unknown`. [Import v1](../../docs/apps/field/master-sheet-import.md#measurement-values) flags each as a row error.

### field-body-molt

**Body Molt** records the extent of active contour feather replacement at capture, including the wing and tail coverts.

- **Citation Source** — [MAPS Manual 2025, printed p. 57](../../docs/resources/MAPSManual25.pdf#page=63), BODY MLT.
- **Entity Field** — [`banding-record.*.fields.body_molt`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — None (`0`), trace (`1`), light (`2`), medium (`3`) or heavy (`4`). A blank means no score was recorded. See [`codes-body-molt`](src/bandingCodes.ts) (`MOLT_CODES`).
- **Decisions**
  - `master-import` — [Import v1](../../docs/apps/field/master-sheet-import.md#body-molt-field-body-molt) preserves the numeric IBP score. Both [station CSVs](../../docs/resources/master-banding-data-workbook.md#body-molt) use the numeric scale preferred by MAPS.
- **Open Issues**
  - Field omits Trace and labels scores `1–4` one level too high. [`term-body-molt`](src/lexicon.ts) also describes `4` as very heavy. See [bug #45](https://github.com/kenshih/birdnerd/issues/45).
  - `master-import` — The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) copies any nonblank `Body Molt IBP` value without validating the score and ignores `Body Molt BBL`.

### field-brood-patch

**Brood Patch (BP)** records the stage of brood patch development or regression at capture.

- **Citation Source** — [MAPS Manual 2025, printed pp. 54–55](../../docs/resources/MAPSManual25.pdf#page=60), BR. PATCH.
- **Entity Field** — [`banding-record.*.fields.bp`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — Examined with no brood patch (`0`), developing (`1–2`), fully developed (`3`), regressing (`4`) or molting as feathers regrow (`5`). A blank means no score was recorded. See [`codes-brood-patch`](src/bandingCodes.ts) (`BP_CODES`).
- **Decisions**
  - `master-import` — MAPS recommends numeric scores and gives letter equivalents. [Import v1](../../docs/apps/field/master-sheet-import.md#brood-patch-field-brood-patch) accepts only numeric scores, consistent with both [station CSVs](../../docs/resources/master-banding-data-workbook.md#brood-patch).
- **Open Issues**
  - Field labels `5` “Feathered” and [`term-brood-patch`](src/lexicon.ts) says “feathered/regressing”. [MAPS, printed p. 55](../../docs/resources/MAPSManual25.pdf#page=61) defines `5` as “Molting” and distinguishes it by the presence of new pinfeathers.
  - `master-import` — The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) copies any nonblank BP value without validating the score.
  - [Field validation](../../apps/field/src/utils/validation.ts) warns for all males with BP `3` or `4`. The [v1 import warning](../../docs/apps/field/master-sheet-import.md#male-with-a-full-brood-patch) applies only to `3` and respects the MAPS species exceptions.

### field-capture-code

**Capture Code** records the type of bird encounter or the fate of a lost or destroyed band.

- **Citation Source** — [MAPS Manual 2025, printed p. 40](../../docs/resources/MAPSManual25.pdf#page=46), CODE, and [p. 38](../../docs/resources/MAPSManual25.pdf#page=44), Lost and destroyed bands.
- **Entity Field** — [`banding-record.*.fields.capture_code`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — New banding, recapture, band change or addition, unbanded bird, or a lost or destroyed band. Blank means no code was recorded. See [`codes-capture-status`](src/bandingCodes.ts) (`CAPTURE_STATUS_CODES`).
- **Decisions**
  - BirdNerd [uses the IBP letters](../../docs/apps/field/research-destroyed-bands.md#the-collision-that-makes-this-a-real-design-decision) `D` and `L` for destroyed and lost bands because it counts `4` and `8` as recaptures.
- **Open Issues**
  - `master-import` — With `Species Name` blank, the [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) (`buildImportPlan`) silently marks a band as deployed even when `Code IBP` is `D` or `L`. This occurs with a matching or blank `Code BBL`. The [v1 rule](../../docs/apps/field/master-sheet-import.md#capture-code-and-band-fate-field-capture-code) requires destroyed or lost status, respectively, when the indicators agree.
  - `master-import` — When `Code BBL` is the only indicator, the legacy importer treats `4` and `8` as recaptures and marks the band as deployed. The [v1 preview](../../docs/apps/field/master-sheet-import.md#capture-code-and-band-fate-field-capture-code) reports a row error.
  - `master-import` — When `Code IBP` is `N` and `Code BBL` is blank, the legacy importer leaves the capture code blank. The [v1 new-banding rule](../../docs/apps/field/master-sheet-import.md#new-bandings) assigns `1` when the row has no conflicting indicators.
  - `master-import` — The legacy importer can mark a newly imported Band as deployed without checking Status or Disposition. [Import v1](../../docs/apps/field/master-sheet-import.md#new-banding-with-an-unbanded-release-or-mortality) blocks a new banding that also indicates an unbanded release or mortality.
  - `master-import` — Given `Code IBP` = `R` and `Code BBL` = `1`, the legacy importer silently records a new banding. The [v1 conflict rule](../../docs/apps/field/master-sheet-import.md#capture-code-and-band-fate-field-capture-code) makes this a row error.
  - `master-import` — Do the station's [recapture and unbanded records](../../docs/resources/master-banding-data-workbook.md#recaptures-and-unbanded-birds) use the [v1 CSV layout](../../docs/apps/field/master-sheet-import.md#required-header)? Check the headers and the meanings of both code columns against a sample of each.
  - `master-import` — With both code columns blank on a bird capture, the legacy importer leaves the code blank but silently marks a newly imported band as deployed. The [v1 rule](../../docs/apps/field/master-sheet-import.md#missing-capture-code) warns and preserves the blank code when inventory matching identifies a Band. A missing or unmatched Band number blocks the row.

### field-capture-time

**Capture Time** records when the net run began. All birds extracted or escaping on that run share the same time.

- **Citation Source** — [MAPS Manual 2025, printed p. 64](../../docs/resources/MAPSManual25.pdf#page=70), CAPTURE TIME.
- **Entity Field** — [`banding-record.*.fields.capture_time`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — Time of day on a 24-hour clock, recorded to the nearest ten minutes under MAPS. Blank means no time was recorded.
- **Decisions**
  - `master-import` — To preserve historical observations, the [v1 time rule](../../docs/apps/field/master-sheet-import.md#capture-time-field-capture-time) keeps valid times between ten-minute marks and warns without rounding.
  - `master-import` — Warn about a blank time only on bird captures. [Blank times](../../docs/resources/master-banding-data-workbook.md#blank-capture-times) are rare on captures and expected for lost or destroyed bands.
  - `master-import` — An invalid time is a row error. Correct or clear it in the source sheet or exclude the row. Clearing it follows the blank-time rule.
- **Open Issues**
  - `master-import` — The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) gives no warning when a bird capture has a blank time or a time between ten-minute marks. It also accepts impossible times such as `2580` (`25:80`).

### field-cloacal-protuberance

**Cloacal Protuberance (CP)** records the degree of cloacal enlargement at capture.

- **Citation Source** — [MAPS Manual 2025, printed pp. 53–54](../../docs/resources/MAPSManual25.pdf#page=59), CL. PROT., and [printed p. 40](../../docs/resources/MAPSManual25.pdf#page=46) for zero versus blank.
- **Entity Field** — [`banding-record.*.fields.cp`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — Examined with no enlargement (`0`), small (`1`), medium (`2`) or large (`3`). A blank means no score was recorded. See [`codes-cloacal-protuberance`](src/bandingCodes.ts) (`CP_CODES`).
- **Decisions**
  - `master-import` — MAPS recommends numeric scores and gives letter equivalents. [Import v1](../../docs/apps/field/master-sheet-import.md#cloacal-protuberance-field-cloacal-protuberance) accepts only numeric scores, consistent with both [station CSVs](../../docs/resources/master-banding-data-workbook.md#cloacal-protuberance).
- **Open Issues**
  - `master-import` — The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) copies any nonblank CP value without validating the score.
  - [Field validation](../../apps/field/src/utils/validation.ts) warns for every female with CP `1–3`, including [Wrentits](../../docs/apps/field/master-sheet-import.md#female-with-a-positive-cp-score). MAPS describes CP development in females of this species.

### field-disposition

**Disposition** records the nature of a bird's injury, illness or deformity, or the outcome of the encounter for an injured or dead bird.

- **Citation Source** — [MAPS Manual 2025, printed p. 65](../../docs/resources/MAPSManual25.pdf#page=71), DISP, and [MAPS Banding Codes 2026, p. 1](../../docs/resources/MAPS-Materials-MAPS-Banding-Codes-Summary-2026.pdf#page=1) for `X`.
- **Entity Field** — [`banding-record.*.fields.disposition`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — MAPS disposition categories include deformity (`M`), death from a cause other than predation (`D`) and predator-caused death (`P`). Blank means no disposition was recorded. See [`codes-disposition`](src/bandingCodes.ts) (`DISPOSITION_CODES`) for Field's choices.
- **Decisions**
  - `master-import` — [Import v1](../../docs/apps/field/master-sheet-import.md#disposition-field-disposition) reads `M` as Malformed, consistent with MAPS and the [station paper sheet](../../docs/resources/research-maps-banding-sheet-fields.md#differences-from-the-2025-manual-form).
  - `master-import` — Accept `F` (fouled feathers) and `R` (band removed, bird released bandless) as defined in the manual. The station paper sheet and 2026 summary omit both.
  - `master-import` — Accept `X` (Ectoparasite) without a code-specific warning. The 2026 summary and Field include it. The 2025 manual and station paper sheet omit it.
- **Open Issues**
  - Field labels `M` as Mortality. Two [validation examples](../../apps/field/src/utils/validation.test.ts) pair it with notes describing a death. See [bug #47](https://github.com/kenshih/birdnerd/issues/47).
  - The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) preserves `F` and `R`, but Field's Disposition selector omits both. See [bug #48](https://github.com/kenshih/birdnerd/issues/48).
  - `master-import` — The legacy importer trims whitespace but retains lowercase and unsupported values. [Import v1](../../docs/apps/field/master-sheet-import.md#disposition-field-disposition) normalizes [the station's `w`](../../docs/resources/master-banding-data-workbook.md#disposition) to `W` and blocks unsupported codes.

### field-fat

**Fat** records the amount of subcutaneous fat visible in the furcular hollow, under the wings and on the abdomen at capture.

- **Citation Source** — [MAPS Manual 2025, printed pp. 55–57](../../docs/resources/MAPSManual25.pdf#page=61), FAT.
- **Entity Field** — [`banding-record.*.fields.fat`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — From no visible fat (`0`) to very excessive fat (`7`), when the fat pads join. A blank means no score was recorded. See [`codes-fat`](src/bandingCodes.ts) (`FAT_CODES`).
- **Decisions**
  - `master-import` — MAPS recommends numeric scores and gives letter equivalents. [Import v1](../../docs/apps/field/master-sheet-import.md#fat-field-fat) accepts only numeric scores, consistent with both [station CSVs](../../docs/resources/master-banding-data-workbook.md#fat).
- **Open Issues**
  - `master-import` — The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) copies any nonblank Fat value without validating the score.

### field-feather-pull

**Feather Pull** records which feathers were collected from the bird at this capture. A previous collection does not count on recapture.

- **Citation Source** — [MAPS Manual 2025, printed pp. 65–66](../../docs/resources/MAPSManual25.pdf#page=71), FTHR. PULL.
- **Entity Field** — [`banding-record.*.fields.feather_pull`](../../schemas/workspace/banding-record-created.v2.yaml) (nullable boolean)
- **Value Domain** — Both outer rectrices (left and right R6, `O`), both R3s (`X`), an inner and an outer rectrix (R1 and R6 on opposite sides, `I`), or contour feathers only (`C`). When both rectrices and contour feathers were collected, record the rectrix code. MAPS leaves the field blank when no feathers were pulled.
- **Decisions**
  - [Import v1](../../docs/apps/field/master-sheet-import.md#feather-pull-field-feather-pull) must preserve the MAPS collection type. A historical `true` means feathers were collected but the type is unspecified. Never infer a type from a boolean.
  - `master-import` — Use only `Feather Pull`. Require correction of `N` or `n` to blank if no feathers were pulled. Ignore `Feather Pull BBL` values because the [workbook formula](../../docs/resources/master-banding-data-workbook.md#feather-pull-and-blood-sample) recognizes only `I` as a collection.
- **Open Issues**
  - [Issue #50](https://github.com/kenshih/birdnerd/issues/50) tracks the representation change. [Field](../../apps/field/src/pages/OperationalWorkspacePage.tsx) records only whether feathers were pulled. The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) prioritizes the BBL flag and accepts `N` or `n` as false. It loses the type on [all 27 June captures with `I`](../../docs/resources/master-banding-data-workbook.md#feather-pull-and-blood-sample).

### field-flight-feather-molt

**Flight Feather Molt (FF Molt)** records active replacement or juvenile growth of the primaries and secondaries at capture. MAPS excludes the tail feathers from this observation.

- **Citation Source** — [MAPS Manual 2025, printed pp. 57–58](../../docs/resources/MAPSManual25.pdf#page=63), FF MOLT.
- **Entity Field** — [`banding-record.*.fields.ff_molt`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — None (`N`), adventitious replacement after accidental loss (`A`), symmetric or nearly symmetric molt (`S`), or initial flight feather growth in a fledgling (`J`). A blank means no observation was recorded. See [`codes-flight-feather-molt`](src/bandingCodes.ts) (`FF_MOLT_CODES`).
- **Decisions**
  - `master-import` — [Import v1](../../docs/apps/field/master-sheet-import.md#flight-feather-molt-field-flight-feather-molt) accepts only the letter codes MAPS recommends for these categories.
- **Open Issues**
  - Field and [`term-flight-feather-molt`](src/lexicon.ts) describe `A` as asymmetrical. MAPS defines it by accidental loss and describes asymmetry as typical.
  - `master-import` — The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) copies any nonblank `FF Molt IBP` value and ignores `FF Molt BBL`. The [exporter](../../apps/field/src/utils/agencyExport.ts) treats a stored `0` as `N` for BBL but copies it unchanged to `FF Molt IBP`.

### field-flight-feather-wear

**Flight Feather Wear (FF Wear)** records the degree of wear on the outer four or five primaries at capture.

- **Citation Source** — [MAPS Manual 2025, printed pp. 58–59](../../docs/resources/MAPSManual25.pdf#page=64), FF WEAR.
- **Entity Field** — [`banding-record.*.fields.ff_wear`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — From no wear (`0`) to excessive wear (`5`). A blank means no score was recorded. See [`codes-flight-feather-wear`](src/bandingCodes.ts) (`FF_WEAR_CODES`).
- **Decisions**
  - `master-import` — [Import v1](../../docs/apps/field/master-sheet-import.md#flight-feather-wear-field-flight-feather-wear) accepts only the numeric scores preferred by MAPS and used in both [station CSVs](../../docs/resources/master-banding-data-workbook.md#flight-feather-wear).
- **Open Issues**
  - `master-import` — The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) copies any nonblank Flight Feather Wear value without validating the score.

### field-how-aged

**How Aged** records the criteria the bander used to determine the bird's age at capture.

- **Citation Source** — [MAPS Manual 2025, printed pp. 49–50](../../docs/resources/MAPSManual25.pdf#page=55), HOW AGED.
- **Entity Field** — [`banding-record.*.fields.how_aged` and `how_aged_2`](../../schemas/workspace/banding-record-created.v2.yaml), primary and secondary criteria.
- **Value Domain** — Up to two criteria in order of importance. MAPS requires at least one for a known age and an explanatory [note](#field-notes) for Other. Juvenile body plumage and other plumage are distinct criteria. See [`codes-how-aged`](src/bandingCodes.ts) (`HOW_AGED_CODES`) for the current Field choices.
- **Decisions**
  - [Storage strategy](../../docs/apps/field/tech-specifications.md#ibp-vs-bbl-storage-strategy) — Prefer IBP codes for both criteria where they preserve the observation. Keep existing BBL-coded records readable.
  - `master-import` — [Import v1](../../docs/apps/field/master-sheet-import.md#how-aged-field-how-aged) preserves the IBP distinction between juvenile and other plumage in either position.
- **Open Issues**
  - [Issue #40](https://github.com/kenshih/birdnerd/issues/40) tracks reconciliation of [workbook codes](../../docs/resources/master-banding-data-workbook.md#age-and-how-aged) and [Field's labels](src/bandingCodes.ts) before moving to IBP storage. For example, `RC` means “Re-captured bird with USGS band” in the workbook and “Rectrix Color” in Field.
  - `master-import` — The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) ignores the primary IBP code and copies the BBL code without validating it. The [legacy tests](../../apps/field/src/utils/masterSheetImport.test.ts) show that an unrecognized second criterion such as `Z` triggers a warning and is discarded.
  - [Field validation](../../apps/field/src/utils/validation.ts) checks for a missing note with BBL `OT` in either position. It does not recognize IBP `O` for the [same check](../../docs/apps/field/master-sheet-import.md#other-aging-criterion-without-a-note).
  - `ibp-export` — Field currently offers only `PL` for plumage. The [legacy round trip](../../docs/resources/round-trip-findings.md#minor-differences-from-translating-between-the-ibp-and-bbl-code-systems) changed five `J` values to `P`. How should IBP export handle existing `PL` records when the original criterion is unknown?

### field-how-sexed

**How Sexed** records the criteria the bander used to determine the bird's sex at capture.

- **Citation Source** — [MAPS Manual 2025, printed p. 51](../../docs/resources/MAPSManual25.pdf#page=57), HOW SEXED.
- **Entity Field** — [`banding-record.*.fields.how_sexed` and `how_sexed_2`](../../schemas/workspace/banding-record-created.v2.yaml), primary and secondary criteria.
- **Value Domain** — Up to two criteria in order of importance. MAPS distinguishes juvenile plumage from other plumage and requires an explanatory note for Other. See [`codes-how-sexed`](src/bandingCodes.ts) (`HOW_SEXED_CODES`) for Field's current choices.
- **Decisions**
  - [Storage strategy](../../docs/apps/field/tech-specifications.md#ibp-vs-bbl-storage-strategy) — Preserve criterion order and read historical BBL-coded records after the move to IBP. Derive agency codes at export.
  - `master-import` — [Import v1](../../docs/apps/field/master-sheet-import.md#how-sexed-field-how-sexed) uses the nine MAPS criteria in both IBP columns, including juvenile plumage (`J`) and excluding feather wear (`F`) despite the [workbook conversion](../../docs/resources/master-banding-data-workbook.md#sex-and-how-sexed).
  - `master-import` — [Import v1](../../docs/apps/field/master-sheet-import.md#how-sexed-bbl) accepts the 11 [mapped BBL codes](field-mappings.csv), preserving `CC` unchanged. Any other nonblank value is a row error, including the seven unsupported workbook codes and `FALSE`.
- **Open Issues**
  - [Issue #42](https://github.com/kenshih/birdnerd/issues/42) tracks code reconciliation and the transition to IBP storage across entry, import, validation, historical records and exports.
  - `master-import` — Which of the [workbook codes](../../docs/resources/master-banding-data-workbook.md#sex-and-how-sexed) missing from Field (`BO`, `DN`, `FF`, `FS`, `IC`, `LL`, `RC`) should BirdNerd support, and how should it represent them? The legacy importer passes all seven through without validation.
  - What does `CC` mean in BBL How Sexed? The [station's copy of the BBL upload template](../../docs/resources/master-banding-data-workbook.md#sex-and-how-sexed) says “Combination of characteristics/measurements.” [Field](src/bandingCodes.ts) labels it “Cloacal Characters.” [MAPS, printed p. 51](../../docs/resources/MAPSManual25.pdf#page=57) defines `C` (cloacal protuberance), which the workbook converts to `CL`. MAPS gives no definition for BBL `CC`. Verify the meaning against an official BBL source before assigning an IBP equivalent or reinterpreting existing records.
  - `master-import` — The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) reads the primary criterion only from BBL. When BBL is blank, it leaves the criterion unset even if IBP supplies a valid code, as in [three June captures](../../docs/resources/master-banding-data-workbook.md#sex-and-how-sexed). It warns and drops secondary codes missing from its conversion table, including valid `J`, `I`, `W` and `T`.
  - `master-import` — The [legacy test for `FALSE`](../../apps/field/src/utils/masterSheetImport.test.ts) expects a warning and a blank BBL criterion. The importer passes other unrecognized BBL values through unchanged.
  - [Field validation](../../apps/field/src/utils/validation.ts) checks for a missing note with BBL `OT` in either position. It does not recognize IBP `O` for the [same check](../../docs/apps/field/master-sheet-import.md#other-sexing-criterion-without-a-note).
  - `ibp-export` — [IBP export](../../apps/field/src/utils/agencyExport.ts) writes some two-letter codes directly into the IBP columns, including `MB`, `WL`, `TL` and `OT`.

### field-juvenile-body-plumage

**Juvenile Body Plumage** records how much juvenile body plumage remains at capture. Exclude flight feathers and wing coverts, even when a bird retains them after its preformative body molt.

- **Citation Source** — [MAPS Manual 2025, printed pp. 59–60](../../docs/resources/MAPSManual25.pdf#page=65), JUV. BDY PL.
- **Entity Field** — [`banding-record.*.fields.juv_body_plumage`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — None remaining (`0`), less than half (`1`), more than half but incomplete (`2`), or full juvenile body plumage, including initial growth before the preformative molt (`3`). A blank means no score was recorded. See [`codes-juvenile-body-plumage`](src/bandingCodes.ts) (`JUV_BODY_PLUMAGE_CODES`).
- **Decisions**
  - `master-import` — [Import v1](../../docs/apps/field/master-sheet-import.md#juvenile-body-plumage-field-juvenile-body-plumage) accepts only the numeric scores preferred by MAPS. The [observed `J`](../../docs/resources/master-banding-data-workbook.md#juvenile-body-plumage) has no MAPS equivalent in this field.
- **Open Issues**
  - Field labels `3` as “Heavy” and [`term-juvenile-body-plumage`](src/lexicon.ts) describes “heavy retention.” MAPS defines `3` as “Full.” A bird that has begun replacing its juvenile body plumage can still retain more than half (`2`).
  - `master-import` — The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) copies any nonblank `Juv. Body Plumage` value without validating the score.

### field-molt-limits-body-plumage

**Molt Limits – Body Plumage** records the feather generations on the head, upperparts and underparts, including the underwing coverts. [Juvenile Body Plumage](#field-juvenile-body-plumage) records the proportion of juvenile plumage remaining.

- **Citation Source** — [MAPS Manual 2025, printed pp. 60–63](../../docs/resources/MAPSManual25.pdf#page=66), Molt Limits & Plumage, `BODY PLUM.`.
- **Entity Field** — [`banding-record.*.fields.molt_limits_body_plum`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — The feather generation or combination of generations present in the tract. Blank means unexamined. Unknown (`U`) means examined but uncertain. See [`codes-molt-limits`](src/bandingCodes.ts) (`MOLT_LIMITS_CODES`).
- **Open Issues**
  - `master-import` — The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) copies [`L?` in Body Plum](../../docs/resources/master-banding-data-workbook.md#molt-limits-and-plumage) unchanged. [Import v1](../../docs/apps/field/master-sheet-import.md#feather-tract-codes) flags it as a row error.

### field-molt-limits-non-feather

**Molt Limits – Non-feather Parts** records whether features of the bill, mouth, eyes, legs, feet or other non-feathered parts suggest a juvenile bird.

- **Citation Source** — [MAPS Manual 2025, printed pp. 60–63](../../docs/resources/MAPSManual25.pdf#page=66), Molt Limits & Plumage, `NON-FEATH`.
- **Entity Field** — [`banding-record.*.fields.molt_limits_non_feather`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — Juvenile characteristics (`J`), non-juvenile characteristics (`N`) or examined but uncertain (`U`). Blank means unexamined.
- **Decisions**
  - `master-import` — [Import v1](../../docs/apps/field/master-sheet-import.md#non-feather-parts) accepts the three codes MAPS describes for non-feathered parts. The [station CSVs](../../docs/resources/master-banding-data-workbook.md#molt-limits-and-plumage) contain only `J`, `N` and blanks.
  - `master-import` — [Warn about a missing note](../../docs/apps/field/master-sheet-import.md#non-feather-observation-without-a-note) and preserve the observation. [MAPS, printed p. 90](../../docs/resources/MAPSManual25.pdf#page=96) requires a note for electronic submission.
- **Open Issues**
  - [Field's selector](../../apps/field/src/pages/OperationalWorkspacePage.tsx) offers all ten [`codes-molt-limits`](src/bandingCodes.ts) choices for this field, including seven that describe feather generations. The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) copies any nonblank value without validation.

### field-molt-limits-primaries

**Molt Limits – Primaries** records plumage in the primary flight feathers, excluding their coverts.

- **Citation Source** — [MAPS Manual 2025, printed pp. 60–63](../../docs/resources/MAPSManual25.pdf#page=66), Molt Limits & Plumage, `PRIMARIES`.
- **Entity Field** — [`banding-record.*.fields.molt_limits_pp`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — The feather generation or combination of generations present in the tract. Blank means unexamined. Unknown (`U`) means examined but uncertain. See [`codes-molt-limits`](src/bandingCodes.ts) (`MOLT_LIMITS_CODES`).

### field-molt-limits-primary-coverts

**Molt Limits – Primary Coverts** records plumage in the feathers covering the bases of the primaries.

- **Citation Source** — [MAPS Manual 2025, printed pp. 60–63](../../docs/resources/MAPSManual25.pdf#page=66), Molt Limits & Plumage, `PRI. COVS`.
- **Entity Field** — [`banding-record.*.fields.molt_limits_p_covs`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — The feather generation or combination of generations present in the tract. Blank means unexamined. Unknown (`U`) means examined but uncertain. See [`codes-molt-limits`](src/bandingCodes.ts) (`MOLT_LIMITS_CODES`).
- **Open Issues**
  - `master-import` — The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) copies [`P` and `JF` in P covs](../../docs/resources/master-banding-data-workbook.md#molt-limits-and-plumage) unchanged. [Import v1](../../docs/apps/field/master-sheet-import.md#feather-tract-codes) flags both as row errors.

### field-molt-limits-rectrices

**Molt Limits – Rectrices** records plumage in the tail feathers.

- **Citation Source** — [MAPS Manual 2025, printed pp. 60–63](../../docs/resources/MAPSManual25.pdf#page=66), Molt Limits & Plumage, `RECTRICES`.
- **Entity Field** — [`banding-record.*.fields.molt_limits_rec`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — The feather generation or combination of generations present in the tract. Blank means unexamined. Unknown (`U`) means examined but uncertain. See [`codes-molt-limits`](src/bandingCodes.ts) (`MOLT_LIMITS_CODES`).

### field-molt-limits-secondaries

**Molt Limits – Secondaries** records plumage in the secondary flight feathers, excluding tertials and secondary coverts.

- **Citation Source** — [MAPS Manual 2025, printed pp. 60–63](../../docs/resources/MAPSManual25.pdf#page=66), Molt Limits & Plumage, `SECONDS`.
- **Entity Field** — [`banding-record.*.fields.molt_limits_ss`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — The feather generation or combination of generations present in the tract. Blank means unexamined. Unknown (`U`) means examined but uncertain. See [`codes-molt-limits`](src/bandingCodes.ts) (`MOLT_LIMITS_CODES`).
- **Decisions**
  - `master-import` — [Import v1](../../docs/apps/field/master-sheet-import.md#feather-tract-codes) accepts the full MAPS set for all seven feather fields. [Auxiliary preformative feathers](../../docs/apps/field/master-sheet-import.md#auxiliary-preformative-feathers) (`X`) with an adult age trigger a warning.
- **Open Issues**
  - `ibp-export` — The `SS` mapping uses the MAPS paper protocol. Confirm whether the electronic submission format imposes additional restrictions.
  - [BirdNerd labels](../../docs/resources/research-banding-codes-reconciliation.md#real-inconsistencies-need-attention) `M` as “Molt” and `X` as “Mixed Formative & Alternate”. MAPS defines them as “Mixed” and “Auxiliary preformative” (p. 62).

### field-molt-limits-secondary-coverts

**Molt Limits – Secondary Coverts** records plumage across the greater, median, lesser, carpal and alula coverts and the alula itself.

- **Citation Source** — [MAPS Manual 2025, printed pp. 60–63](../../docs/resources/MAPSManual25.pdf#page=66), Molt Limits & Plumage, `SEC. COVS`.
- **Entity Field** — [`banding-record.*.fields.molt_limits_s_covs`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — The feather generation or combination of generations present in the tract. Blank means unexamined. Unknown (`U`) means examined but uncertain. See [`codes-molt-limits`](src/bandingCodes.ts) (`MOLT_LIMITS_CODES`).
- **Decisions**
  - `master-import` — [Import v1](../../docs/apps/field/master-sheet-import.md#secondary-coverts) preserves the single MAPS observation. The [master sheet](../../docs/resources/master-banding-data-workbook.md#molt-limits-and-plumage) supplies no separate alula observation.
- **Open Issues**
  - How should Field reconcile the MAPS grouping with [separate G Covs and Alula controls](../../apps/field/src/pages/OperationalWorkspacePage.tsx) and existing records? [`term-secondary-coverts`](src/lexicon.ts) treats S Covs and G Covs as synonyms, but greater coverts are only part of the MAPS group.

### field-molt-limits-tertials

**Molt Limits – Tertials** records plumage in the innermost secondaries, assessed separately from the [other secondaries](#field-molt-limits-secondaries).

- **Citation Source** — [MAPS Manual 2025, printed pp. 60–63](../../docs/resources/MAPSManual25.pdf#page=66), Molt Limits & Plumage, `TERTIALS`.
- **Entity Field** — [`banding-record.*.fields.molt_limits_tert`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — The feather generation or combination of generations present in the tract. Blank means unexamined. Unknown (`U`) means examined but uncertain. See [`codes-molt-limits`](src/bandingCodes.ts) (`MOLT_LIMITS_CODES`).
- **Decisions**
  - `master-import` — [Import v1](../../docs/apps/field/master-sheet-import.md#feather-tract-codes) accepts `A` (alternate) in `Tert` without warning. When assessing molt, banders often treat tertials more like body feathers than other flight feathers. The [June snapshot](../../docs/resources/master-banding-data-workbook.md#molt-limits-and-plumage) includes six examples.

### field-net

**Net** identifies the net site at the [Station](#field-station) where the bird was captured.

- **Citation Source** — [MAPS Manual 2025, printed p. 65](../../docs/resources/MAPSManual25.pdf#page=71), NET, and [p. 90](../../docs/resources/MAPSManual25.pdf#page=96), electronic submission.
- **Entity Field** — [`banding-record.*.fields.net_id`](../../schemas/workspace/banding-record-created.v2.yaml) references a [Net](../../schemas/workspace/net-created.v1.yaml) by its UUID. The Station's designation is `net.*.fields.label`.
- **Value Domain** — A net site designated by the Station. Blank means no Net was recorded. MAPS uses `?` when the net number is unknown.
- **Decisions**
  - `master-import` — MAPS calls for two numeric digits on paper and the original designation, preferably two digits, in electronic submissions. [Import v1](../../docs/apps/field/master-sheet-import.md#net-field-net) accepts [local labels](../../docs/resources/master-banding-data-workbook.md#net) as text and preserves leading zeros.
  - `master-import` — Match labels within the Station without regard to case. Keep the configured spelling and require review if more than one Net matches.
  - `master-import` — A historical capture may reference a Net that is no longer in use. Accept a unique match to an inactive Net with a warning and leave it inactive.
  - `master-import` — An unmatched Net label is a row error even if a Net at another Station has the same label. Only an [Admin](../../docs/adr/0018-operational-event-catalog.md) can configure Nets.
  - `master-import` — Warn about a blank Net only on bird captures other than [rehabilitated birds](../../docs/resources/master-banding-data-workbook.md#net) (`Status` = `700`).
  - `master-import` — Any nonblank Net, including `?`, is a row error on a lost or destroyed band row. [MAPS, printed p. 38](../../docs/resources/MAPSManual25.pdf#page=44) omits Net from the fields for these rows.
  - `master-import` — Accept `?` with a warning. Both `?` and blank leave `net_id` unset, so the saved Record loses the distinction.

### field-notes

**Notes** provide supplementary information about a capture or the loss or destruction of a band.

- **Citation Source** — [MAPS Manual 2025, printed pp. 65–66](../../docs/resources/MAPSManual25.pdf#page=71), NOTE NUMBER and NOTE, and [p. 90](../../docs/resources/MAPSManual25.pdf#page=96), electronic NOTE and NOTES.
- **Entity Field** — [`banding-record.*.fields.notes`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — Free text describing observations or circumstances. Blank means no note was recorded.
- **Decisions**
  - `master-import` — The [master sheet](../../docs/resources/master-banding-data-workbook.md#note) asks for the written note. [Import v1](../../docs/apps/field/master-sheet-import.md#note-field-notes) preserves the full text after trimming surrounding whitespace.
- **Open Issues**
  - `master-import` — The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) splits lines before decoding quotes, so it cannot read a [quoted multiline note](../../docs/apps/field/master-sheet-import.md#csv-quoting) as one cell.

### field-sex

**Sex** records the result of sex determination at capture.

- **Citation Source** — [MAPS Manual 2025, printed pp. 50–51](../../docs/resources/MAPSManual25.pdf#page=56), SEX.
- **Entity Field** — [`banding-record.*.fields.sex`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — Male, female, indeterminable after an attempt, or determination not attempted. A blank means no result was recorded. See [`codes-sex`](src/bandingCodes.ts) (`SEX_CODES`) for Field's current choices.
- **Decisions**
  - `master-import` — [Import v1](../../docs/apps/field/master-sheet-import.md#sex-field-sex) preserves the distinction between `U` (indeterminable), `X` (not attempted) and blank.
- **Open Issues**
  - [Field bug #43](https://github.com/kenshih/birdnerd/issues/43) — The [Sex selector](../../apps/field/src/pages/OperationalWorkspacePage.tsx) omits `X` (not attempted). Both [station CSVs](../../docs/resources/master-banding-data-workbook.md#sex-and-how-sexed) contain it and the [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) preserves it.
  - `master-import` — The legacy importer copies any nonblank `Sex` value unchanged and gives no warning for a blank on a capture. V1 converts numeric equivalents to letters, flags unrecognized values as row errors and warns about missing sex on captures.

### field-skull

**Skull** records the extent of skull pneumatization observed at capture.

- **Citation Source** — [MAPS Manual 2025, printed pp. 51–53](../../docs/resources/MAPSManual25.pdf#page=57), SKULL.
- **Entity Field** — [`banding-record.*.fields.skull`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — From no pneumatization (`0`) to complete pneumatization (`6`). An examined skull whose extent of pneumatization could not be determined scores `8`. A blank means no score was recorded. See [`codes-skull`](src/bandingCodes.ts) (`SKULL_CODES`).
- **Decisions**
  - `master-import` — MAPS permits letters in the field and requests numeric scores for submission. [Import v1](../../docs/apps/field/master-sheet-import.md#skull-field-skull) accepts only numeric scores, consistent with both [station CSVs](../../docs/resources/master-banding-data-workbook.md#skull).
- **Open Issues**
  - [Field bug #44](https://github.com/kenshih/birdnerd/issues/44) — The selector and [`term-skull-ossification`](src/lexicon.ts) describe `0` as “No skull visible”, confusing it with `8`.
  - `master-import` — The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) copies any nonblank Skull value without validating the score.

### field-species

**Species** records the bander's identification of the bird at capture.

- **Citation Source** — [MAPS Manual 2025, printed p. 41](../../docs/resources/MAPSManual25.pdf#page=47), SPECIES NAME and SPECIES ALPHA CODE.
- **Entity Field** — [`banding-record.*.fields.species_code`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — A species, hybrid or broader identification such as “Unidentified Chickadee” (`UNCH`). A blank means no identification was recorded. See [`SPECIES_LIST`](../../apps/field/src/data/species.ts).
- **Decisions**
  - `master-import` — The [v1 species rule](../../docs/apps/field/master-sheet-import.md#species-identification-field-species) uses `ALPHA Code` for identification and `Species Name` as a cross-check.
  - `master-import` — An unrecognized nonblank code is a [row error](../../docs/apps/field/master-sheet-import.md#preview-outcomes). A name mismatch with a recognized code or a missing code on a bird capture remains a warning.
- **Open Issues**
  - `master-import` — The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) silently accepts unrecognized codes. It also omits the warnings for mismatched names and missing codes on bird captures.
  - `master-import` — [Issue #39](https://github.com/kenshih/birdnerd/issues/39) tracks the discrepancy between `WWVI` in the June 2026 CSV and IBP's `WEWV` for Western Warbling Vireo.

### field-wing-chord

**Wing Chord** records the length of the bird's folded, unflattened wing from the carpal joint to the tip of the longest primary.

- **Citation Source** — [MAPS Manual 2025, printed p. 64](../../docs/resources/MAPSManual25.pdf#page=70), WING.
- **Entity Field** — [`banding-record.*.fields.wing`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — Length in millimetres, recorded to the nearest millimetre under MAPS. Blank means no wing chord was recorded.
- **Decisions**
  - `master-import` — [Import v1](../../docs/apps/field/master-sheet-import.md#measurement-precision) preserves fractional millimetres with a warning to avoid rounding historical observations.
  - `master-import` — [Import v1](../../docs/apps/field/master-sheet-import.md#sex-determined-by-wing-length-alone) warns when wing chord alone supports a male or female determination. Species ranges cannot establish whether the bander had population-specific data.
- **Open Issues**
  - `master-import` — The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) (`num`) accepts zero and negative lengths, reads `75mm` as `75` and silently drops `~75`. [Import v1](../../docs/apps/field/master-sheet-import.md#measurement-values) flags each as a row error.

### field-wrp

**WRP** records the bird's molt cycle, molt status and plumage at capture using the [Wolfe–Ryder–Pyle system](src/lexicon.ts) (`term-wrp`).

- **Citation Source** — [MAPS Manual 2025, printed pp. 45–49](../../docs/resources/MAPSManual25.pdf#page=51), WRP.
- **Entity Field** — [`banding-record.*.fields.wrp`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — The three core characters describe the cycle, molt status and current or incoming plumage. An optional prefix qualifies the observation. Blank means no observation was recorded. An explicit unknown code can still convey information. For example, `UCU` records a bird outside active molt whose cycle and plumage are unknown. See [`codes-wrp`](src/bandingCodes.ts) (`WRP_CODES`) for Field's choices.
- **Decisions**
  - `master-import` — [Import v1](../../docs/apps/field/master-sheet-import.md#wrp-field-wrp) keeps WRP separate from [calendar age](#field-age). [MAPS, printed p. 46](../../docs/resources/MAPSManual25.pdf#page=52) explains why neither determines the other.
  - `master-import` — To preserve historical observations, the [WRP mapping](field-mappings.csv) includes the full [workbook lookup list](../../docs/resources/master-banding-data-workbook.md#wrp) independently of the choices offered for new entries.
  - `master-import` — [Warn when supporting observations are missing](../../docs/apps/field/master-sheet-import.md#wrp-without-supporting-observations). The check covers their presence only. Assessing whether they justify the WRP determination remains a scientific judgment.
- **Open Issues**
  - [Field bug #41](https://github.com/kenshih/birdnerd/issues/41) — The [WRP selector](../../apps/field/src/pages/OperationalWorkspacePage.tsx) omits `DCA` (definitive cycle alternate plumage) and `UCU` (unknown cycle, unknown plumage). [MAPS, printed pp. 47–48](../../docs/resources/MAPSManual25.pdf#page=53) defines both. Both occur in the [station CSVs](../../docs/resources/master-banding-data-workbook.md#wrp).
  - `master-import` — The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) copies any nonblank WRP value without validation. [Import v1](../../docs/apps/field/master-sheet-import.md#wrp-field-wrp) normalizes adjunct spellings such as `H-FCF` to `HFCF` and treats unrecognized codes, including `OT`, as row errors.
  - The [lexicon](src/lexicon.ts) describes WRP as replacing HY/AHY. MAPS records calendar age and WRP separately.

## Session Fields

### field-session-date

**Session Date** records the calendar day of banding activity at the Station.

- **Citation Source** — [MAPS Manual 2025, printed p. 64](../../docs/resources/MAPSManual25.pdf#page=70), DATE (MO/DAY), and [p. 38](../../docs/resources/MAPSManual25.pdf#page=44), Lost and destroyed bands.
- **Entity Field** — [`session.*.fields.session_date`](../../schemas/workspace/session-created.v2.yaml)
- **Value Domain** — A calendar date at the Station. Blank means no date was recorded.
- **Decisions**
  - `master-import` — The [v1 date rule](../../docs/apps/field/master-sheet-import.md#session-date-field-session-date) requires a valid date to assign a row to a Session. The operator must correct an incomplete or invalid date or exclude the row.
- **Open Issues**
  - `master-import` — The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) (`toISODate`) checks month and day separately. It accepts impossible dates such as February 31 and numeric prefixes such as `6x`. It [rejects missing dates](../../apps/field/src/utils/masterSheetImport.test.ts).

### field-station

**Station** identifies the banding operation where the Session took place.

- **Citation Source** — [MAPS Manual 2025, printed p. 64](../../docs/resources/MAPSManual25.pdf#page=70), STATION, and [p. 38](../../docs/resources/MAPSManual25.pdf#page=44), Lost and destroyed bands.
- **Entity Field** — [`session.*.fields.station_id`](../../schemas/workspace/session-created.v2.yaml) references the Station identified on the sheet by [`station.*.fields.agency_code`](../../schemas/workspace/station-created.v1.yaml).
- **Value Domain** — A banding station. MAPS identifies it by the four-character code assigned at registration. Blank means no Station was recorded.
- **Decisions**
  - `master-import` — The [v1 Station rule](../../docs/apps/field/master-sheet-import.md#station-field-station) requires a Station on every row, including lost and destroyed bands.
  - `master-import` — BirdNerd restricts the four characters to letters to match the Station's agency code. Both [observed codes](../../docs/resources/master-banding-data-workbook.md#station) meet that requirement.
  - `master-import` — An unrecognized Station code is a row error. Only an [Admin](../../docs/adr/0018-operational-event-catalog.md) can configure Stations in the target Workspace.
  - `master-import` — Historical records can refer to a Station that no longer operates. Accept a unique match to an inactive Station with a warning and leave it inactive.
- **Open Issues**
  - [Station agency codes #49](https://github.com/kenshih/birdnerd/issues/49) — Should a nonblank agency code be unique within a Workspace, or is explicit reconciliation during import sufficient? If two Stations share `GCFS`, the code alone cannot identify the Station UUID for the Session.
  - `master-import` — The [legacy importer](../../apps/field/src/utils/masterSheetImport.ts) trims the code but accepts any nonblank text and preserves its case. The [legacy lookup](../../apps/field/src/utils/applyMasterImport.ts) creates a placeholder Location for an unmatched code, so `gcfs` and `GCFS` can produce separate Locations.
