# BirdNerd shared domain reference

Start here to trace a banding field from a form, file, or line of code to its
meaning and the sources behind it. Field and OCR share the domain types and
reference data exported by [`@birdnerd/shared`](src/index.ts).

## Where to look

| Question | Owner | Example identifier |
| --- | --- | --- |
| What does a term or coded value mean? | The [**lexicon**](src/lexicon.ts) owns definitions, abbreviations, and aliases. | `term-secondaries` |
| How does a code system represent a meaning? | A [**code table**](src/bandingCodes.ts) maps codes to the terms they represent. | `codes-molt-limits` |
| What do we record? | The [**field reference**](fields.md) describes the observation, its units, and any applicable code table. | `field-molt-limits-secondaries` |

For example, the master-sheet header `SS` means **secondaries**, a feather
tract. A value in that column describes the molt limits observed on those
feathers. The field connects the term to the right code table.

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

Keep column names, conversions, and reconciliation rules in the relevant
[workflow or format specification](../../docs/apps/field/). Version the format
there. [Event Contracts](../../schemas/) define persisted representations.
The [domain glossary](../../CONTEXT.md) explains concepts such as Workspace
and Session.

## Stable references

- Give each concept one unique, lowercase kebab-case identifier beginning with
  `term-`, `codes-`, or `field-`. Keep it when a label, property, or format
  changes. Give a distinct meaning a new identifier.
- Add identifiers as you [document each field](fields.md#writing-an-entry).
  Use the field identifier alone as its Markdown heading. Put term and code
  table identifiers in comments beside their definitions. These are plain
  text references and require no changes to runtime data.
- In Markdown, use relative links to field headings. For TypeScript, link to
  the file and name the symbol or term identifier so line moves are harmless.
  In source comments, use a repository-relative reference such as
  `@see packages/shared/fields.md#field-molt-limits-secondaries`.
- To find uses, search the repository for the exact identifier. Keep references
  at the point of use so there is no separate list of consumers to maintain.

## Package boundary

Keep shared data independent of React, routing, app state, IndexedDB, and
service workers. The [Banding domain module](../../docs/adr/0010-banding-domain-module.md)
owns commands, validation, Event decisions, and projections.
