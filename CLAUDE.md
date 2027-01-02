# Malaysia Labour Market Intelligence

**Baca [PROGRESS.md](PROGRESS.md) (Status semasa + Isu terbuka) dulu sebelum mula kerja, dan update dia lepas keputusan/pembetulan penting.**

## 1. Ringkasan

Laporan web statik (BM/EN) pasaran buruh Malaysia, data rasmi OpenDOSM, auto-update melalui GitHub Actions.
Live: https://labourmarket.brodynhq.com. Jenama: BRODYN. Dashboard Power BI lama = legacy v1, kekal sebagai rujukan portfolio (jangan delete).

## 2. Peta fail

- `analysis/`: `build_data.py` (pipeline), `analyses.py` (jadual terbitan + semakan), `audit.py`, `make_pages.py`, `make_og.py` (gambar pratonton pautan `og.png`, `og-ms.png`), `serve.py`.
- `site/`: `app.js`, `views.js`, `charts.js`, `explore.js` (filter + ayat penerangan setiap carta), `use.js` (nombor kad, butang), `flow.js` (soalan di Ringkasan, "On this page", "Where to go next"), `methods.js` (kaedah setiap carta), `tables.js` (satu baris penerangan setiap jadual, EN dan BM; jadual baharu mesti ditambah), `palette.js`, `style.css`, `sw.js`, `index.html`; halaman `*.html` lain dan `data*.js` dijana.
- `data/`: output dijana. `docs/`: nota dan arkib.

## 3. Arahan lazim

- Bina data: `python analysis/build_data.py` (`--offline` guna `data/raw/`)
- Jana semula halaman (selepas bina data atau ubah laman): `python analysis/make_pages.py`
- Audit: `python -I analysis/audit.py` (penuh, kira-kira 1 minit; juga jalan di GitHub CI), `--static` (fail sahaja, cepat). Jalankan dari folder projek: ia menyemak folder semasa.
- Preview: konfigurasi "site" dalam `.claude/launch.json` (`analysis/serve.py 8765`)

## 4. Peraturan data

- Satu sumber kebenaran: 43 CSV labour di `storage.dosm.gov.my/labour/` + 10 CSV CPI di `/cpi/` (nasional, negeri, low-income, urban/rural, core, 3-5 digit; indeks setiap negeri 2010=100 sendiri, jangan banding paras antara negeri) + 2 kamus rasmi di `/dictionaries/` (`msic`, `mcoicop`) + 14 CSV HIES di `/hies/` (pendapatan/kemiskinan/Gini isi rumah) + penduduk (`population_malaysia`), KDNK (6 jadual `gdp_*`) `mei` (penunjuk ekonomi), aktiviti sektor (`ipi`, `ipi_1d`, `services_*`, `iowrt`), `trade_headline`, `ppi`, `fertility`, `life_expectancy`. Satu sumber bukan DOSM: `pricecatcher_state` (ringkasan PriceCatcher KPDN, Jun tahun survei gaji; hanya untuk banding PARAS harga antara negeri, jangan guna untuk inflasi; kad yang memakainya mesti ada `_credit`). Siri LFS bulanan/suku tahun paras (LF, bekerja) lebih tinggi daripada tahunan (A16): ambil KADAR dari bulanan, PARAS dari tahunan. CPI dan HIES TIADA pemberat belanjawan ikut kategori (katalog disemak): jangan kira "sumbangan kepada inflasi" atau "inflasi peribadi" berpemberat. Kecuali pecahan MAKANAN (`food_drivers`): pemberat dianggar daripada indeks DOSM, mesti dilabel anggaran dan A44 mesti lulus; bakul baharu DOSM = kemas kini `FOOD_BASKETS`. Pendapatan HIES ialah per ISI RUMAH, bukan setara gaji individu (untuk nyahflasi gaji). Satu skrip:
  `python analysis/build_data.py` (`--offline` guna `data/raw/`). Output `data/`, `site/data.js`,
  `site/data_more.js`, `site/data_geo.js` dijana (`data_more.js` = jadual sumber untuk muat turun sahaja; carta yang guna jadual sumber baharu mesti ditambah dalam `SITE_PAGES`); **jangan edit tangan**. Mesti deterministik (hash sama bila data sama).
- `hies_*_percentile`: median persentil K ialah nilai DALAM kumpulan K, bukan sempadan; "sepersepuluh teratas bermula" = `minimum` kumpulan 91. `hh_*` sebelum 1976 Semenanjung sahaja, mulai 1989 warganegara. Garis kemiskinan RM (`POVERTY_LINE*`) disalin daripada terbitan DOSM: kemas kini dengan tangan bagi setiap survei baharu.
- Trend pendapatan/kemiskinan kawasan: guna parlimen (sempadan tetap); jangan susun perubahan daerah di negeri yang senarai daerahnya berubah (A40). Sambung nama daerah melalui `district_name()`.
- Browser tak boleh tarik CSV OpenDOSM terus (tiada CORS), jadi update guna build berjadual, bukan fetch live.
- `data/checks.csv`: R* = integriti pipeline (mesti pass, skrip exit 1 kalau gagal), D* = konsistensi
  dalaman DOSM (amaran, jangan "betulkan" senyap), W* = liputan/kaveat.
- Jangan campur siri bulanan, suku tahun dan tahunan dalam satu carta (lihat D07-D09). Asas penduduk bertukar pada 2020 (fail tahunan) dan 2024 (bulanan/suku tahun), lihat A35: jangan kira pertumbuhan BILANGAN orang ikut negeri merentasi tahun itu; tanda dengan `censusNote(tahun)`.
- Kesilapan angka atau maksud yang pernah live mesti dicatat di atas `analysis/corrections.json` (EN, BM). Jangan edit tangan `CORRECTIONS.md`, `CITATION.cff`, `site/corrections.js`. Versi data baharu masuk Zenodo = tukar `doi-version` dalam `site/index.html`.
- Semua angka dalam teks laporan dikira dari data, bukan ditaip tangan. Teks UI/komen/commit = English.
- Jangan push atau tukar visibiliti repo tanpa user minta jelas.
- Gaji survei (`wages_*`) juga **warganegara sahaja**, kecuali `wages_noncitizen*`, `wages_real_state` dan baris `overall` `wages_ethnicity` (semua pekerja). Banding siri nominal dan benar bagi kumpulan yang SAMA. `formal_wages_state` = negeri majikan (A41).
- Sebelum tulis "tidak didokumenkan" atau tanya DOSM: baca halaman katalog fail itu (`open.dosm.gov.my/data-catalogue/<nama>`) dan nota teknikal.
- Semua dataset `formal_wages*` hanya pekerja warganegara: label gaji formal mesti sebut "Malaysian citizens" / "warganegara".

## 5. Peraturan laman

- CSP ketat: tiada inline script, `innerHTML`, `eval` atau URL luar dalam JS (URL luar duduk dalam `<meta>` di `index.html`).
- Ubah fail laman: naikkan `?v=` dalam `site/index.html` DAN `VERSION` dalam `site/sw.js`, kemudian `python analysis/make_pages.py`.
- Jangan edit tangan `site/<page>.html`, `site/ms/`, `manifest-ms.webmanifest`, `sitemap.xml`, `robots.txt`.
- Alamat BM = `/ms/<halaman>`. Pautan dalam JS mesti guna `LM.href(id)`, dan fail yang dimuat JS mesti guna `BASE` (`app.js`), bukan alamat relatif. Halaman baharu: isi `title` (EN, BM; tajuk carian, had 60 aksara) dalam senarai halaman `views.js`, serta penerangan (`PAGES`, `PAGES_MS`) dan angka utama (`texts()`) dalam `make_pages.py`.
- Angka utama ditulis terus dalam HTML untuk enjin carian: selepas `build_data.py`, jalankan `make_pages.py`. Teks antara penanda `facts` dalam `index.html` dijana. Soalan dan jawapan setiap kad turut ditulis ke HTML (dibaca melalui Edge/Chrome, `data/page_text.json`): ubah tajuk atau ayat pertama kad = jalankan `make_pages.py`. Ubah tajuk besar halaman dalam `views.js` = ubah juga dalam `texts()` (audit membandingkan).
- Uji saiz telefon, BM, dan buka halaman terus (bukan hanya navigasi dalaman).
- Nama industri dan kategori harga di BM: guna nama rasmi DOSM (`an_industry_names`, `name_ms`) melalui `industry()`, `catLab()` dan `catName()`, jangan terjemah sendiri.
- Istilah BM: "real" = **benar** (istilah DOSM, bukan "sebenar"); "after prices" = **selepas inflasi**; elak terjemahan perkataan demi perkataan; "mean" = **purata**, jangan "min" (dibaca sebagai minimum).
- Setiap carta mesti ada `title` lengkap (metrik, kumpulan, unit; "Malaysian citizens" untuk gaji formal): ayat penerangan dibina daripadanya dan disalin tanpa konteks kad. Siri dengan putus siri mesti guna `breakYear`.
- Korelasi dalam teks mesti datang dengan julat 95% dan semakan "tanpa satu titik" (`corr_row`, `trust`); jangan tulis "cenderung" jika satu negeri yang membentuk corak. Pecahan punca mesti berjumlah tepat (A33) dan tidak disebut sebagai bukti sebab.
- Kaveat di halaman topik datang daripada `CAUTIONS` (`views.js`), bahasa mudah EN dan BM; jangan papar teks semakan (`checks.csv`) terus kepada pembaca. Halaman yang digabung/dibuang mesti dialihkan (`vercel.json` + `MOVED` dalam `app.js`).
- Halaman panjang (lebih 10 kad): bungkus kad dalam `group()` (`views.js`), carta utama kekal di luar. Jangan ubah urutan kad: nombor carta dan pautan kongsi `#c9` ikut urutan.
- Halaman baharu: tambah soalan dalam `ASKS` dan pautan berkaitan dalam `NEXT` (`flow.js`), serta jawapan ringkas dalam `answers()` (`views.js`); kalau tidak, dia tiada dalam aliran laman.
- Kad dua lapisan: tajuk dan ayat pertama dalam bahasa biasa (tiada r, tiada istilah statistik); nama ukuran penuh, r, julat 95% dan had data dalam kotak ayat dan Nota. Hanya ayat pertama `desc` dipapar pada kad, selebihnya masuk Nota. Contoh khusus mesti dipilih oleh peraturan data dan datang selepas ayat tentang semua kes.
- Ayat pertama mesti memberi MAKSUD, bukan angka sahaja (uji: "jadi, apa maksudnya kepada saya?"). Nisbah ditulis sebagai peratus atau contoh; perubahan ditulis naik atau turun (`move`), bukan "berubah +N%". "Paling" mesti dipilih daripada semua yang dipaparkan pada carta. P90/P10 = nisbah dua had, bukan pendapatan desil.
- Label pendek mesti kekal maksud (bukan perkataan pertama; guna `catShort`). Bar perbezaan pertumbuhan yang positif boleh bermaksud "turun lebih sedikit": nyatakan melalui `fellLess`.
- Tajuk kad mesti faham bila dibaca SENDIRI: sebut ukuran penuh ("kadar pengangguran Malaysia", bukan "kadar negara"; "gaji wanita", bukan "jurang itu"). Audit "titles that stand alone" menyemak sebahagian sahaja; baca semula setiap tajuk baharu.
- Kad baharu, tajuk EN atau BM yang berubah atau susunan kad yang berubah: kemas kini `CHARTS` dalam `site/methods.js` (ikut urutan kad; kotak carian membaca tajuk dari situ). Kiraan berubah dalam `analyses.py`: kemas kini `METHODS` dengan tangan, audit tidak menyemak maksudnya.
- Setiap kad: tajuk + ayat pertama yang menjawab (SATU ayat; guna titik bertindih selepas "Yes"/"Ya"). Carta tanpa paksi masa mesti beri `period`. Soalan "adakah A dan B berkait" guna `linked()`, jangan taip jawapan. Gambar kongsi mesti difahami tanpa laman: tiada singkatan atau lajur tanpa nama.
- Siri bulanan yang bermusim (gaji formal, `an_formal_distribution`): kira perubahan antara bulan yang SAMA sahaja (`sameMonth: true` pada carta), jangan dari baris pertama.
- Penapis mengubah carta dan kapsyen sahaja; tajuk, jawapan, nota dan kaedah kekal untuk carta penuh, dan penanda `.xf-whole` (`explore.js`) mesti muncul selagi penapis aktif. Kad yang melukis semula cartanya sendiri (contoh pemilih umur) mesti panggil `_redrawn()` (`use.js`) selepas itu.
- Jangan dakwa fail rajah "patuh semua jurnal": hanya syarat PLOS ONE telah dibaca (TIFF/EPS sahaja).
- Warna carta: hanya melalui `--series-1` hingga `--series-6` (`tokens.css`; cerah, gelap, cetak) dan `--color-heat` untuk peta haba. Pembaca boleh gandingkan mana-mana dua siri, jadi setiap pasangan mesti lulus audit "chart colours". Entiti sama = warna sama (lelaki 0, wanita 1). Bar nilai negatif = `--series-2`, bukan kelabu. Jangan guna warna UI (`--color-accent`, `--color-rule-2`) sebagai warna data.
- Di bawah carta hanya Jadual, Kongsi dan "Lagi" yang kelihatan; butang baharu masuk `.use-rest` (di sebalik "Lagi"). Kotak "Carta N dalam ayat" (`details.cap`) tertutup, terbuka sendiri apabila penapis aktif dan semasa mencetak. Tambah elemen terlipat = tambah semakan dalam `foldChecks` (`audit.py`).
- Butang bawah carta (`use.js`): `.look` (ikon + garis bawah) = buka maklumat; `.get` (berbingkai) = simpan fail. Ikon sentiasa bersama nama (kecuali ikon pencetak, di bar atas dan di skrin kongsi: pilihan user; nama dalam `aria-label`); jangan bezakan dengan warna sahaja.
- Apa-apa yang menutup skrin (menu, kotak cari) mesti guna `LM.layer.open/closed`, dan pertukaran halaman mesti guna `LM.go`, supaya butang Back telefon menutupnya dahulu.
- Halaman semasa di telefon ditanda dengan blok pejal, bukan teks tebal sahaja: bar atas satu baris dan tab semasa memakai warna yang sama (`--color-deep`). Klik luar disemak dengan `composedPath()`, bukan `e.target`, kerana butang boleh dilukis semula. Uji sentuhan pada ikon dan tulisan, bukan `btn.click()`.
- Cetakan/PDF: carta mesti ambil lebar daripada `LM.room` dan tinggi daripada `LM.tall` (`app.js`), bukan `clientWidth`; carta yang mencetak semua nilainya diberi kelas `said`. Peraturan kertas duduk dalam blok `@media print` TERAKHIR di `style.css`. Apa-apa yang diubah dalam `beforeprint` mesti dipulihkan dalam `afterprint`. Kad yang "Carta penuh"-nya hanya mengulang dua nilai bar besar: `twin: true` pada `_viz`, supaya kertas tidak mencetaknya dua kali. Uji cetakan dengan profil pelayar baharu (profil lama memaparkan versi tersimpan).
- Ubah UI: audit penuh (`python -I analysis/audit.py`) mesti bersih sebelum push, bukan `--static` sahaja.
- Kelajuan: format nombor dan tarikh melalui `LM.n`, `LM.date` atau `LM.dates`, jangan `new Intl.*` bagi setiap angka. Carta dilukis semula hanya apabila lebarnya berubah (`redraw`, `app.js`): kalau data carta berubah, panggil `draw()` sendiri.
- Gambar kongsi (canvas): fon berbeza ikut peranti, jadi teks panjang mesti mengecil sampai muat (`fitLines` dalam `views.js`), jangan dipotong. Uji dengan fon lebar.

## 6. Legacy v1 (Power BI)

Dashboard Power BI (portfolio/learning project) yang analyze labour market Malaysia —
Labour Force, Employment, Unemployment, Participation Rate — guna data dari
Department of Statistics Malaysia (DOSM) / OpenDOSM.

Dibuat bawah brand **BRODYN | Business Intelligence & Analytics** (branding user dalam
dashboard footer). Tujuan: portfolio piece untuk tunjuk kerja BI/analytics, bukan
production system untuk client.

Fail dalam `archive/powerbi-v1/`:

- `Malaysia_Labour_Market_Intelligence_v1.0.pbix` — fail Power BI utama (versi release/clean)
- `Malaysia_Labour_Market_Intelligence_WORKING.pbix` — fail kerja/draft (tempat edit sebelum promote ke v1.0)
- `*.pdf`, `*.pptx` — export dari Power BI Service untuk share/portfolio
- `*.png`, `ilovepdf_pages-to-jpg/` — screenshot & export imej fail-fail di atas (untuk LinkedIn/portfolio post)
- `Malaysia_Labour_Market_Intelligence_v1.0/Slide*.PNG` — slide auto-generated dari Power BI "Export to PowerPoint"

Dashboard ada 2 page: **Executive Overview** (KPI utama + trend) dan
**Unemployment Deep Dive** (breakdown active/inactive, duration, long-term share).

- `.pbix` adalah fail binary (zip + compressed data model). Git boleh track dia (versioning),
  tapi **jangan** cuba "baca" atau edit pbix macam source code — diff dia tak meaningful.
  Kalau perlu tengok struktur report (visual.json, page.json), boleh unzip dan inspect,
  tapi edit sebenar kena buat dalam Power BI Desktop sendiri.
- Fail besar (`.pbix`, `.pptx`, `.pdf`, screenshot) — jangan delete atau overwrite tanpa confirm
  dengan user dulu, sebab ni portfolio deliverable, bukan scratch file.
- Bila ada perubahan versi (v1.1, v2.0, dsb.) atau keputusan penting pasal design/data source,
  update PROGRESS.md.
