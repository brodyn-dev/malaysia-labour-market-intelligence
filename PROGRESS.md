# Progress Log

## Status semasa (kemas kini 2026-12-30)

- **Live:** https://labourmarket.brodynhq.com (Vercel; alamat vercel.app lama redirect ke sini). Repo GitHub PUBLIC. Versi laman di web **83** (v83: komen kod dikemas, tiada perubahan paparan; v82: pautan BRODYN dan GitHub; v81: DOI Zenodo; v80: butang Kaedah pada setiap carta; v79: nama pengarang dan ORCID dalam petikan dan Tentang; v78: log pembetulan, versi data, CITATION.cff, pendedahan AI, README; v77: "Where do I stand?" dengan empat perbandingan baharu, skrin hasil dan gambar kongsi baharu, serta 22 tajuk kad dijelaskan; v76: animasi halus, wanita mengikut negeri, gaji bukan warganegara; v75: 12 pembetulan susun atur telefon, tablet, PC dan PDF; v74: 13 pembetulan halaman Penduduk; v73: 13 pembetulan halaman Produktiviti sektor; v72: 13 pembetulan halaman Eksport; v71: 13 pembetulan halaman Ekonomi; v70: 14 pembetulan halaman Parlimen dan DUN; v69: 14 pembetulan halaman Daerah; v68: 14 pembetulan halaman Negeri; v67: bar atas telefon satu baris; v66: 14 pembetulan halaman Isi rumah, jalur nama halaman di telefon dan menu Lagi dibaiki; v65: 14 pembetulan halaman Harga; v64: nama halaman di telefon, butang Back, dan cetakan PDF ditulis semula; v63: 14 pembetulan Gaji mengikut kumpulan; v62: 14 pembetulan Gaji; v61: 14 pembetulan Pekerjaan; v60: gambaran seluruh penduduk dan reka bentuk lebih tenang di Ringkasan; v59: 14 pembetulan Ringkasan; v58: 14 pembetulan tiga halaman rujukan; v57: 16 pembetulan di "Di mana kedudukan saya?"; v56: 24 kad dan 2 tajuk besar ditulis semula; v55: halaman Gaji purata lawan median menerangkan maksud; v54: ayat semua kad, gambar kongsi, fail penerbitan; v53: ayat carta produktiviti; warna carta baharu; kad harga runcit di Negeri; tujuh halaman panjang berkumpulan, alamat BM `/ms/...`).
- Laporan web BM/EN, cerah/gelap, PWA, setiap halaman ada alamat sendiri. "Where do I stand?" ada 5 mod, gambar kongsi: satu jawapan utama dan hingga 3 perbandingan pilihan pengguna (v77).
- Data: lfs_month sampai **Oct 2026**, CPI sampai Nov 2026; 106 semakan (0 gagal, 26 amaran). Audit CI lulus pada commit terakhir kod.
- Lesen data CC BY 4.0 (`productivity_annual_p14` belum disahkan). Fail Power BI lama di `archive/powerbi-v1/`.

## Keputusan tetap

- Istilah BM: "real" = **benar** (istilah DOSM, bukan "sebenar"); "after prices" = **selepas inflasi**.
- Semua dataset `formal_wages*` hanya pekerja WARGANEGARA (katalog OpenDOSM, disemak 2026-12-22): label gaji formal mesti sebut "Malaysian citizens" / "warganegara".
- Default English + tema cerah; pengguna pilih BM sendiri (laman ingat pilihan).
- Halaman peribadi TIDAK banding ikut etnik; tiada ramalan gaji.
- Gambar kongsi tak tulis jumlah yang ditaip pengguna. Bakul barang runcit tidak ditawarkan untuk gambar (bilangan bakul x harga = gaji).
- Alamat `labourmarket.brodynhq.com`; jenama pembuat BRODYN. Nama perniagaan dan nombor SSM dipaparkan; alamat perniagaan JANGAN dipaparkan atau di-commit.
- Repo kekal public; laporan kesilapan melalui borang GitHub (EN dan BM), tiada emel dipaparkan.
- Projek private lain tidak dinamakan dalam repo, commit atau laman ini; tulis "laporan rujukan" sahaja.
- Kerja draf post Threads jangan direkod dalam mana-mana fail.
- Analisis baharu (user, 2026-12-29): buat yang orang lain belum buat, bukan ulang papar data sedia ada. Data baharu diambil jika boleh menyokong analisis begitu; utamakan yang boleh dikemas kini automatik. Setiap analisis mesti menyumbang kepada analisis lain (ada aliran) dan memberi nilai kepada orang awam serta penyelidik.

## Isu terbuka

| Isu | Status / tindakan |
|---|---|
| Laman dalam Google | Kedudukan sebenar belum disahkan. Bacaan sitemap terakhir 26 Dis 2026 (19 halaman; kini 36). User minta pengindeksan halaman utama 28 Dis. Sekitar 4 Jan 2027: semak laporan Pages di Search Console dan sama ada Discovered pages sudah 36 |
| Direktori MakaKami | User hantar borang 28 Dis 2026; menunggu semakan moderator. Jika bukti Malaysia diminta: `/ms/about`. Jangan hantar sijil SSM tanpa menutup alamat |
| Langkah `make_pages.py` dalam kemas kini berjadual | Lulus tanpa data baharu (larian 52303469554). Audit dan commit dengan data baharu sebenar belum teruji bersama langkah ini: semak selepas data DOSM seterusnya |
| Pendaftaran SSM Brodyn Enterprise | Sah hingga 27 Sep 2027; user perlu perbaharui |
| Kemas kini berjadual | Disahkan jalan: larian `schedule` 24-27 Dis 2026 semua lulus, tapi sekitar 08:46-09:10 UTC, bukan 02:17 (punca belum disiasat) |
| Laluan commit bot dengan data DOSM baharu | Diuji 28 Dis 2026 (`b429d1d`, PPI dan MEI). Larian gagal jika kita push ke analysis/, data/ atau site/ semasa ia berjalan: jalankan semula |
| Telefon sebenar: gambar kongsi (versi 21+ teks muat penuh?), butang kongsi, pasang PWA/service worker; pembaca skrin; cetak; bar atas telefon versi 67 (terutama iPhone); butang bawah carta versi 54 (Kongsi terus ke aplikasi, Gambar, Data, Petik) | Belum diuji (`docs/manual-test.md`) |
| Produktiviti (dinyahflasi GDP) vs gaji (CPI) tak setara sepenuhnya | Kaveat kekal |
| D07-D09: siri bulanan lebih tinggi daripada suku tahun/tahunan | Punca hampir pasti (A35): fail tahunan guna asas penduduk baharu dari 2020, bulanan/suku tahun dari 2024. Belum disahkan DOSM; jangan campur frekuensi |
| D13, D14, D16, D17: ketakpadanan kecil/lama | Direkod dalam `data/checks.csv` |
| `productivity_state`: pekerja dikira ikut tempat kerja atau tempat tinggal? | Belum disahkan dengan DOSM; nota ada di halaman Sector productivity dan States |
| W03/A35: asas penduduk bertukar 2020 (tahunan) dan 2024 (bulanan/suku tahun), BUKAN 2025 | Data menunjukkan 2024; halaman katalog `lfs_month` DOSM kata 2025. Ditanya dalam mesej DOSM |
| Semakan kod penuh (views/app/charts/build_data baris demi baris) | Separa |
| `docs/screenshots/3-gaji.png` menunjukkan butang carta lama (sebelum versi 50) | Tidak mendesak; ambil semula jika tangkapan skrin dihantar ke tempat lain |
| `.pbix` DataModel belum diimbas; salinan sandaran lama di luar repo | Perlu keputusan user |
| Semakan BM oleh penutur asli (teks dikemas versi 19; maklum balas pengguna masih masuk); `docs/design-principles.md` lapuk; `docs/dosm-message.md` (3 soalan; versi 5 soalan mengandungi soalan gaji benar yang SALAH) belum dihantar oleh user | Terbuka |

## Log Round (terbaru atas)

### 2026-12-30: v82, pautan ke BRODYN dan GitHub

- Dahulu laman tiada pautan ke brodynhq.com, dan GitHub hanya melalui borang laporan, versi data dan butang Kaedah. Kini footer setiap halaman dan kad "Siapa di sebalik laman ini" memautkan kedua-duanya. Tiada promosi berhampiran carta.
- Repo GitHub: penerangan dan topik diisi (sebelum ini kosong).

### 2026-12-30: v81, DOI

- Release `data-2026-12-28-3759714-doi` (commit `f1a03e9`) diterima Zenodo. DOI semua versi: **10.5281/zenodo.25782967** (untuk ORCID dan petikan umum); DOI versi ini: 10.5281/zenodo.25782968. Rekod: Hafizz Dzulkifli (ORCID) dan BRODYN, CC BY 4.0.
- User putuskan fail Power BI lama TIDAK masuk rekod kekal: `/archive export-ignore` dalam `.gitattributes`. Fail masih dalam repo.
- DOI semua versi masuk dalam petikan seluruh laman (Untuk penyelidik), `CITATION.cff`, data Dataset dan README. Petikan setiap carta kekal guna alamat carta itu. Alamat DOI ada di dua tempat: `site/index.html` (`doi-url`) dan `DOI` dalam `make_pages.py`.
- Zenodo melabel rekod sebagai "Software" (biasa bagi sambungan GitHub); user boleh tukar kepada Dataset di Zenodo.
- Release automatik bot selepas ini sepatutnya menjadi versi baharu di Zenodo: belum teruji, semak selepas data DOSM seterusnya.

### 2026-12-30: v80, kaedah pada setiap carta

- User tanya sama ada laman menunjukkan cara analisis dibuat, dan mahu ia pada setiap carta di sebalik butang tertutup.
- **Butang "Method" / "Kaedah"** di bawah semua 148 carta dan jadual: apa yang dibuat, kiraan, contoh dengan angka semasa, mengapa begitu, had, jadual rasmi (pautan OpenDOSM), jadual kiraan dan nama fungsi dalam `analyses.py`. Tidak dicetak.
- **Senarai penuh** 41 kaedah di "Untuk penyelidik", dengan halaman yang memakainya. Satu sumber: `site/methods.js` (dimuat hanya apabila dibuka).
- Audit baharu: setiap kad ada kaedah yang ditulis untuknya (tajuk EN dan susunan dipadankan pada halaman yang dilukis), dua bahasa, contoh dikira, tiada angka ditaip, jadual dan fungsi wujud. Audit TIDAK boleh menilai sama ada penerangan itu betul: jika kiraan dalam `analyses.py` berubah, kemas kini `methods.js` dengan tangan.
- Audit penuh bersih (4 lebar, EN dan BM, cerah dan gelap, 36 PDF). Belum diuji pada telefon sebenar.
- Zenodo: suis repo sudah ON dan webhook aktif. Selepas v80 dipush dan user bersetuju: buat release `data-2026-12-28-3759714-doi`, kemudian masukkan DOI.

### 2026-12-30: v79, nama pengarang, ORCID dan Zenodo

- User beri nama untuk petikan: Hafizz Dzulkifli, bersama BRODYN. Masuk dalam APA, BibTeX, `CITATION.cff`, data Dataset dan kad "Siapa di sebalik laman ini". Ini nama penerbitan pilihan user (bukan nama IC; jangan tulis nama IC dalam repo). Ditulis penuh kerana tiada nama keluarga. Kredit lesen dan carta kekal BRODYN. ORCID user (0009-0003-5958-6800, awam) dalam `CITATION.cff`, data Dataset dan pautan di Tentang.
- Zenodo: user sudah daftar dengan GitHub. Repo BELUM bersambung (tiada webhook; halaman tetapan memberi 504, server Zenodo perlahan). Selepas suis dihidupkan: buat satu release baharu, kerana versi data tidak berubah dan release automatik tidak akan dibuat. Kemudian masukkan DOI dalam laman, README dan petikan.

### 2026-12-30: v78, akauntabiliti

- User tanya sama ada orang awam dan penyelidik boleh percaya laman. Semakan: 5 fail DOSM live sama hash dengan repo; kadar pengangguran, Sabah/Putrajaya dan gaji median sepadan dengan fail DOSM.
- **Log pembetulan:** `analysis/corrections.json` (tulis tangan, EN dan BM) menjana `site/corrections.js` dan `CORRECTIONS.md`. 17 entri daripada log ini. Kad di halaman Kualiti data. Setiap kesilapan ANGKA atau MAKSUD selepas ini mesti ditambah di atas senarai.
- **Versi data:** `_version` dalam `data.js` = tarikh sumber terbaru + cap jari semua angka. Bertukar hanya jika angka berubah. Masuk dalam semua petikan. `.github/keep-version.sh` membuat GitHub release `data-<versi>` selepas audit lulus (push) atau selepas komit bot. Disahkan pada push pertama (30 Dis 2026): release `data-2026-12-28-3759714` wujud. Laluan yang sama dalam kerja bot harian belum teruji: semak selepas data DOSM seterusnya.
- `CITATION.cff` dijana oleh `make_pages.py`. README dikemas (lima mod, cetakan, AI, versi).
- **Pendedahan AI** di Tentang dan README. Ayat "A pass" di Kualiti data dilembutkan: dahulu mendakwa semua angka sepadan dengan terbitan DOSM.
- Masih kurang (perlu user): nama orang, DOI Zenodo, semakan ahli statistik, cara lapor tanpa akaun GitHub.

### 2026-12-30: v77, "Where do I stand?" dan tajuk kad yang jelas

- Empat perbandingan baharu: gaji merentasi 16 negeri (`wages`, sektor formal, jadual sama dengan "negeri anda"); lelaki dan wanita seumur (survei gaji, tiada bagi 65+); bakul barang runcit di negeri (KPDN, Jun 2025); wanita dalam tenaga buruh di negeri (mod mencari kerja dan graduan). Tiada jadual terbitan baharu.
- Janji asal "gaji negeri daripada survei" ditukar kepada sektor formal supaya tidak bercanggah dengan perbandingan "negeri anda" pada skrin yang sama.
- Skrin hasil: satu angka besar (gelang) dan satu ayat, kemudian kumpulan "Orang seperti anda", "Tempat anda", "Kuasa beli gaji anda", "Perkara lain". Bar hanya untuk beza (+/-), bukan untuk peratus orang. Butang Kongsi terus dari skrin pertama.
- Gambar kongsi: satu jawapan utama, hingga 3 perbandingan yang dipilih pengguna, dilukis semula setiap kali pilihan berubah; label atas ikut bahasa.
- Dibetulkan semasa ujian: ayat utama tersepit pada skrin 1024px (borang dan hasil kini dua lajur mulai 75rem; saiz ikut lebar kad), muka pertama cetakan hampir kosong.
- Tajuk kad yang tidak jelas (aduan user: "Negeri mana mengubah kadar negara?"): semua tajuk kad dibaca semula, 22 kad dan satu kumpulan ditukar supaya menyebut ukuran penuh. Semakan audit baharu "titles that stand alone".
- Diuji: 5 mod BM (390) dan EN (320/360), pay 1024/1200 gelap dan 1280 cerah, cetakan borang terisi (EN), audit penuh CLEAN dengan ujian baharu untuk panel kongsi. Belum: telefon sebenar.

### 2026-12-30: v76, animasi halus dan dua analisis baharu

- Animasi (blok "motion" dalam `style.css`, `fresh()` dalam `app.js`): halaman baharu, kumpulan carta, jadual, panel Tapis, menu Lagi dan kotak carian muncul dalam 220ms; butang mengecil 2% semasa ditekan. Tiada gerakan pada muatan pertama, cetakan, atau bagi pengguna `prefers-reduced-motion`. Keputusan user: sikit sahaja; jangan tambah angka berlari, carta melukis diri atau gerakan semasa skrol.
- Audit mematikan animasi, jadi gerakan diuji berasingan (pelayar tanpa skrin, 375px dan 1280px).
- Liputan: semua jadual `lfs_*`, `wages_*`, `formal_wages*` dan produktiviti dalam katalog OpenDOSM sudah dimuat turun oleh pipeline (`productivity_annual_p14` = subsektor keutamaan).
- Papan pemuka DOSM yang bertindih topik: labour-market, formal-sector-wages, labour-productivity, household-income-expenditure, dan MySubNasional (pengganti Kawasanku). Jangan bina semula paparan siri tunggal yang sudah ada di sana.
- Dua jurang dibina dalam v76 (kad di hujung halaman, nombor carta lama tidak berubah):
  - Negeri, carta 8 dan 9 (`women_by_state`, jadual `an_women_state`, semakan A49): penyertaan wanita berbanding lelaki, dan purata 1982-1984 berbanding purata tiga tahun terkini. Purata tiga tahun digunakan kerana angka setahun negeri kecil turun naik; perubahan bawah 2 mata dikira "hampir tidak berubah". Kadar sahaja, bukan bilangan orang, kerana asas penduduk bertukar pada 2020.
  - Gaji mengikut kumpulan, carta 16 dan 17 (`noncitizen_pay`, jadual `an_noncitizen_pay` dan `an_noncitizen_education`, semakan A50, mesti lulus): gaji bukan warganegara berbanding warganegara, dan bahagian jurang yang berkait dengan pendidikan. Pecahan guna gaji PURATA (median tidak boleh dijumlahkan) pada harga gaji warganegara. Cara kiraan lain memberi saiz jauh berbeza (68% lawan 132% bagi 2025), jadi sebut arah, bukan saiz tepat, dan jangan sebut sebagai bukti diskriminasi.
  - Had: survei melawat kediaman persendirian sahaja, dan tidak meliputi pembantu rumah dan pekerja kasual. Halaman DOSM tidak menyebut pekerja tanpa permit.
- Tidak boleh dibuat buat masa ini: kehilangan kerja PERKESO (papan data.gov.my berhenti pada 9 Sep 2023) dan kekosongan jawatan (tiada dalam katalog).
- Fokus user: siapkan projek ini dahulu; projek kedua ditangguhkan.

### 2026-12-30: v75, 12 pembetulan susun atur

- Telefon: butang Tapis sebaris dengan "Carta N" supaya tajuk dapat lebar penuh; Kongsi, Gambar dan Data dalam satu baris.
- Tablet: empat kad angka jadi 2+2 (4 sebaris mulai 80rem). PC: ayat jawapan dan nota amaran paling lebar 75ch; ayat jawapan carta pertama kini hitam; ikon Jadual sejajar dengan tajuk.
- `LM.evenOut` (`app.js`): dua kad sebaris yang beza tinggi 120px atau kurang disamakan tinggi, lebih daripada itu setiap satu ambil baris penuh. Susunan dan nombor kad tidak berubah.
- Jadual: lajur perkataan rata kiri (kelas `tx`, dikesan sendiri daripada nilai), nombor rata kanan. Tajuk lajur jadual `tight` boleh dua baris, jadi jadual Eksport tidak terpotong pada 1280px.
- Tanda tolak dan julat tahun guna sempang biasa di seluruh laman.
- PDF (18 halaman BM): 173 helaian jadi 139; helaian bukan terakhir yang terisi bawah 65% turun daripada 54 kepada 34. Baki 34 kerana kad seterusnya tidak muat dan kad tidak dipecahkan.
- Diuji: pelayar tanpa skrin pada 360 hingga 1920px, PDF BM, audit penuh bersih. Belum diuji pada telefon sebenar.

### 2026-12-30: v74, 13 pembetulan halaman Penduduk

- **Tajuk kini kelembapan penduduk umur bekerja:** warganegara 15-64 bertambah 0.8% setahun (2024-2026) berbanding 1.8% (2010-2015), daripada jadual baharu `an_working_age_growth`. Guna WARGANEGARA, bukan semua orang: siri semua orang melompat ikut bilangan bukan warganegara (-0.9% pada 2020, +2.6% pada 2023).
- **Tahun 2024 tidak lagi ditaip tangan** dalam pecahan punca tenaga buruh (`macro_links` dan `an_lf_growth_by_sex`); kini 2010-2025, pertambahan 4.8 juta, 69% daripada penduduk.
- "Rakyat Malaysia" dibetulkan kepada penduduk: `population_malaysia` termasuk bukan warganegara (10%). Warganegara 65+ ialah 8.8%.
- "Menanggung" dibuang: data mengira orang bekerja dan tidak bekerja sahaja; warga 65+ yang masih bekerja dikira tidak bekerja kerana survei meliputi 15-64. Bilangan umur bekerja yang tidak bekerja sebenarnya naik sedikit; hanya nisbahnya turun, jadi ayat mesti menyebut "berbanding bilangan pekerja".
- Carta kelahiran dan jangka hayat dipisahkan (kad baharu 8 dan 9 di hujung; nombor kad lama kekal). `an_life_expectancy.both` kosong sebelum 1991.
- Kaveat W03 (negeri) diganti ayat nasional `A35_YEARLY`; nama halaman menjadi "Penduduk" / "Population".
- Produktiviti sektor: nota bahawa lajur Gaji benar membandingkan purata tiga tahun.
- Belum diuji pada telefon sebenar.

### 2026-12-30: v73, 13 pembetulan halaman Produktiviti sektor

- **Dua carta negeri tidak lagi bercanggah:** carta 9 kini guna hasil setiap pekerja terbitan DOSM (`an_state_latest`), ukuran yang sama dengan carta 10. KDNK setiap penduduk bekerja (Kuala Lumpur pertama) tinggal dalam Nota kerana pekerja berulang-alik dikira di negeri tempat tinggal.
- **Tajuk kini kelembapan:** 1.8% setahun sejak 2019 berbanding 2.9% pada 2015-2019 (`prod.output_per_worker.cagr_since_2019`, `cagr_before_2020`). Nota sebut kesan pandemik; ayat utama sebut kenaikan 4.2% terkini.
- **Pembinaan** (+44.5%): hampir kembali ke paras 2015 pada 2021, masih sektor terendah, pekerja berkurang 6.7%.
- **Sumbangan sektor** dibanding dengan bahagian pekerjaan: Perkhidmatan 61% dengan 60% pekerjaan, Pembuatan 26% dengan 17%.
- Kesan antara sektor (3%) ialah baki +RM 1,962 dan -RM 1,388; data tidak mengikuti orang yang bertukar sektor.
- **Tahun tidak lagi ditaip tangan** dalam `an_state_gdp_jobs`: `y1` = tahun terkini dalam KDNK negeri DAN tenaga buruh negeri. Data 2025 sudah ada tetapi terlepas; angka negeri kini 2015-2025. Lajur dinamakan semula `gdp_per_employed_rm`, `gdp_rm_mil`.
- Perlombongan dikeluarkan daripada bar carta 2 (lebih 5 kali sektor kedua); nilainya dalam ayat pertama.
- Istilah BM: "hasil setiap pekerja" di seluruh laman, bukan "produktiviti setiap pekerja". Nama halaman kekal.
- Kad baharu di hujung (carta 13): hasil setiap jam dan jam bekerja (`an_output_hour_path`).
- Belum diuji pada telefon sebenar.

### 2026-12-30: v72, 13 pembetulan halaman Eksport

- **Tajuk kini keadaan semasa:** eksport naik 46.1% (RM 411 bilion ke RM 600 bilion) tetapi pekerjaan kilang hanya 0.3%, 2026 Q3. Purata 2015-2025 (7.5%) menyembunyikannya. **Punca lonjakan belum diketahui:** data tiada pecahan barang atau negara; eksport domestik dan eksport semula naik hampir sama (46%).
- **Eksport dan pekerjaan, suku sama:** r 0.05, tetapi -0.39 hingga 0.36 bergantung pada satu tahun yang dibuang. Ditulis "tiada corak yang tetap"; garis trend dibuang daripada carta 1.
- **Kesan lewat 4 suku:** pekerjaan 0.59 (0.45 hingga 0.67), tetapi pengeluaran kilang -0.52 pada jarak sama. Percanggahan kini disebut dalam ayat pertama (`an_exports_lag` ada julat tanpa satu tahun).
- **Harga:** indeks harga pengeluar naik 10.8% dalam tempoh sama; panduan kasar sahaja, BUKAN indeks harga eksport, jadi jangan guna untuk menyahflasi eksport.
- "Dibuat di sini 77%" dibuang: eksport domestik boleh mengandungi komponen import. Kad kini bertanya tentang eksport semula (23%).
- Carta bulanan baharu (`an_exports_month`) pada kad terakhir. Kad itu dahulu tiada carta dan tiada nombor, jadi dipindah ke hujung supaya jadual kekal `#c7`.
- Kaveat A35 ditulis semula supaya betul di halaman Ekonomi dan Eksport. Nama halaman dipendekkan kepada "Eksport" (bar telefon satu baris).
- Jangan bundarkan angka dua kali: korelasi 0.0546 pernah terpapar 0.06 dan 0.05.
- Belum diuji pada telefon sebenar.

### 2026-12-30: v71, 13 pembetulan halaman Ekonomi

- **Dua survei perkhidmatan tidak sekuat yang didakwa:** r 0.71 (2020-2026), 0.42 tanpa 2020-21 (`services.employees_vs_lfs.corr_ex_covid`). Jawapan kini "hanya sebahagian".
- **Asas penduduk 2024 (A35)** kini disebut pada carta 1 dan 5, dalam ayat carta 1, 2, 3 dan 5, dan dalam kaveat halaman. Jumlah bekerja dalam `productivity_qtr` sama dengan `lfs_qtr`, jadi kilang dan perkhidmatan turut terjejas.
- **Kilang, kesan lewat:** r 0.14 pada suku sama, 0.54 selepas 4 suku tahun; 0.45 hingga 0.62 tanpa mana-mana satu tahun (`an_ipi_jobs_lag`, lima jarak masa). Ditulis sebagai petunjuk awal. Kaitan lewat KDNK TIDAK dipaparkan: 0.56 jatuh kepada 0.12 tanpa satu tahun.
- Ayat kilang dibetulkan: angka ialah perbandingan dengan suku sama setahun lalu, bukan suku ke suku.
- Istilah "ukuran sentimen" bagi indeks pelopor dibuang: tiada sumber. Halaman katalog `mei` OpenDOSM memberi 404 (30 Dis 2026); takrif rasmi belum disahkan.
- Tajuk besar dan ayat utama kini memberi maksud: pekerja dan tenaga buruh sama-sama bertambah 197 ribu, jadi pengangguran kekal 3.0%. Kad "r = 0.05" dibuang (milik halaman Eksport).
- Kad baharu di HUJUNG halaman (carta 5): KDNK dan pekerjaan sejak 2023, supaya nombor carta lama kekal.
- Belum diuji pada telefon sebenar.

### 2026-12-30: v70, 14 pembetulan halaman Parlimen dan DUN

- **Corak sebenar ialah negeri, bukan kawasan:** 19 daripada 20 kawasan parlimen dengan pengangguran tertinggi di Sabah; 77% variasi antara kawasan ialah perbezaan antara negeri. Kini tajuk besar (`con.parliament.top_from_one_state`, `TOP_SEATS` = 20, pilihan sendiri; `con.parliament.between_state_share`).
- **Kedah hampir hilang daripada carta perubahan:** 14 daripada 15 kawasannya dan 4 di Kelantan dibuang kerana angka 2021 kelihatan disalin (A27). Kini disebut dalam ayat pertama dan tajuk carta.
- **Jurang Kuala Lumpur dibentuk oleh satu kawasan** (Bandar Tun Razak): 5.6 mata, 3.0 tanpanya. Pipeline kini mengira `range_without_one_pp` dan `extreme_seat`; ayat berubah sendiri jika hal itu tidak lagi berlaku.
- **Nama sama, kawasan berbeza:** Sabak Bernam naik 79.6% sebagai parlimen, 39.5% sebagai daerah. `incomeTrend()` menambah nota pada kedua-dua halaman jika bezanya 5 mata atau lebih.
- **"Cari kawasan saya"** (`seatFinder`): parlimen berbanding negeri dan Malaysia, dengan DUN di dalamnya. Wilayah dengan satu kawasan dibandingkan dengan Malaysia sahaja.
- Angka Malaysia bagi tahun yang sama ditambah (`con.national.u_rate`, `lfs_year`); pengangguran kawasan ialah 2023, pendapatan dan kemiskinan 2024.
- A37 kini dipaparkan di halaman ini: 56 DUN Johor 2023, bekerja campur menganggur tidak sama dengan tenaga buruh, tetapi kadar sepadan. Jangan paparkan bilangan bekerja DUN (`employed_k`).
- Kaitan 2021 dengan 2023 kekal kuat tanpa Sabah (r 0.95, 0.85).
- Belum diuji pada telefon sebenar.

### 2026-12-30: v69, 14 pembetulan halaman Daerah

- **Senarai perubahan menyorokkan daerah termiskin.** Perak, Sabah dan Sarawak tidak boleh diberi kedudukan perubahan (A40), tetapi 21 daerah termiskin semuanya di Sabah dan Sarawak. Tajuk dan ayat pertama kini menyebut "di luar Perak, Sabah dan Sarawak" dan 74 daerah, dengan pautan ke halaman Parlimen.
- **Kaitan kemiskinan dan pengangguran bergantung pada Sabah:** r 0.69 (156 daerah), 0.42 tanpa Sabah. Laman mengeluarkan setiap negeri secara bergilir dan melaporkan negeri yang paling mempengaruhi (`districts()`, had perbezaan 0.2). Semakan "tanpa satu titik" tidak dapat mengesan hal ini.
- **"Cari daerah saya"** (`districtFinder`): daerah berbanding negeri dan Malaysia. Tiada nombor carta, jadi pautan `#c9` tidak berubah. Perlis, KL, Labuan dan Putrajaya tiada data daerah DOSM: dinyatakan, dengan pautan ke halaman Negeri.
- Kadar pengangguran negeri dalam kotak itu ialah angka TAHUNAN (`u_rate_annual`, lajur baharu `an_household_state`), kerana angka daerah juga tahunan; jangan guna `u_rate_avg_year` (purata suku tahun) di situ.
- Tajuk besar "Separuh isi rumah di Pitas" dikira daripada data: jika kadar tidak lagi dibundarkan kepada 50, peratus dipapar (`views.js` dan `make_pages.py`).
- Angka Malaysia ditambah pada kad dan carta; ρ dibuang dari bahagian atas; nota A38 guna angka daerah (41%), bukan kawasan parlimen; nota A11 selaras dengan carta 1; tanda "—" bagi 6 daerah sahaja; dua jadual kini berbeza peranan (sekarang, perubahan) dan lebih sempit di telefon.
- `incomeTrend()` dikongsi dengan halaman Parlimen: ayat kad naik, turun dan termiskin serta jadualnya turut berubah di sana.
- Belum diuji pada telefon sebenar.

### 2026-12-30: v68, 14 pembetulan halaman Negeri

- **Carta 2 dan 3 dahulu bercanggah tentang Sabah:** satu guna purata setahun 2019, satu lagi suku ketiga 2019. Kini kedua-duanya bulan yang sama (10 negeri turun, 6 naik; dahulu 11 dan 5). Lajur `an_state_latest` bertukar nama: `u_rate_2019` menjadi `u_rate_same_qtr_2019` (begitu juga `p_rate`); `state.u_rate.sd_2019` dan `biggest_rise_vs_2019` ikut asas baharu.
- **Sumbangan Sabah 35%, bukan 56%:** hanya perubahan kadarnya sendiri dikira (`why.unemployment.top_rate`). Kesan saiz negeri jadi satu bar berasingan (`why.unemployment.size`), kerana tenaga buruh Sabah turun 18% dalam satu suku tahun apabila asas penduduk bertukar (A35).
- Contoh carta 4 hanya daripada negeri dengan sekurang-kurangnya 300 ribu pekerja dalam survei gaji (`BIG`); Labuan (33 ribu) terlalu kecil. Nota kini menyatakan tempat kerja atau tempat tinggal belum disahkan dengan DOSM.
- Kadar negara ditambah pada carta 1, 2 dan 5. Item carta bertanda `whole: true` (`explore.js`) dilukis bersama negeri tetapi tidak dikira atau disusun dalam ayat. Baharu: `state.real_wage.cagr_robust.national` (2.4%).
- Tajuk besar menyebut pengangguran dan gaji; suku tahun ditulis tiga bulan; peta petak di telefon ada senarai maksud kod (`.tile-key`, juga di halaman Isi rumah).
- Jadual 6 di telefon: lima daripada enam lajur kelihatan, lajur Hasil masih perlu ditatal sedikit. Enam lajur penuh diuji dan terlalu rapat untuk dibaca.
- Diuji: audit penuh bersih (144 paparan, 36 PDF); BM dan EN di telefon, EN di komputer dilihat sendiri. Belum diuji pada telefon sebenar. `make_pages.py` pernah gagal sekali menulis `index.html` (OSError 22, mungkin OneDrive mengunci fail): jalankan semula dan audit semula.

### 2026-12-29: v67, bar atas telefon satu baris

- User mengesahkan kedudukan halaman kini jelas (v66), tetapi pengepala terlalu besar dan tidak cantik: tiga lapisan, lebih kurang 120px.
- Kini satu bar gelap 56px: nama laman kecil dan nama halaman di kiri; empat ikon tanpa bingkai di kanan. Butang bahasa dan tema hanya menunjukkan pilihan yang akan didapati jika ditekan. Tab halaman semasa memakai warna bar yang sama. Komputer dan cetakan tidak diubah.
- Audit menangkap nama laman terpotong dan kawasan sentuh terlalu nipis pada 320px; dibaiki. Semakan jalur v66 ditukar: warna bar mesti sama dengan tab semasa dan berbeza daripada latar halaman.
- Belum diuji pada telefon sebenar.

### 2026-12-29: v66, kedudukan halaman di telefon dibuat jelas, dan menu Lagi yang rosak

- Aduan user (kali kedua): di telefon masih tidak nampak berada di halaman mana. Penanda v64 hanya teks tebal, terlalu halus. Kini blok pejal yang sama di tiga tempat: jalur nama halaman di bawah pengepala (kekal semasa menatal), tab bawah, dan baris dalam senarai halaman.
- Pepijat ditemui: menekan ikon atau tulisan "Lagi" membuka menu lalu terus menutupnya, kerana butang dilukis semula dan sasaran klik sudah hilang. Dibaiki dengan `composedPath()`. Audit lama terlepas kerana memanggil `btn.click()`; kini ia menekan tulisan di dalam butang, dan menyemak jalur itu pejal.
- Diuji pada lebar 320 dan 375 dalam pelayar, cerah dan gelap. Telefon sebenar BELUM.

### 2026-12-29: v66, 14 pembetulan halaman Isi rumah dan kemiskinan

- **Pembetulan angka:** tajuk besar kata sepersepuluh teratas bermula RM 16,202; sebenarnya RM 16,517 (`hh.top10.start`, pendapatan minimum kumpulan persentil ke-91). RM 16,202 ialah median DALAM kumpulan ke-90.
- Carta jangka panjang (3, 4, 5) kini bermula 1976: survei 1970 dan 1974 hanya Semenanjung (katalog `hh_income`). Mulai 1989 warganegara sahaja; kedua-duanya disebut dalam Nota.
- Garis kemiskinan RM (purata RM 2,705 dan mengikut negeri, 2024; makanan RM 1,236) ditambah daripada terbitan DOSM "Poverty in Malaysia, 2024" jadual 1.1. TIADA dalam fail terbuka: pemalar `POVERTY_LINE*` dalam `analyses.py`, kemas kini dengan tangan bagi setiap survei baharu. Lajur negeri hilang sendiri jika tahun data tidak sepadan. Nilai 2019 dan 2020 tidak dijumpai dalam sumber DOSM yang dibaca.
- Baharu: bahagian pendapatan sepersepuluh terkaya dan separuh termiskin (`hh.share.*`, disahkan oleh A48: purata kumpulan sepadan dengan purata negara), serta nisbah tinggi/rendah setiap negeri.
- Carta 4 dalam ringgit terkini, carta 10 menerangkan Sabah (dipilih oleh data), carta 11 paksi dari sifar, jadual 13 hanya pasangan dengan kemiskinan dan lajur "Apa yang ditunjukkan".
- Diuji: EN dan BM, telefon, komputer, PDF, audit penuh.

### 2026-12-29: v65, 14 pembetulan halaman Harga

- Kesilapan maksud: peta haba memendekkan "Minuman Alkohol & Tembakau" kepada "Minuman"; bar positif di carta 12 dan 13 dikatakan "naik lebih cepat" walaupun pakaian dan komunikasi TURUN (cuma turun lebih sedikit); nota carta 7 menunjuk ke carta yang salah.
- Carta 10 (gaji terendah lawan harga): "Ya" diganti dengan jawapan mengikut data yang menyebut bulan gaji ketinggalan. Lonjakan 11-13% (Mei 2025 - Jan 2026) diterangkan; gaji minimum hanya disebut sebagai andaian tidak diuji.
- Pecahan makanan (carta 3 dan 6) kini bahagian % daripada kenaikan, bukan mata; jika harga makanan turun, carta kembali kepada mata. Carta 5 ditambah garisan jumlah.
- Nota menerangkan angka yang kelihatan bercanggah: 32.5% lawan 31.2% dan 6.8% lawan 5.8% (purata tahunan lawan Disember ke Disember), serta makan di luar lawan kumpulan Restoran & Penginapan.
- Carta 11 kini menjawab BILA harga paling naik (carta 2 menjawab berapa banyak). Kad angka dan lajur jadual 16 dalam bahasa biasa.
- Diuji: EN dan BM, telefon, komputer, PDF, audit penuh bersih.

### 2026-12-29: v64, cetakan PDF semua halaman

- User minta semua versi PDF disemak. Punca utama: carta dilukis ikut lebar skrin, jadi PDF dari telefon jadi gergasi dan dari komputer jadi halus. Kini carta dilukis semula pada lebar kertas (`LM.room`, `LM.tall`) sebelum mencetak dan dipulihkan selepasnya.
- Turut dibaiki: dua jadual bertindih di Kualiti data, lajur terkeluar di Gaji purata lawan median, kad terpotong antara helaian, helaian kosong di hujung, tajuk kumpulan terputus, jadual tahun dibaringkan, chip "Pada halaman ini" dan pengaki laman tidak dicetak.
- Diuji: 36 halaman (EN dan BM) dari komputer, 18 halaman BM dari telefon (tema gelap), tanpa warna latar (4 halaman), dan skrin sama tepat selepas mencetak (36 semakan). Hanya enjin Chrome diuji; Safari/iPhone dan pencetak sebenar BELUM.
- Dibiarkan: ruang putih di bawah sesetengah helaian, kerana kad tidak dipecahkan. Jadual lebih 200 baris mencetak 100 baris pertama.
- Audit kini turut menangkap perkataan bertindih, melepasi tepi, huruf terlalu kecil/besar dan helaian kosong.

### 2026-12-29: v64, nama halaman di telefon dan butang Back

- Aduan user: di telefon orang tidak tahu berada di halaman mana, dan Back tidak menutup menu Lagi.
- Pengepala telefon kini menunjukkan ikon dan nama halaman (`#here`), kekal semasa menatal; "Lagi" ditanda jika halaman itu ada di dalamnya; butang bertukar kepada "Tutup" semasa menu terbuka.
- Menu dan kotak cari mengambil satu langkah sejarah (`LM.layer` dalam `app.js`), jadi Back menutupnya. Memilih halaman menggantikan langkah itu (`LM.go`).
- Butang cetak/PDF kini di pengepala telefon sebaris dengan EN/BM; dibuang daripada carian kerana sentiasa kelihatan.
- Audit kini menyemak Back menutup menu dan pengepala menamakan halaman. Belum diuji pada telefon sebenar.

### 2026-12-29: v63, 14 pembetulan halaman Gaji mengikut kumpulan

- Silap banding dibetulkan: gaji formal hampir di atas (P90) melonjak sekitar pertukaran tahun, tetapi laman membandingkan Jan 2022 dengan Jun 2026. Kini bulan yang sama: jurang P90/P10 6.2 kali kepada 5.6 kali (dulu ditulis 8.1 kepada 5.7), P90 naik 20% (dulu 1.1%). Pilihan carta `sameMonth` (`explore.js`) membuat ayat penerangan mengikut bulan yang sama.
- `formal.*.first` dalam `insights` masih bulan pertama (Jan 2022): jangan guna untuk ayat perubahan.
- Ayat industri dan kelayakan membandingkan kumpulan tertinggi dengan kumpulan yang paling ramai pekerja (dipilih daripada data). Perlombongan disebut bersama saiznya.
- Gaji wanita dalam sen; angka survei (93 sen, 2025) dan rekod formal (99 sen, Jun 2026) disebut bersama dan tidak dicampur.
- Semua laman: nama panjang pada carta bar di telefon kini dua baris, bukan dipotong. Jadual `cls: "tight"` mengekalkan lajur pertama semasa ditatal.
- Bonus sebagai sebab lonjakan ialah andaian, belum disahkan.

### 2026-12-29: v62, 14 pembetulan halaman Gaji

- Gaji selepas inflasi kini dalam ringgit tahun terkini (RM 2,317 pada 2015 dalam duit 2025, kini RM 2,940), bukan ringgit 2010. Kadar pertumbuhan tidak berubah. Carta 1 bermula 2015 supaya satu tahun mula sahaja dipakai dalam ayat.
- Kejatuhan 14% pada 2020 ditanda pada carta 1 dan dijelaskan dalam Nota (`worstFall`, dikira daripada data). Label nota carta boleh diletak di bawah garisan: `notes[].under` (`app.js`).
- Carta 3 tanpa garis pekerjaan; carta 2, 7 dan jadual 8 bertajuk soalan baharu; jadual 8 dua lajur (pecahan penuh kekal dalam `an_why_gender_pay`).
- Nisbah gaji wanita ditulis "RM 93 bagi setiap RM 100"; pada 2010 RM 100. Sebab penurunan tidak diketahui, jadi laman tidak meneka.
- Diuji: audit penuh bersih; BM di telefon dan komputer, EN di komputer. Belum diuji: EN di telefon dan tema gelap (dilihat sendiri), pembaca sebenar.

### 2026-12-29: 14 pembetulan di Pekerjaan, dan takrif penganggur di Ringkasan (v61)

- **Penganggur bukan semestinya mencari kerja:** takrif DOSM (katalog `lfs_month_duration`) termasuk yang bersedia bekerja tetapi tidak aktif mencari, kira-kira 1 daripada 5. Ayat v60 "sedang mencari kerja (menganggur)" dibetulkan.
- Takrif guna tenaga tidak penuh kini disahkan daripada katalog: kemahiran = pekerja berpendidikan tertiari dalam kerja separuh mahir atau berkemahiran rendah; masa = bekerja bawah 30 jam seminggu tetapi mahu lebih. Kumpulan tempoh: bawah 3, 3-6, 6-12, lebih 12 bulan.
- Garis belia bulanan bergerigi sebelum 2022 dan licin selepasnya (`smoothFrom` dalam `views.js` mengesannya); katalog DOSM tidak terangkan sebabnya. Tempoh menganggur juga menunjukkan corak sama.
- Angka suku tahun ditulis tiga bulan (`quarter`), bukan satu bulan. Belia = warna siri 1 di semua carta halaman ini.
- Kad angka gaya tenang: `h("div", { class: "kpis calm" })` + `trend()`. Halaman lain masih gaya lama.

### 2026-12-29: Gambaran seluruh penduduk di Ringkasan (v60)

- User tanya "3.0% daripada apa, 16.6 juta berbanding apa, 17.1 juta itu apa": jalur baharu (`wholeCountry` dalam `views.js`) pecahkan semua penduduk kepada bekerja, menganggur, umur bekerja di luar tenaga buruh, bawah 15 dan 65 ke atas. "Tenaga buruh" dinamakan atas jalur dan diterangkan.
- Setiap kad angka ada pembanding pendek (daripada 100 orang, daripada jumlah penduduk, separuh pekerja, RM 100 setahun lalu).
- Reka bentuk ditenangkan: jalur guna dua warna sahaja (bekerja, menganggur) dan kelabu untuk yang lain; semua kad putih dengan baris sejajar (subgrid); di telefon kad satu lajur dengan garis di kanan.
- Dua sumber (`lfs_year` 15-64 dan anggaran penduduk) mesti tahun yang sama; jika tidak, jalur tidak dipaparkan. Beza jumlah 2025 kira-kira 0.1%. Jalur bukan carta bernombor.

### 2026-12-29: 14 pembetulan di Ringkasan (v59)

- Bahagian atas: satu ayat rumusan (pengangguran, gaji lawan harga, inflasi) dibina daripada data; "Perlu diingat" di bawah kad angka menggantikan "Baca ini dahulu" di hujung halaman.
- Kad angka: puncak COVID dibuang (dahulu dibaca sebagai Okt 2026); gaji sebut warganegara dan maksud median; bilangan bekerja kini daripada siri TAHUNAN (`lfs_year`, ditambah dalam `SITE_PAGES`); garis kecil ada tempoh; "juta", bukan "M".
- Jawapan soalan: ekonomi dan eksport menjawab ya/tidak jelas dengan ujian yang sama seperti halamannya (`linkSize`, R2); soalan separuh jawab dilengkapkan; perlombongan dilabel "bukan gaji".
- Carta 2-4 dilipat dalam satu kumpulan (nombor kekal), carta 5 baharu: gaji median lawan harga, 2015 = 100.
- Telefon: soalan dan jawapan terbuka dari awal. Panjang halaman masih kira-kira lapan skrin.
- Ayat carta SEMUA halaman: perubahan bawah satu mata peratus kini tulis kedua-dua hujung dengan dua perpuluhan (`moved` dalam `explore.js`).

### 2026-12-29: 14 pembetulan di Tentang, Kualiti data dan Untuk penyelidik (v58)

- Tentang: "Siapa di belakangnya" kini kad pertama; tarikh data disenaraikan ikut kekerapan terbitan (dahulu tersalah kata semua gaji tahunan); jadual tanpa lesen disahkan dinamakan; dinyatakan jujur bahawa laporan hanya melalui GitHub.
- Kualiti data: kad "Bolehkah angka ini dipercayai?" dan maksud amaran ikut kumpulan (`WARN_GROUPS` dalam `views.js`; amaran baharu tanpa kumpulan jatuh ke "Lain-lain"). Jadual semakan dua lajur, bermula dengan amaran, ada ayat bila tiada yang gagal. Tarikh tahunan dan suku tahun ditulis betul.
- Untuk penyelidik: 15 istilah, maksud nama lajur, satu baris penerangan bagi 188 jadual (`site/tables.js`, dimuat bila perlu). Audit baharu "table descriptions" gagal jika jadual tiada penerangan.
- Kod "(Semakan A16)" jadi pautan yang membuka semakan itu.
- Katalog OpenDOSM dibuka semula: 86 daripada 87 jadual DOSM menyatakan CC BY 4.0. Lapan jadual (7 `cpi_2d*` dan `mei`) ADA halaman dengan nama lain (`CATALOGUE_AS`); teks lama kata tiada.
- Audit penuh bersih. Teks teknikal semakan kekal English.

### 2026-12-29: 16 pembetulan di "Di mana kedudukan saya?" (v57)

- Serius: tanda tolak kini ditolak (dahulu `-5` dibaca RM 5); angka "bekerja di bawah kelayakan" menyebut umur; pecahan dipilih oleh `inWords()` (64% = 2 daripada 3, dahulu 1 daripada 2); gaji ikut sijil dilabel "semua umur, bukan gaji permulaan".
- Jawapan utama dahulu: `middleLine()` menyebut atas/bawah orang di tengah dan beza RM. Ayat guna "orang di tengah", carta kekal "median", dengan satu nota maksud median.
- Belanja purata negeri ditulis sebagai beza RM; industri dan sektor luas dibezakan; kumpulan perbandingan gaji dan ketiadaan angka pendapatan kerja sendiri dinyatakan pada borang; ribu ditukar ke juta melalui `heads()`.
- Turut dibaiki: pendapatan melebihi titik tertinggi dahulu memaparkan ">100%", kini ">99%".
- Kumpulan tempoh mencari kerja DOSM memang bertemu di hujung (katalog: 6-12 bulan, bawah 3, lebih 12); label dikekalkan, borang menerangkan.
- Audit penuh bersih; ujian baharu untuk jumlah negatif dalam `audit.py`.

### 2026-12-29: Versi 56, 24 kad dan 2 tajuk besar ditulis semula

- 125 kad dibaca sebagai orang awam (BM); 24 yang lemah kini menjawab soalan dahulu, kemudian angka. "Berubah +N%" diganti dengan naik atau turun (`move`, `moves` dalam `views.js`).
- Tajuk besar gaji formal dan isi rumah: P90/P10 ialah nisbah dua had, bukan "desil teratas memperoleh 5.7 kali". Kini "sepersepuluh teratas bermula pada RM X".
- Isi rumah carta 1: yang paling meningkat antara lima persentil ialah ke-25, bukan ke-50. Jawapan kini dipilih daripada semua bar yang dipaparkan.
- Sektor carta 11: jawapan dahulu diuji dengan pertumbuhan KDNK termasuk 2020, sedangkan carta mengecualikannya; kini siri yang sama.
- Belum disemak dengan cara ini: halaman "Di mana kedudukan saya?" dan halaman rujukan.

### 2026-12-29: Versi 55, halaman Gaji purata lawan median menerangkan maksud

- Teguran user: carta memberi angka tetapi tidak menerangkan maksud "purata lebih tinggi daripada median". Kini tajuk besar, 11 kad dan legend menjawab terus: separuh pekerja bergaji di bawah angka median, purata bukan gaji orang biasa. Nisbah dalam ayat pertama ditulis sebagai peratus ("29% lebih tinggi"); nisbah 1.29 diterangkan dalam Nota.
- Perlis paling besar dalam ringgit, Kelantan paling besar secara nisbah: kedua-dua kad kini menyebut ukuran yang digunakan.
- "Sekurang-kurangnya separuh" (bukan "lebih separuh"): itu sahaja yang dijamin apabila purata melebihi median.

### 2026-12-29: Versi 54, ayat semua kad, gambar kongsi dan fail untuk penerbitan

- 136 kad (EN dan BM): tajuk biasanya soalan, ayat pertama menjawab dalam bahasa biasa dengan angka dan tempoh. r, R², persentil dan takrif dipindah ke kotak ayat dan Nota. Tajuk rasmi carta kini ada metrik, kumpulan, unit dan tempoh. Jawapan "adakah dua perkara ini berkait" dikira oleh `linked()` daripada ujian yang sama dengan kotak ayat (`LM.trust`), jadi berubah sendiri bila data berubah.
- Kongsi / Gambar: PNG 1400 px yang lengkap sendiri (soalan, jawapan, legend, carta, ukuran, nota, sumber, alamat). Jika pelayar tiada fungsi kongsi: gambar disimpan dan teks disalin.
- Petik: rajah PNG 2250 px 300 dpi dan SVG tanpa tajuk di dalam, kapsyen rajah, petikan APA, BibTeX, nota data.
- Peta haba menamakan semua lajur dan semua nilai; peta petak guna nama penuh negeri jika muat; garis putus-putus kekal dalam legend gambar. Carta 5 di Harga: unit betul ialah mata, bukan %.
- Audit baharu "wordingChecks": setiap kad ada tajuk dan jawapan, tiada istilah statistik di situ, setiap kapsyen ada tahun.
- Syarat jurnal yang dibaca: PLOS ONE sahaja (terima TIFF/EPS sahaja, jadi PNG/SVG perlu ditukar). Halaman Nature dan APA tidak dapat dibaca: jangan dakwa patuh semua jurnal.

### 2026-12-29: Versi 53, carta produktiviti lawan gaji untuk orang awam dan penyelidik
- Maklum balas pengguna: kad 4 halaman Negeri tidak difahami orang awam (ayat pertama ialah nilai r). Kini dua lapisan: tajuk soalan + jawapan biasa + contoh; r, julat 95% dan kesan tanpa Putrajaya kekal dalam kotak "dalam ayat" (teks yang disalin).
- Contoh dua negeri dipilih oleh data (gaji berbeza paling banyak 1%, hasil paling jauh berbeza; kini Labuan dan Johor), hanya selepas ayat tentang semua negeri supaya bukan bukti pilihan.
- Istilah "produktiviti" dikekalkan di sebelah "hasil setiap pekerja". Nota menyatakan ia bukan ukuran kerajinan. Takrif disemak pada katalog `productivity_state`: KDNK harga malar 2015 dibahagi bilangan bekerja.
- `LM.scatter`: nama titik cuba kanan, kiri, atas, bawah dan tidak menindih titik lain; nama paksi panjang jadi dua baris; `read` untuk ayat hover dengan unit.
- Dibaiki: menu "Dalam halaman ini" menanda kad yang salah selepas skrol naik dan turun (`flow.js`).
- Belum dibuat: carta titik lain (Daerah, Parlimen, Isi rumah, Sektor, Eksport) masih gaya ayat lama.

### 2026-12-29: Versi 52, warna dan legend carta lebih mudah dibezakan
- Aduan pengguna: beza warna "nampak tak nampak". Diukur (OKLab x 100): kelabu lawan biru kelam dalam 9 carta dua titik cuma 10.8 (minimum 15); oren lawan emas 0.6 bagi buta warna merah-hijau (minimum 8). Palet lama ada 21 kegagalan dalam semakan baharu.
- Enam warna siri baharu untuk cerah, gelap dan cetak (`tokens.css`): pasangan terdekat 18.0, buta warna 9.9. Rona ros tema gelap kekal. Peta haba dan peta petak guna token sendiri `--color-heat`; tangga legendnya kini sama dengan warna sel sebenar.
- Carta dua titik: gelang kosong (nilai pertama) lawan titik penuh (nilai kedua), jadi bentuk pun berbeza. Garisan 2.5px. Wanita oren dan lelaki biru dalam semua carta (dahulu tiga warna berlainan).
- Audit baharu "chart colours" mengukur setiap pasangan dalam setiap tema.
- Belum diuji: orang yang buta warna sebenar, telefon sebenar.

### 2026-12-29: Versi 51, kad harga runcit lawan gaji di halaman Negeri
- Kad 7 (terakhir, supaya nombor kad lain kekal): 15 barang runcit sama berbeza paling banyak 14.9% antara negeri (Jun 2025), gaji median survei berbeza 159.6% (2025). Semua 161 barang yang dijual meluas: 11.5%.
- Sumber bukan DOSM yang pertama: PriceCatcher (KPDN, CC BY 4.0). Hanya ringkasan disimpan (`data/raw/pricecatcher_state.csv`, 172 KB); fail bulanan 45 MB distrim, tidak disimpan. Bulan = Jun tahun survei gaji terkini, jadi muat turun berlaku sekali setahun apabila `wages_state` masuk tahun baharu. Gagal muat turun = binaan gagal (R01), larian esok cuba semula.
- Gaji survei dipilih, bukan gaji formal, kerana ia mengikut tempat tinggal (A41) dan sama dengan KPI halaman ini.
- Semakan A47: teks kad hanya sah jika beza gaji lebih dua kali beza harga dalam kedua-dua cara kira, dan sekurang-kurangnya 12 daripada 18 barang senarai masih ada (kini 15; telur gred C, minyak paket dan Milo 900 g tiada pada Jun 2025).
- Petikan, salinan teks dan gambar kad ini menyebut KPDN (`_credit` pada kad, `use.js`).
- Belum diuji: muat turun PriceCatcher di GitHub Actions; telefon sebenar. Gambar PNG kad diuji pada komputer, audit penuh tempatan bersih.

### 2026-12-29: Semakan sumber data baharu (tiada kod berubah)
- **LMX PERKESO** (lmx.perkeso.gov.my): 7 set statistik (kekosongan, pencari kerja, penempatan, pekerja/majikan aktif, bekerja sendiri) dan 13 dashboard. "All Rights Reserved"; tiada lesen terbuka atau API awam dijumpai: jangan terbitkan semula tanpa izin. Kekosongan turun naik besar (2022 4.75j, 2025 1.43j), rekod sistem dan bukan survei.
- **data.gov.my**: 369 set, CC BY 4.0, API percuma. Data buruh = fail DOSM yang sama. PERKESO tiada dalam senarai sumber.
- **PriceCatcher x gaji formal negeri (masa bekerja untuk bakul sama): diuji, cadangan JANGAN jadikan halaman.** Bakul 18 barang (kuantiti satu setiap satu, tiada beras; andaian 45 jam seminggu), harga Jun dan Nov 2026, gaji Jun 2026. Harga antara negeri berbeza 15-17% (semua barang yang ada di 16 negeri: 10-13%), gaji 132%. Susunan negeri hampir sama dengan susunan gaji (korelasi pangkat 0.97-0.98), jadi hasilnya mengulang carta gaji. Projek awam `Downey112/malaysia-affordability-atlas` (Nov 2026) sudah buat bakul lawan pendapatan isi rumah ikut negeri dengan kesimpulan sama.
- User pilih satu kad di halaman Negeri (versi 51, di atas). Skrip ujian di folder sementara, tidak disimpan dalam repo.

### 2026-12-28: Versi 50, butang bawah carta
- User pilih "ikon, dua gaya": Jadual, Nota, Petik atau kongsi = pautan berikon bergaris bawah di kiri (membuka maklumat); Gambar dan Data = butang berbingkai di kanan (menyimpan fail). Dahulu lima butang serupa.
- Nama penuh ("Muat turun gambar") kekal untuk pembaca skrin dan bila dihalakan tetikus. Sasaran tekan 44 px. Lima ikon baharu dalam `ICON` (`app.js`).
- `docs/screenshots/3-gaji.png` masih menunjukkan butang lama.

### 2026-12-28: Versi 49, nama perniagaan berdaftar
- "Brodyn Enterprise (202603258174), Malaysia" di bahagian bawah laman dan halaman Tentang; ayat "projek analitik peribadi" diganti. User pilih nama dan nombor SSM sahaja: jangan papar alamat. Pendaftaran sah hingga 27 Sep 2027, perlu diperbaharui.

### 2026-12-28: Versi 48, nama industri dalam BM
- Nama rasmi DOSM (kamus `msic` dan `productivity_lookup`) dalam jadual baharu `an_industry_names`; digunakan di Di mana kedudukan saya, Gaji mengikut kumpulan, Purata lawan median dan Produktiviti sektor. Hanya huruf besar diseragamkan. Tiada angka berubah.
- Pembetulan EN dan BM: sektor "Agriculture" dalam jadual gaji tersilap dilabel "Skilled agriculture" (nama pekerjaan). `catLab()` membezakannya.
- Nota "nama Inggeris DOSM" yang tertinggal (termasuk di halaman Harga versi 47) dibetulkan.
- Audit penuh kini gagal jika nama industri atau kategori harga English muncul di halaman BM (diuji dengan ralat yang disengajakan).

### 2026-12-28: Versi 47, nama kategori harga dalam BM
- Halaman Harga BM kini guna nama kategori rasmi DOSM (`desc_bm` dalam kamus `mcoicop`, lajur `name_ms` dalam empat jadual CPI). Semua angka tidak berubah.
- Ikon menu "Di mana kedudukan saya?" kini cerah apabila dipilih.
- Tangkapan skrin untuk direktori: `docs/screenshots/` (RM3,500 ialah contoh).

### 2026-12-28: Versi 46, borang laporan kesilapan
- Borang GitHub EN dan BM (`.github/ISSUE_TEMPLATE/`): halaman, angka, jangkaan, sumber (pilihan). Pautan "Laporkan masalah" di bawah setiap halaman terus ke borang bahasa semasa dengan alamat halaman sudah diisi; tiada input pengguna dihantar. Masih perlu akaun GitHub.
- Kemas kini berjadual dengan langkah `make_pages.py` diuji di GitHub (larian 52303469554, tiada data baharu). Laluan audit dan commit dengan data baharu belum teruji bersama langkah ini.

### 2026-12-28: Versi 45, mudah dijumpai carian
- Setiap halaman (EN dan BM) kini ada tajuk besar, angka utama, sumber dan pautan ke halaman lain terus dalam HTML; dahulu hanya "Loading…". JavaScript menggantikannya dengan carta.
- Tajuk pelayar dan carian ikut cara orang mencari ("Kadar pengangguran Malaysia, keseluruhan dan belia"). Nama menu dan nama rasmi dalam petikan kekal.
- Kemas kini berjadual kini menjalankan `make_pages.py` selepas data dibina. Audit gagal jika tajuk besar atau angka dalam HTML berbeza daripada halaman sebenar (diuji dengan angka yang sengaja disalahkan).

### 2026-12-28: Versi 44, tajuk atas BM
- Tajuk atas dalam mod BM kini "Pasaran Buruh Malaysia" (juga dalam HTML `/ms` sebelum JavaScript dimuat). Versi Inggeris kekal.

### 2026-12-28: Versi 43, soalan di Ringkasan dengan jawapan
- Bahagian "Apa yang anda ingin tahu?" naik ke bawah kad angka, sebelum Carta 1. Setiap satu daripada 13 soalan kini ada jawapan ringkas dengan tahun, dikira daripada data (`answers()` dalam `views.js`), menggantikan nama halaman.
- Susunan 4 lajur (skrin 1600 px ke atas), 2 lajur (tablet, laptop), dan kumpulan berlipat pada telefon. Tiada 3 lajur kerana 4 kumpulan meninggalkan ruang kosong. Nombor carta dan pautan `#c1` hingga `#c4` kekal.

### 2026-12-28: Versi 42, semakan ayat BM
- Lebih 200 pembetulan ayat BM di `views.js`, `explore.js`, `flow.js`. Teks Inggeris dan pengiraan tidak berubah (dibandingkan secara automatik).
- Istilah diseragamkan: "separuh mahir", "Penunjuk pelopor", "diberi kedudukan" (ranked, bukan "disusun"), "jadi" di tengah ayat (bukan "maka"), "mata peratus", "sebelum mengambil kira inflasi", "dikecualikan" (bukan "ditinggalkan").
- Audit: pelayan semakan susun atur guna barisan sambungan 5, jadi kadang-kadang satu fail gagal dimuat dan semua semakan halaman itu gagal (berpindah-pindah saiz). Kini berbilang benang dengan barisan 128; tiga larian berturut-turut bersih.
- Belum: semakan oleh penutur asli lain. Nama kategori harga dan industri masih Inggeris rasmi DOSM.

### 2026-12-28: Versi 41, halaman panjang terakhir dikumpulkan
- Purata lawan median: 2 carta kekal nampak, 9 kad dalam 3 kumpulan. Urutan kad dan nombor carta kekal. Tujuh halaman panjang kini berkumpulan.

### 2026-12-28: Gambar pratonton BM
- `site/og-ms.png` untuk semua halaman `/ms` (`analysis/make_og.py` menjana kedua-dua gambar; tiada angka). Audit gagal jika gambar pratonton hilang. Tiada perubahan versi aplikasi (kekal 40).
- Belum disahkan: rupa sebenar di WhatsApp/Facebook (hanya selepas push).

## Indeks arkib

- Entri 2026-12-28 versi 40 dan ke bawah (termasuk semua entri 2026-12-22): `docs/PROGRESS-ARCHIVE.md`.
