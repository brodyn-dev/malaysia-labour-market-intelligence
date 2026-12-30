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

## House reference: an earlier private report

An earlier private report by the owner (a sibling project, built with the same workflow and the Hallmark design skill) is the benchmark. Its client data and branding are not copied; only the structure and system are. What this project took from it:

| reference pattern | Here |
|---|---|
| App shell: sticky top bar and a grouped left sidebar on wide screens, menu button on narrow screens | `#side` sidebar with six groups (Start, Work and pay, Cost of living, Places, Economy and people, Data); the old menu stays below 60rem |
| Neutral grey plane with white panels and a thin rule, not a coloured page with outlined boxes | Page background is neutral grey; charts and stats sit in white panels |
| Small uppercase eyebrow above each page title | NOT used: the Hallmark floor forbids eyebrows and tracked capitals; the group name shows in the sidebar instead |
| One big hero figure, secondary figures as tiles | Overview: action headline, one hero chart in a panel, three stat tiles |
| Design tokens (space scale, type scale) and an audit that fails on inconsistent sizes | Our audit already fails on mixed sizes per role; a token scale is not adopted yet |

Not taken yet from reference: command palette (Ctrl K), hide-values toggle, "+ Details" drill-downs, icons, print sheet design beyond what exists, a type and spacing token scale.

## Hallmark redesign (Almanac theme, app screen)

After the owner named Hallmark, the site was redesigned with the Hallmark skill (`redesign`, full depth, app-screen scope). Theme: **Almanac** (dealt 2 of 3: statistics and reference; cool slate stock, a pale printed sheet, one magenta, rules in two weights, square corners). Tokens: `site/tokens.css` (light, dark, print; hex converted from the theme's oklch so computed colours stay readable by the audit), `site/base.css` (rules the floor decides), `site/style.css` (page rules, stamp and waivers in its first lines).

- Colours only through tokens; series colours are tokens too (`--series-1` to `--series-6`).
- Cards are printed sheets (pale stock, firm 2px ink rule on top), no shadows, no rounded corners, controls 2px radius.
- Figures in the mono face with tabular numerals; prose in the serif; heads and controls in the grotesk.
- Eyebrows and tracked capitals removed (the earlier reference-style label above each title and the capitalised sidebar headings).
- Floor: 0 FAIL, 0 REFLEX on the final lint; one WARN (three filled-button recipes: the call to action, its button and the selected filter) and one waived finding (72, a measurement artefact of closed data tables). Full audit CLEAN.
- Fonts: the theme names Hanken Grotesk, Newsreader and IBM Plex Mono. They are NOT bundled (the strict CSP forbids a font CDN, and fetching font files needs the owner's approval), so the site shows system fallbacks (Segoe UI, Georgia, Consolas) until they are self-hosted. A font notice would then be added to `NOTICE.md`.

## Not yet done

- The overview, the shell (sidebar, eyebrow, plane) and the chart engine were redesigned. The other 16 pages keep their card contents and should get an action title, one hero chart and annotations where the data has an event worth marking.
- No test with real visitors yet.
- Palette not reconsidered (the earlier colours pass contrast; a stronger identity is a separate decision for the owner).
