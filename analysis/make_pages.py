"""Write one HTML file per page (site/pay.html for /pay), the sitemap and robots.txt, all from site/index.html.

The app draws every page itself; these files give each address its own title, description and canonical link
for search engines and link previews. Run after changing index.html or the list of pages.
"""
import json
import re
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent / "site"
NAME = "Malaysia Labour Market Intelligence"
PAGES = {
    "me": ("Where do I stand?", "See where your pay, household income or job search falls among other Malaysians, using DOSM figures."),
    "jobs": ("Jobs", "Malaysia unemployment, youth unemployment, participation rate and underemployment from the DOSM Labour Force Survey."),
    "pay": ("Pay", "Malaysia median and mean wages over time, before and after inflation, from DOSM data."),
    "wages": ("Pay by group", "Malaysian wages by state, age, education, industry and occupation, from DOSM data."),
    "meanmedian": ("Mean vs median pay", "Why Malaysia's average wage differs from the median wage, and by how much across groups."),
    "prices": ("Prices", "Malaysia consumer prices and inflation by category and state, and what pushed food prices up."),
    "states": ("States", "Unemployment, pay, income and prices compared across Malaysian states."),
    "districts": ("Districts", "Labour force, unemployment and household income for Malaysian districts."),
    "constituencies": ("Parliament and DUN", "Unemployment, household income and poverty by Malaysian parliamentary seat, and labour force figures by state seat."),
    "sectors": ("Sector productivity", "Labour productivity and employment by economic sector in Malaysia."),
    "economy": ("Economy", "Malaysia GDP, industrial production, services, trade and leading indicators."),
    "exports": ("Exports and jobs", "Malaysia exports set beside employment in the industries that sell abroad."),
    "people": ("Population and labour force", "How Malaysia's population is ageing and how it feeds the labour force: age, births, participation and dependants."),
    "households": ("Households and poverty", "Household income, inequality and poverty in Malaysia from the DOSM household surveys."),
    "about": ("About and method", "Where the figures come from, how they are calculated and how to install the site."),
    "quality": ("Data quality", "Automated checks and known limits of the data behind this site."),
    "research": ("For researchers", "How to cite this site, what each measure means, its limits, and every table as CSV."),
}


def build() -> dict[Path, str]:
    index = (SITE / "index.html").read_text(encoding="utf-8")
    base = re.search(r'<link rel="canonical" href="([^"]+)">', index)[1]
    out = {}
    for page, (title, text) in PAGES.items():
        full = f"{title} · {NAME}"
        html = index
        for pattern, value in (
            (r"(<title>).*?(</title>)", full),
            (r'(<meta name="description" content=").*?(">)', text),
            (r'(<meta property="og:title" content=").*?(">)', full),
            (r'(<meta property="og:description" content=").*?(">)', text),
            (r'(<meta property="og:url" content=").*?(">)', base + page),
            (r'(<link rel="canonical" href=").*?(">)', base + page),
        ):
            html, hits = re.subn(pattern, lambda m: m[1] + value.replace('"', "&quot;") + m[2], html, count=1)
            assert hits == 1, (page, pattern)
        if page == "research":
            # Describes the data collection to Google Dataset Search. A data block, not a script that runs.
            dataset = {
                "@context": "https://schema.org", "@type": "Dataset", "name": f"{NAME}: tables derived from DOSM open data",
                "description": "Malaysian labour market, pay, price and household tables filtered, combined and deflated from "
                               "Department of Statistics Malaysia (OpenDOSM) open data.",
                "url": base + page, "license": "https://creativecommons.org/licenses/by/4.0/", "isAccessibleForFree": True,
                "creator": {"@type": "Organization", "name": "BRODYN"},
                "isBasedOn": "https://open.dosm.gov.my/data-catalogue", "spatialCoverage": "Malaysia",
                "keywords": ["Malaysia", "labour force", "unemployment", "wages", "inflation", "household income", "DOSM"],
            }
            html = html.replace("</head>", f'<script type="application/ld+json">{json.dumps(dataset, ensure_ascii=False)}</script>\n</head>')
        out[SITE / f"{page}.html"] = html
    urls = "".join(f"  <url><loc>{base}{page}</loc></url>\n" for page in ["", *PAGES])
    out[SITE / "sitemap.xml"] = f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>\n'
    out[SITE / "robots.txt"] = f"User-agent: *\nAllow: /\nSitemap: {base}sitemap.xml\n"
    return out


if __name__ == "__main__":
    files = build()
    for path, text in files.items():
        path.write_text(text, encoding="utf-8", newline="\n")
    print(f"wrote {len(files)} files")
