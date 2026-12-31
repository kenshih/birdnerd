# BirdNerd shared domain reference

Start here to trace a banding field from a form, file, or line of code to its
meaning and the sources behind it. Field and OCR share the domain types and
reference data exported by [`@birdnerd/shared`](src/index.ts).

## Where to look

| Question | Owner | Example identifier |
| --- | --- | --- |
| What does a term or coded value mean? | The [**lexicon**](src/lexicon.ts) owns definitions, abbreviations, and aliases. | `term-secondaries` |
| How does a code system represent a meaning? | A [**code table**](src/bandingCodes.ts) maps codes to the terms they represent. | `codes-molt-limits` |
| What do we record? | The [**field reference**](fields.md) describes the observation, its units, and any applicable code table. | [`field-molt-limits-secondaries`](fields.md#field-molt-limits-secondaries) |
| How does a field appear in a file? | The [**field mappings**](field-mappings.csv) connect a field to each external column and its constraints. | `field-age` in `master-import` |

In the master sheet, the header `SS` names the [secondary flight feathers](fields.md#field-molt-limits-secondaries).
The cell describes their plumage. In the [Age](fields.md#field-age) column,
`ASY` appears in the cell itself and means **After Second Year**.

```mermaid
flowchart TD
    Workflow["Workflow or format specification"] --> Field
    Code["Source code and tests"] --> Field
    subgraph Shared["packages/shared"]
        Field["<b>field reference</b>"] -->|uses| Table["<b>code table</b>"]
        Field -->|refers to| Term["<b>lexicon</b> term"]
        Table -->|encodes| Term
    end
    Field --> Decision["BirdNerd decision"]
    Term --> Source["Primary source"]
    Table --> Source
```

Keep rules that span columns or rows in the relevant workflow or format
specification. For the master CSV header and its validation rules, see
[Master-sheet CSV import v1](../../docs/apps/field/master-sheet-import.md).
[Event Contracts](../../schemas/) define persisted representations.
The [domain glossary](../../CONTEXT.md) explains concepts such as Workspace
and Session.

## Stable references

- Give each concept one unique, lowercase kebab-case identifier beginning with
  `term-`, `codes-`, or `field-`. Keep it when a label, property, or format
  changes. Give a distinct meaning a new identifier.
- Add identifiers as you [document each field](fields.md#writing-an-entry).
  These plain text references require no changes to runtime data.
- In Markdown, use relative links to field headings. For TypeScript, link to
  the file and name the symbol or term identifier so line moves are harmless.
  In source comments, use a repository-relative reference such as
  `@see packages/shared/fields.md#field-molt-limits-secondaries`.
- In workflow and format specifications, end each field-specific `##` heading
  with the applicable `field-*` IDs in parentheses. Separate multiple IDs
  with commas and link each to its heading in [fields.md](fields.md).
  Leave general headings such as `## CSV quoting` plain.
- To find uses, search the repository for the exact identifier. Keep references
  at the point of use so there is no separate list of consumers to maintain.

### Canonical ownership

Each identifier has exactly one canonical declaration. Every other occurrence
is a reference. Declare a new identifier before referencing it elsewhere.

| Identifier | Canonical declaration |
| --- | --- |
| `term-*` | A comment beside the lexicon entry in [`src/lexicon.ts`](src/lexicon.ts) |
| `codes-*` | A comment beside the code table in [`src/bandingCodes.ts`](src/bandingCodes.ts) |
| `field-*` | The identifier alone as the field heading in [`fields.md`](fields.md) |

## External field mappings

[field-mappings.csv](field-mappings.csv) is the canonical mapping table.
Each row connects a [`field_id`](fields.md) to one
external column (`target_field`) in a [target format and direction](fields.md#sources-and-representations).
Use the exact header. For example, `master-import` has two rows for
`field-age`, one for `Age NUMBER` and one for `Age`. A column can also
serve different fields. Apply the `Species Name` constraint for
[`field-species`](fields.md#field-species) on bird captures and for
[`field-capture-code`](fields.md#field-capture-code) on lost or destroyed bands.

```csv
field_id,target,target_version,target_field,constraint_kind,constraint,nullable,authority_ref,implementation_ref
```

- `constraint_kind` describes how to read `constraint`. Use `enum` for a
  comma-separated list of codes in one quoted cell, `type` for a value
  type, or `rule` for a short requirement. Read codes as text.
- `nullable` records whether the external format permits a blank cell (`true`
  or `false`). Specify any conditions in `constraint`. An explicit unknown
  code is a value. BirdNerd's handling of missing data belongs in the
  import specification.
- `authority_ref` points to a versioned source in this repository.
  `implementation_ref` points to the code to check against it. Use paths
  from the repository root with a heading, PDF page or symbol after `#`.
  Record discrepancies in the field's **Open Issues**.
- Use `TBD` for an unverified detail. If a target omits a field, record
  one row with `N/A` for the column, constraints, blank rule and implementation.
  Keep the target version and evidence for the omission. A missing row
  carries no such claim.
- When a required external column has no BirdNerd field, use `N/A` for
  `field_id` and keep the exact header in `target_field`. For example,
  [`BBL submit?`](../../docs/apps/field/master-sheet-import.md#bbl-submission-state)
  has no field ID. An ignored column that represents an existing field,
  such as `Feather Pull BBL`, keeps that field's ID.

Use one active `target_version` per target. Record the format version or
template edition, using `TBD` until verified. A sample's date or a cited
manual's publication year alone does not establish the format version.

When adding or reviewing mappings, flag any target with multiple versions.
Report the versions, affected fields and sources so the discrepancy can be
resolved. Different targets may use different versions.

## Package boundary

Keep shared data independent of React, routing, app state, IndexedDB, and
service workers. The [Banding domain module](../../docs/adr/0010-banding-domain-module.md)
owns commands, validation, Event decisions, and projections.
