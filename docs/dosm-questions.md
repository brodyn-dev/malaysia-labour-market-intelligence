# Questions for DOSM (draft, not sent)

Status: **draft for review**. Nothing here has been sent to anyone.
Every figure below was read from the open data files and the project's automated checks (`data/checks.csv`,
build of 2026-12-21, labour force data to October 2026). Where we only have a hypothesis it is marked as one.
Replace the contact block, check each figure against the current files before sending, and choose the
enquiry channel yourself (see the DOSM website).

Dataset names are the file names under `https://storage.dosm.gov.my/` (folders `labour/`, `cpi/`, `hies/` and others).

---

## Draft message

Subject: Questions on OpenDOSM labour and wage datasets (levels, real wages, one outlier month)

Dear DOSM Data Team,

We build a public, automatically updated report on the Malaysian labour market from the OpenDOSM files and
cross-check the tables against each other. Thank you for publishing them in this form. We found the points below
and would be grateful for clarification, so that we describe the data correctly. Evidence is attached per item.

[Name, organisation, contact]

---

## High priority (affects headline numbers)

### 1. Monthly, quarterly and annual labour force levels do not agree (`lfs_month`, `lfs_qtr`, `lfs_year`)

- **Observation:** quarterly levels do not equal the average of the three monthly levels in 186 of 201 comparisons
  (worst: employed, April 2022, quarterly 195.4 thousand below the monthly average). Annual levels do not equal the
  average of the twelve monthly levels in 47 of 48 comparisons (worst: labour force 2022, 799.0 thousand), nor the
  average of the four quarterly levels in 45 of 48 (worst 623.9 thousand). The gaps peak in 2020 to 2023.
- **For context:** the annual table's working-age population (15 to 64) is within 1.4% of the population estimate in
  every year since 2010, while the quarterly series reaches +4.0% (2022) and the monthly series +4.8% (2022).
- **Our hypothesis (not confirmed):** the monthly and quarterly series use a different population weighting vintage
  from the annual table.
- **Questions:** (a) Is the difference intended (different weights or revision schedule)? (b) Which series should be
  used for levels (people counts) and which for rates? (c) Will the monthly and quarterly levels be re-weighted to the
  same base, and when?
- **Why it matters:** users who mix frequencies get differences of several hundred thousand people.

### 2. October to December 2025 monthly employed (`lfs_month`)

- **Observation:** employed persons were 16,717.0 thousand (October 2025), **17,092.5 thousand (November 2025)** and
  16,764.3 thousand (December 2025); the labour force shows the same jump (17,229.9, 17,610.9, 17,272.3 thousand). The
  unemployment rate stays at 3.0%, 2.9% and 2.9%. The month-on-month move (+2.2% then -1.9%) is about three times
  the largest ordinary monthly move since 2015 outside COVID (below 0.8%). January 2024 shows a similar drop of 1.4%.
- **Questions:** are November 2025 (and January 2024) correct as published, or do they contain a revision or population
  re-basing artefact? Will they be revised?
- **Why it matters:** a year-on-year comparison made in November 2026 against November 2025 is distorted by this month.

### 3. "Real wages" series is not plain CPI deflation (`wages_real_state`, `wages_real_state_citizen`)

- **Observation:** dividing the nominal median wage (`wages_state`) by the published real median wage implies price growth
  of 0.82% a year over 2015 to 2025, while the headline CPI (`cpi_2d_annual`, all items) rises 1.78% a year over the same
  years (gap of 0.96 points a year).
- **Questions:** which deflator and base year produce the real series? Is it documented anywhere we missed?
- **Why it matters:** we cannot reproduce real wage growth from the published series, so our report uses its own
  CPI-deflated figures and labels them as such.

---

## Medium priority (interpretation)

### 4. Ethnicity wage table: the `overall` row differs from the national figure (`wages_ethnicity`)

- **Observation:** in all 16 years (2010 to 2025), for both sexes, the `overall` median in `wages_ethnicity` is lower than
  the national median in `wages_state` (state "Malaysia") by RM 116 to RM 342 (2025: 2,663 against 2,940 for the median;
  3,577 against 3,803 for the mean). For eight other `wages_*` tables the `overall` row matches the national figure
  exactly (128 comparisons).
- **Questions:** which population does the ethnicity table cover (for example citizens only), and is that stated in
  the metadata? Should its `overall` row be compared with the national figure?

### 5. Absolute poverty series between 2016 and 2019 (`hh_poverty`, `hh_poverty_state`)

- **Observation:** absolute poverty is 0.4% in 2016 and 5.6% in 2019 while median income rose.
- **Question:** is this a change in methodology or poverty line? If so, from which year is the series comparable, and is
  a back-cast available?

### 6. Census base of the labour force estimates

- **Observation (from the earlier dashboard note, not verified against DOSM metadata):** estimates before 2025 use the 2010
  Census population base and 2025 onward use the 2020 Census base.
- **Questions:** please confirm the break year and whether earlier years will be revised to the new base.

### 7. Units and licence of two tables

- `trade_headline`: monthly trade values appear to be in RM (domestic exports plus re-exports equal total exports and
  exports minus imports equal the balance in all 443 months, within RM 2), but the unit is not stated in the file.
  Please confirm the unit (RM, RM thousand or RM million).
- `productivity_annual_p14` (selected industries, `labour/` folder): we could not find a catalogue page stating its licence
  or its definition of the series codes. Please confirm that it carries the same open licence as the other labour tables, and
  point us to the series definitions.

---

## Low priority (small inconsistencies)

### 8. State labour force 1984 to 1990 (`lfs_state_sex`)

The sum of states is 14 to 17 thousand below the national annual labour force in 1984 to 1990 (worst 17.2 thousand, 1984).
We suspect a region missing from the early state tables (not confirmed).

### 9. Small mismatches in recent months

- Unemployed versus active plus inactive: one month differs by 7.6 thousand (June 2021).
- Duration table total versus monthly unemployed: four months differ by up to 6.0 thousand (latest October 2025,
  possibly a revision not carried to both tables).
- Employed versus the sum of employment status groups: one month differs by 1.1 thousand (September 2026).
- Seasonally adjusted labour force does not equal seasonally adjusted employed plus unemployed in 195 of 202 months
  (worst 29.5 thousand, August 2019); we assume the components are adjusted independently.

### 10. State GDP (`gdp_state_real_supply`)

- W.P. Putrajaya has no GDP before 2023; is its output inside another state before then?
- The sum of states (and Supra) differs from national real GDP in one year by RM 2,363 million (2022).

### 11. Mean wage below median wage in some groups (`wages_*`)

31 of 3,312 group-year rows have a mean below the median (for example `wages_age`, both sexes, age 15 to 19, 2014:
median 900, mean 898). We understand this can occur in skewed or rounded data; please confirm the median is rounded or
interpolated in a way that explains it.

---

## Notes for whoever sends this

- Attach `data/checks.csv` (the project's check results) or the specific rows above.
- Do not include personal data or tokens in the message.
- Our checks flag these as warnings, not errors, and do not alter the published numbers; the report shows each warning on its
  "Data quality" page.
