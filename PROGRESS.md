# Progress Log

## Status semasa (kemas kini 2026-12-28)

- **Live:** https://labourmarket.brodynhq.com (Vercel; alamat vercel.app lama redirect ke sini). Repo GitHub PUBLIC. Versi laman **49** (tujuh halaman panjang berkumpulan, alamat BM `/ms/...`).
- Laporan web BM/EN, cerah/gelap, PWA, setiap halaman ada alamat sendiri. "Where do I stand?" ada 5 mod, gambar kongsi muat semua keputusan.
- Data: lfs_month sampai **Oct 2026**, CPI sampai Nov 2026; 104 semakan (0 gagal, 26 amaran). Audit CI lulus pada commit terakhir kod.
- Lesen data CC BY 4.0 (`productivity_annual_p14` belum disahkan). Fail Power BI lama di `archive/powerbi-v1/`.

## Keputusan tetap

- Istilah BM: "real" = **benar** (istilah DOSM, bukan "sebenar"); "after prices" = **selepas inflasi**.
- Semua dataset `formal_wages*` hanya pekerja WARGANEGARA (katalog OpenDOSM, disemak 2026-12-22): label gaji formal mesti sebut "Malaysian citizens" / "warganegara".
- Default English + tema cerah; pengguna pilih BM sendiri (laman ingat pilihan).
- Halaman peribadi TIDAK banding ikut etnik; tiada ramalan gaji.
- Gambar kongsi tak tulis jumlah yang ditaip pengguna.
- Alamat `labourmarket.brodynhq.com`; jenama pembuat BRODYN sahaja.
- Kerja draf post Threads jangan direkod dalam mana-mana fail.

## Isu terbuka

| Isu | Status / tindakan |
|---|---|
| Laman dalam Google | Belum disahkan. Carian ujian 28 Dis 2026 (bukan Google) tidak menemui subdomain ini. Search Console: `sitemap.xml` dihantar 22 Dis 2026, dibaca 26 Dis dengan 19 halaman (sebelum alamat `/ms`); kini 36. User perlu hantar semula selepas versi 45 live, kemudian semak laporan Pages |
| Kemas kini berjadual | Disahkan jalan: larian `schedule` 24-27 Dis 2026 semua lulus, tapi sekitar 08:46-09:10 UTC, bukan 02:17 (punca belum disiasat) |
| Laluan commit bot dengan data DOSM baharu | Diuji 28 Dis 2026 (`b429d1d`, PPI dan MEI). Larian gagal jika kita push ke analysis/, data/ atau site/ semasa ia berjalan: jalankan semula |
| Telefon sebenar: gambar kongsi (versi 21+ teks muat penuh?), butang kongsi, pasang PWA/service worker; pembaca skrin; cetak | Belum diuji (`docs/manual-test.md`) |
| Produktiviti (dinyahflasi GDP) vs gaji (CPI) tak setara sepenuhnya | Kaveat kekal |
| D07-D09: siri bulanan lebih tinggi daripada suku tahun/tahunan | Punca hampir pasti (A35): fail tahunan guna asas penduduk baharu dari 2020, bulanan/suku tahun dari 2024. Belum disahkan DOSM; jangan campur frekuensi |
| D13, D14, D16, D17: ketakpadanan kecil/lama | Direkod dalam `data/checks.csv` |
| `productivity_state`: pekerja dikira ikut tempat kerja atau tempat tinggal? | Belum disahkan dengan DOSM; nota ada di halaman Sector productivity |
| W03/A35: asas penduduk bertukar 2020 (tahunan) dan 2024 (bulanan/suku tahun), BUKAN 2025 | Data menunjukkan 2024; halaman katalog `lfs_month` DOSM kata 2025. Ditanya dalam mesej DOSM |
| Semakan kod penuh (views/app/charts/build_data baris demi baris) | Separa |
| `.pbix` DataModel belum diimbas; salinan sandaran lama di luar repo | Perlu keputusan user |
| Semakan BM oleh penutur asli (teks dikemas versi 19; maklum balas pengguna masih masuk); `docs/design-principles.md` lapuk; `docs/dosm-message.md` (3 soalan; versi 5 soalan mengandungi soalan gaji benar yang SALAH) belum dihantar oleh user | Terbuka |
| Nama industri pada gambar kongsi BM masih nama rasmi Inggeris DOSM | Kekal buat masa ni |

## Log Round (terbaru atas)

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
- (Selesai dalam versi 48) Nama industri masih English di halaman BM Di mana kedudukan saya, Gaji mengikut kumpulan, Purata lawan median dan Produktiviti sektor. Kamus `msic` ada `desc_bm`, tetapi subsektor produktiviti perlu disemak berasingan.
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

## 2026-12-22 (sambungan 21) — Poster kongsi: setiap kotak faham sendiri

- Aduan user: orang luar tak faham ("unemployed, against 3.0%" tanpa nama tempat, "you", baris jawapan terpotong, kotak kosong).
- Setiap kotak ada tajuk + ayat lengkap suara "saya" (`_viz.post`), jawapan dibalut 2 baris, 1-2 kotak sokongan jadi baris penuh dengan bar perbandingan (amaun yang ditaip tidak dicetak). Versi aplikasi 5 -> 6.
- Diuji: poster lima mod dijana dalam pelayar (EN). Poster BM selepas perubahan ini belum dilihat.

## 2026-12-22 (sambungan 20) — Kongsi keputusan sebagai gambar (gaya Wrapped)

- Permintaan user: ganti "Save as PDF" dengan "Share your result" sebagai gambar cantik untuk media sosial.
- Slaid ringkasan kini papar poster 9:16 (1080x1920, canvas dalam pelayar), butang Share (Web Share, fallback simpan) dan Save picture. Butang PDF pada slaid dibuang (butang cetak di atas masih ada). Versi aplikasi 4 -> 5.
- Privasi: jumlah RM yang ditaip tidak ditulis pada gambar (peratus perbandingan masih ada). Negeri/umur/sijil/industri ditulis.
- Diuji pada emulasi fon (EN dan BM). Belum diuji: helaian share pada telefon sebenar (iOS/Android), butang simpan.

## 2026-12-22 (sambungan 19) — Kad keputusan lebih personal

- Aduan user: sesetengah kad sekadar papar data. Punca tambahan: ayat penerangan tersembunyi dalam "Notes".
- Setiap kad kini ada ayat nampak (`_you`, `.sl-you`) yang baca angka balik pada jawapan pengguna: tahap seterusnya dalam RM, beza sebulan/setahun, "1 daripada N". Semua dikira dari data; bukan nasihat. Versi aplikasi 3 -> 4.
- Diuji pada emulasi fon untuk 5 mod (EN); BM belum dilihat dalam pelayar. Semakan statik audit lulus; audit pelayar/PDF masih gagal pada mesin ni (isu sedia ada).

## 2026-12-22 (sambungan 18) — Overview: kotak "Read this first" bercantum dengan kotak atas

- Punca: kad `details.limits` diletak terus selepas grid carta, jarak 0. Peraturan `.grid + .card` ditambah dalam `site/style.css`. Versi aplikasi 2 -> 3.
- Diuji dalam pelayar: jarak 24px pada lebar tablet (846px).

## 2026-12-22 (sambungan 17) — "Di mana kedudukan saya?": buang auto-scroll pada fon

- Aduan user: baru isi gaji, halaman dah scroll ke bawah; nak isi kotak pilihan kena scroll naik semula.
- Ditukar: tiada lagi scroll automatik. Butang "Show my result / Tunjukkan keputusan saya" di hujung borang (fon sahaja, muncul bila dah ada keputusan); pengguna tekan bila selesai isi. Versi aplikasi 1 -> 2.
- Diuji: emulasi fon 375px dalam pelayar. Belum diuji: telefon sebenar.
- `audit.py --quick`: semakan statik lulus, tapi audit pelayar dan cetak PDF gagal pada mesin ni ("page did not finish"), sama juga tanpa perubahan ini. Punca belum disiasat.

## 2026-12-22 (sambungan 16) — Audit terjemahan Bahasa Melayu

- Sebab: user tegur BM macam Google Translate ("Perisikan" = intelligence, "Tempat orang bekerja"). Semak 1014 pasangan EN/BM dan banding dengan wording rasmi DOSM (Laporan Tenaga Buruh Apr 2025, Sorotan Pasaran Buruh ST1 2026, halaman OpenDOSM kemiskinan/ketaksamaan).
- Ditukar (ikut DOSM): Tinjauan -> Survei, establisymen -> pertubuhan, TRU/SRU -> guna tenaga tidak penuh berkaitan masa/kemahiran, "Pekerja sendiri" -> Bekerja sendiri, Hardcore -> Tegar, Ketaksamaan -> Ketidaksamarataan, output setiap pekerja -> produktiviti setiap pekerja, kilang -> pembuatan, Pampasan pekerja, Imbangan perdagangan.
- Pilihan penulis (tiada sumber disemak): Perisikan -> Analisis (tajuk), nyahflasi -> dilaraskan mengikut harga, sepersepuluh -> desil, "Tempat orang bekerja" -> Pekerjaan mengikut sektor. Dicatat dalam `docs/glossary-ms.md`.
- Dikekalkan: "Median" (DOSM laporan buruh guna), "Kaveat" (DOSM guna), nama langkah "Install app / Add to Home screen" (nama UI pelayar).
- Audit penuh CLEAN; semua halaman BM disemak teks tiada istilah lama. EN tidak berubah. Belum disemak oleh penutur asli / pegawai DOSM; sebahagian istilah (desil, imbangan) bergantung pada pengetahuan am, bukan carian.

## 2026-12-22 (sambungan 15) — Nota pasang PWA, menu More jelas, slaid telefon padat

- Nota pasang: kad "Install it on your phone" di halaman About (langkah Android, iPhone, komputer) dan butang "Install now" bila pelayar Chromium menawarkan `beforeinstallprompt`; pautan "Install as an app" di footer. Sebelum ini tiada nota langsung.
- Menu More: tajuk kategori kini label senyap dengan garis (bukan butang), halaman ialah jubin berbingkai dengan anak panah. Rujukan: NN/g (pautan menu mesti jelas berbeza daripada latar; objek klik perlu petunjuk klik) dan Baymard (tajuk statik melanggar jangkaan, tapi kita memilih label senyap kerana tajuk memang tidak ada halaman sendiri). Hasil carian tidak merujuk artikel NN/g khusus, jadi ini penilaian.
- Where do I stand pada telefon: slaid dipadatkan (nombor 3.25rem, waffle di sisi nombor pada >=24rem, pautan Full chart/Notes sebaris), bar Back/Next melekat di atas tab bar dengan Next berisi warna, skrol automatik ke keputusan bila keputusan pertama muncul, dan slaid baharu dibawa ke atas bila ditekan Next. Rujukan: Salt (bar butang tetap di bawah), Visa (kedudukan Back/Next boleh dijangka), Oracle (butang lebih baik daripada swipe). Tiada sumber untuk kedominanan butang; itu penilaian.
- Pada <26rem kaunter "1 of 4" disembunyikan secara visual (dibaca skrin pembaca); bar kemajuan menunjukkan kedudukan.
- Audit penuh CLEAN. Dilihat pada 390 px sahaja; belum diuji pada telefon sebenar atau mod gelap.

## 2026-12-22 (sambungan 14) — Menu More berkumpulan, KPI atas carta, donut tengah, kontras kad

- Lembaran "More" (telefon) kini berkumpulan seperti sidebar (Start, Work and pay, Cost of living, Places, Economy and people, Data).
- Tile angka kini sentiasa di atas carta hero pada semua lebar (sebelum ini hanya >=80rem), dua sebaris pada telefon; nilai tile dikecilkan pada <60rem supaya tidak melimpah.
- Donut dan legendanya ditengahkan.
- Kontras kad mod cerah: latar halaman `#f1f2f4` ke `#e4e7ec`, kad ada garis 1px (`--color-edge`) dan bayang lembut (`--shadow-card`); mod gelap dan cetak tanpa bayang. Rujukan: WCAG 1.4.11 (sempadan komponen bukan interaktif tidak diwajibkan 3:1, dan sempadan yang bukan satu-satunya petunjuk tidak diukur); nisbah 3:1 antara kad putih dan latar tidak dicapai dan tidak diwajibkan, jadi ini penilaian reka bentuk. Audit penuh CLEAN.
- Dilihat pada 390 dan 1920 px (cerah). Mod gelap dengan kad baharu belum dilihat.

## 2026-12-22 (sambungan 13) — Default EN + cerah, skrin pertama baharu, header besar, tab bar telefon

- Default: bahasa Inggeris dan tema cerah sehingga pelawat pilih (disimpan seperti dulu). Auto-pilih BM/gelap ikut peranti dibuang.
- Skrin pertama Overview: tajuk kini menerangkan laman ("Malaysia's jobs, pay and prices, in official numbers") + satu ayat sumber/tarikh, kemudian CTA, kemudian empat tile (pengangguran, bekerja, gaji median, harga pengguna), kemudian carta. Sebelum ini tajuk ialah satu statistik ("Unemployment is 3.0%") yang tidak menerangkan laman. Rujukan online: panduan dashboard (headline KPI dahulu, peraturan lima saat, perbandingan lebih berguna daripada nombor kosong); tiada sumber khusus untuk portal statistik awam, jadi pilihan ini penilaian, bukan bukti.
- Header: nama jenama `--text-xl` tebal 600, subtajuk `--text-sm`.
- Telefon: butang "Menu" menurun diganti bar tab bawah (Overview, Compare, Jobs, Pay, More). "More" buka senarai penuh halaman sebagai lembaran di atas bar. Rujukan: NN/g (navigasi tersembunyi kurang ditemui daripada yang kelihatan; label teks lebih baik daripada ikon sahaja), Smashing (maksimum lima tab). Tiada kajian NN/g yang membandingkan terus bar bawah lawan hamburger, jadi ini juga penilaian. Butang cetak header disembunyikan pada telefon.
- Audit penuh CLEAN. Belum diuji pada telefon sebenar; dilihat pada 390 dan 1920 px sahaja.

## 2026-12-22 (sambungan 12) — Nama dibuang dari sejarah, repo dijadikan public

- Atas arahan user: nama pengarang komit ditukar kepada `brodyn-dev` (semua 82 komit) dengan `git filter-branch`; pokok fail kekal sama (hash tree sama sebelum dan selepas). Sandaran cermin sebelum tulis semula disimpan di luar repo (folder sementara sesi). Push `--force-with-lease` terhadap SHA lama yang dijangka. SHA lama masih mungkin boleh dicapai di GitHub seketika melalui SHA langsung sehingga GitHub membersihkannya.
- Audit: `must_stay_private_repo` ditukar kepada False kerana repo kini public.
- URL: pilihan `labour-market-my` (belum ditukar di Vercel; perlu dibuat dalam papan pemuka, jangan simpan token dalam sesi).

## 2026-12-22 (sambungan 11) — Butang PDF ikon, footer baharu, PWA, imbasan sebelum public

- Butang `Save PDF` di header kini ikon pencetak (aria-label dan title kekal). Footer disusun semula: tiga lajur (jenama, Teroka, Data) dan satu baris penafian, dalam bekas 80rem di tengah.
- PWA: `manifest.webmanifest`, ikon PNG (dilukis `analysis/make_icons.py`, perlu PyMuPDF, output di-commit), `sw.js` (rangkaian dahulu, cache hanya untuk luar talian; `data*.js` dan `checks.js` TIDAK pernah di-cache, ikut peraturan projek), CSP tambah `manifest-src` dan `worker-src`, `?v=1` pada aset (audit minta serasi dengan `VERSION` dalam sw.js). Luar talian: shell terbuka tetapi paparan angka memberi mesej "tidak dapat dimuatkan". Belum diuji pada telefon sebenar (pemasangan Android/iOS).
- Imbasan sebelum public: 209 fail dijejak, 81 komit, satu pengarang. Tiada emel peribadi, laluan mesin, token atau fail .env dalam fail dan sejarah (corak gmail/hafiz/C:\Users/ghp_/github_pat/password dicari). Fail Power BI: metadata pptx hanya "Power BI" (lastModifiedBy "Brian Butler" ialah lalai templat), PDF "PDFium", tiada laluan/emel dalam bahagian pbix yang tidak termampat; model data pbix termampat jadi tidak dapat dibaca penuh. Tangkapan skrin dilihat: tiada maklumat peribadi. **Satu perkara:** nama sebenar pemilik ada sebagai nama pengarang komit (emel noreply sahaja).
- Audit penuh CLEAN.

## 2026-12-22 (sambungan 10) — Halaman About and method (kepercayaan dan akauntabiliti)

- User: pelawat perlu nampak untuk apa laman ini, sumber, kekinian, pembuat, kaedah dan saluran hubungan. Halaman baharu `#/about` (kumpulan Data): tujuan, sumber DOSM, data terkini (dari `meta`, bukan ditaip), bilangan semakan, kaedah 4 langkah, perkara berhati-hati, pembuat (jenama BRODYN sahaja, keputusan user), lesen. Pautan di footer.
- Saluran hubungan: user pilih GitHub Issues, tetapi repo masih PRIVATE, jadi pautan tidak dipaparkan (`CONTACT_URL` kosong dalam views.js; baris hubungan disembunyikan, bukan pautan rosak). Perlu keputusan: jadikan repo public atau sediakan saluran lain.
- URL kekal vercel.app (keputusan user). Audit menangkap angka versi lesen dan pautan luar; lesen kini pemalar, sumber ditulis sebagai teks.

## 2026-12-22 (sambungan 9) — Wrapped #/me direka semula: nombor besar + visual, poster ringkasan

- User: slaid nampak bland, teks terlalu banyak. Kini setiap keputusan ada spesifikasi visual (`card._viz`): `rank` (nombor besar + waffle 100 petak), `vs` (nombor besar +/-% atau kadar + dua bar tebal, carta baharu `LM.versus`), `keep` (nombor besar + carta sedia ada). Teks penuh, nota dan carta asal dilipat di bawah "Notes"/"Full chart". `card()` kini menyimpan `_parts` (title, desc, body, note).
- Slaid ringkasan = poster: pil jawapan, tile nombor besar (tile pertama sangat besar dengan meter), satu baris penafian, butang Save as PDF. PDF: halaman 1 ringkasan, lampiran penuh selepas itu.
- Pelajaran: kelas `.chip` sudah dipakai pil mod (radio); kelas baharu langgar kelas lama (nama diubah `.ans`). Audit menangkap nombor ditaip dalam literal viewBox.
- Audit penuh CLEAN, sloplint dijalankan. Dilihat: mod Pay (cerah, 1920 px). Mod lain (household, seek, grad, self), telefon dan mod gelap slaid baharu belum dilihat.

## Indeks arkib

- Entri sebelum sambungan 9: `docs/PROGRESS-ARCHIVE.md`.
