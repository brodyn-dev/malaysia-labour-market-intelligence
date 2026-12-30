# Malaysia Labour Market Intelligence

A static, bilingual (English / Bahasa Melayu) report on the Malaysian labour market. It links the labour force
survey with wages, consumer prices, household income, GDP, population and sector activity, all taken from the
[OpenDOSM](https://open.dosm.gov.my) open data of the Department of Statistics Malaysia (DOSM). One comparison also uses shop prices
from [PriceCatcher](https://data.gov.my/data-catalogue/pricecatcher) (KPDN).

> Independent analysis. This is **not** an official DOSM product. Estimates and unverified interpretations are labelled
> in the report. Automated checks have run; an independent audit has not.

Every page has an address in each language: `/prices` in English and `/ms/prices` in Malay.

## What is in the report

| Page | Topic |
|---|---|
| Overview | Headline rates, unemployment and participation history |
| Where do I stand? | Four short comparisons: your monthly pay or your household income against DOSM distributions, how long you have been looking for work against other job seekers, or your certificate against pay and working below the qualification, or how common your kind of self-employment is, each with optional state, age, district and industry comparisons. Runs in your browser only: nothing typed is sent, saved or put in the address. A comparison with groups, not advice |
| Jobs | Youth, duration of unemployment, gender, underemployment, seasonality |
| Pay | Nominal and real wages, productivity vs pay, education, labour share of GDP |
| Pay by group | Pay by occupation, education, age and industry; formal-sector pay percentiles and bands; women's pay relative to men's |
| Mean vs median pay | How far the mean sits above the median over time, by group, by state and by sex |
| Prices | Cost of living by category against wages |
| States | State comparison of unemployment, wages and growth, and the cost of the same groceries beside pay |
| Districts | District-level unemployment, household income and poverty, with change since 2019 where boundaries allow |
| Parliament and DUN | Unemployment, participation and labour force for 222 parliamentary seats and 600 state seats, with within-state gaps and change since 2021; household income and poverty by parliamentary seat since 2019 |
| Sector productivity | Output per worker and per hour by sector |
| Economy | GDP vs jobs, factory output, services activity, leading indicators |
| Population | Age structure, births, life expectancy, where labour force growth came from, people without a job per hundred workers, working-age growth, population estimate vs survey |
| Exports | Exports vs factory output and factory jobs, delay test, domestic vs re-exports |
| Households and poverty | Household income, poverty and inequality, now and over the long run |
| Data quality | Every automated check with its result, and the list of source tables |

Live: https://labourmarket.brodynhq.com

Every chart has a data table beneath it. Every number in the text is computed from the data, never typed by hand
(the audit enforces this).

## How it works

```
OpenDOSM CSVs  ->  analysis/build_data.py  ->  data/ + site/data.js  ->  static site in site/
                       (checks R*, D*, A*, W*)
```

- `analysis/build_data.py` downloads the source tables, runs the checks, computes the analyses
  (`analysis/analyses.py`) and writes `data/` and `site/data*.js`. It uses the Python standard library only.
- The output is deterministic: the same source data gives byte-identical files.
- `data/checks.csv`: **R** = pipeline integrity (must pass, otherwise the build fails), **D** = internal consistency of
  the DOSM data (reported as warnings, never silently corrected), **A** = analysis checks, **W** = coverage caveats.
- Browsers cannot fetch OpenDOSM directly (the server sends no CORS headers), so the site is rebuilt on a schedule
  instead of fetching live.

## Run it

Requires Python 3.10 or newer. No packages to install.

```powershell
python -I analysis/build_data.py            # download and rebuild
python -I analysis/build_data.py --offline  # rebuild from data/raw/ without network
python analysis/serve.py 8765           # then open http://localhost:8765
python -m pip install -r analysis/requirements-audit.txt   # once, for the print-to-PDF checks (optional)
python -I analysis/audit.py                 # full audit (needs Edge or Chrome for the browser part)
python -I analysis/audit.py --static        # audit without the browser part
```

## Automation

- `.github/workflows/update-data.yml` rebuilds daily and commits `data/` and `site/` only when the data changed.
- `.github/workflows/audit.yml` runs the full audit on every push and pull request.

## Limitations

- Monthly and quarterly labour force levels run above the population base that the annual table matches (check A16).
  The report takes rates from the monthly series and levels from the annual series, and never mixes frequencies in one chart.
- The open data has no household spending weights, so no personal inflation rate is computed. The split of food prices uses weights
  estimated from DOSM's published indices (check A44); they are not DOSM figures.
- Survey and formal-sector pay both cover Malaysian citizens, but count different jobs and different kinds of pay, so they are not mixed.
- Household income is per household, not comparable with individual wages.
- State price indices each use 2010 = 100, so only growth is comparable between states.
- Some definitions are noted in the report as not verified. DOSM changed the poverty line in 2019, so poverty is compared from 2019 onwards.
- Not tested: screen readers, real phones, printing. The audit is a smoke test, not a substitute.

## Project layout

```
analysis/   build_data.py, analyses.py, audit.py
data/       raw/ (source snapshots), derived/ (analysis tables), checks.csv, sources.csv
site/       the static report (index.html, style.css, app.js, views.js, generated data files)
```

The earlier Power BI version (v1) of this project is kept for reference in `archive/powerbi-v1/` (`.pbix`, `.pdf`, `.pptx` and screenshots). It is not used by the report.

## Licence and attribution

Code: MIT ([LICENSE](LICENSE)). Report content and derived tables: CC BY 4.0 ([LICENSE-CONTENT.md](LICENSE-CONTENT.md)).
Source data: Department of Statistics Malaysia via OpenDOSM, CC BY 4.0, modified here. Attribution, the list of changes and what was
not verified are in [NOTICE.md](NOTICE.md).
