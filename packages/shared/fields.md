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

## Banding Record Fields

### field-age

**Age** records the bird's age class at capture.

- **Citation Source** — The [MAPS Manual 2025, printed p. 42](../../docs/resources/MAPSManual25.pdf#page=48)
  defines age classes.
- **Entity Field** — [`banding-record.*.fields.age`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — MAPS age classes use the hatch year relative to the capture year, with a separate Local class for young birds incapable of sustained flight. A blank means no age was recorded. See [`codes-age`](src/bandingCodes.ts) (`AGE_CODES`).
- **Decisions**
  - `master-import` — To [preserve explicit unknowns](https://github.com/kenshih/birdnerd/commit/029f2a5b8262e72b56f384689f3a32f42f2ad29c), the legacy importer stored `U` for a numeric `0` or a blank number paired with `U`.
- **Open Issues**
  - `master-import` — MAPS distinguishes an inconclusive attempt (`0`) from no attempt (`9`). The [workbook age key](../../docs/resources/master-banding-data-workbook.md#master) and BirdNerd's age choices omit `9`. Confirm whether the sheet permits `9` and how to preserve that distinction.
  - `ibp-export` — Confirm the required age columns and whether [unknown age](../../docs/resources/round-trip-findings.md#by-design-app-stores-a-normalized-subset) should be blank, `0`, or `U` in `Age NUMBER`.
  - `bbl-new-export` and `bbl-recapture-export` — Both [upload templates](../../docs/resources/master-banding-data-workbook.md#bbl-upload-templates) request an alphabetic age code. [BirdNerd](../../apps/field/src/utils/agencyExport.ts) writes the stored code directly, so `6` stays `6` instead of `ASY`. Confirm the recapture code list and whether either upload permits blank age.

### field-molt-limits-secondaries

**Molt Limits – Secondaries** records plumage in the secondary flight feathers, excluding tertials and secondary coverts.

- **Citation Source** — [MAPS Manual 2025, printed pp. 60–63](../../docs/resources/MAPSManual25.pdf#page=66), Molt Limits & Plumage, `SECONDS`.
- **Entity Field** — [`banding-record.*.fields.molt_limits_ss`](../../schemas/workspace/banding-record-created.v2.yaml)
- **Value Domain** — The feather generation or combination of generations present in the tract. Blank means unexamined. Unknown (`U`) means examined but uncertain. See [`codes-molt-limits`](src/bandingCodes.ts) (`MOLT_LIMITS_CODES`).
- **Open Issues**
  - `master-import` — Does the master sheet allow the full MAPS set, including `X`? The [2026 summary](../../docs/resources/research-banding-codes-reconciliation.md#4-molt-limits--plumage) omits `X` from Molt Limits & Plumage.
  - `ibp-export` — The `SS` mapping uses the MAPS paper protocol. Confirm whether the electronic submission format imposes additional restrictions.
  - [BirdNerd labels](../../docs/resources/research-banding-codes-reconciliation.md#real-inconsistencies-need-attention) `M` as “Molt” and `X` as “Mixed Formative & Alternate”. MAPS defines them as “Mixed” and “Auxiliary preformative” (p. 62).
