# Design principles (with sources)

These rules come from published guidance, not taste. Each one says what we changed because of it.

| Principle | Source | What we do |
|---|---|---|
| Lead with the message: an action title says what the chart shows and why it matters, not just what it is. | [think-cell](https://www.think-cell.com/en/blog/how-to-tell-a-better-data-story-one-slide-at-a-time), [Storytelling with Data](https://www.storytellingwithdata.com/makeovers) | The overview headline is computed from the data ("Unemployment is X%, down from a COVID peak of Y%"). |
| Visual hierarchy: the biggest, boldest, highest-contrast text is for the most important information only. | [Datawrapper](https://blog.datawrapper.de/text-in-data-visualizations), [Domo](https://www.domo.com/learn/article/dashboard-design-examples-best-practices) | One hero chart and one big headline; secondary numbers sit in a plain column, not in equal boxes. |
| Annotate what needs explaining so readers do not hunt for the point. | [Datawrapper](https://blog.datawrapper.de/text-in-data-visualizations), [GIJN, FT data journalism](https://gijn.org/stories/data-visualization-storytelling-tips-john-burn-murdoch/) | `LM.line` takes `notes` (a marked point with a label); the COVID peak is marked on the chart. |
| Label lines directly instead of making readers match colours to a legend. | [EU Data Visualisation Guide](https://data.europa.eu/apps/data-visualisation-guide/direct-labelling) | `LM.line` labels line ends when there is room and keeps the legend otherwise; labels are pushed apart so they never touch. |
| Inverted pyramid: headline first, detail behind it; keep the home page uncluttered. | [Analysis Function (UK)](https://analysisfunction.civilservice.gov.uk/policy-store/data-visualisation-testing-dashboards-for-design-and-accessibility), [OECD](https://www.oecd.org/en/publications/2023/01/effective-government-information-websites_260c241e/full-report/component-6.html) | Overview is headline, one chart, three numbers, one call to action, then two secondary charts. The caveats are folded. |
| Mobile first, downloadable tables. | [Statistics Canada best practices](https://www.statcan.gc.ca) (cited via the search result; not read in full) | Layouts tested at 320 to 1280; every chart keeps its data table. |
| Limit font sizes; do not centre text. | [Datawrapper](https://blog.datawrapper.de/text-in-data-visualizations) | The audit fails when one role (p, li, note) has more than one size. |

## Not yet done

- Only the overview and the chart engine were redesigned. The other 16 pages still use the earlier card layout and should get an action title, one hero chart and annotations where the data has an event worth marking.
- No test with real visitors yet.
- Palette not reconsidered (the earlier colours pass contrast; a stronger identity is a separate decision for the owner).
