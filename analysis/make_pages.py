"""Write one HTML file per page and language (site/pay.html for /pay, site/ms/pay.html for /ms/pay), the Malay app manifest,
the sitemap and robots.txt, all from site/index.html.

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

NAME_MS = "Analisis Pasaran Buruh Malaysia"
HOME_MS = "Pasaran buruh Malaysia dalam angka rasmi DOSM: pengangguran, gaji, harga, dan alat ringkas untuk melihat kedudukan gaji atau pendapatan isi rumah anda."
PAGES_MS = {
    "me": ("Di mana kedudukan saya?", "Lihat kedudukan gaji, pendapatan isi rumah atau pencarian kerja anda berbanding rakyat Malaysia lain, berdasarkan angka DOSM."),
    "jobs": ("Pekerjaan", "Pengangguran, pengangguran belia, kadar penyertaan dan guna tenaga tidak penuh di Malaysia daripada Survei Tenaga Buruh DOSM."),
    "pay": ("Gaji", "Gaji median dan purata di Malaysia dari semasa ke semasa, sebelum dan selepas inflasi, daripada data DOSM."),
    "wages": ("Gaji mengikut kumpulan", "Gaji di Malaysia mengikut negeri, umur, pendidikan, industri dan pekerjaan, daripada data DOSM."),
    "meanmedian": ("Gaji purata lawan median", "Kenapa gaji purata di Malaysia berbeza daripada gaji median, dan sebanyak mana bezanya antara kumpulan."),
    "prices": ("Harga", "Harga pengguna dan inflasi di Malaysia mengikut kategori dan negeri, serta apa yang menaikkan harga makanan."),
    "states": ("Negeri", "Perbandingan pengangguran, gaji, pendapatan dan harga antara negeri di Malaysia."),
    "districts": ("Daerah", "Tenaga buruh, pengangguran dan pendapatan isi rumah mengikut daerah di Malaysia."),
    "constituencies": ("Parlimen dan DUN", "Pengangguran, pendapatan isi rumah dan kemiskinan mengikut kawasan parlimen, serta angka tenaga buruh mengikut DUN."),
    "sectors": ("Produktiviti sektor", "Produktiviti buruh dan pekerjaan mengikut sektor ekonomi di Malaysia."),
    "economy": ("Ekonomi", "KDNK Malaysia, pengeluaran perindustrian, perkhidmatan, perdagangan dan penunjuk pelopor."),
    "exports": ("Eksport dan pekerjaan", "Eksport Malaysia berbanding pekerjaan dalam industri yang menjual ke luar negara."),
    "people": ("Penduduk dan tenaga buruh", "Penuaan penduduk Malaysia dan kesannya kepada tenaga buruh: umur, kelahiran, penyertaan dan tanggungan."),
    "households": ("Isi rumah dan kemiskinan", "Pendapatan isi rumah, ketidaksamarataan dan kemiskinan di Malaysia daripada survei isi rumah DOSM."),
    "about": ("Tentang dan kaedah", "Dari mana angka datang, cara ia dikira dan cara memasang laman ini."),
    "quality": ("Kualiti data", "Semakan automatik dan had yang diketahui bagi data di sebalik laman ini."),
    "research": ("Untuk penyelidik", "Cara memetik laman ini, maksud setiap ukuran, hadnya, dan setiap jadual dalam CSV."),
}


def malay(html: str) -> str:
    """The parts of the page a reader or a search engine meets before the app draws anything. The files sit one folder down."""
    for old, new in (('<html lang="en">', '<html lang="ms">'), ('content="en_GB"', 'content="ms_MY"'), (">Skip to content<", ">Langkau ke kandungan<"),
                     (">Loading…<", ">Memuatkan…<"), ('id="brand-title">Malaysia Labour Market<', 'id="brand-title">Pasaran Buruh Malaysia<'), ("This report needs JavaScript to draw its charts.", "Laporan ini memerlukan JavaScript untuk melukis carta."),
                     ('content="Malaysia Labour Market: where do you stand?"', 'content="Pasaran Buruh Malaysia: di mana kedudukan anda?"'),
                     ('/og.png">', '/og-ms.png">'),
                     ('href="manifest.webmanifest"', 'href="manifest-ms.webmanifest"')):
        assert html.count(old) == 1, old
        html = html.replace(old, new)
    return re.sub(r'((?:href|src)=")(?=[\w-]+\.(?:js|css|png|webmanifest))', r"\1../", html)


def build() -> dict[Path, str]:
    index = (SITE / "index.html").read_text(encoding="utf-8")
    base = re.search(r'<link rel="canonical" href="([^"]+)">', index)[1]
    out = {}
    assert PAGES.keys() == PAGES_MS.keys(), "each page needs a title and description in both languages"
    jobs = [("en", page, f"{title} · {NAME}", text) for page, (title, text) in PAGES.items()]
    jobs += [("ms", page, f"{title} · {NAME_MS}", text) for page, (title, text) in PAGES_MS.items()]
    jobs.append(("ms", "", NAME_MS, HOME_MS))
    for lang, page, full, text in jobs:
        malay_path = "ms" + (page and "/" + page)
        own = base + (malay_path if lang == "ms" else page)
        html = malay(index) if lang == "ms" else index
        for pattern, value in (
            (r"(<title>).*?(</title>)", full),
            (r'(<meta name="description" content=").*?(">)', text),
            (r'(<meta property="og:title" content=").*?(">)', full),
            (r'(<meta property="og:description" content=").*?(">)', text),
            (r'(<meta property="og:url" content=").*?(">)', own),
            (r'(<link rel="canonical" href=").*?(">)', own),
            (r'(hreflang="en" href=").*?(">)', base + page),
            (r'(hreflang="ms" href=").*?(">)', base + malay_path),
            (r'(hreflang="x-default" href=").*?(">)', base + page),
        ):
            html, hits = re.subn(pattern, lambda m: m[1] + value.replace('"', "&quot;") + m[2], html, count=1)
            assert hits == 1, (page, pattern)
        if page == "research" and lang == "en":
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
        out[SITE / "ms" / f"{page or 'index'}.html" if lang == "ms" else SITE / f"{page}.html"] = html
    urls = "".join(f"  <url><loc>{base}{page}</loc></url>\n" for page in ["", *PAGES, "ms", *(f"ms/{p}" for p in PAGES)])
    out[SITE / "sitemap.xml"] = f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>\n'
    manifest = json.loads((SITE / "manifest.webmanifest").read_text(encoding="utf-8"))
    manifest.update(name=NAME_MS, short_name="Pasaran Buruh", lang="ms", start_url="/ms",
                    description="Analisis bebas tentang pekerjaan, gaji dan harga di Malaysia, berasaskan data terbuka rasmi DOSM.")
    out[SITE / "manifest-ms.webmanifest"] = json.dumps(manifest, ensure_ascii=False, indent=2) + "\n"
    out[SITE / "robots.txt"] = f"User-agent: *\nAllow: /\nSitemap: {base}sitemap.xml\n"
    return out


if __name__ == "__main__":
    files = build()
    (SITE / "ms").mkdir(exist_ok=True)
    for path, text in files.items():
        path.write_text(text, encoding="utf-8", newline="\n")
    print(f"wrote {len(files)} files")
