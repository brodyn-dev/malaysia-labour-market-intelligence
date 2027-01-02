# Progress Log

## Status semasa (kemas kini 2027-01-02)

- **Live:** https://labourmarket.brodynhq.com (Vercel; alamat vercel.app lama redirect ke sini). Repo GitHub PUBLIC. Versi laman di web **99**. Perubahan setiap versi ada dalam Log Round.
- Laporan web BM/EN, cerah/gelap, PWA, setiap halaman ada alamat sendiri. "Where do I stand?" ada 5 mod, gambar kongsi: satu jawapan utama dan hingga 3 perbandingan pilihan pengguna (v77).
- Data: lfs_month sampai **Oct 2026**, CPI sampai Nov 2026; 108 semakan (0 gagal, 26 amaran). Audit CI lulus pada commit terakhir kod.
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
| Laman dalam Google | 2 Jan 2027, seluruh brodynhq.com: 7 diindeks, 24 Discovered, 1 Crawled (`/pay`). Pengindeksan tujuh halaman diminta pada hari yang sama; semak semula sekitar 16 Jan 2027, jangan minta semula sebelum itu (log v97) |
| Direktori MakaKami | User hantar borang 28 Dis 2026; menunggu semakan moderator. Jika bukti Malaysia diminta: `/ms/about`. Jangan hantar sijil SSM tanpa menutup alamat |
| Langkah `make_pages.py` dalam kemas kini berjadual | Lulus tanpa data baharu (larian 53299714862, 2 Jan 2027, versi yang membuka pelayar). Audit dan commit dengan data baharu sebenar belum teruji bersama langkah ini: semak selepas data DOSM seterusnya |
| Pendaftaran SSM Brodyn Enterprise | Sah hingga 27 Sep 2027; user perlu perbaharui |
| Kemas kini berjadual | Disahkan jalan: larian `schedule` 24-27 Dis 2026 semua lulus, tapi sekitar 08:46-09:10 UTC, bukan 02:17 (punca belum disiasat) |
| Laluan commit bot dengan data DOSM baharu | Diuji 28 Dis 2026 (`dd37691`, PPI dan MEI). Larian gagal jika kita push ke analysis/, data/ atau site/ semasa ia berjalan: jalankan semula |
| Telefon sebenar: gambar kongsi (v94: teks muat penuh?), pratonton pautan di WhatsApp/LinkedIn, butang kongsi, pasang PWA/service worker; pembaca skrin; cetak dan simpan PDF "Di mana kedudukan saya?" (v98), termasuk ikon pencetak di skrin kongsi dan pelayar dalam WhatsApp (v99); bar atas telefon versi 67 (terutama iPhone); butang bawah carta versi 54 (Kongsi terus ke aplikasi, Gambar, Data, Petik); carian tajuk carta (v85); penanda penapis dan Carta 10 di Gaji mengikut kumpulan (v86) | Belum diuji (`docs/manual-test.md`) |
| Produktiviti (dinyahflasi GDP) vs gaji (CPI) tak setara sepenuhnya | Kaveat kekal |
| D07-D09: siri bulanan lebih tinggi daripada suku tahun/tahunan | Punca hampir pasti (A35): fail tahunan guna asas penduduk baharu dari 2020, bulanan/suku tahun dari 2024. Belum disahkan DOSM; jangan campur frekuensi |
| D13, D14, D16, D17: ketakpadanan kecil/lama | Direkod dalam `data/checks.csv` |
| `productivity_state`: pekerja dikira ikut tempat kerja atau tempat tinggal? | Belum disahkan dengan DOSM; nota ada di halaman Sector productivity dan States |
| W03/A35: asas penduduk bertukar 2020 (tahunan) dan 2024 (bulanan/suku tahun), BUKAN 2025 | Data menunjukkan 2024; halaman katalog `lfs_month` DOSM kata 2025. Ditanya dalam mesej DOSM |
| Carian (v90) menemui negeri, daerah, Parlimen dan DUN, tetapi bukan nama bandar yang bukan nama kawasan, atau sinonim seperti "jantina" | Tidak mendesak |
| Semakan kod penuh (views/app/charts/build_data baris demi baris) | Separa |
| `docs/screenshots/3-gaji.png` menunjukkan butang carta lama (sebelum versi 50) | Tidak mendesak; ambil semula jika tangkapan skrin dihantar ke tempat lain |
| `.pbix` DataModel belum diimbas; salinan sandaran lama di luar repo | Perlu keputusan user |
| Semakan BM oleh penutur asli; `docs/design-principles.md` lapuk | Terbuka |
| Mesej DOSM (`docs/dosm-message.md`, 4 soalan, ke data@dosm.gov.my) dan nota kaedah untuk pakar (`docs/method-note.docx`) | Draf siap; user belum hantar |
| Jenis rekod Zenodo | Kini Dataset. Versi seterusnya daripada GitHub mungkin kembali "Software": semak selepas setiap versi, dan tukar `doi-version` |

## Log Round (terbaru atas)

### 2027-01-02: v99, ikon pencetak di skrin kongsi (live)

- Maklum balas user: selepas siap membanding, hanya Kongsi dan Simpan gambar yang ada; PDF tersorok dalam ikon pencetak di atas. Kini ikon pencetak ada sebaris dengan kedua-duanya (user memilih ikon sahaja, tanpa tulisan; nama ada untuk pembaca skrin), dan nota menyebut bahawa laporan yang dicetak memaparkan jumlah yang ditaip. Ikon di atas kekal.
- Audit menyemak butang itu membuka tetingkap cetak. Belum diuji: telefon sebenar, dan pelayar dalam WhatsApp atau Facebook, yang mungkin tidak menyokong cetakan.

### 2027-01-02: v98, carta berulang dibuang daripada PDF (live)

- PDF "Di mana kedudukan saya?": kad dua nilai mencetak bar besar dan "Carta penuh" yang sama. Kini `twin: true` pada `_viz` (`views.js`) menyembunyikan salinan itu pada kertas sahaja; skrin tidak berubah. Kad makanan kekal kerana ada nilai ketiga (makan di luar).
- Audit membandingkan nilai kedua-dua carta (diuji dengan tanda yang sengaja salah). 36 PDF dijana, 24 muka surat dilihat. Uji cetakan dengan profil pelayar baharu: profil lama memaparkan versi laman yang tersimpan.

### 2027-01-02: gambar pratonton pautan baharu (live)

- `og.png` dan `og-ms.png` kini ikut gaya gambar kongsi (biru gelap, Hanken Grotesk, gelang dengan tanda soal; tiada angka). `make_og.py` melukis melalui Edge/Chrome. Versi laman kekal 97. LinkedIn/WhatsApp mungkin menyimpan gambar lama seketika.
- Pautan laman sudah ada di Featured LinkedIn dan ORCID (biografi ditambah; rekod awam disemak melalui API). User memilih untuk tidak menulis post LinkedIn.

### 2027-01-02: v97, soalan dan jawapan carta dalam HTML (live)

- Sebab: Google membaca `/pay` pada 29 Dis tetapi belum mengindeksnya; HTML halaman nipis (140-190 patah perkataan). Punca sebenar tidak dinyatakan Google, jadi ini bukan jaminan.
- `make_pages.py` kini membuka setiap halaman dalam Edge/Chrome, membaca tajuk dan ayat pertama setiap kad, dan menyimpannya dalam `data/page_text.json` (dijana, jangan edit tangan). Tanpa pelayar, skrip berhenti tanpa menulis apa-apa.
- `sitemap.xml` ada `lastmod`: tarikh teks halaman itu sendiri berubah, bukan tarikh skrip dijalankan.
- Audit membandingkan setiap soalan dan jawapan dalam fail dengan kad yang dilukis (diuji dengan ayat yang sengaja dirosakkan). Larian "Update data" 53299714862 (2 Jan 2027, tanpa data baharu) lulus: fail yang dijana di GitHub sama dengan yang di-commit. Dengan data baharu sebenar: belum teruji.
- Search Console (2 Jan 2027, seluruh brodynhq.com): 7 diindeks, 24 Discovered, 1 Crawled (`/pay`), 1 redirect. User minta pengindeksan `/pay` dan enam halaman BM (`/ms`, me, constituencies, pay, jobs, states) pada 2 Jan. Semak semula sekitar 16 Jan; jangan minta semula sebelum itu.

### 2027-01-02: v96, kotak sektor menunggu umur (live)

- "Gaji saya": kotak "Sektor luas" ditutup sehingga umur dipilih, kerana angka sektor adalah mengikut umur; sektor dikosongkan jika umur dibuang. Audit menyemak kedua-dua keadaan.

### 2027-01-02: v95, pilihan dalam "Di mana kedudukan saya?" (live)

- **Nama sijil ikut takrif DOSM** (katalog `wages_certificate`): `none` = tiada sijil atau tidak berkenaan, `spm` = SPM dan ke bawah, `stpm` = STPM atau sijil. Dahulu `none` memakai label pendidikan ("Tiada persekolahan formal"). Label melalui `catLab()` / `certLab()`; dicatat dalam `corrections.json`. Angka tidak berubah.
- Perlis, KL, Labuan dan Putrajaya: kotak daerah dimatikan dengan sebab (DOSM mengira sebagai satu kawasan).
- Mencari kerja: senarai umur diganti satu kotak tanda 15-24, kerana hanya umur itu ada kadar pengangguran.
- Audit baharu: senarai daerah kosong tidak boleh dibuka; sijil tidak dinamakan persekolahan.

### 2027-01-02: v94, tiga perbandingan baharu di "Di mana kedudukan saya?" (live)

- Jenis pekerjaan (soalan baharu dalam bahagian pilihan, sembilan kumpulan DOSM dengan contoh), kenaikan gaji setahun lawan gaji median (mulai 2010, guna gaji lama), dan perubahan pendapatan isi rumah ikut sepersepuluh (2019-2024, nilai tengah sepuluh persentil).
- Tiada jadual data baharu, jadi versi data dan DOI kekal. Belum masuk: bukan warganegara dan kawasan Parlimen.
- Ayat gambar kongsi ditulis untuk orang yang belum buka laman (maklum balas user): "gaji biasa" ganti "orang di tengah", "27% lebih rendah" tanpa tanda tolak, takrif pekerja dan "biasa" di kaki gambar. Perbandingan wanita lawan lelaki tidak lagi dipilih sendiri kerana ia fakta umum. Gaya tidak berubah.

### 2027-01-02: v93 kad "Adakah gaji seiring dengan hasil kerja?" (live)

- Jawapan kini "Bergantung pada cara mengira": selepas inflasi gaji +27% lawan hasil +24%, tetapi sebelum tolak inflasi +40% lawan +45% (2015-2025). Jawapan dipilih daripada data: jika dua ukuran sepakat, ia kembali kepada "Ya" atau "Tidak".
- Kaedah baharu `per_worker_now` (`methods.js`), satu entri dalam `corrections.json` (jadi 18), nota kaedah dikemas kini.

### 2027-01-02: draf nota kaedah untuk semakan pakar (belum dihantar)

- `docs/method-note.docx` (EN): enam soalan kaedah, had dan 13 rujukan yang disahkan di Crossref atau laman penerbit. User pilih pakar dan hantar sendiri.
- Dapatan semasa menulis: 2015-2025 gaji median benar 2.41% lawan hasil setiap pekerja 2.20% setahun, tetapi secara nominal pampasan setiap pekerja 3.45% lawan KDNK setiap pekerja 3.78%. Arah berlawanan; kad Gaji dibaiki dalam v93.
- 25 pasangan korelasi negeri: 9 dengan p < 0.05, 8 kekal selepas Benjamini-Hochberg, 6 selepas Bonferroni. Dua kaitan rapuh (Putrajaya, Sabah) tetap lulus, jadi semakan tanpa satu negeri masih perlu.
- Pemberat makanan: disahkan penyelesaian terbaik (tiada pemberat dipaksa sifar).

### 2027-01-02: v92, petikan dibaiki

- Tahun petikan kini tahun angka diterbitkan, bukan tahun pembaca (`LM.versionYear`). Petikan laman dan `CITATION.cff` guna DOI versi yang tepat (10.5281/zenodo.25782968, 30 Dis 2026).
- `doi-version` dalam `site/index.html` = versi data, alamat DOI, tarikh terbit. **Selepas setiap versi data baharu masuk Zenodo: tukar baris ini dengan tangan.** Jika belum, laman guna DOI semua versi dan memberitahu pembaca bahawa DOI versi itu belum disenaraikan. Semakan audit baharu: `citations`.
- Pekerja negeri: semua tempat kini sebut DOSM nampaknya mengira ikut tempat kerja, belum disahkan. Bukti: KL RM 227 ribu (dibahagi penduduk bekerja) lawan RM 102 ribu (angka DOSM). Catatan pembetulan 30 Dis disunting supaya tidak berbunyi pasti.
- Zenodo: user menukar jenis rekod kepada Dataset pada 2 Jan 2027 (disahkan melalui API; DOI kekal). Versi seterusnya daripada GitHub mungkin berlabel "Software" semula: semak.

### 2027-01-02: v91, tajuk bahasa mudah

- 9 tajuk halaman dan 21 tajuk kad ditulis semula (EN, BM) selepas user semak draf. Satu tajuk satu idea; angka yang dibuang turun ke ayat pertama atau kad angka.
- Dua tajuk lama boleh disalah faham: "Ke mana pendapatan negara pergi?" (berbunyi belanja kerajaan) dan EN "Which sectors gained and lost jobs?" (kad menunjukkan bahagian, bukan bilangan).
- Tajuk Sektor menyebut "Sejak 2019": yang perlahan ialah purata 2019-2025, manakala setahun terakhir naik 4.2%.
- RM 100 kini "kira-kira RM 102" di Ringkasan dan Harga (dahulu 101.90 dan 101.85).
- Arah tajuk Ekonomi, Eksport, Sektor dan Penduduk dikira; diuji dengan angka negatif. Peraturan sama ada di `views.js` dan `texts()`.

### 2027-01-02: mesej DOSM dikemas (belum dihantar)

- `lfs_dun` 2023: lajur kelihatan tertukar. Johor (56): `lf_employed` = orang di luar tenaga buruh. Melaka (28) dan Negeri Sembilan (36): `lf_outside` = tenaga buruh. `ep_ratio` ketiga-tiga negeri terjejas. Kesimpulan kita daripada data, belum disahkan DOSM.
- Laman tidak terjejas: halaman kawasan memakai kadar dan tenaga buruh sahaja (A37).

### 2027-01-02: v90, carian faham Parlimen dan DUN

- 222 Parlimen dan 600 DUN, ikut nama atau kod (`p108`, `P.108`). Parlimen membuka "Cari kawasan saya" yang sudah terisi; DUN membuka Parlimennya dengan baris DUN itu diserlahkan.
- Kawasan disenaraikan selepas carta supaya "pay" tidak dipenuhi "Paya ...". Audit menaip setiap nama (EN, BM).

### 2027-01-02: v89, carian faham negeri dan daerah

- 16 negeri/wilayah dan 162 daerah, dengan nama lain yang biasa ditaip (`ALIAS`, `palette.js`: penang, jb, kl, hulu langat). Negeri membuka barisnya dalam jadual negeri (`tr.found`), daerah membuka "Cari daerah saya" yang sudah terisi.
- Nama tempat tidak masuk ke alamat laman. Nama bandar sengaja tiada: bandar bukan daerah.
- Audit menaip setiap nama (EN, BM) dan gagal jika ada yang tidak ditemui atau angkanya tidak kelihatan selepas dipilih.

### 2027-01-02: v88, fon Hanken Grotesk dan tukar halaman lebih laju

- User pilih Hanken Grotesk daripada tiga contoh. Fail 34 KB (`site/fonts/`, OFL 1.1, notis dalam `NOTICE.md`) dihidang dari laman sendiri; CSP ditambah `font-src 'self'`, service worker menyimpannya untuk luar talian.
- Arial pengganti diselaraskan lebar dan tingginya, jadi halaman hampir tidak melompat semasa fon dimuat (CLS 0 hingga 0.0013, simulasi).
- Audit menunggu fon dimuat sebelum mengukur teks, dan gagal jika fon tiada.
- Gambar carta yang dimuat turun masih Arial (SVG dalam gambar tidak boleh memuat fon luar). Belum: telefon sebenar.
- Tukar halaman: 0.15-1.7 s jadi 0.1-0.5 s (CPU 4x perlahan, simulasi). Punca: pemformat nombor dan tarikh dibuat semula bagi setiap angka (kini `LM.dates`, `figures`), setiap carta dilukis tiga kali (kini hanya apabila lebarnya berubah), semakan "tanpa satu titik" mengira semula semua titik (kini daripada jumlah), jadual lebih 60 baris disusun atur hanya apabila hampir dilihat.
- Banding kod lama dan baharu: 74 daripada 75 paparan sama tepat (satu lagi dirakam semasa kaedah masih dimuat), PDF Parlimen dan Gaji mengikut kumpulan sama piksel.

### 2027-01-02: v87, paparan lebih tenang dan tema gelap biru

- User minta audit rupa: laman tidak nampak AI slop, tetapi bising. User pilih "buang bising dulu"; fon dan kelajuan kemudian.
- Bar skrol lebih lembut (sidebar: hanya semasa tetikus atau fokus di situ). Baris pil "On this page" menjadi satu butang dengan senarai. Setiap carta: Jadual, Kongsi, "Lagi" (Nota, Kaedah, Petik, Gambar, Data). "Carta N dalam ayat" tertutup; terbuka apabila penapis aktif dan dalam PDF.
- Kecil: "RM" tidak terpisah daripada angkanya (`LM.keepRM`), bar ringgit menulis RM, kurungan menu dibuang, ikon "Tentang" sendiri.
- Audit baharu `foldChecks`: butang "On this page" pernah tersorok sepenuhnya semasa kerja ini dan audit lama lulus juga.
- Tema gelap ditukar daripada ros dan maroon kepada biru (user setuju selepas melihat gambar). Turutan warna carta kini sama dengan tema cerah: pasangan terdekat 19.4, buta warna 10.7.
- Belum: kelajuan tukar halaman (0.3-0.9 s pada CPU 4x perlahan, simulasi), telefon sebenar.

### 2027-01-01: v86, penanda semasa penapis aktif

- Penapis mengubah carta dan kapsyen sahaja; tajuk, ayat jawapan, nota dan kaedah kekal untuk carta penuh. Kini kad memaparkan "Jawapan dan nota merujuk carta penuh." selagi penapis aktif (keputusan user: penanda, bukan sorok jawapan).
- Dibaiki: menukar umur pada Carta 10 (Gaji mengikut kumpulan) menghilangkan nombor carta dalam kapsyen dan meninggalkan dua butang Tapis, yang atas tidak berfungsi.
- Audit kini menguji penapis setiap carta (penanda muncul, kapsyen berubah, hilang selepas Set semula) dan pemilih umur Carta 10.

### 2027-01-01: v85, carian jumpa tajuk carta

- Dahulu kotak carian hanya mencari nama halaman dan tetapan: "wanita", "pengangguran" dan "belia" tiada hasil di BM. Kini ia mencari tajuk setiap carta dan jadual dalam BM dan EN (taip dalam mana-mana bahasa, hasil ikut bahasa laman), dan pilihan terus membuka kad itu.
- Tajuk diambil daripada `CHARTS` dalam `site/methods.js` (kini tajuk EN dan BM), dimuat kali pertama kotak dibuka. Audit membandingkan kedua-dua tajuk dengan kad sebenar, dan menguji carian "wanita" serta "women".
- Had: hanya tajuk dicari, bukan isi carta. Nama negeri atau daerah (contoh "Selangor") dan sinonim (contoh "jantina") masih tiada hasil. Kad di "Where do I stand?" dan "For researchers" tidak disenaraikan kerana tiada alamat sendiri.

### 2026-12-30: v83 dan v84, warna bar negatif

- **v84:** dalam ringkasan "Where do I stand?", bar di bawah nilai perbandingan dahulu kelabu di atas landasan kelabu (kontras 2.6 dalam mod cerah). Kini `--series-2`, sama seperti nilai negatif di carta lain (kontras 4.1 cerah, 3.7 gelap). Dilihat pada skrin dalam kedua-dua mod; audit penuh bersih.
- **v83:** komen kod dan nota dikemas; tiada perubahan paparan.
- Sejarah git ditulis semula pada 30 Dis 2026: hash commit lama dalam salinan atau nota lama tidak lagi sah.
- Cara reka bentuk laman ini (web, telefon, PDF) disimpan sebagai skill peribadi user di luar repo.

### 2026-12-30: v82, pautan ke BRODYN dan GitHub

- Dahulu laman tiada pautan ke brodynhq.com, dan GitHub hanya melalui borang laporan, versi data dan butang Kaedah. Kini footer setiap halaman dan kad "Siapa di sebalik laman ini" memautkan kedua-duanya. Tiada promosi berhampiran carta.
- Repo GitHub: penerangan dan topik diisi (sebelum ini kosong).

### 2026-12-30: v81, DOI

- Release `data-2026-12-28-3759714-doi` (commit `669ed71`) diterima Zenodo. DOI semua versi: **10.5281/zenodo.25782967** (untuk ORCID dan petikan umum); DOI versi ini: 10.5281/zenodo.25782968. Rekod: Hafizz Dzulkifli (ORCID) dan BRODYN, CC BY 4.0.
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

## Indeks arkib

- Entri versi 64 dan ke bawah (hingga 2026-12-29, termasuk semua entri 2026-12-22 dan 2026-12-28): `docs/PROGRESS-ARCHIVE.md`.
