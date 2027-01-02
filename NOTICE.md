# Notice

## Data

All figures are derived from open data published by the Department of Statistics Malaysia (DOSM) through
[OpenDOSM](https://open.dosm.gov.my). Source snapshots are kept in `data/raw/`; `data/sources.csv` records each table's
row count, date range, `Last-Modified`, `ETag` and SHA-256.

### Licence: CC BY 4.0 (checked on 2026-12-21)

Each OpenDOSM data catalogue page states: "This data is made open under the Creative Commons Attribution 4.0
International License (CC BY 4.0)" (licence text: <https://creativecommons.org/licenses/by/4.0/>). Source: Department of
Statistics Malaysia.

What was checked: the catalogue page of **86 of the 87** DOSM source tables was opened (last on 2026-12-29) and each states CC BY 4.0
(`cpi_*` tables are listed there as `cpi_headline`, `cpi_core`, `cpi_state` and so on; `mei` as `economic_indicators`).
**One table, `productivity_annual_p14`, has no catalogue page that this project could find**, so its licence is
unconfirmed; it is published in the same `labour` folder as the others. Not checked: DOSM's website terms of use and any
terms outside the catalogue pages (no link to them was found on open.dosm.gov.my).

### Shop prices: KPDN PriceCatcher

`data/raw/pricecatcher_state.csv` is a summary made by this project (middle price of each item in each state, one month) of
[PriceCatcher](https://data.gov.my/data-catalogue/pricecatcher) records of the Ministry of Domestic Trade and Cost of Living
(KPDN), published on data.gov.my under CC BY 4.0 (catalogue page checked on 2026-12-29). The full files are not stored here.
The catalogue advises using the CPI, not PriceCatcher, to measure inflation; this project uses it only to compare states in one month.
Related work with a similar finding for household income: [Malaysia Affordability Atlas](https://github.com/Downey112/malaysia-affordability-atlas).
None of its code or data is used here.

### Attribution and changes (required by CC BY 4.0)

Contains data from the Department of Statistics Malaysia (DOSM), obtained through OpenDOSM and licensed under
CC BY 4.0. **The data was changed**: filtered, aggregated, joined across tables, converted to indices and growth rates,
deflated with the consumer price index, and used in statistical comparisons. These changes are this project's, not DOSM's.
Do not read the results as DOSM's own figures or as endorsed by DOSM.

This project is independent and is not endorsed by, or an official product of, DOSM.

## Software

The site uses no third-party libraries or CDN assets. Charts are hand-written SVG.

### Font: Hanken Grotesk

`site/fonts/hanken-grotesk-v12.woff2` is the Latin subset of [Hanken Grotesk](https://github.com/marcologous/hanken-grotesk) as
served by Google Fonts (version 12, weights 400 to 700), unchanged. Copyright 2021 The Hanken Grotesk Project Authors, SIL Open
Font License 1.1: see `site/fonts/OFL.txt`. It is served from this site, so a visitor's browser does not contact Google.

### Audit-only dependency: PyMuPDF

`analysis/audit.py` uses [PyMuPDF](https://pymupdf.readthedocs.io) (pinned in `analysis/requirements-audit.txt`) to inspect the
PDFs that the print check produces. Its package metadata states a dual licence: GNU AGPL 3.0 or an Artifex commercial
licence. It is installed only on the machines and CI runners that run the audit; it is **not** part of the served site, the
data build (standard library only) or anything published from this repository. If you redistribute a bundle that includes
PyMuPDF, check the AGPL terms or the commercial licence yourself. This note is not legal advice.
