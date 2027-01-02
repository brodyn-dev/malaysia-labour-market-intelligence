"""Write one HTML file per page and language (site/pay.html for /pay, site/ms/pay.html for /ms/pay), the Malay app manifest,
the sitemap and robots.txt, all from site/index.html. Also CITATION.cff (from the data version) and the list of corrections (from corrections.json).

The app draws every page itself. These files give each address its own title, description and canonical link, and the
main figures and the question and answer of every chart as plain text, so search engines and readers without JavaScript
find more than an empty page. The app replaces that text with the charts. The answers are worked out by the app, so this
script opens each page in Edge or Chrome, reads them, and keeps them in data/page_text.json. Titles come from the page list in views.js and figures from insights.csv, so run this
after changing index.html or the pages, and after building new data.
"""
import base64
import csv
import hashlib
import http.server
import json
import os
import re
import shutil
import subprocess
import tempfile
import threading
from datetime import datetime, timezone
from decimal import ROUND_HALF_UP, Decimal
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
PAGE_TEXT = ROOT / "data/page_text.json"  # "answers": what each page says, by address; "changed": a fingerprint of each page's text and the day it last changed
NAME = "Malaysia Labour Market Intelligence"
AUTHOR = "Hafizz Dzulkifli"  # a Malay name has no family name, so it is kept whole
DOI = "10.5281/zenodo.25782967"  # all versions; the same address is in site/index.html (doi-url). doi-version there names the DOI of one data version
ORCID = "https://orcid.org/0009-0003-5958-6800"  # the same address is in site/index.html (author-url)
REPO = "https://github.com/brodyn-dev/malaysia-labour-market-intelligence"
PAGES = {
    "me": "See where your pay, household income or job search falls among other Malaysians, using DOSM figures.",
    "jobs": "Malaysia unemployment, youth unemployment, participation rate and underemployment from the DOSM Labour Force Survey.",
    "pay": "Malaysia median and mean wages over time, before and after inflation, from DOSM data.",
    "wages": "Malaysian wages by occupation, industry, age, sex and education, from DOSM data.",
    "meanmedian": "Why Malaysia's average wage differs from the median wage, and by how much across groups.",
    "prices": "Malaysia consumer prices and inflation by category and state, and what pushed food prices up.",
    "states": "Unemployment, pay, income and prices compared across Malaysian states.",
    "districts": "Labour force, unemployment and household income for Malaysian districts.",
    "constituencies": "Unemployment, household income and poverty by Malaysian parliamentary seat, and labour force figures by state seat.",
    "sectors": "Labour productivity and employment by economic sector in Malaysia.",
    "economy": "Malaysia GDP, industrial production, services, trade and leading indicators.",
    "exports": "Malaysia exports by month and year, set beside factory output and factory jobs.",
    "people": "How Malaysia's population is ageing and how it feeds the labour force: age, births, participation and dependants.",
    "households": "Household income, inequality and poverty in Malaysia from the DOSM household surveys.",
    "about": "Where the figures come from, how they are calculated and how to install the site.",
    "quality": "Automated checks and known limits of the data behind this site.",
    "research": "How to cite this site, what each measure means, its limits, and every table as CSV.",
}

NAME_MS = "Analisis Pasaran Buruh Malaysia"
BRAND = ("Malaysia Labour Market", "Pasaran Buruh Malaysia")  # after the page title in the browser tab and in search results
HOME_MS = "Pasaran buruh Malaysia dalam angka rasmi DOSM: pengangguran, gaji, harga, dan alat ringkas untuk melihat kedudukan gaji atau pendapatan isi rumah anda."
PAGES_MS = {
    "me": "Lihat kedudukan gaji, pendapatan isi rumah atau pencarian kerja anda berbanding rakyat Malaysia lain, berdasarkan angka DOSM.",
    "jobs": "Pengangguran, pengangguran belia, kadar penyertaan dan guna tenaga tidak penuh di Malaysia daripada Survei Tenaga Buruh DOSM.",
    "pay": "Gaji median dan purata di Malaysia dari semasa ke semasa, sebelum dan selepas inflasi, daripada data DOSM.",
    "wages": "Gaji di Malaysia mengikut pekerjaan, industri, umur, jantina dan pendidikan, daripada data DOSM.",
    "meanmedian": "Kenapa gaji purata di Malaysia berbeza daripada gaji median, dan sebanyak mana bezanya antara kumpulan.",
    "prices": "Harga pengguna dan inflasi di Malaysia mengikut kategori dan negeri, serta apa yang menaikkan harga makanan.",
    "states": "Perbandingan pengangguran, gaji, pendapatan dan harga antara negeri di Malaysia.",
    "districts": "Tenaga buruh, pengangguran dan pendapatan isi rumah mengikut daerah di Malaysia.",
    "constituencies": "Pengangguran, pendapatan isi rumah dan kemiskinan mengikut kawasan parlimen, serta angka tenaga buruh mengikut DUN.",
    "sectors": "Produktiviti buruh dan pekerjaan mengikut sektor ekonomi di Malaysia.",
    "economy": "KDNK Malaysia, pengeluaran perindustrian, perkhidmatan, perdagangan dan penunjuk pelopor.",
    "exports": "Eksport Malaysia mengikut bulan dan tahun, berbanding pengeluaran dan pekerjaan kilang.",
    "people": "Penuaan penduduk Malaysia dan kesannya kepada tenaga buruh: umur, kelahiran, penyertaan dan tanggungan.",
    "households": "Pendapatan isi rumah, ketidaksamarataan dan kemiskinan di Malaysia daripada survei isi rumah DOSM.",
    "about": "Dari mana angka datang, cara ia dikira dan cara memasang laman ini.",
    "quality": "Semakan automatik dan had yang diketahui bagi data di sebalik laman ini.",
    "research": "Cara memetik laman ini, maksud setiap ukuran, hadnya, dan setiap jadual dalam CSV.",
}


MONTHS = (("January", "Januari"), ("February", "Februari"), ("March", "Mac"), ("April", "April"), ("May", "Mei"), ("June", "Jun"), ("July", "Julai"),
          ("August", "Ogos"), ("September", "September"), ("October", "Oktober"), ("November", "November"), ("December", "Disember"))


def routes() -> dict[str, dict]:
    """The page list of the app: id, menu name and search title in both languages."""
    found = re.findall(r'\{ id: "(\w+)", g: "\w+", en: "([^"]+)", ms: "([^"]+)", title: \["([^"]+)", "([^"]+)"\]', (SITE / "views.js").read_text(encoding="utf-8"))
    return {i: {"name": (en, ms), "title": (ten, tms)} for i, en, ms, ten, tms in found}


def texts() -> dict[str, tuple]:
    """For each page: heading and facts, each as (English, Malay). The heading is the one the app shows; the audit compares them."""
    ins = {r["key"]: r for r in csv.DictReader((ROOT / "data/derived/insights.csv").open(encoding="utf-8"))}
    table = lambda name: list(csv.DictReader((ROOT / f"data/derived/{name}.csv").open(encoding="utf-8")))

    def num(x, d=1):  # rounds as the app does
        return f"{Decimal(str(x)).quantize(Decimal(1).scaleb(-d), ROUND_HALF_UP) + 0:,}"
    v = lambda key, d=1: num(ins[key]["value"], d)
    sg = lambda key, d=1: ("+" if float(ins[key]["value"]) > 0 else "") + v(key, d)
    rm = lambda key: "RM " + v(key, 0)
    per = lambda key: ins[key]["period"].replace("..", "-")
    where = lambda key: ins[key]["label"]
    year0 = lambda key: ins[key]["period"].split("..")[0]

    def month(text, i):
        y, m = text.split("-")[:2]
        return f"{MONTHS[int(m) - 1][i]} {y}"
    y0, y1 = ins["wage.real_median.cagr_cpi_2015"]["period"].split("..")
    grown = 100 * ((1 + float(ins["wage.real_median.cagr_cpi_2015"]["value"]) / 100) ** (int(y1) - int(y0)) - 1)
    one_in = lambda key: int(100 / float(ins[key]["value"]) + 0.5)
    mon = lambda key, i: month(ins[key]["period"], i)
    qtr = lambda text: f"{text[:4]} Q{(int(text[5:7]) + 2) // 3}"
    three = lambda text, i: f"{MONTHS[int(text[5:7]) - 1][i]} {('to', 'hingga')[i]} {MONTHS[int(text[5:7]) + 1][i]} {text[:4]}"  # a quarter, named by its months
    short = lambda s: s.replace("W.P. ", "")
    st = sorted((r for r in table("an_state_latest") if r["u_rate"]), key=lambda r: float(r["u_rate"]))
    lo, hi = st[0], st[-1]
    xg, xj, xq = float(ins["trade.exports.yoy_latest_q"]["value"]), float(ins["trade.mfg_jobs.yoy_latest_q"]["value"]), qtr(ins["trade.exports.yoy_latest_q"]["period"])
    size = lambda x: num(abs(x))
    gdp, xw, late = (float(ins[k]["value"]) for k in ("gdp.yoy.latest", "gdp.employed_yoy.latest", "pop.working_age_citizens.cagr_latest"))
    early, since, before = (float(ins[k]["value"]) for k in ("pop.working_age_citizens.cagr_early", "prod.output_per_worker.cagr_since_2019", "prod.output_per_worker.cagr_before_2020"))
    cpi = float(ins["cpi.overall.yoy_latest"]["value"])
    move = lambda x, i: f"{(('rose', 'naik') if x >= 0 else ('fell', 'turun'))[i]} {size(x)}%"

    def beside(x, y, en, ms):
        """The second half of "A rose, but B rose only": y is set against x. The same rule is in views.js."""
        if y < 0:
            return f"{'but' if x >= 0 else 'and'} {en} fell {size(y)}%", f"{'tetapi' if x >= 0 else 'dan'} {ms} berkurang {size(y)}%"
        if y < x:
            return f"but {en} rose only {size(y)}%", f"tetapi {ms} bertambah {size(y)}% sahaja"
        return f"{'and' if x >= 0 else 'but'} {en} rose {size(y)}%", f"{'dan' if x >= 0 else 'tetapi'} {ms} bertambah {size(y)}%"
    work, mill = beside(gdp, xw, "jobs", "pekerjaan"), beside(xg, xj, "factory jobs", "pekerjaan kilang")
    half = lambda word: word if round(float(ins["district.poverty.highest"]["value"])) == 50 else f"{num(ins['district.poverty.highest']['value'], 0)}%"
    paid = max(st, key=lambda r: float(r["survey_wage_median"] or 0))
    least = min((r for r in st if r["survey_wage_median"]), key=lambda r: float(r["survey_wage_median"]))
    dims = {(r["dimension"], r["category"]): r for r in table("an_wage_dimensions_latest")}
    job = lambda k: "RM " + num(dims["occupation", k]["median"], 0)
    pay_year = per("wage.median.latest")
    mm = ins["mm.ratio.latest"]
    return {
        "": (("Malaysia's jobs, pay and prices, in official numbers", "Pekerjaan, gaji dan harga Malaysia, dalam angka rasmi"), [
            (f"Unemployment rate: {v('headline.u_rate.latest')}% ({mon('headline.u_rate.latest', 0)}).", f"Kadar pengangguran: {v('headline.u_rate.latest')}% ({mon('headline.u_rate.latest', 1)})."),
            (f"Median monthly pay of Malaysian citizens: {rm('wage.median.latest')} ({pay_year}).", f"Gaji bulanan median warganegara: {rm('wage.median.latest')} ({pay_year})."),
            (f"Consumer prices: {v('cpi.overall.yoy_latest')}% higher than a year earlier ({mon('cpi.overall.yoy_latest', 0)}).", f"Harga pengguna: {v('cpi.overall.yoy_latest')}% lebih tinggi daripada setahun lalu ({mon('cpi.overall.yoy_latest', 1)})."),
            (f"Median household income: {rm('hh.income_median.latest')} a month; {v('poverty.absolute.latest')}% of households are poor ({per('hh.income_median.latest')}).", f"Pendapatan isi rumah median: {rm('hh.income_median.latest')} sebulan; {v('poverty.absolute.latest')}% isi rumah miskin ({per('hh.income_median.latest')}).")]),
        "me": (("Where do I stand?", "Di mana kedudukan saya?"), [
            ("Type your monthly pay or household income and see what share of Malaysians earn less, by age, state, certificate and industry.", "Taip gaji bulanan atau pendapatan isi rumah anda dan lihat berapa peratus rakyat Malaysia berpendapatan lebih rendah, mengikut umur, negeri, sijil dan industri."),
            ("Looking for work, studying or self-employed? There is a comparison for you too.", "Mencari kerja, belajar atau bekerja sendiri? Ada perbandingan untuk anda juga."),
            ("Nothing you type leaves your browser.", "Apa yang anda taip tidak keluar dari pelayar anda.")]),
        "jobs": ((f"About 1 in {one_in('youth.u_rate_15_24.latest')} young people who want to work have no job", f"Kira-kira 1 daripada {one_in('youth.u_rate_15_24.latest')} belia yang mahu bekerja tiada kerja"), [
            (f"The unemployment rate for ages 15-24 was {v('youth.u_rate_15_24.latest')}% in {mon('youth.u_rate_15_24.latest', 0)}, {v('youth.ratio.latest')} times the overall rate. It peaked at {v('youth.u_rate_15_24.max')}% in {mon('youth.u_rate_15_24.max', 0)}.", f"Kadar pengangguran bagi umur 15-24 ialah {v('youth.u_rate_15_24.latest')}% pada {mon('youth.u_rate_15_24.latest', 1)}, {v('youth.ratio.latest')} kali kadar keseluruhan. Kadar tertinggi ialah {v('youth.u_rate_15_24.max')}% pada {mon('youth.u_rate_15_24.max', 1)}."),
            (f"People aged 15-24 are {v('youth.share_of_unemployed.latest')}% of everyone unemployed.", f"Mereka yang berumur 15-24 ialah {v('youth.share_of_unemployed.latest')}% daripada semua penganggur.")]),
        "pay": ((f"The middle worker earns {rm('wage.median.latest')} a month, {'up' if grown > 0 else 'down'} {abs(grown):.0f}% since {year0('wage.real_median.cagr_cpi_2015')} after inflation", f"Pekerja di tengah bergaji {rm('wage.median.latest')} sebulan, {'naik' if grown > 0 else 'turun'} {abs(grown):.0f}% sejak {year0('wage.real_median.cagr_cpi_2015')} selepas inflasi"), [
            (f"This is the monthly pay of the middle earner among Malaysian citizens in {pay_year}.", f"Ini gaji bulanan pekerja di tengah-tengah dalam kalangan warganegara pada {pay_year}."),
            (f"Median pay with a diploma, degree or higher: {rm('wage.tertiary.median_latest')}; with secondary education: {rm('wage.secondary.median_latest')}.", f"Gaji median dengan diploma, ijazah atau lebih tinggi: {rm('wage.tertiary.median_latest')}; berpendidikan menengah: {rm('wage.secondary.median_latest')}."),
            (f"Employees receive {v('labour_share.latest')}% of GDP ({per('labour_share.latest')}).", f"Pampasan pekerja ialah {v('labour_share.latest')}% daripada KDNK ({per('labour_share.latest')}).")]),
        "wages": ((f"Half of formal workers earn {rm('formal.median.latest')} a month or less, and one in ten earn {rm('formal.p90.latest')} or more", f"Separuh pekerja formal bergaji {rm('formal.median.latest')} sebulan atau kurang, dan seorang daripada sepuluh {rm('formal.p90.latest')} atau lebih"), [
            (f"The formal-sector figures are for {mon('formal.median.latest', 0)}.", f"Angka sektor formal ialah untuk {mon('formal.median.latest', 1)}."),
            (f"Median monthly pay of Malaysian citizens by occupation, {pay_year}: managers {job('managers')}, professionals {job('professionals')}, technicians {job('technicians')}, clerical support {job('clerical')}, service and sales {job('service_sales')}, elementary jobs {job('elementary')}.",
             f"Gaji bulanan median warganegara mengikut pekerjaan, {pay_year}: pengurus {job('managers')}, profesional {job('professionals')}, juruteknik {job('technicians')}, sokongan perkeranian {job('clerical')}, perkhidmatan dan jualan {job('service_sales')}, pekerjaan asas {job('elementary')}.")]),
        "meanmedian": ((f"Average pay is {rm('wage.mean.latest')}, but half of workers earn {rm('wage.median.latest')} or less", f"Gaji purata {rm('wage.mean.latest')}, tetapi separuh pekerja bergaji {rm('wage.median.latest')} atau kurang"), [
            (f"Mean monthly pay of Malaysian citizens: {rm('wage.mean.latest')}. Median: {rm('wage.median.latest')} ({pay_year}).", f"Gaji bulanan purata warganegara: {rm('wage.mean.latest')}. Median: {rm('wage.median.latest')} ({pay_year})."),
            ("The median is the pay of the middle person. The mean is the total divided by the number of people, so a few very high salaries raise it.", "Median ialah gaji orang di tengah. Purata ialah jumlah dibahagi bilangan orang, jadi beberapa gaji yang sangat tinggi menaikkannya.")]),
        "prices": ((f"Prices {move(cpi, 0)} in a year, {'and' if cpi >= 0 else 'but rose'} {v('cpi.overall.cum_change_2015')}% in ten years", f"Harga {move(cpi, 1)} dalam setahun, {'dan' if cpi >= 0 else 'tetapi naik'} {v('cpi.overall.cum_change_2015')}% dalam sepuluh tahun"), [
            (f"The latest rate is for {mon('cpi.overall.yoy_latest', 0)}, compared with a year earlier.", f"Kadar terkini ialah untuk {mon('cpi.overall.yoy_latest', 1)}, berbanding setahun lalu."),
            (f"Eating out rose {v('food.away.cum_change')}% over {per('food.away.cum_change')}, food at home {v('food.home.cum_change')}%, and all prices {v('food.all_items.cum_change')}%.", f"Makan di luar naik {v('food.away.cum_change')}% sepanjang {per('food.away.cum_change')}, makanan di rumah {v('food.home.cum_change')}%, dan semua harga {v('food.all_items.cum_change')}%.")]),
        "states": ((f"Unemployment is highest in {short(hi['state'])}, and pay is lowest in {short(least['state'])}", f"Pengangguran paling tinggi di {short(hi['state'])}, dan gaji paling rendah di {short(least['state'])}"), [
            (f"Unemployment rate by state, {three(hi['date'], 0)}: " + ", ".join(f"{short(r['state'])} {num(r['u_rate'])}%" for r in reversed(st)) + ".", f"Kadar pengangguran mengikut negeri, {three(hi['date'], 1)}: " + ", ".join(f"{short(r['state'])} {num(r['u_rate'])}%" for r in reversed(st)) + "."),
            (f"Highest median pay of Malaysian citizens: {short(paid['state'])}, RM {num(paid['survey_wage_median'], 0)} a month ({pay_year}). Lowest: {short(least['state'])}, RM {num(least['survey_wage_median'], 0)}.", f"Gaji median warganegara tertinggi: {short(paid['state'])}, RM {num(paid['survey_wage_median'], 0)} sebulan ({pay_year}). Terendah: {short(least['state'])}, RM {num(least['survey_wage_median'], 0)}.")]),
        "districts": ((f"{half('Half')} of households in {where('district.poverty.highest')} live below the poverty line, against {num(ins['poverty.absolute.latest']['value'])}% nationwide", f"{half('Separuh')} isi rumah di {where('district.poverty.highest')} hidup di bawah garis kemiskinan, berbanding {num(ins['poverty.absolute.latest']['value'])}% di seluruh negara"), [
            (f"Highest median household income: {where('district.income_median.highest')}, {rm('district.income_median.highest')} a month. Lowest: {where('district.income_median.lowest')}, {rm('district.income_median.lowest')}.", f"Pendapatan isi rumah median tertinggi: {where('district.income_median.highest')}, {rm('district.income_median.highest')} sebulan. Terendah: {where('district.income_median.lowest')}, {rm('district.income_median.lowest')}."),
            (f"Income and poverty cover {v('district.count', 0)} districts ({per('district.count')}).", f"Pendapatan dan kemiskinan meliputi {v('district.count', 0)} daerah ({per('district.count')}).")]),
        "constituencies": ((f"{v('con.parliament.top_from_one_state', 0)} of the {v('con.parliament.top_n', 0)} parliamentary seats with the highest unemployment are in {short(where('con.parliament.top_from_one_state'))}", f"{v('con.parliament.top_from_one_state', 0)} daripada {v('con.parliament.top_n', 0)} kawasan parlimen yang paling tinggi penganggurannya ada di {short(where('con.parliament.top_from_one_state'))}"), [
            (f"Highest: {where('con.parliament.u_highest')}, {v('con.parliament.u_highest')}%. Lowest: {where('con.parliament.u_lowest')}, {v('con.parliament.u_lowest')}%. Malaysia: {num(ins['con.national.u_rate']['value'])}% ({per('con.parliament.u_highest')}).", f"Tertinggi: {where('con.parliament.u_highest')}, {v('con.parliament.u_highest')}%. Terendah: {where('con.parliament.u_lowest')}, {v('con.parliament.u_lowest')}%. Malaysia: {num(ins['con.national.u_rate']['value'])}% ({per('con.parliament.u_highest')})."),
            (f"The page covers {v('con.parliament.n', 0)} parliamentary seats and {v('con.dun.n', 0)} state seats (DUN). Estimates for small areas carry large errors.", f"Halaman ini meliputi {v('con.parliament.n', 0)} kawasan parlimen dan {v('con.dun.n', 0)} kawasan DUN. Anggaran bagi kawasan kecil mempunyai ralat yang besar.")]),
        "economy": ((f"The economy {'grew' if gdp >= 0 else 'shrank'} {size(gdp)}% in a year, {work[0]}", f"Ekonomi {'tumbuh' if gdp >= 0 else 'menguncup'} {size(gdp)}% dalam setahun, {work[1]}"), [
            (f"Both compare {qtr(per('gdp.yoy.latest'))} with the same quarter a year earlier.", f"Kedua-duanya membandingkan {qtr(per('gdp.yoy.latest'))} dengan suku tahun yang sama setahun sebelumnya.")]),
        "sectors": (("Each worker now produces less than in 2019", "Setiap pekerja kini menghasilkan lebih sedikit daripada pada 2019") if since < 0 else (f"Since 2019, output per worker has grown {'' if since < before else 'no '}more slowly than before", f"Sejak 2019, hasil setiap pekerja naik {'' if since < before else 'tidak '}lebih perlahan daripada sebelumnya"), [
            (f"Output per worker {move(since, 0)} a year over {per('prod.output_per_worker.cagr_since_2019')}, against {num(before)}% a year over {per('prod.output_per_worker.cagr_before_2020')}.", f"Hasil setiap pekerja {move(since, 1)} setahun sepanjang {per('prod.output_per_worker.cagr_since_2019')}, berbanding {num(before)}% setahun sepanjang {per('prod.output_per_worker.cagr_before_2020')}."),
            (f"Each worker produced RM {v('prod.output_per_worker.end', 0)} on average in {per('prod.output_per_worker.end')}, at base-year prices. This is not pay.", f"Setiap pekerja menghasilkan purata RM {v('prod.output_per_worker.end', 0)} pada {per('prod.output_per_worker.end')}, pada harga tahun asas. Ini bukan gaji."),
            ("The page compares agriculture, mining, manufacturing, construction and services.", "Halaman ini membandingkan pertanian, perlombongan, pembuatan, pembinaan dan perkhidmatan.")]),
        "exports": ((f"Exports {move(xg, 0)} in a year, {mill[0]}", f"Eksport {move(xg, 1)} dalam setahun, {mill[1]}"), [
            (f"Exports were RM {v('trade.exports.latest_q', 0)} billion in {xq}, against RM {v('trade.exports.year_ago_q', 0)} billion a year earlier, at current prices.", f"Eksport bernilai RM {v('trade.exports.latest_q', 0)} bilion pada {xq}, berbanding RM {v('trade.exports.year_ago_q', 0)} bilion setahun sebelumnya, pada harga semasa."),
            (f"Domestic exports were {v('trade.domestic_share.latest', 0)}% of all exports in {per('trade.domestic_share.latest')}; the rest were re-exports.", f"Eksport domestik ialah {v('trade.domestic_share.latest', 0)}% daripada semua eksport pada {per('trade.domestic_share.latest')}; selebihnya eksport semula.")]),
        "people": (("The number of working-age citizens is now shrinking", "Rakyat umur bekerja kini berkurang") if late < 0 else (f"The number of working-age citizens is still growing, {'but' if late < early else 'and no'} more slowly than before", f"Rakyat umur bekerja masih bertambah, {'tetapi' if late < early else 'dan tidak'} lebih perlahan daripada dahulu"), [
            (f"The number of citizens aged 15 to 64 {move(late, 0)} a year over {per('pop.working_age_citizens.cagr_latest')}, against {num(early)}% a year over {per('pop.working_age_citizens.cagr_early')}.", f"Bilangan warganegara berumur 15 hingga 64 tahun {move(late, 1)} setahun sepanjang {per('pop.working_age_citizens.cagr_latest')}, berbanding {num(early)}% setahun sepanjang {per('pop.working_age_citizens.cagr_early')}."),
            (f"People aged 65 and over are {v('pop.share_65_plus.latest')}% of the population in {per('pop.share_65_plus.latest')}, up from {v('pop.share_65_plus.2010')}% in 2010.", f"Penduduk berumur 65 tahun ke atas membentuk {v('pop.share_65_plus.latest')}% daripada penduduk pada {per('pop.share_65_plus.latest')}, naik daripada {v('pop.share_65_plus.2010')}% pada 2010."),
            (f"Women have {v('fertility.tfr.latest')} children on average ({per('fertility.tfr.latest')}).", f"Purata kelahiran ialah {v('fertility.tfr.latest')} anak bagi setiap wanita ({per('fertility.tfr.latest')})."),
            (f"For every hundred people with a job there are {v('dependants.total.latest', 0)} without one ({per('dependants.total.latest')}).", f"Bagi setiap seratus orang bekerja, ada {v('dependants.total.latest', 0)} yang tidak bekerja ({per('dependants.total.latest')}).")]),
        "households": ((f"Half of households get {rm('hh.income_median.latest')} a month or less, and one in ten {rm('hh.top10.start')} or more", f"Separuh isi rumah berpendapatan {rm('hh.income_median.latest')} sebulan atau kurang, dan satu daripada sepuluh {rm('hh.top10.start')} atau lebih"), [
            (f"This is monthly income for the whole household in {per('hh.income_median.latest')}, not one person's pay.", f"Ini pendapatan bulanan seisi rumah pada {per('hh.income_median.latest')}, bukan gaji seorang."),
            (f"{v('poverty.absolute.latest')}% of households are in absolute poverty, against {v('poverty.absolute.2019')}% in {per('poverty.absolute.2019')}. DOSM's poverty line averaged {rm('poverty.line.average')} a month per household in {per('poverty.line.average')}.", f"{v('poverty.absolute.latest')}% isi rumah berada dalam kemiskinan mutlak, berbanding {v('poverty.absolute.2019')}% pada {per('poverty.absolute.2019')}. Garis kemiskinan DOSM secara purata {rm('poverty.line.average')} sebulan bagi setiap isi rumah pada {per('poverty.line.average')}."),
            (f"The Gini coefficient, a measure of inequality, is {v('hh.gini.latest', 2)}.", f"Pekali Gini, iaitu ukuran ketidaksamarataan, ialah {v('hh.gini.latest', 2)}.")]),
        "research": (("For researchers", "Untuk penyelidik"), [
            ("Ready-made citations, definitions of each measure, known limits, and every table as CSV.", "Petikan sedia salin, definisi setiap ukuran, had yang diketahui, dan setiap jadual dalam CSV."),
            ("Cite the Department of Statistics Malaysia for the data and this site for the analysis.", "Petik Jabatan Perangkaan Malaysia untuk data dan laman ini untuk analisis.")]),
        "about": (("About and method", "Tentang dan kaedah"), [
            ("An independent analysis by BRODYN using open data from the Department of Statistics Malaysia. It is not an official product.", "Analisis bebas oleh BRODYN menggunakan data terbuka Jabatan Perangkaan Malaysia. Ia bukan produk rasmi."),
            ("BRODYN is run by Brodyn Enterprise, a business registered in Malaysia (SSM no. 202603258174).", "BRODYN dikendalikan oleh Brodyn Enterprise, perniagaan yang berdaftar di Malaysia (No. SSM 202603258174)."),
            ("The figures are rebuilt automatically when new data is published.", "Angka dibina semula secara automatik apabila data baharu diterbitkan.")]),
        "quality": (("Data quality and sources", "Kualiti data dan sumber"), [
            ("Every build checks the data again. A failed check stops the update; quirks in the official data are reported, not silently corrected.", "Data disemak semula setiap kali laman dibina. Semakan yang gagal menghentikan kemas kini; keanehan data rasmi dilaporkan, bukan dibetulkan secara senyap.")]),
    }


def address(page: str, i: int) -> str:
    """"pay" or "ms/pay"; the front pages are "" and "ms"."""
    return "/".join(filter(None, ["ms" if i else "", page]))


def find_browser() -> str:
    for c in (r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
              r"C:\Program Files\Google\Chrome\Application\chrome.exe", "msedge", "chromium", "google-chrome", "chrome"):
        if Path(c).exists() or shutil.which(c):
            return c
    raise SystemExit("Edge or Chrome is needed to read the answers from the pages; nothing was written.")


READER = """<!doctype html><meta charset="utf-8"><pre id="out"></pre><script>
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), flat = (e) => e.textContent.replace(/\\s+/g, " ").trim(), got = {};
async function read(path) {
  const f = document.createElement("iframe"); f.style.cssText = "width:1280px;height:900px"; f.src = "/" + path; document.body.append(f);
  await new Promise((r) => { f.onload = r; });
  const drawn = () => f.contentDocument.querySelector("main h1") && !f.contentDocument.querySelector("main .plain");
  for (let i = 0; i < 100 && !drawn(); i++) await wait(100);
  await wait(200);
  const d = f.contentDocument;
  if (!drawn()) throw new Error("not drawn: /" + path);
  got[path] = [...d.querySelectorAll("main section.card, main .hero-chart")].map((c) => [c.querySelector("h2"), c.querySelector(":scope > .lead")]).filter(([q, a]) => q && a).map((qa) => qa.map(flat));
  f.remove();
}
(async () => { for (const p of __PATHS__) await read(p); return got; })().catch((e) => ({ error: String(e) }))
  .then((r) => { document.getElementById("out").textContent = "READ_" + "JSON" + btoa(unescape(encodeURIComponent(JSON.stringify(r)))) + "READ_" + "END"; });
</script>"""


def read_answers(paths: list[str]) -> dict[str, list]:
    """The question and first sentence of every card, as the app draws them from today's data."""
    page = READER.replace("__PATHS__", json.dumps(paths)).encode("utf-8")

    class Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k):
            super().__init__(*a, directory=str(SITE), **k)

        def translate_path(self, path):  # /pay is answered by pay.html and /ms by ms/index.html, as the hosting does
            found = Path(super().translate_path(path))
            own = found / "index.html" if found.is_dir() else found.with_name(found.name + ".html")
            return str(own if own.is_file() and (found.is_dir() or not found.exists()) else found)

        def do_GET(self):
            if self.path != "/__read.html":
                if self.path == "/ms":  # the files in ms/ use ../ and the browser must not be sent to /ms/
                    self.path = "/ms/index.html"
                return super().do_GET()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(page)))
            self.end_headers()
            self.wfile.write(page)

        def log_message(self, *a):
            pass

    class Server(http.server.ThreadingHTTPServer):
        request_queue_size = 128

    browser = find_browser()
    with Server(("127.0.0.1", 0), Handler) as srv:
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        profile = tempfile.mkdtemp(prefix="page-text-")
        try:
            r = subprocess.run([browser, *(["--no-sandbox"] if os.environ.get("CI") else []), "--headless=new", "--disable-gpu", "--no-first-run", "--disable-extensions",
                                f"--user-data-dir={profile}", "--virtual-time-budget=120000", "--dump-dom", f"http://127.0.0.1:{srv.server_address[1]}/__read.html"],
                               capture_output=True, text=True, timeout=180)
        finally:
            srv.shutdown()
            shutil.rmtree(profile, ignore_errors=True)
    found = re.search(r"READ_JSON([\w+/=]+)READ_END", r.stdout)
    assert found, "the browser gave no answer"
    got = json.loads(base64.b64decode(found[1]))
    assert "error" not in got, got.get("error")
    return got


def words(page: str, i: int, text: tuple, answers: dict) -> str:
    """What the page says before the app draws it: heading, facts, source, then the question and answer of every chart."""
    heading, facts = text
    items = "".join(f"<li>{escape(f[i], quote=False)}</li>" for f in facts)
    source = ("Source: Department of Statistics Malaysia (OpenDOSM). Calculations by BRODYN; not an official product.", "Sumber: Jabatan Perangkaan Malaysia (OpenDOSM). Pengiraan oleh BRODYN; bukan produk rasmi.")[i]
    asked = "".join(f"<h2>{escape(q, quote=False)}</h2><p>{escape(a, quote=False)}</p>" for q, a in answers.get(address(page, i), []))
    return f'<h1>{escape(heading[i], quote=False)}</h1><ul class="facts">{items}</ul><p class="note">{source}</p><div class="asked">{asked}</div>'


def plain(page: str, i: int, text: tuple, names: dict[str, dict], answers: dict) -> str:
    """The page as plain HTML: its words, and links to every other page. i: 0 English, 1 Malay."""
    own = "ms/" if i else ""
    links = "".join(f'<li><a href="{"/" + own + ("" if k == "overview" else k) if k != "overview" or not i else "/ms"}">{escape(r["title"][i], quote=False)}</a></li>'
                    for k, r in names.items() if k != (page or "overview"))
    return (f'<div class="page plain">{words(page, i, text, answers)}'
            f'<h2>{("More pages", "Halaman lain")[i]}</h2><ul>{links}</ul></div>')


def malay(html: str) -> str:
    """The parts of the page a reader or a search engine meets before the app draws anything. The files sit one folder down."""
    for old, new in (('<html lang="en">', '<html lang="ms">'), ('content="en_GB"', 'content="ms_MY"'), (">Skip to content<", ">Langkau ke kandungan<"),
                     ('id="brand-title">Malaysia Labour Market<', 'id="brand-title">Pasaran Buruh Malaysia<'), ("This report needs JavaScript to draw its charts.", "Laporan ini memerlukan JavaScript untuk melukis carta."),
                     ('content="Malaysia Labour Market: where do you stand?"', 'content="Pasaran Buruh Malaysia: di mana kedudukan anda?"'),
                     ('/og.png">', '/og-ms.png">'),
                     ('href="manifest.webmanifest"', 'href="manifest-ms.webmanifest"')):
        assert html.count(old) == 1, old
        html = html.replace(old, new)
    return re.sub(r'((?:href|src)=")(?=(?:fonts/)?[\w-]+\.(?:js|css|png|webmanifest|woff2))', r"\1../", html)


def build() -> dict[Path, str]:
    index = (SITE / "index.html").read_text(encoding="utf-8")
    base = re.search(r'<link rel="canonical" href="([^"]+)">', index)[1]
    names, text, kept = routes(), texts(), json.loads(PAGE_TEXT.read_text(encoding="utf-8"))
    assert PAGES.keys() == PAGES_MS.keys() == text.keys() - {""} == names.keys() - {"overview"}, "every page needs a title, a description and facts in both languages"
    title = lambda page, i: names[page or "overview"]["title"][i] + (f" · {BRAND[i]}" if page else "")

    def put(html: str, page: str, i: int) -> str:
        done, hits = re.subn(r"<!-- facts -->.*?<!-- /facts -->", lambda _: f"<!-- facts -->{plain(page, i, text[page], names, kept['answers'])}<!-- /facts -->", html, flags=re.S)
        assert hits == 1, "index.html needs the two facts markers"
        return done
    index = re.sub(r"<title>.*?</title>", lambda _: f"<title>{title('', 0)}</title>", put(index, "", 0), count=1)
    out = {SITE / "index.html": index}
    jobs = [("en", page, title(page, 0), about) for page, about in PAGES.items()]
    jobs += [("ms", page, title(page, 1), about) for page, about in PAGES_MS.items()]
    jobs.append(("ms", "", title("", 1), HOME_MS))
    for lang, page, full, about in jobs:
        malay_path = "ms" + (page and "/" + page)
        own = base + (malay_path if lang == "ms" else page)
        html = put(malay(index) if lang == "ms" else index, page, int(lang == "ms"))
        for pattern, value in (
            (r"(<title>).*?(</title>)", full),
            (r'(<meta name="description" content=").*?(">)', about),
            (r'(<meta property="og:title" content=").*?(">)', full),
            (r'(<meta property="og:description" content=").*?(">)', about),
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
                "url": base + page, "identifier": f"https://doi.org/{DOI}", "license": "https://creativecommons.org/licenses/by/4.0/", "isAccessibleForFree": True,
                "creator": [{"@type": "Person", "name": AUTHOR, "@id": ORCID, "sameAs": ORCID}, {"@type": "Organization", "name": "BRODYN"}],
                "isBasedOn": "https://open.dosm.gov.my/data-catalogue", "spatialCoverage": "Malaysia",
                "keywords": ["Malaysia", "labour force", "unemployment", "wages", "inflation", "household income", "DOSM"],
            }
            html = html.replace("</head>", f'<script type="application/ld+json">{json.dumps(dataset, ensure_ascii=False)}</script>\n</head>')
        out[SITE / "ms" / f"{page or 'index'}.html" if lang == "ms" else SITE / f"{page}.html"] = html
    urls = "".join(f"  <url><loc>{base}{page}</loc><lastmod>{kept['changed'][page][1]}</lastmod></url>\n" for page in ["", *PAGES, "ms", *(f"ms/{p}" for p in PAGES)])
    out[SITE / "sitemap.xml"] = f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>\n'
    manifest = json.loads((SITE / "manifest.webmanifest").read_text(encoding="utf-8"))
    manifest.update(name=NAME_MS, short_name="Pasaran Buruh", lang="ms", start_url="/ms",
                    description="Analisis bebas tentang pekerjaan, gaji dan harga di Malaysia, berasaskan data terbuka rasmi DOSM.")
    out[SITE / "manifest-ms.webmanifest"] = json.dumps(manifest, ensure_ascii=False, indent=2) + "\n"
    out[SITE / "robots.txt"] = f"User-agent: *\nAllow: /\nSitemap: {base}sitemap.xml\n"
    out |= records(base)
    return out


def records(base: str) -> dict:
    """What a reader needs to hold the project to account: the version to cite and the mistakes that were corrected."""
    version = re.search(r'"_version":"(\d{4}-\d\d-\d\d-[0-9a-f]{7})"', (SITE / "data.js").read_text(encoding="utf-8"))[1]
    kept, kept_doi, kept_date = re.search(r'name="doi-version" content="(\S+) https://doi\.org/(\S+) (\S+)"', (SITE / "index.html").read_text(encoding="utf-8")).groups()
    doi, released = (kept_doi, kept_date) if kept == version else (DOI, version[:10])
    fixes = json.loads((ROOT / "analysis/corrections.json").read_text(encoding="utf-8"))
    names = dict(re.findall(r'\{ id: "([a-z]+)", g: "[a-z]+", en: "([^"]+)"', (SITE / "views.js").read_text(encoding="utf-8")))
    note = "Generated by analysis/make_pages.py from analysis/corrections.json. Do not edit by hand."
    md = [f"<!-- {note} -->", "# Corrections", "",
          "Mistakes in figures or in what the site said about them, newest first. Changes of wording or layout that did not mislead are not listed.",
          "Figures are as they stood on the date of the correction. The list was put together on 30 December 2026 from the project's work log, so an earlier mistake may be missing.", ""]
    for f in fixes:
        md += [f"## {f['date']}: {names.get(f['page'], f['page'])}", "", f"- **Was:** {f['was'][0]}", f"- **Now:** {f['now'][0]}", ""]
    cff = f"""# Generated by analysis/make_pages.py. Do not edit by hand.
cff-version: 1.2.0
message: "Cite DOSM for figures DOSM publishes. Cite this project for what it calculated."
title: "{NAME}"
type: dataset
authors:
  - family-names: "{AUTHOR}"
    affiliation: "BRODYN"
    orcid: "{ORCID}"
  - name: "BRODYN"
doi: "{doi}"
version: "{version}"
date-released: "{released}"
url: "{base}"
repository-code: "{REPO}"
license: CC-BY-4.0
keywords: [Malaysia, labour force, unemployment, wages, inflation, household income, open data]
references:
  - type: data
    title: "OpenDOSM data catalogue"
    authors:
      - name: "Department of Statistics Malaysia"
    url: "https://open.dosm.gov.my/data-catalogue"
"""
    return {SITE / "corrections.js": f"// {note}\nwindow.CORRECTIONS = {json.dumps(fixes, ensure_ascii=False, separators=(',', ':'))};\n",
            ROOT / "CORRECTIONS.md": "\n".join(md), ROOT / "CITATION.cff": cff}


def refresh() -> None:
    """Read the answers again, and note today's date beside each page whose own text is no longer what it was."""
    text, today = texts(), datetime.now(timezone.utc).date().isoformat()
    before = json.loads(PAGE_TEXT.read_text(encoding="utf-8"))["changed"] if PAGE_TEXT.exists() else {}
    pages = [(page, i) for i in (0, 1) for page in ["", *PAGES]]
    answers = read_answers([address(*p) for p in pages])
    changed = {}
    for page, i in pages:
        mark, own = hashlib.sha256(words(page, i, text[page], answers).encode("utf-8")).hexdigest()[:12], address(page, i)
        changed[own] = before[own] if before.get(own, [""])[0] == mark else [mark, today]
    PAGE_TEXT.write_text(json.dumps({"answers": answers, "changed": changed}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    refresh()
    files = build()
    (SITE / "ms").mkdir(exist_ok=True)
    for path, html in files.items():
        path.write_text(html, encoding="utf-8", newline="\n")
    print(f"wrote {len(files)} files")
