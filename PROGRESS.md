# Progress Log

## Status semasa (kemas kini 2026-12-29)

- **Live:** https://labourmarket.brodynhq.com (Vercel; alamat vercel.app lama redirect ke sini). Repo GitHub PUBLIC. Versi laman **66** (v66: 14 pembetulan halaman Isi rumah, jalur nama halaman di telefon dan menu Lagi dibaiki; v65: 14 pembetulan halaman Harga; v64: nama halaman di telefon, butang Back, dan cetakan PDF ditulis semula; v63: 14 pembetulan Gaji mengikut kumpulan; v62: 14 pembetulan Gaji; v61: 14 pembetulan Pekerjaan; v60: gambaran seluruh penduduk dan reka bentuk lebih tenang di Ringkasan; v59: 14 pembetulan Ringkasan; v58: 14 pembetulan tiga halaman rujukan; v57: 16 pembetulan di "Di mana kedudukan saya?"; v56: 24 kad dan 2 tajuk besar ditulis semula; v55: halaman Gaji purata lawan median menerangkan maksud; v54: ayat semua kad, gambar kongsi, fail penerbitan; v53: ayat carta produktiviti; warna carta baharu; kad harga runcit di Negeri; tujuh halaman panjang berkumpulan, alamat BM `/ms/...`).
- Laporan web BM/EN, cerah/gelap, PWA, setiap halaman ada alamat sendiri. "Where do I stand?" ada 5 mod, gambar kongsi muat semua keputusan.
- Data: lfs_month sampai **Oct 2026**, CPI sampai Nov 2026; 106 semakan (0 gagal, 26 amaran). Audit CI lulus pada commit terakhir kod.
- Lesen data CC BY 4.0 (`productivity_annual_p14` belum disahkan). Fail Power BI lama di `archive/powerbi-v1/`.

## Keputusan tetap

- Istilah BM: "real" = **benar** (istilah DOSM, bukan "sebenar"); "after prices" = **selepas inflasi**.
- Semua dataset `formal_wages*` hanya pekerja WARGANEGARA (katalog OpenDOSM, disemak 2026-12-22): label gaji formal mesti sebut "Malaysian citizens" / "warganegara".
- Default English + tema cerah; pengguna pilih BM sendiri (laman ingat pilihan).
- Halaman peribadi TIDAK banding ikut etnik; tiada ramalan gaji.
- Gambar kongsi tak tulis jumlah yang ditaip pengguna.
- Alamat `labourmarket.brodynhq.com`; jenama pembuat BRODYN. Nama perniagaan dan nombor SSM dipaparkan; alamat perniagaan JANGAN dipaparkan atau di-commit.
- Repo kekal public; laporan kesilapan melalui borang GitHub (EN dan BM), tiada emel dipaparkan.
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
| Telefon sebenar: gambar kongsi (versi 21+ teks muat penuh?), butang kongsi, pasang PWA/service worker; pembaca skrin; cetak; butang bawah carta versi 54 (Kongsi terus ke aplikasi, Gambar, Data, Petik) | Belum diuji (`docs/manual-test.md`) |
| Produktiviti (dinyahflasi GDP) vs gaji (CPI) tak setara sepenuhnya | Kaveat kekal |
| D07-D09: siri bulanan lebih tinggi daripada suku tahun/tahunan | Punca hampir pasti (A35): fail tahunan guna asas penduduk baharu dari 2020, bulanan/suku tahun dari 2024. Belum disahkan DOSM; jangan campur frekuensi |
| D13, D14, D16, D17: ketakpadanan kecil/lama | Direkod dalam `data/checks.csv` |
| `productivity_state`: pekerja dikira ikut tempat kerja atau tempat tinggal? | Belum disahkan dengan DOSM; nota ada di halaman Sector productivity |
| W03/A35: asas penduduk bertukar 2020 (tahunan) dan 2024 (bulanan/suku tahun), BUKAN 2025 | Data menunjukkan 2024; halaman katalog `lfs_month` DOSM kata 2025. Ditanya dalam mesej DOSM |
| Semakan kod penuh (views/app/charts/build_data baris demi baris) | Separa |
| `docs/screenshots/3-gaji.png` menunjukkan butang carta lama (sebelum versi 50) | Tidak mendesak; ambil semula jika tangkapan skrin dihantar ke tempat lain |
| `.pbix` DataModel belum diimbas; salinan sandaran lama di luar repo | Perlu keputusan user |
| Semakan BM oleh penutur asli (teks dikemas versi 19; maklum balas pengguna masih masuk); `docs/design-principles.md` lapuk; `docs/dosm-message.md` (3 soalan; versi 5 soalan mengandungi soalan gaji benar yang SALAH) belum dihantar oleh user | Terbuka |

## Log Round (terbaru atas)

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

### 2026-12-28: Versi 40, nombor halaman cetakan BM
- CI versi 39 gagal: pada Linux (fon lebih lebar) "Halaman 1 / 12" pecah dua baris di kaki cetakan BM. Ruang kanan diluaskan dan teksnya tidak lagi dipecahkan. Uji cetakan dengan fon lebar, bukan fon Windows sahaja.

### 2026-12-28: Versi 39, alamat sendiri untuk BM
- Setiap halaman ada `/ms/<halaman>` (utama: `/ms`), dijana oleh `make_pages.py` ke `site/ms/`: tajuk dan penerangan BM, canonical sendiri, `hreflang` dua hala, 36 alamat dalam sitemap, manifest BM (`manifest-ms.webmanifest`).
- Peraturan: alamat BM sentiasa buka BM; alamat Inggeris ikut pilihan terakhir pelawat (asal: Inggeris). Tukar bahasa menukar alamat tanpa menambah sejarah pelayar.
- Audit: cetakan "BM" sebelum ini mencetak halaman Inggeris (`--lang` tiada kesan). Kini buka alamat BM dan semak bahasanya. Audit penuh kira-kira 50 saat (dahulu 2 minit) kerana cetakan dan pelayar berjalan serentak.
- Belum: gambar pratonton kongsi (`og.png`) masih teks Inggeris untuk kedua-dua bahasa.

### 2026-12-28: Versi 38, empat lagi halaman panjang dikumpulkan
- Isi rumah (4 kumpulan), Daerah (3), Parlimen dan DUN (4), Sektor (3) guna `group()` yang sama; urutan kad dan nombor carta kekal. Panjang asal di telefon 16 hingga 17 skrin.
- Belum dikumpulkan: Purata lawan median (kira-kira 15 skrin).

### 2026-12-28: Versi 37, halaman Harga dan Pay by group dipendekkan
- Carta utama kekal nampak; kad lain dalam 4 kumpulan yang boleh dibuka (`group()` di `views.js`, `fold()` di `flow.js`). Pada telefon (390px): Harga 22 ke 6 skrin, Pay by group 20 ke 5.
- Nombor carta dan pautan kongsi (`#c9`) tidak berubah: urutan kad mesti kekal. Pautan ke kad membuka kumpulannya; cetakan membuka semua; pilihan terbuka diingat semasa tukar bahasa atau halaman.

### 2026-12-28: Versi 36, data awal lebih ringan
- `data.js` 472 KB ke 155 KB (gzip): 63 jadual sumber yang tiada carta guna dipindah ke `data_more.js`, dimuat hanya apabila halaman "For researchers" dibuka. 5 jadual sumber kekal (`SITE_PAGES`).
- Kiraan "Official tables used" kini daripada senarai sumber sebenar (87), bukan bilangan jadual dalam `data.js`.
- Kemas kini berjadual 28 Dis gagal kerana push versi 30 semasa ia berjalan (penghalang sengaja); dijalankan semula, lulus.

### 2026-12-28: Versi 35, gaji lawan harga makanan dan gaji sasaran
- **Harga makanan (`meFood`):** gaji lama pada harga makanan kini, di sebelah harga semua barang. `an_me_price_index` dapat `food_factor` (sejak 2000) dan `away_factor` (makan di luar, sejak 2010); semakan A46.
- **Gaji sasaran (`meTarget`):** pilih persentil 10-90 yang DOSM terbitkan, di atas gaji sekarang; ganti ayat "Next step up". HANYA titik terbitan, tiada anggaran antaranya, dan dilabel bukan ramalan. Di atas RM9,600 (persentil 90) tiada pilihan.
- Gambar kongsi kini muat 8 keputusan; teks baris mengecil sampai muat.
- Belum: telefon sebenar.

### 2026-12-28: Versi 34, rumusan dan borang pendek di Where do I stand
- **Rumusan (`meGlance`, `meVerdict`):** slaid pertama bila ada 2+ keputusan: satu ayat kesimpulan, setiap perbandingan sebaris dengan bar kiri/kanan median, tekan baris untuk buka slaidnya. Tiada skor gabungan; amaran bila sumber berbeza (gaji formal lawan survei).
- **Borang:** umur dan negeri KEKAL nampak (dahulu semua dibuka kerana orang tak tekan "optional"); pendidikan, industri, sektor dan gaji lama di belakang satu butang. Mod lain pendek, tiada yang disorok.
- **Skrin kosong:** contoh orang rekaan bagi setiap mod, dikira daripada jadual yang sama dan dilabel contoh.
- Dibetulkan: jenis kerja dan "pts" masih Inggeris dalam BM. Audit kini semak contoh dan rumusan.
- Belum: telefon sebenar, pembaca skrin.

### 2026-12-28: Versi 33, punca kenaikan harga makanan
- **3 sumber baharu** (kini 87): `cpi_3d`, `cpi_4d`, `cpi_5d` (kebangsaan sahaja). Kekal dalam `data/raw/`; laman hanya terima jadual terbitan `an_food_*`.
- **Kaedah:** DOSM tidak menerbitkan pemberat dalam fail terbuka, tetapi nota teknikal memberi formula (Laspeyres berantai). Pemberat dianggar dengan kuasa dua terkecil bagi 3 bakul (Dis 2015, Dis 2017, Dis 2023); menghasilkan semula indeks makanan setiap bulan dalam 0.075% (A44). Julat = 200 ujian ralat pembundaran.
- **Hasil (Dis 2015-Dis 2025):** makanan +31.2%; makan di luar 17.7 mata (57%), ikan 3.7, daging 2.3. 2022 puncak (6.8%). 12 bulan terkini +1.8%, makan di luar 69%; telur +9.8%.
- **Had:** tarikh bakul Dis 2023 disimpulkan daripada data (siri baharu bermula Jan 2024); "punca" = makanan mana, bukan sebab ekonomi.

### 2026-12-28: Versi 32, gaji survei lawan gaji formal
- **Kesilapan kita (sejak versi awal), dibetulkan:** laman kata siri gaji benar DOSM "melebihkan pertumbuhan". Salah. Kita bahagi gaji warganegara (`wages_state`) dengan gaji benar SEMUA pekerja (`wages_real_state`). Kumpulan sama: beza paling besar 0.04% (A04 kini lulus). Kiraan gaji benar sendiri tidak berubah.
- **Kesilapan kedua:** laman kata survei meliputi "semua yang bergaji". Metadata: warganegara, 15-64, awam dan swasta. Label dibetulkan.
- **Survei lawan formal (2025):** median RM2,940 lawan RM2,920; formal 67% bilangan; ikut umur -2% hingga +14%; sejak 2022 survei naik 6.6%/thn, formal 5.4%/thn. Formal kira bonus tanpa lebih masa; survei sebaliknya. Gaji formal negeri ikut alamat majikan (KL 1.86 pekerja formal setiap pekerja survei, A41).
- **Lulus:** jadual formal sepadan sesama sendiri (A42); produktiviti ikut KDNK, pekerja dan jam sendiri (A43). W05 dibuang.
- **Terjawab dari metadata DOSM:** A24 (baris overall etnik termasuk bukan warganegara), W06 (garis kemiskinan baharu 2019; 2016 = 7.6% dengan garis baharu), unit dagangan RM. Mesej DOSM dipendekkan jadi 3 soalan.

### 2026-12-28: Versi 31, trend pendapatan dan kemiskinan kawasan sejak 2019
- **4 sumber baharu** (kini 84): `hh_income_district`, `hh_income_parlimen`, `hh_poverty_district`, `hh_poverty_parlimen` (2019, 2022, 2024). DUN ada juga di DOSM tetapi tidak dimasukkan (sampel terlalu kecil).
- **Semakan:** A38 kawasan menghasilkan semula angka negeri (2.4% pendapatan, 1.0 mata kemiskinan); A39 senarai 222 parlimen sama setiap tahun; A40 daerah baharu wujud di Perak, Sabah, Sarawak, jadi daerah di sana TIDAK disusun mengikut perubahan (guna parlimen).
- **Hasil:** pendapatan median selepas inflasi (IHP negeri sendiri) naik di 75% daripada 209 parlimen; kemiskinan turun di 57%, naik di 41%. Hanya 49% bergerak ke arah sama dalam dua tempoh survei, jadi baca corak, bukan satu kawasan.
- **Pembetulan:** ejaan daerah berbeza antara fail (`DISTRICT_NAMES`) menyebabkan 6 daerah tiada kadar pengangguran; kini 162/162 bersambung (korelasi hampir tidak berubah).

### 2026-12-28: Versi 30, semakan silang daerah, parlimen dan DUN dengan negeri
- **Daerah:** sepadan dengan negeri (jurang terbesar 0.7%, A36). Sabah 2020: 25 daerah kosong tenaga buruh, 2 bercanggah.
- **Punca jurang parlimen/DUN 2021-22:** asas penduduk. Fail tahunan negeri bertukar saiz pada 2020, fail suku tahun pada 2024 (A35); kawasan 2021-22 di kebanyakan negeri mengikut asas lama. Ini juga menjelaskan D07-D09/A16. Nota lama "2025" (dari dashboard v1) **salah**, dibetulkan di semua carta dan kaveat.
- **Kesan pada laman:** pertumbuhan pekerjaan ikut negeri 2015-2024 dulu merentasi lonjakan 2020 (Sabah nampak hampir tak tumbuh). Kini langkah 2019-2020 ditinggalkan bagi KDNK dan pekerjaan.
- **Kelantan:** P.019-P.022 dan N.01-N.12 (2021, 2022) ialah angka Kedah 2023. `_copied` kini mengesan blok baris yang muncul semula di kawasan lain; dikeluarkan daripada trend (korelasi 0.92 jadi 0.95, 191 kawasan).
- **A37:** lajur bekerja DUN Johor 2023 dan lajur luar tenaga buruh Melaka/N. Sembilan 2023 bercanggah; laman tidak menggunakannya.

### 2026-12-28: Versi 29, semakan menu, halaman dan ayat
- **Semakan 19 halaman (EN + BM)** jumpa 10 kesilapan yang audit automatik tak nampak. Paling penting: "Pemegang ijazah RM 4,571" sebenarnya semua tertiari (ijazah RM 5,276); korelasi berlabel "excl. 2020-21" turut membuang 2022 Q1 (`<=` jadi `<`), jadi angka r eksport/IPI berubah sedikit (eksport-pekerjaan 0.01 jadi 0.05).
- **Kaveat:** kini ditulis semula dalam bahasa mudah EN/BM (`CAUTIONS` dalam `views.js`), angka dikira dari data. Teks teknikal semakan kekal di halaman Data quality. Kaveat yang cuma mengatakan "lulus" (A10, A12, A21, A22, D32) dibuang dari halaman topik.
- **Istilah BM:** "min" (mean) jadi **"purata"**, sebab pembaca baca "gaji min" sebagai gaji minimum.
- **Menu:** People + Population and labour force digabung (`/people`; `/workforce` dialihkan dalam `vercel.json` dan `MOVED` dalam `app.js`). Pendapatan dan kemiskinan jangka panjang pindah ke Households. Dua carta parlimen dibuang dari Districts. "Pay detail" jadi "Pay by group". Economy sebelum Sector productivity.

### 2026-12-28: Versi 28, korelasi dibetulkan dan lima analisis punca
- **Korelasi:** semua carta titik kini beri julat 95% (Fisher z) dan ujian "tanpa satu titik". Jika satu titik menyumbang >= 0.2 daripada r, ayat kata kaitan bergantung pada titik itu dan garis trend tidak dilukis. Produktiviti-gaji: 0.71 dengan semua negeri, 0.26 tanpa Putrajaya; kad lama ("negeri produktif cenderung membayar lebih") salah dan sudah diganti. Halaman daerah melabel Spearman sebagai r; kini rho.
- **Lima punca (`drivers()` dalam `analyses.py`):** negeri mana ubah kadar pengangguran negara; belia lawan 25+; kenapa gaji min naik; jurang gaji min lelaki-wanita (5 cara kumpulan); produktiviti negeri (campuran sektor lawan dalam sektor). A33 sahkan jumlahnya tepat; A34 amaran: Selangor 3.5% lain daripada angka terbitan.
- **Had:** pecahan tunjuk DI MANA perbezaan berlaku, bukan bukti sebab. 9 kumpulan pekerjaan luas; jam kerja dan pengalaman tiada.
- **Dua ukuran produktiviti negeri:** KDNK / penduduk bekerja (LFS) lawan fail produktiviti DOSM memberi susunan berbeza (KL 2.57 juta pekerjaan tersirat pada 2024 lawan 1.15 juta penduduk bekerja). Mungkin ikut tempat kerja, belum disahkan dengan DOSM. Dinyatakan dalam nota carta.

### 2026-12-28: Semakan kelengkapan analisis (prototaip sahaja, BELUM masuk laman)
- Audit penuh CLEAN. Kelengkapan: "apa berlaku" dan "di mana" kuat; "kenapa" lemah. Penguraian punca sedia ada: shift-share produktiviti, pertumbuhan tenaga buruh.
- Boleh dibuat dengan data sedia ada (diuji, jumlah tepat): sumbangan negeri kepada perubahan pengangguran; belia lawan dewasa; penguraian jurang gaji min lelaki-wanita (campuran pekerjaan lawan dalam pekerjaan); pertumbuhan gaji min (campuran lawan kenaikan); jurang produktiviti negeri (campuran sektor lawan dalam sektor).
- Korelasi negeri (n=16) dalam laman tiada selang keyakinan dan ada yang bergantung pada satu negeri (produktiviti-gaji jatuh banyak tanpa Putrajaya). Perlu dibaiki dahulu.
- Data rasmi belum digunakan (CSV disahkan boleh dicapai): `cpi_3d/4d/5d`, `population_state/district/parlimen`, `gdp_*_demand`, `gdp_district_real_supply` (2015-2020), `hh_income/poverty_*` ikut daerah/parlimen dari 2019, `services_subsector`, `ipi_2d/export/domestic`, `trade_sitc_1d`, `interest_rates`.
- Tiada dalam katalog terbuka: LFS ikut pendidikan/etnik/pekerjaan/umur penuh, sebab luar tenaga buruh, jam kerja, kekosongan jawatan, ralat pensampelan. Papan PERKESO (hilang kerja): metadata terakhir Sept 2023, kesegaran belum disahkan.

### 2026-12-28: Versi 27, aliran laman dan kapsyen
- **Semakan 19 halaman mendapati:** kapsyen terapung tanpa sempadan, ayat panjang 4-6 siri dalam satu perenggan, 5 baris kawalan bawah setiap carta, carta utama Ringkasan tiada tajuk, dan 0 pautan antara halaman berkaitan.
- **Kad:** nombor ("Chart 3") + tajuk + Filter sebaris; kapsyen dalam kotak "Chart 3 in words", satu baris setiap siri dengan warna sama seperti carta; semua butang dalam satu kumpulan. Teks yang disalin kekal ayat penuh.
- **Aliran (`flow.js`):** Ringkasan ada senarai soalan ke 14 halaman; jubin KPI boleh diklik; halaman dengan 5+ kad ada "On this page"; setiap halaman topik berakhir dengan "Where to go next" yang menerangkan kaitan data.
- Token `--color-caption`: neutral dalam tema gelap (`--color-tint` merah nampak macam ralat).

## 2026-12-28 (sambungan 2) — Filter dan ayat penerangan pada setiap carta (versi 25)

- Permintaan pengguna: mesra orang awam DAN researcher; setiap carta ada penerangan, filter yang sesuai, dan muat turun.
- `site/explore.js` baharu membungkus semua fungsi carta (`LM.line`, `LM.bars`...), jadi carta baharu dapat filter + ayat secara automatik. Halaman `me` dikecualikan.
- Filter ikut jenis: garis = tahun dan siri; bar/dumbbell = susunan dan item; peta negeri = tempoh (pengangguran suku tahun 2017+, Gini, kemiskinan 2019+) dan paparan bar; serakan = negeri dan serlahkan titik; haba = baris/lajur. Donut dan waffle tiada filter (bahagian daripada satu jumlah).
- Ayat dikira daripada data yang dipaparkan dan berubah ikut filter; PNG, CSV dan salinan teks ikut sama. `breakYear` = jangan banding merentas putus siri (kemiskinan 2019); `breakNote` = amaran Banci 2025 (W03, belum disahkan).
- Tajuk carta gaji formal kini sebut warganegara (ayat disalin tanpa konteks kad). Dibetulkan: tahun pada halaman min/median tersilap papar "Jan"; "Jul 2026" pada halaman negeri jadi "2026 Q3".
- Diuji di pelayar PC: semua carta EN + BM, semua pilihan menu filter (senarai melebihi 25 pilihan disampel), reset, lebar telefon tanpa limpahan, tema gelap, PNG dan CSV. Belum: telefon sebenar, pembaca skrin, semakan BM oleh penutur asli.
- Versi 25 gagal audit penuh di GitHub (ayat penerangan 14px, peraturan: teks bacaan satu saiz). Versi 26: 16px. Pengajaran: `--static` tidak semak susun atur; jalankan `python -I analysis/audit.py` penuh sebelum push bila UI berubah.

## 2026-12-28 — Kad "Where do you stand?" lebih menonjol (versi 24)

- Maklum balas pengguna: kad navy tenggelam, tak menarik untuk ditekan. Kini kuning ambar (token `--color-cta*`), butang gelap lebih besar, anak panah dibetulkan. Warna ini khas untuk ajakan bertindak: jangan guna untuk data atau status.
- Diuji di pelayar PC: desktop EN cerah/gelap, saiz telefon BM gelap, pautan ke `/me`. Kontras 7.2:1 ke atas. Audit statik bersih. Belum di telefon sebenar.

## 2026-12-22 (sambungan 34) — Semakan silang ChatGPT, label warganegara, BM dan gambar kongsi

- Semakan angka (contoh gaji pokok MB Selangor): ">95%" sah, daripada jalur gaji (95.29% bawah RM15,000, Jun 2026), bukan daripada median. Median sektor×umur dan median umur ialah dua jadual berbeza; boleh bernilai sama (65+: RM3,000).
- Versi 17-23, semua live, audit CI lulus: label gaji formal sebut warganegara (17); bulan data pada gambar kongsi (18); teks BM dikemas, "benar" / "selepas inflasi" (19); label medan gaji lama (20); teks panjang pada gambar mengecil, bukan terputus, dan "65_above" jadi label (21); "kelayakan" dan "perubahan kuasa beli" (22); nota tiada angka berasingan Sarjana/PhD (23).
- Belum: gambar versi 21+ belum disahkan pada telefon sebenar (diuji dengan fon lebar di PC); versi 22-23 tidak diuji dalam pelayar (teks sahaja). Sama ada "Ijazah" DOSM merangkumi Sarjana/PhD tidak diketahui.

## 2026-12-22 (tamat sesi) — Kemas kini dokumen

- Sambungan 30-33 (gaji ikut sektor/umur, dua perbandingan baru, gambar snapshot, suis bahasa/tema) semua sudah live. Bahagian atas fail ini dan CLAUDE.md disusun semula.

## 2026-12-22 (sambungan 33) — Togol bahasa dan tema tunjuk kedua-dua pilihan

- Butang atas jadi suis: EN | BM dan matahari | bulan, pilihan semasa diisi. Default kekal English + tema cerah. Versi 16.

## 2026-12-22 (sambungan 32) — Reka semula gambar snapshot

- Gambar kongsi kini muat SEMUA keputusan (1 kad utama + sehingga 6 baris, gantikan had hero + 4). Latar navy, gelang peratus, warna hijau/koral ikut arah. Versi 15.
- Diuji di pelayar PC: mod gaji (2 dan 7 keputusan), isi rumah, mencari kerja, graduan, bekerja sendiri. Belum di telefon sebenar.

## 2026-12-22 (sambungan 31) — Dua perbandingan baru dalam Where do I stand

- Mod gaji: (1) gaji tahun dulu vs harga (jadual `an_me_price_index`: CPI bulanan terkini / purata tahun tu, nasional), (2) orang seumur dalam sektor sama (pilih Sektor + umur). Versi 14.
- Gambar kongsi muat hero + 4 kad sahaja: ikut susunan kad, jadi sijil/industri boleh tercicir bila semua diisi.
- Banding ikut etnik sengaja tak dimasukkan dalam halaman peribadi.

## 2026-12-22 (sambungan 30) — Gaji formal ikut sektor dan umur

- Halaman Gaji terperinci: kad pilih umur (bar 5 sektor) + jadual penuh. Jadual `an_formal_sector_age`, semakan A32 (jumlah sel = jumlah pekerja formal). Versi 13.
- Had: 5 sektor luas sahaja (bukan industri terperinci), tiada median untuk "unclassified" (~6%), perbezaan umur bukan laluan kerjaya.

## 2026-12-22 (sambungan 29) — Audit penuh; 4 perkara "perlu baiki" dah dibaiki

- Dibaiki dan diuji tempatan (versi 12): lompatan bila tukar bahasa/tema, start_url manifest, tajuk Gaji sebut "since 2015", had dalam README.

- Lulus: build segar dari DOSM (data tapak sama), angka utama dikira semula sepadan, 19 halaman EN/BM/gelap pada 375px tanpa ralat/limpahan, audit CI, sejarah git bersih.
- Perlu baiki: (1) tukar bahasa/tema di `/pay#c3` melompat balik ke kad; (2) `manifest` start_url masih `/#/overview`; (3) tajuk Gaji "2.4% setahun" tak sebut sejak 2015; (4) README kata takrif guna tenaga tidak penuh belum disahkan, dah sepadan dengan katalog OpenDOSM.
- Terbuka: data.js ~450KB dimampatkan; BM tiada URL sendiri; service worker belum disahkan di telefon; cron belum diperhatikan.
- Liputan semakan kod: analyses.py sebahagian, views/app/charts/build_data tidak dibaca baris demi baris.

## 2026-12-22 (sambungan 28) — Live di labourmarket.brodynhq.com

- Domain sah di Vercel (CNAME di Cloudflare, DNS only). Dipush `c08e730` + `724882a`; audit CI lulus (CI guna `python -I`, jadi audit muat `make_pages.py` ikut path). Alamat lama 308 ke domain baru; 19 alamat/sitemap/robots 200, URL salah 404.
- Belum disahkan: service worker (pasang sebagai app) di domain baru. Pelayar terbina gagal daftar ("unknown error fetching the script"), di localhost berjaya; semua fail shell 200. Uji di telefon sebenar.
- Tinggal: pengguna hantar `https://labourmarket.brodynhq.com/sitemap.xml` di Search Console (property brodynhq.com).

## 2026-12-22 (sambungan 27) — Domain: labourmarket.brodynhq.com

- Pengguna pilih `labourmarket.brodynhq.com` (DNS brodynhq.com di Cloudflare; property Search Console brodynhq.com dah ada). Alamat dalam tag, sitemap, robots, README ditukar; `vercel.json` redirect `malaysia-labour-market.vercel.app` ke domain baru.
- JANGAN push sebelum domain ditambah di Vercel dan DNS resolve, kalau tak laman lama redirect ke alamat mati.

## 2026-12-22 (sambungan 26) — Fasa 3: alamat sebenar, sitemap, tag Dataset

- Alamat jadi `/pay`, `/jobs` (dulu `#/pay`); pautan lama `#/...` masih dibaca dan ditukar. Pautan carta: `/pay#c3`. `vercel.json`: `cleanUrls`.
- `analysis/make_pages.py` jana `site/<halaman>.html`, `sitemap.xml`, `robots.txt` daripada `index.html`. WAJIB jalankan semula lepas ubah `index.html` (termasuk naik versi) atau senarai halaman; audit "page files and sitemap" akan gagal kalau tak.
- `analysis/serve.py` = pratonton tempatan yang faham alamat bersih (launch.json guna ni). Tag JSON-LD Dataset di `/research`. Versi aplikasi 11.
- Diuji tempatan: 19 halaman, back/forward, pautan lama, buka terus. Belum: atas Vercel (cleanUrls), audit pelayar penuh (CI).
- Tinggal untuk pengguna: daftar di Google Search Console dan hantar sitemap.

## 2026-12-22 (sambungan 25) — Fasa 2: halaman "Untuk penyelidik" + pembetulan bug fasa 1

- BUG (live pada versi 8): buka halaman terus, "Use this chart" tak keluar sebab `use.js` dimuat selepas `views.js` melukis. Susunan skrip dibetulkan. Pengajaran: uji dengan muat terus, bukan hanya navigasi.
- Halaman `#/research`: cara petik (APA/BibTeX), takrif, kaveat, lesen, muat turun 152 jadual CSV, pautan 71 daripada 80 jadual sumber ke katalog OpenDOSM (9 tiada halaman, disemak 2026-12-22). Versi aplikasi 8 -> 9.
- Diuji: EN dan tajuk BM, emulasi fon. Belum: telefon sebenar, mod gelap.

- Susulan: CI audit gagal (sasaran sentuh pautan sumber 17px); dibesarkan ke 24px, versi 10. `audit.py --quick` pada PC ni tak sampai ke semakan ini, jadi tengok CI selepas push.

## 2026-12-22 (sambungan 24) — Penyelidik, fasa 1: "Guna carta ni"

- `site/use.js` baru: setiap kad carta/jadual (kecuali halaman peribadi) ada CSV, PNG (dengan tajuk, sumber, tarikh, pautan), salin data, petikan APA, BibTeX, pautan terus `#/halaman/cN`. Versi aplikasi 7 -> 8.
- CSV guna nilai mentah (`table._raw` dalam `altTable`); jadual susun dibaca dari paparan.
- Diuji dalam pelayar (EN): 116 kad, CSV dan PNG terhasil tanpa gagal. Belum diuji: BM, mod gelap, telefon sebenar.
- Had: pautan sumber ke katalog OpenDOSM sahaja, belum ikut jadual setiap carta. Nombor `cN` ikut susunan kad, jadi pautan lama boleh tersasar kalau susunan diubah.
- Belum: fasa 2 (halaman penyelidik), fasa 3 (URL sebenar, sitemap, tag Dataset).

## 2026-12-22 (sambungan 23) — Pratonton pautan dan pautan lapor ralat

- `site/og.png` (dijana `analysis/make_og.py`, tiada angka) + tag Open Graph dalam `site/index.html`.
- "Report a problem" di footer dan halaman About ke GitHub Issues. URL diletak dalam `<meta name="report-url">` sebab audit larang URL luar dalam JS. Versi aplikasi 6 -> 7.
- Diuji pada emulasi fon (EN). Belum diuji: pratonton sebenar di WhatsApp/Facebook (hanya boleh selepas push).

## 2026-12-22 (sambungan 22) — Semakan keselamatan, integriti dan kesihatan sebelum promosi

- Lulus: header laman, tiada fail dalaman terdedah, fail live sama dengan repo, tiada token/emel peribadi dalam sejarah, tiada innerHTML/eval, input pengguna tidak dihantar, 18 halaman EN/BM tanpa ralat, CI audit penuh lulus, bina semula daripada DOSM sama tepat (0 gagal, 23 amaran).
- Belum dibuat: tag Open Graph; secret scanning/push protection dan branch protection di GitHub; pautan lapor ralat.
- Belum disahkan: service worker (gagal daftar dalam pelayar ujian terbina, perlu uji pada telefon); kemas kini berjadual belum pernah jalan ikut cron; DataModel dalam .pbix tidak dapat diimbas.

## Indeks arkib

- Entri 2026-12-22 sambungan 21 dan ke bawah: `docs/PROGRESS-ARCHIVE.md`.
