# Banding field reference

Each entry describes one thing BirdNerd records across workflows. Several
columns can represent the same field, and several fields can share a code
table. See the [shared reference guide](README.md#stable-references) for
identifier and linking conventions.

## Writing an entry

Use the stable field identifier as the heading. Put the human-readable name
in the first sentence. Include only the details that apply.

```md
### field-example

**Field name** describes what is recorded and for which subject.
Give units or scale and distinguish a blank from an explicit unknown value.

- Terms — [`term-example`](src/lexicon.ts)
- Code table — [`codes-example`](src/bandingCodes.ts) (`EXAMPLE_CODES`)
- Representation — link to the owning schema or type and name the property.
- Source — cite the authority, edition, and printed page or section.
- Decision — link to the BirdNerd decision and explain any local convention.
```

Link to the lexicon for definitions and the code table for encodings.
Keep the list of codes in one place. A workflow specification can then link
to the field and describe how that workflow reads, validates, or writes it.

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
