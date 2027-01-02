# Questions for DOSM (draft, not sent)

Status: **evidence file**, not sent. The short version to send is [dosm-message.md](dosm-message.md).
Every figure below was read from the open data files and the project's automated checks (`data/checks.csv`,
build of 2026-12-21, labour force data to October 2026). Where we only have a hypothesis it is marked as one.
Replace the contact block, check each figure against the current files before sending, and choose the
enquiry channel yourself (see the DOSM website).

**Answered since this draft was written (2026-12-28), do not ask again:** question 3 (we divided citizens' pay by the all-employee real series; like for like,
DOSM's real wages equal CPI deflation, check A04), question 5 (the ethnicity table's overall row includes non-citizens, A24), question 6 (new poverty line in 2019;
technical notes put 2016 at 7.6% on it, W06), the unit in question 8 (`trade_headline` is in RM, per its catalogue page) and part (a) of question 13 for seats
(survey data added up by seat, per the catalogue). Question 7: the `lfs_month` page says the new base starts in 2025, the data moves in 2024.

Dataset names are the file names under `https://storage.dosm.gov.my/` (folders `labour/`, `cpi/`, `hies/` and others).

---

## Draft message

Subject: Questions on OpenDOSM labour and wage datasets (levels, real wages, one outlier month, constituency and district tables)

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
- **By state (`lfs_state_sex` against `lfs_qtr_state`):** the two files agree within about 1.5% in 2017 to 2019 and again from 2024,
  but in 2020 to 2023 the quarterly working-age population is about 25% to 30% higher in Sabah, 16% to 18% higher in Sarawak,
  and 15% to 20% lower in Kuala Lumpur.
- **Our hypothesis (not confirmed):** the annual files moved to the 2020 Census base from 2020, and the monthly and quarterly
  files only from 2024 (January 2024 shows the step).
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

### 4. Constituency labour force tables: copied rows and totals that do not add up (`lfs_parlimen`, `lfs_dun`)

- **Observation (identical rows):** in Kedah, 14 of the 15 parliamentary seats have exactly the same labour force, employed,
  unemployed and outside-labour-force figures in 2021 (48.6, 45.9, 2.7 and 19.1 thousand) and 14 of 15 in 2022 (28.2, 27.5, 0.7
  and 15.8 thousand); only P.004 Langkawi differs. In `lfs_dun`, 24 of the 36 Kedah state seats are identical in 2021
  (25.7, 24.3, 1.5 and 9.9 thousand) and in 2022 (14.1, 13.6, 0.5 and 7.8 thousand). No other state has three or more identical
  rows in any year, and 2023 has none.
- **Observation (rows under another seat):** the 2021 and 2022 figures of P.019 to P.022 in Kelantan are the 2023 figures of seats in
  Kedah (for example P.022 Pasir Mas 2021 equals P.016 Baling 2023: 66.9, 65.5, 1.4 and 30.3 thousand). The same happens
  for N.01 to N.12 in Kelantan.
- **Observation (columns):** in `lfs_dun` 2023, employed plus unemployed is far below the labour force in all 56 Johor seats
  (N.01 Buloh Kasap: 7.7 + 0.7 against 16.2), and the outside-labour-force column repeats the labour force in Melaka and
  Negeri Sembilan. In `lfs_district`, the labour force of Sabah in 2020 is blank for 25 districts and contradicts its parts in 2.
- **Likely cause (checked 2027-01-02, inferred from the data):** in the 56 Johor seats `lf_employed` equals the number of people outside the labour force implied by
  `lf` and `p_rate` (56 of 56 within rounding), and `lf_outside` equals that number plus the unemployed (55 of 56). In Melaka (28) and Negeri Sembilan (36)
  `lf_outside` equals employed plus unemployed, that is, the labour force. `ep_ratio` follows the wrong columns in all three states.
- **Observation (totals):** the parliamentary seats add up to the state labour force in `lfs_state_sex` within 0.02% for every
  state in 2023, but not in 2021 (12 of 16 states differ by more than 2%, worst Sabah +26%) or 2022 (12 of 16, worst Kedah -52%).
  In `lfs_dun`, 207 of 209 parliamentary seats are matched by their state seats within 5% in 2023 (exceptions: P.040 Kemaman
  -27% and P.032 Gua Musang +18%); in 2021 18 seats and in 2022 14 seats differ by more than 5% (worst P.021 Kota Bharu +242% and
  P.019 Tumpat +266%).
- **Likely reason for the totals (not confirmed):** in most states the 2021 and 2022 seats are close to the quarterly state file, which
  still used the older population base (see question 1).
- **Questions:** (a) Are the identical Kedah rows placeholders, a state-level value repeated, or genuine estimates? (b) Why do the
  2021 and 2022 constituency tables not add up to the state totals while 2023 does (different weights, a boundary change, a
  preliminary release)? (c) Will 2021 and 2022 be corrected or re-issued, or should only 2023 be used for levels?
- **Why it matters:** rankings and changes between years for individual seats depend on these rows. Our report shows the rows
  but leaves the identical ones out of trends and uses only 2023 for levels and rankings.

### 5. Ethnicity wage table: the `overall` row differs from the national figure (`wages_ethnicity`)

- **Observation:** in all 16 years (2010 to 2025), for both sexes, the `overall` median in `wages_ethnicity` is lower than
  the national median in `wages_state` (state "Malaysia") by RM 116 to RM 342 (2025: 2,663 against 2,940 for the median;
  3,577 against 3,803 for the mean). For eight other `wages_*` tables the `overall` row matches the national figure
  exactly (128 comparisons).
- **Questions:** which population does the ethnicity table cover (for example citizens only), and is that stated in
  the metadata? Should its `overall` row be compared with the national figure?

### 6. Absolute poverty series between 2016 and 2019 (`hh_poverty`, `hh_poverty_state`)

- **Observation:** absolute poverty is 0.4% in 2016 and 5.6% in 2019 while median income rose.
- **Question:** is this a change in methodology or poverty line? If so, from which year is the series comparable, and is
  a back-cast available?

### 7. Census base of the labour force estimates

- **Observation:** the data shows a step in state sizes in 2020 in the annual files and in 2024 in the monthly and quarterly files
  (for example, Sabah's annual working-age population falls 19.8% and Kuala Lumpur's rises 18.2% from 2019 to 2020). An
  earlier note of ours placed the change to the 2020 Census base in 2025; we see no such step in 2025.
- **Questions:** please confirm the break year of each file and whether earlier years will be revised to the new base.

### 8. Units and licence of two tables

- `trade_headline`: monthly trade values appear to be in RM (domestic exports plus re-exports equal total exports and
  exports minus imports equal the balance in all 443 months, within RM 2), but the unit is not stated in the file.
  Please confirm the unit (RM, RM thousand or RM million).
- `productivity_annual_p14` (selected industries, `labour/` folder): we could not find a catalogue page stating its licence
  or its definition of the series codes. Please confirm that it carries the same open licence as the other labour tables, and
  point us to the series definitions.

---

## Low priority (small inconsistencies)

### 9. State labour force 1984 to 1990 (`lfs_state_sex`)

The sum of states is 14 to 17 thousand below the national annual labour force in 1984 to 1990 (worst 17.2 thousand, 1984).
We suspect a region missing from the early state tables (not confirmed).

### 10. Small mismatches in recent months

- Unemployed versus active plus inactive: one month differs by 7.6 thousand (June 2021).
- Duration table total versus monthly unemployed: four months differ by up to 6.0 thousand (latest October 2025,
  possibly a revision not carried to both tables).
- Employed versus the sum of employment status groups: one month differs by 1.1 thousand (September 2026).
- Seasonally adjusted labour force does not equal seasonally adjusted employed plus unemployed in 195 of 202 months
  (worst 29.5 thousand, August 2019); we assume the components are adjusted independently.

### 11. State GDP (`gdp_state_real_supply`)

- W.P. Putrajaya has no GDP before 2023; is its output inside another state before then?
- The sum of states (and Supra) differs from national real GDP in one year by RM 2,363 million (2022).

### 12. Mean wage below median wage in some groups (`wages_*`)

31 of 3,312 group-year rows have a mean below the median (for example `wages_age`, both sexes, age 15 to 19, 2014:
median 900, mean 898). We understand this can occur in skewed or rounded data; please confirm the median is rounded or
interpolated in a way that explains it.

---

### 13. How are district and constituency estimates produced? (`lfs_district`, `lfs_parlimen`, `lfs_dun`)

- **Observation:** the three tables give labour force, employed, unemployed, outside the labour force and three rates per area and
  year (districts 2018 to 2024, parliamentary seats and state seats 2021 to 2023). They have no standard error, confidence
  interval, sample size or flag for modelled values, and we found no description of the method in the files.
- **What we measured (our own calculation, not a DOSM statement):** the unemployment rate of a seat is a very strong guide to its
  rate two years earlier (correlation 0.95 across 191 parliamentary seats), and the year-to-year change is only slightly larger for
  the smallest areas than for the largest (districts: 0.62 against 0.51 points on average; the gap is not consistent across
  districts, parliamentary seats and state seats). A direct survey estimate for a seat with a small labour force would normally
  be expected to move more, so this may mean the figures are modelled or smoothed. This is a hypothesis; we cannot tell from the data.
- **Questions:** (a) Are these direct survey estimates, or small-area model estimates (and if so, which method and inputs)?
  (b) Is there a published measure of precision, or a minimum labour force below which figures should not be compared?
  (c) For the local income and poverty tables (`hh_income_*`, `hh_poverty_*`), what is the margin of error, and which older districts
  were split to create the new ones listed for Perak, Sabah and Sarawak between 2019 and 2024?
  (d) Are 2021 to 2023 seat figures comparable with each other given the boundary and weight changes (see question 4)?
- **Why it matters:** our report shows these as the most local figures. Without the method we cannot say how much weight a single
  seat's rate or its change over time can bear, so the report treats seats under 20 thousand in the labour force as unranked
  (our own precaution, not a DOSM rule) and says that the method is undocumented.

### 14. Can the Graduates Statistics tables be published as open data? (not in the OpenDOSM catalogue)

- **Observation:** DOSM's annual Graduates Statistics release reports graduate unemployment, skill-related underemployment and
  median pay by certificate, but we found no matching dataset in the OpenDOSM data catalogue (we checked the catalogue listing
  and the labour folder of the storage site). The labour tables we use cover pay by certificate for all employees and
  skill-related underemployment by age, but not unemployment among graduates or pay for graduates only.
- **Questions:** (a) Is there a machine-readable version of the graduate tables, or a plan to add one to OpenDOSM?
  (b) If not, may the tables in the release be reused under the same CC BY 4.0 licence as the open datasets?
  (c) Are the 2025 and 2024 graduate medians comparable? News reports of the 2025 release quote a 2024 median different from the
  one in the 2024 release, and we could not tell why from the reports (we have not read the releases' notes on revisions).
- **Why it matters:** the report's "Graduate or student" situation currently says that graduate unemployment and starting pay are
  not available. With an open table that part could be answered from official data and update automatically; without one we would
  have to copy numbers by hand, which the report does not do.

---

## Notes for whoever sends this

- Attach `data/checks.csv` (the project's check results) or the specific rows above.
- Do not include personal data or tokens in the message.
- Our checks flag these as warnings, not errors, and do not alter the published numbers; the report shows each warning on its
  "Data quality" page.
