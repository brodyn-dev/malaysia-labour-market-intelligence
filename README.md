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
| Where do I stand? | Five short comparisons: your monthly pay or your household income against DOSM distributions, how long you have been looking for work against other job seekers, or your certificate against pay and working below the qualification, or how common your kind of self-employment is, each with optional state, age, district and industry comparisons. Runs in your browser only: nothing typed is sent, saved or put in the address. A comparison with groups, not advice. The result can be saved as a picture with up to three comparisons you choose; the amount you typed is never on it |
| Jobs | Youth, duration of unemployment, gender, underemployment, seasonality |
| Pay | Nominal and real wages, productivity vs pay, education, labour share of GDP |
| Pay by group | Pay by occupation, education, age and industry; formal-sector pay percentiles and bands; women's pay relative to men's; pay of non-citizens beside citizens |
| Mean vs median pay | How far the mean sits above the median over time, by group, by state and by sex |
| Prices | Cost of living by category against wages |
| States | State comparison of unemployment, wages and growth, the cost of the same groceries beside pay, and women in the labour force |
| Districts | District-level unemployment, household income and poverty, with change since 2019 where boundaries allow |
| Parliament and DUN | Unemployment, participation and labour force for 222 parliamentary seats and 600 state seats, with within-state gaps and change since 2021; household income and poverty by parliamentary seat since 2019 |
| Sector productivity | Output per worker and per hour by sector |
| Economy | GDP vs jobs, factory output, services activity, leading indicators |
| Population | Age structure, births, life expectancy, where labour force growth came from, people without a job per hundred workers, working-age growth, population estimate vs survey |
| Exports | Exports vs factory output and factory jobs, delay test, domestic vs re-exports |
| Households and poverty | Household income, poverty and inequality, now and over the long run |
| Data quality | Every automated check with its result, the mistakes that were corrected, and the list of source tables |
| For researchers | How to cite, what the measures mean, and every table as CSV |
| About and method | Who makes it, how the numbers are made, how AI was used, and how to report a mistake |

Live: https://labourmarket.brodynhq.com

Every chart has a data table beneath it. Every number in the text is computed from the data, never typed by hand
(the audit enforces this).

## Citing, versions and corrections

- For a figure DOSM publishes, cite DOSM. Cite this project for what it calculated. [CITATION.cff](CITATION.cff) feeds GitHub's
  "Cite this repository" button, and every chart on the site gives its own citation.
- Each set of figures has a **data version**, such as `2026-12-29-1a2b3c4`: the newest source date and a fingerprint of all figures.
  It changes only when a figure changes. From version 78 of the site, each data version is kept as a
  [release](https://github.com/brodyn-dev/malaysia-labour-market-intelligence/releases) with the source files and calculated tables.
- A permanent copy is kept at Zenodo: [doi.org/10.5281/zenodo.25782967](https://doi.org/10.5281/zenodo.25782967) leads to the newest one.
  To point at exact figures, use the DOI of that version from the Zenodo page. The old Power BI files are not in it.
- Mistakes that were on the site are listed in [CORRECTIONS.md](CORRECTIONS.md) and on the Data quality page.

## How AI was used

The code, the analysis and most of the text were written with an AI assistant (Claude, by Anthropic), directed by the owner of
BRODYN, who decides what is published. The AI does not supply the figures: a deterministic program calculates them from the official
tables. AI can still choose a poor method or explain a figure wrongly. No outside statistician has reviewed the method, and not every
line of code has been read by a person.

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
- Not tested: screen readers, a full round on real phones, and paper printing (pages are checked as PDF files only). The audit is a smoke test, not a substitute.
- Nobody outside the project has reviewed the method. Reporting a mistake needs a free GitHub account.

## Project layout

```
analysis/   build_data.py, analyses.py, make_pages.py, audit.py, corrections.json (edit this to add a correction)
data/       raw/ (source snapshots), derived/ (analysis tables), checks.csv, sources.csv
site/       the static report (index.html, style.css, app.js, views.js, generated data files)
```

The earlier Power BI version (v1) of this project is kept for reference in `archive/powerbi-v1/` (`.pbix`, `.pdf`, `.pptx` and screenshots). It is not used by the report.

## Licence and attribution

Code: MIT ([LICENSE](LICENSE)). Report content and derived tables: CC BY 4.0 ([LICENSE-CONTENT.md](LICENSE-CONTENT.md)).
Source data: Department of Statistics Malaysia via OpenDOSM, CC BY 4.0, modified here. Attribution, the list of changes and what was
not verified are in [NOTICE.md](NOTICE.md).
