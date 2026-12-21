# Notice

## Data

All figures are derived from open data published by the Department of Statistics Malaysia (DOSM) through
[OpenDOSM](https://open.dosm.gov.my). Source snapshots are kept in `data/raw/`; `data/sources.csv` records each table's
row count, date range, `Last-Modified`, `ETag` and SHA-256.

### Licence: CC BY 4.0 (checked on 2026-12-21)

Each OpenDOSM data catalogue page states: "This data is made open under the Creative Commons Attribution 4.0
International License (CC BY 4.0)" (licence text: <https://creativecommons.org/licenses/by/4.0/>). Source: Department of
Statistics Malaysia.

What was checked: the catalogue page of **79 of the 80** source tables was opened and each states CC BY 4.0
(`cpi_*` tables are listed there as `cpi_headline`, `cpi_core`, `cpi_state` and so on; `mei` as `economic_indicators`).
**One table, `productivity_annual_p14`, has no catalogue page that this project could find**, so its licence is
unconfirmed; it is published in the same `labour` folder as the others. Not checked: DOSM's website terms of use and any
terms outside the catalogue pages (no link to them was found on open.dosm.gov.my).

### Attribution and changes (required by CC BY 4.0)

Contains data from the Department of Statistics Malaysia (DOSM), obtained through OpenDOSM and licensed under
CC BY 4.0. **The data was changed**: filtered, aggregated, joined across tables, converted to indices and growth rates,
deflated with the consumer price index, and used in statistical comparisons. These changes are this project's, not DOSM's.
Do not read the results as DOSM's own figures or as endorsed by DOSM.

This project is independent and is not endorsed by, or an official product of, DOSM.

## Software

The site uses no third-party libraries, fonts or CDN assets. Charts are hand-written SVG.
