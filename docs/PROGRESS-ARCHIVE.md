# Progress archive

Older log entries moved from PROGRESS.md.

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

## 2026-12-22 (sambungan 8) — Kotak pilihan #/me terbuka secara lalai

- User: orang tak tekan "Compare with more (optional)". Kini `details.more` dalam borang #/me sentiasa terbuka (tajuk "Add more to compare (optional)"), dan slaid ringkasan beri petunjuk bila hanya satu perbandingan. Audit penuh CLEAN. Dilihat pada telefon-lebar mod gelap sahaja; kesan pada kadar isian tidak boleh diukur (tiada analitik).

## 2026-12-22 (sambungan 7) — "Where do I stand?" gaya wrapped + ringkasan PDF

- Keputusan #/me kini kad cerita: satu keputusan setiap slaid (ayat utama besar), butang Back/Next, bar kemajuan, anak panah kiri/kanan, dan slaid terakhir "Your snapshot" (latar gelap, ayat utama, jawapan anda, ringkasan setiap kad, butang Save as PDF). Dikira dalam pelayar; tiada apa dihantar (jawapan tidak masuk URL/storan).
- PDF #/me: halaman 1 = ringkasan, halaman seterusnya = semua slaid (carta, jadual data, nota) sebagai lampiran. Diuji dengan CDP (Edge headless, isi borang kemudian printToPDF): 4 halaman.
- Audit penuh CLEAN, sloplint 0 FAIL. Diuji visual mod cerah mod Pay sahaja; mod household/seek/grad/self hanya audit. Telefon belum dilihat. Ringkasan belum ada carta, hanya teks (cadangan: tambah penanda kedudukan).

## 2026-12-22 (sambungan 6) — Butang "Save PDF" pada semua halaman + reka letak cetak

- Permintaan user: gaya "wrapped" (Spotify/Strava) untuk #/me + PDF simpan sendiri; PDF/cetak untuk semua halaman macam laporan rujukan. Dipilih user: kad cerita langkah demi langkah; PDF #/me = ringkasan 1 halaman + lampiran sumber; **PDF semua halaman dahulu**.
- Dibuat: butang "Save PDF / Simpan PDF" dalam topbar (window.print). Cetak: sentiasa tema cerah, satu lajur, tile angka satu baris di atas, nota (`details.more`) dan jadual data pendek (<=24 baris) dibuka automatik; jadual jujukan panjang kekal tertutup; jadual >200 baris dipotong kepada 100 baris pertama dengan nota "jadual penuh di laman web". Audit penuh CLEAN (34 PDF).
- Pelajaran: `overflow-wrap: anywhere` pada td/th memecahkan lajur pertama jadual (satu huruf setiap baris); jangan guna.
- **Belum:** wrapped #/me dan PDF ringkasan #/me; header cetak pelayar (tarikh/tajuk) masih keluar kecuali pengguna matikan dalam dialog cetak; halaman cetak ada ruang kosong kerana kad tidak dipecah.

## 2026-12-22 (sambungan 5) — Ketengahkan "Where do I stand?" (#/me)

- Pita CTA dipindah ke atas Overview (bawah tajuk, sebelum tile dan carta); pautan sidebar #/me diberi latar tint dan garis halus. Audit penuh CLEAN, sloplint 0 FAIL. Dilihat pada Overview cerah sahaja.
- **Idea belum dibuat:** pita kecil di hujung setiap halaman kandungan; cadangan "cuba ini" dalam carian Ctrl+K; ukur klik (tiada analitik, jadi tidak boleh).

## 2026-12-22 (sambungan 4) — Heatmap warna lebih jelas

- Ramp warna heatmap dan peta petak diperkuat (kelegapan 0.1 hingga 1.0 berbanding 0.1 hingga 0.5). Sel paling kuat guna isian padu dan teks bertukar warna (token `--color-on-series`) supaya kontras kekal; julat kelegapan 0.6 hingga 0.85 sengaja dilangkau. Audit penuh CLEAN; dilihat pada Prices, cerah dan gelap. Peta petak (States, Households) tidak dilihat semula.

## 2026-12-22 (sambungan 3) — Kad lebih lebar (user: jangan 3 petak sebaris di PC)

- Grid kad: maksimum 2 sebaris pada skrin lebar (sebelum ini 3); kad ganjil terakhir penuh lebar. Tile angka utama kini satu baris di atas, carta utama penuh lebar di bawah (bukan tile kecil di tepi). Audit penuh CLEAN, sloplint 0 FAIL. Hanya Jobs disemak secara visual.

## 2026-12-22 (sambungan 2) — Workforce, Sectors, Mean vs median, Constituencies

- Workforce: kawasan bertindan untuk tanggungan setiap 100 pekerja. Sectors: scatter KDNK lawan pekerjaan negeri. Mean vs median: dumbbell median/min mengikut negeri dan pekerjaan. Constituencies: scatter pengangguran kawasan parlimen awal lawan terkini. Audit penuh CLEAN.
- **Wages (Pay detail) tidak diubah** (halaman jadual/garis terperinci). Semakan visual hanya pada Mean vs median; selebihnya hanya audit automatik. Telefon dan mod gelap belum disemak menyeluruh.

## 2026-12-22 (sambungan) — Prices, Households, Economy, Exports disusun semula

- Prices: heatmap negeri x kategori COICOP (nama kategori dipendekkan kepada perkataan pertama). Households: peta petak untuk kemiskinan dan Gini negeri, scatter pendapatan lawan kemiskinan negeri, lajur untuk pendapatan mengikut persentil. Economy: sparkline pada tile. Exports: scatter eksport lawan pekerjaan kilang (tanpa 2020-21). Audit penuh CLEAN.
- **Masih belum:** Workforce, Sectors, Mean vs median, Constituencies, Wages. Telefon dan mod gelap halaman baharu belum disemak menyeluruh.

## 2026-12-22 — Bab analis data: lebih banyak jenis visual, susun atur PC lebih luas

**Rujukan online (amalan analis profesional):** tentukan soalan dulu; semakan kualiti data; boleh diulang (versi); dokumentasi; storytelling. Susun atur dashboard: KPI di atas, trend, pecahan, jadual terperinci di bawah; guna lebar penuh; 3-7 KPI. Pilih carta ikut soalan: bar = kategori, garis = masa, donut hanya untuk beberapa bahagian, scatter = dua pemboleh ubah, heatmap = grid dua hala. (Sumber dalam mesej sesi; tiada sumber ditemui untuk small multiples/slope/sparkline, jadi tidak diklaim.)

- `site/charts.js` baharu: lajur, donut, bar bertindan 100%, scatter + garis trend, heatmap, dumbbell, kawasan bertindan, sparkline, waffle, peta petak negeri (skematik, bukan peta sempadan).
- Susun atur PC: grid 6 lajur (3 kad sebaris ≥100rem), h1 dan lede bersebelahan, tiada kad yatim; bar dan dumbbell letak label di kiri pada carta lebar (baris lebih rapat).
- Teks: penerangan kad = satu ayat; selebihnya dan nota panjang dilipat di bawah "Notes"; lede halaman = ayat pertama.
- Halaman disusun semula: Jobs, Pay, Overview, States, Districts (2 scatter), People (kawasan umur). Audit penuh CLEAN (136 render); sloplint 0 FAIL.
- Audit: svg hiasan `aria-hidden` (sparkline) dikecualikan daripada syarat jadual data.

**Belum dibuat:** Prices (heatmap negeri x kategori), Households, Economy, Exports, Workforce, Sectors, MeanMedian, Constituencies, Wages masih garis/bar lama. Susun atur telefon belum disemak semula. Dark mode halaman baharu belum dilihat. Tiada ujian pembaca skrin.

## 2026-12-21 — Merah mode gelap dilembutkan (user: menyakitkan mata)

- Rujukan online: Material Design dark theme (warna tepu bergetar di atas latar gelap, guna nada lebih lembut/cerah) dan Smashing Magazine (kelabu gelap bukan hitam tulen, elak warna terlalu tepu). Perubahan token gelap sahaja: latar arang `#0f1115` (bukan `#00030c`), teks putih lembut `#ececf0`, aksen ros dinyahtepu `#e8808c`, kotak berisi bata `#b23a4e` (5.8:1 dengan putih), CTA/footer wain gelap `#4d1a26` (bukan crimson pekat). Siri carta dilembutkan sama.
- Bukti kesan mata: sumber menyatakan manfaat dark mode untuk mata belum terbukti; alasan di sini ialah getaran warna tepu dan bayang teks, bukan dakwaan kesihatan. Audit penuh dan lint dijalankan; belum diuji di CI Linux.

## 2026-12-21 — Mode gelap ditukar ke palet FORMA (Behance), gantikan Pragma

- User tak suka palet Pragma; rujukan baharu: "FORMA | Creative Studio Website Design" (Behance). Hanya token gelap dalam `site/tokens.css` ditukar: hitam `#00030c`, panel `#0b0f1a`, teks putih, aksen crimson `#ff3b61` (teks/garisan), `--color-fill` `#e60034` + putih (kotak stat, butang ditekan), CTA/footer crimson pekat `#c8002f`. Siri carta: crimson, putih, ambar, teal, ungu muda, kelabu (hue tambahan sebab palet FORMA terlalu sempit untuk 6 siri). Crimson FORMA tulen `#ff0a3d` dengan teks putih hanya 3.9:1, jadi bentuk berisi guna `#e60034` (4.7:1).
- Huruf lebar Benzin berhuruf besar FORMA tidak ditiru (fon perlu muat turun, dan reka bentuk dah diluluskan). Audit penuh CLEAN, sloplint 0 FAIL. Belum diuji: CI Linux; semua halaman secara visual dalam gelap.

## 2026-12-21 — Mode gelap mengikut kajian kes Pragma (Behance)

- Hanya token gelap dalam `site/tokens.css` ditukar (mode terang dan reka bentuk tidak disentuh): satah ungu-tinta (`#0e0728`/`#160c3d`/`#1a0f47`), teks lavender, aksen ungu cerah `#9272f7` untuk teks/garisan, dan satu pasang token baharu `--color-fill`/`--color-on-fill` (ungu Pragma `#5b27e3` + putih) untuk kotak stat pertama dan butang ditekan. Siri carta: ungu, kuning (sun), hijau (mint), magenta, lavender, kelabu-ungu. Mod terang: fill = aksen lama, jadi tiada perubahan. Cetak kekal kertas terang.
- Tiada fon, aset, logo atau teks Pragma digunakan; hanya idea palet. Audit penuh CLEAN, sloplint 0 FAIL. Belum diuji: CI Linux, kontras dikira dengan audit sedia ada sahaja (bukan semakan 3:1 untuk sempadan input), gradien Pragma sengaja tidak dibawa.

## 2026-12-21 — 15 halaman kandungan disusun semula (hero + tajuk dua-ton)

- `page()` dalam `views.js` kini menyusun semula secara automatik halaman yang ada baris angka utama (`.kpis`) dan grid kad: kad pertama jadi hero (carta besar) bersebelahan kotak stat (`.stat`, label atas, angka besar bawah, kotak pertama berwarna aksen); kad selebihnya dalam grid; kad terakhir dilebarkan bila bilangan ganjil. Empat stat = blok 2x2 (satu lajur di telefon).
- Tajuk h1 ialah ayat tindakan dua-ton yang ditulis daripada data (a gelap, b kelabu), semua nombor dari `v()`/`LM.val`: Pekerjaan, Gaji, Gaji terperinci, Gaji min lawan median, Parlimen, Harga, Daerah, Produktiviti sektor, Ekonomi, Eksport, Penduduk dan tenaga buruh, Penduduk dan isi rumah, Isi rumah dan kemiskinan. Negeri dan Kualiti data kekal tajuk biasa (tiada angka utama); halaman "Di mana kedudukan saya?" tidak disentuh.
- Audit penuh CLEAN, sloplint 0 FAIL. Belum disahkan di CI Linux. Belum dibuat (fasa analis data nanti): lebih banyak jenis visualisasi (kini hampir semua carta garisan dan bar), pembahagi seksyen, Details/akordion.

## 2026-12-21 — Identiti visual dari rujukan Behance (Galea)

- User beri satu kajian kes Behance (tapak tenaga angin "Galea" oleh Felipe Tardiolli) sebagai rujukan warna, tema, huruf, saiz, layout, hero, kad. Arahan: tiru bahasa visualnya untuk bina identiti sendiri. Aset TIDAK diguna: tiada logo, foto, teks atau nama Galea; hanya bahasa visual (palet, jenis huruf, bentuk, irama).
- Diambil: palet slate-biru (Midnight Navy 16202D, Deep Slate 30496E, Silver Mist, kelabu sejuk), Helvetica (tindanan "Helvetica Neue", Helvetica, Arial; tiada muat turun), tajuk besar berat sederhana dengan separuh kedua kelabu (`.dim`), kad putih sudut 20px tanpa sempadan, blok gelap sudut 24px, butang pil dengan bulatan anak panah (CSS sahaja), pil sidebar penuh gelap bagi halaman semasa, label kurungan `[ Kumpulan ]` (hiasan CSS), kotak stat bernombor besar, kotak stat pertama berisi warna aksen, footer navy dengan sudut atas bulat.
- Dikekalkan dari laporan rujukan: shell (bar atas melekit, sidebar 17rem), palet Ctrl+K, ikon.
- Perubahan teknikal: tajuk CTA ialah `div role=heading` (audit mahu satu saiz h2); `.foot` ada tema gelap sendiri; token cetak ditambah (`--color-deep`).
- Sloplint 0 FAIL (3 WARN: aksen ~5.5% skrin, ukuran footer, butang berisi), audit penuh CLEAN. Belum disahkan di Linux CI. Belum dibuat: marquee, akordion [01], kad foto (tiada foto), 16 halaman kandungan belum disusun semula, hero bergambar.
- Had jujur: Galea ialah tapak pemasaran bergambar; projek ini aplikasi data. Hanya bahasa visual boleh dipindahkan, bukan struktur halaman.

## 2026-12-21 — Ikon sidebar dan palet Ctrl+K (corak laporan rujukan)

- Ikon: `LM.icon(name)` dalam `app.js`, 24px, garis sahaja, path ditulis sendiri (tiada font/library/imej); satu ikon setiap halaman dalam sidebar. Menu telefon (dropdown) tiada ikon.
- Palet: `site/palette.js`. Ctrl+K / Cmd+K / "/" buka dialog (combobox + listbox, fokus kekal dalam input, anak panah, Enter, Esc, fokus dikembalikan, `aria-live` bilangan keputusan). Item: semua halaman (dengan kata carian tambahan, cth "salary" -> Pay) + tindakan tema, bahasa, cetak. Tiada data dicari, tiada apa disimpan atau diletak di alamat. Butang "Search / Ctrl K" di bar atas (ikon sahaja di telefon).
- Audit: `paletteScenario` (butang, buka dengan Ctrl+K, fokus, ≥15 pilihan, mesej tiada padanan, Enter buka halaman, alamat tak berubah, Esc tutup + fokus kembali) pada semua lebar dan kedua-dua bahasa. Audit penuh CLEAN, sloplint 0 FAIL.
- Belum: uji pembaca skrin sebenar dan telefon sebenar untuk palet; carian dalam data (negeri/daerah) belum ada; togol "Details" laporan rujukan belum diambil.

## 2026-12-21 — Padan laporan rujukan pada huruf, saiz, bentuk, layout, kedudukan

- User jelaskan: "refer laporan rujukan" bermaksud TIPOGRAFI, SAIZ, BENTUK, LAYOUT, KEDUDUKAN, bukan warna/tema. Warna dan tema akan datang dari contoh Behance yang user beri nanti (jangan putuskan sendiri). Pengajaran: tanya/ukur apa yang dimaksudkan dengan "rujuk" sebelum tukar apa-apa; jangan tafsir sebagai tema.
- Dipadankan dari `laporan rujukan/site/styles.css`: skala huruf (1.125 / 1.266 / 1.424 / 1.802rem, h1 clamp 1.5-2rem berat 600), badan 16px, label 14px, topbar melekit 3.5rem + sidebar 17rem melekit di bawahnya, pautan sidebar 36px/14px/sudut 6px, main padding 24, jurang panel 24, panel padding 24 sudut 12 sempadan 1px, stat 11.5rem padding 16 nilai 1.802rem, jadual head biasa (tidak melekit), butang 36px.
- Dibuang: tanda jenama segi empat (laporan rujukan tiada), penanda sidebar, kepala jadual melekit.
- Audit: sasaran pautan sidebar diturunkan 44 -> 36px (selaras laporan rujukan; WCAG 2.2 AA minimum 24px). Menu telefon kekal 44px.
- Warna masih sementara (kelabu neutral + biru lama) sehingga contoh Behance diterima.
- Sloplint 0 FAIL, audit penuh CLEAN. Belum disahkan di Linux CI. Belum diambil dari laporan rujukan: ikon sidebar, Ctrl+K, togol Details.

## 2026-12-21 — Tema Almanac ditukar ke rupa laporan rujukan

- User: tema Almanac (kertas slate, serif, segi empat) "buruk, tak macam laporan rujukan". Betul: user minta rujukan laporan rujukan, dan aku pilih tema Hallmark yang dideal, bukan rupa laporan rujukan. Pengajaran: bila user sebut projek rujukan, tema = rupa projek itu (stamp `theme: custom`), bukan deal rawak.
- Token ditukar (`site/tokens.css`): latar kelabu neutral `#f3f3f3`, panel putih, sempadan 1px, sudut 12px (kawalan 6px), fon sistem semua, satu biru `#0b5c8a`, siri warna Okabe-Ito, gelap = onyx. Struktur Hallmark (shell, sidebar, lebar 100rem) kekal. Warna jenama laporan rujukan (raspberi/lime) TIDAK disalin.
- Sloplint 0 FAIL, audit penuh CLEAN. Belum disahkan di Linux CI.

## 2026-12-21 — Reka bentuk fasa 3: Hallmark redesign (tema Almanac)

- User marah kerana aku menolak guna skill `hallmark` dengan alasan peraturan dalam penerangan skill itu sendiri ("jangan pakai pada reka bentuk sedia ada kecuali user sebut namanya"); itu bukan peraturan user. Pengajaran: jangan pegang syarat dalam penerangan skill lebih ketat daripada niat jelas user; laporan rujukan dibina dengan skill itu.
- Dijalankan `hallmark redesign` full, skop app screen: pra-semak (`sloplint --before`: 8 FAIL, 22 REFLEX), tema Almanac (dilihat gambarnya dan dibaca fail temanya), scaffold `tokens.css` + `base.css`, `style.css` ditulis semula dengan cap Hallmark dan token ruang/warna sahaja. Browser untuk render: `CHROME_PATH` ke Edge.
- Hasil: kertas slate + helaian cetak pucat, satu magenta, garis dua berat, sudut segi empat, angka mono, prosa serif. Eyebrow dan huruf besar berjarak dibuang (lantai skill melarangnya; aku sendiri baru menambahnya meniru laporan rujukan). CTA di halaman depan kini `div` dengan pautan butang sebenar. Kepala jadual melekit hanya pada jadual boleh isih. `<meta description>` ditambah.
- Pengesahan: sloplint 0 FAIL, 0 REFLEX (satu WARN F4, satu waiver 72 pada rekod), `--kept` lulus (pautan, cangkuk skrip), audit penuh CLEAN, dilihat dalam pelayar (cerah, gelap).
- **Fon tidak disertakan:** tema menamakan Hanken Grotesk, Newsreader, IBM Plex Mono; CSP melarang CDN dan memuat turun fail fon perlu kelulusan user. Tapak guna fon sistem (Segoe UI, Georgia, Consolas) sehingga fon ditempatkan sendiri (kemudian `NOTICE.md`).
- **Belum:** 16 halaman kandungan tidak disusun semula (hanya sistem, shell dan halaman depan); belum diuji di Linux CI; ulasan "finish review" Hallmark dalam konteks segar tidak dijalankan; tiada ujian pelawat sebenar. `.hallmark/` dan `site/.hallmark/` diabaikan git.

## 2026-12-21 — Reka bentuk fasa 2: rujuk projek laporan rujukan (app shell)

- User tegur lagi: "kau tak pernah rujuk projek ni" (tunjuk laporan rujukan). Betul: skill menamakan laporan rujukan sebagai penanda aras tetapi aku hanya membaca teks skill, tidak membuka kod laporan rujukan (`PROJECT/laporan rujukan/site/styles.css`). Kini dibaca dan corak diambil (bukan data/jenama klien): app shell, dataran kelabu + panel putih, eyebrow, hero + tile. Dicatat dalam `docs/design-principles.md`.
- **Dibuat:** sidebar berkumpulan pada skrin >=60rem (`#side`, 6 kumpulan, medan `g` pada setiap route, `LM.groups`), menu lungsur kekal pada skrin sempit; latar kelabu neutral (#f3f3f3) dengan panel putih; eyebrow (kumpulan halaman) di atas tajuk; carta utama dan tiga tile statistik pada Ringkasan dalam panel.
- **Audit:** semakan menu disesuaikan (skrin lebar: semak sidebar, 17 pautan, 44px, satu halaman semasa); corak senarai halaman dalam audit dikemas kini untuk medan `g`. Audit penuh CLEAN (136 render).
- laporan rujukan dibina dengan skill `hallmark` (tajuk fail CSS menyatakannya). Aku tidak panggil skill itu kerana ia dilarang pada reka bentuk sedia ada kecuali user menyebutnya; `/hallmark redesign` ialah pilihan jika user mahu.
- **Belum:** 16 halaman kandungan masih susun atur kad lama; tiada palet pencarian (Ctrl K), toggle sembunyi, drill-down "+ Details", ikon, token ruang/jenis; belum diuji di Linux CI atau dengan pelawat sebenar.

## 2026-12-21 — Reka bentuk fasa 1: halaman depan dan enjin carta

- User tegur reka bentuk (semua kad sama berat, tiada cerita, carta tak beranotasi, kad separuh kosong, "bunyi" label, halaman terbaik tersorok). Akui: kita bina fungsi dan audit dahulu, dan tidak rujuk amalan reka bentuk sebelum membina. Kini rujukan dicatat dalam `docs/design-principles.md` (sumber + apa yang diubah).
- **Halaman depan:** tajuk tindakan dikira dari data, satu carta utama (3px, ditanda puncak COVID, nilai terkini di hujung), tiga nombor besar tanpa kotak, blok "Di mana kedudukan anda?" ke `#/me`, dua carta sekunder, kaveat dilipat. Label status "belum diaudit" dialih ke hujung setiap halaman (masih ada, tidak lagi pil di atas).
- **Enjin carta (`LM.line`, semua halaman):** label terus di hujung garisan bila ruang cukup (legenda disembunyikan, label ditolak supaya tak bertindih), pilihan `notes` (titik beranotasi) dan `endValue`, grid lebih halus, tooltip dalam `<title>` ganti ayat arahan.
- Audit penuh CLEAN (jumpa dan baiki dua kegagalan saiz teks: lede dan nota di luar kad).
- CI Linux gagal selepas push 5680f72: label terus "Women" terpotong pada 320px (fon Linux lebih lebar daripada anggaran 7px/aksara). Anggaran dinaikkan kepada 8.5px/aksara + 26; label yang tak muat jatuh balik ke legenda. Pengajaran berulang: lulus audit di Windows tidak jamin lulus di Linux.
- **Belum:** 16 halaman lain masih reka bentuk kad lama (perlu tajuk tindakan, satu carta utama, anotasi); palet warna tidak disemak semula; tiada ujian dengan pelawat sebenar; rujukan Statistics Canada dipetik daripada hasil carian, belum dibaca penuh.

## 2026-12-21 — Peringkat 3 halaman `#/me`: Bekerja sendiri

- Data yang WUJUD sangat terhad: hanya `lfs_month_status` (status pekerjaan semua orang bekerja, nasional, bulanan sejak 2016). TIADA pendapatan pekerja sendiri (jadual gaji hanya pekerja bergaji), tiada pecahan negeri, umur atau industri. Jadi situasi ini jujur tentang apa yang tiada dan bukan "kedudukan" pendapatan.
- Wajib: bagaimana anda bekerja (pekerja sendiri / majikan / pekerja keluarga tanpa gaji). Tiga kad: seberapa lazim (purata 12 bulan, `an_me_status`, bar empat kumpulan), sepanjang tahun (purata tahunan penuh, `an_me_status_year`), dan "pendapatan ialah bahagian yang tiada" dengan pautan ke perbandingan pendapatan isi rumah (HIES meliputi semua sumber pendapatan).
- Semakan baharu A31 (kumpulan status dan bilangan = jumlah bekerja dalam 0.2 mata): lulus. Audit memandu kelima-lima situasi.
- **Had:** tiada data pendapatan atau kestabilan; pekerja sendiri kumpulan bercampur (peniaga, pekerja bebas, pemandu platform tidak dapat dibezakan); nasional sahaja. Belum diuji dengan orang sebenar.
- **Belum ada jalan:** orang di luar tenaga buruh (tiada kerja, tak mencari) masih tiada situasi sendiri; data tinjauan tenaga buruh sedia ada tidak memberi butiran mereka.

## 2026-12-21 — Ujian pengguna pertama `#/me`: tiada jalan untuk orang tanpa pendapatan

- User cuba dengan data sendiri: gaji dibiar kosong tidak keluar apa-apa berguna, dan tanya "kalau orang tu jobless?". Betul: kosong cuma paparan arahan, `0` keluar ralat. Kini kosong atau `0` (mod Gaji dan Isi rumah) menunjukkan pautan "Compare your job search instead" yang menukar ke situasi Mencari kerja; `0` juga dapat kad "No income to compare". Audit menyemak kedua-dua keadaan (pay kosong, pay 0).
- Pengajaran: ujian pengguna sebenar jumpa jalan buntu yang audit tidak fikir. Situasi "tiada kerja dan tak mencari" (luar tenaga buruh) masih tiada jalan sendiri (peringkat 3, data lemah).
- Belum diuji dengan orang lain selain user.

## 2026-12-21 — Statistik graduan: tiada dalam data terbuka, soalan 14 ditambah

- Diminta menambah statistik graduan DOSM ke halaman `#/me`. Semak katalog OpenDOSM (247 set data) dan folder `labour/`: TIADA jadual graduan; ia hanya terbit dalam laporan tahunan Graduates Statistics (PDF). Tiada kod diubah; angka dari akhbar tidak dimasukkan (peraturan: semua angka dikira dari data).
- `docs/dosm-questions.md` soalan 14 (draf, BELUM dihantar): jadual graduan sebagai CSV? boleh diguna semula di bawah CC BY 4.0? kebolehbandingan median 2024 vs 2025 (laporan akhbar tidak selaras; belum baca nota semakan laporan).
- **Seterusnya:** jika DOSM terbitkan jadual terbuka, tambah ke pipeline dan situasi Graduan.

## 2026-12-21 — Peringkat 2 halaman `#/me`: Mencari kerja dan Graduan

- **Mencari kerja** (wajib: tempoh mencari): kadar pencari kerja aktif yang mencari selama sama, lebih lama atau lebih singkat (jadual `an_me_duration`, purata 12 bulan terkini supaya sampel bulanan kecil tidak melonjak); pilihan: umur (kad kadar pengangguran belia hanya untuk 15-24, kerana hanya itu ada mengikut umur), negeri (kadar suku tahun, `an_me_state_unemp`), daerah (kadar tahunan, `an_household_district`). Sempadan tempoh DISAHKAN daripada katalog OpenDOSM: kurang 3 bulan, 3 hingga 6, 6 hingga 12, lebih 12; penganggur tidak aktif (tunggu keputusan, sakit, percaya tiada kerja) dikecualikan dan dinyatakan.
- **Graduan atau pelajar** (wajib: sijil tertinggi): gaji median ikut sijil (Tinjauan Gaji dan Upah 2025) berbanding median semua pekerja (insight `me.survey.median`), gaji awal kerjaya ikut kumpulan umur (formal), bekerja di bawah kelayakan ikut umur (kurang guna kemahiran: definisi DOSM disahkan: berpendidikan tinggi dalam pekerjaan separuh mahir atau berkemahiran rendah; penyebut ~5.6 juta tersirat sepadan), dan pengangguran negeri/belia. Untuk SPM/STPM kad itu dinyatakan sebagai tentang graduan, bukan sijil mereka.
- **Semakan baharu A30:** empat kumpulan tempoh = penganggur aktif dalam 1% setiap bulan (12 bulan terkini): lulus (beza 0.0%). Audit kini memandu keempat-empat situasi (isi borang, jumlah kad, susun atur, kontras, privasi). Pilihan situasi disusun dua lajur supaya jawapan kelihatan pada skrin telefon.
- **Pepijat audit sendiri dibaiki:** semakan "input bocor ke alamat" memadankan digit dalam `?query` rawak audit dan boleh gagal secara kebetulan; kini bandingkan query dengan nilai asal.
- **Had:** BELUM diuji dengan orang sebenar; tiada data kekosongan jawatan atau tempoh pengambilan; tiada pengangguran graduan sendiri, bidang pengajian atau gaji permulaan (statistik graduan DOSM ialah keluaran berasingan, belum dimasukkan); kadar pengangguran mengikut umur hanya belia; kadar daerah tahunan dan daripada sampel lebih kecil; belum diuji pada Linux GitHub sebelum push (kegagalan lalu ialah ukuran teks).
- **Seterusnya (belum diminta):** statistik graduan DOSM (jika jadual terbuka ada), peringkat 3 (kerja sendiri, luar tenaga buruh: data lemah), URL sebenar untuk SEO, halaman depan.

## 2026-12-21 — Arah baharu: halaman "Di mana kedudukan saya?" (`#/me`)

- **Keputusan arah (user):** projek tidak patut mengulang dashboard DOSM sendiri (OpenDOSM ada dashboard pasaran buruh, MyLabourHub ada jadual interaktif, peta, platform analitik dan pembantu AI; dilancarkan Mei 2025). Kelebihan kita: silang data, semakan jujur, jejak sumber, dan kini **perbandingan peribadi**: pelawat taip sedikit maklumat dan lihat kedudukannya berbanding data DOSM. Pelawat sasaran masih belum ditetapkan (portfolio lawan rujukan awam); hasil carian: pengguna DOSM ialah penyelidik, ahli ekonomi, penggubal dasar, wartawan; tiada data lawatan sebenar.
- **Prinsip reka bentuk (dipersetujui):** tanya hanya apa yang DOSM boleh dibandingkan (jadi TIADA soalan status perkahwinan atau ibu tunggal, TIADA saiz isi rumah: tiada data untuk banding); jawapan dahulu selepas SATU nombor, soalan tambahan pilihan dan setiap satu menambah satu kad (perbandingan DOSM berasingan, tiada jadual gabungan negeri x umur x pendidikan); skrin pendek pada telefon; cermin bukan penilai (tiada nasihat "patut tukar kerja"); kad "apa yang tidak dapat dinyatakan" sentiasa ada.
- **Dibina (peringkat 1):** situasi **Gaji** dan **Isi rumah**. Gaji: kedudukan nasional (jalur `formal_wages_band` + dekil `formal_wages_percentile`, interpolasi linear, anggaran ditanda dengan ralat dari data: 2.3 mata) + pilihan negeri (median formal), umur (median formal ikut umur), sijil, industri (median Tinjauan Gaji dan Upah 2025). Isi rumah: persentil nasional (`hies_malaysia_percentile`), negeri (`hies_state_percentile`) + statistik negeri, daerah (`an_household_district`). Jadual baharu: `an_me_wage_knots`, `an_me_state_wage`, `an_me_hh_percentile`; insight `me.*`; semakan **A28** (jalur dan dekil sepadan dalam 2.5 mata, kumulatif tidak menurun) dan **A29** (persentil isi rumah lengkap dan tertib).
- **Privasi:** semua kiraan dalam pelayar; jawapan hanya dalam memori (kekal bila tukar bahasa, hilang bila tinggalkan halaman); TIDAK dalam URL atau localStorage (hanya bahasa dan tema). Audit kini MEMANDU halaman ini (gaji, input tak sah, isi rumah, dua bahasa, empat lebar, kontras terang) dan gagal jika input bocor ke alamat atau storan.
- **Pepijat dijumpai semasa bina:** senarai daerah rosak (`replaceChildren` tidak meratakan array); label carta bar "RM 3,000" menggagalkan audit jadual data (nilai mesti nombor); `hint` 14px menggagalkan audit saiz teks (guna kelas `note`).
- **Pembetulan selepas CI (Linux):** audit GitHub gagal sekali (label tanda pada jalur isi rumah bertindih pada lebar 320, fon Linux lebih lebar daripada Windows; lulus di tempatan). Label tanda kini ditinggalkan bila akan bersentuhan (anggaran 8px/huruf, jarak 10px); jadual data masih ada semua nilai. Pengajaran: lulus di Windows tidak menjamin lulus di Linux untuk ukuran teks.
- **Had dan belum diuji:** BELUM diuji dengan orang sebenar (cadangan: 5 orang bukan penganalisis); pekerja formal sahaja, gaji kasar; gaji formal (Jun 2026), tinjauan gaji (2025) dan HIES (2024) berbeza tarikh (dinyatakan pada setiap kad); umur hanya wakil pengalaman; "negeri" bagi gaji formal ialah negeri pendaftaran majikan; kumpulan kecil tidak ditapis lagi (semua kumpulan industri/sijil besar); pencapaian carian (SEO) TIDAK diselesaikan (hash router, belum ada URL sebenar); halaman ini belum jadi halaman depan.
- **Seterusnya (belum diminta):** peringkat 2 (mencari kerja: `lfs_month_duration`, `lfs_month_youth`; graduan: `wages_certificate`, `lfs_qtr_sru_age`), peringkat 3 (kerja sendiri, luar tenaga buruh: data lemah), URL sebenar untuk SEO, memutuskan halaman depan.

## 2026-12-21 — Uji konflik rebase dalam workflow bot (dan tambah pengawal)

- Simulasi dalam klon sementara + remote bare, menjalankan blok `run:` sebenar langkah "Commit changes" (diekstrak dari yml). Bot mengubah `data/checks.csv` dan `site/data.js`; seorang "manusia" push ke `main` semasa bot berjalan. **Sebelum pengawal:** (1) ubah `docs/` sahaja: rebase bersih, push berjaya (betul); (2) ubah baris lain dalam `site/data.js`: auto-gabung dan push; (3) ubah baris sama `data/checks.csv`: konflik sebenar, job gagal dengan exit 1, remote tidak disentuh (betul); (4) ubah `analysis/build_data.py`: rebase bersih dan data lama DITOLAK ke atas kod baharu tanpa audit. **Itu jurang sebenar:** data dibina dan diaudit dengan kod lama; audit.yml tidak dicetuskan oleh push GITHUB_TOKEN, jadi ketakpadanan baru kelihatan pada push seterusnya (audit "rebuild reproducible" akan gagal) atau esok.
- **Pembetulan** (`update-data.yml`): selepas commit, `git fetch origin main`; jika `git diff --name-only HEAD~1 origin/main -- analysis data site` tidak kosong, job gagal dengan mesej jelas dan TIDAK push (jalankan semula workflow). Perubahan lain (docs, workflow) masih di-rebase dan di-push. Diuji semula dengan 5 senario: tiada perubahan (push), docs sahaja (push), `site/` (henti), `data/` (henti), `analysis/` (henti); remote tidak berubah bila henti.
- **Had:** diuji dengan git tempatan, bukan pada runner GitHub sebenar (`ubuntu-latest`, `GITHUB_TOKEN`, branch protection); repo kecil bukan repo sebenar. Bila henti, data terbina hilang bersama runner dan hari berikutnya (02:17 UTC) atau manual dispatch membina semula; kegagalan hanya kelihatan sebagai job merah + e-mel GitHub. Tidak diuji: perlumbaan tepat antara `fetch` dan `push` (ruang kecil; `git push` ditolak jika remote bergerak, jadi tidak menimpa).

## 2026-12-21 — Soalan kaedah anggaran kawasan kecil ditambah ke draf DOSM

- `docs/dosm-questions.md`: soalan baharu **13** (daerah, parlimen, DUN: tiada ralat piawai, selang keyakinan, saiz sampel atau penanda model; kaedah tidak didokumenkan). Disertakan ukuran kita (korelasi 0.92; 0.61 lawan 0.51 mata) ditanda sebagai pengiraan sendiri dan hipotesis "mungkin dimodelkan atau dilicinkan" ditanda sebagai hipotesis. Soalan 1 hingga 12 tidak berubah nombor. Draf masih **tidak dihantar**. Angka dalam soalan ditaip tangan: semak semula dengan `data/derived/insights.csv` sebelum hantar (disemak hari ini: sepadan).

## 2026-12-21 — Teks "kawasan kecil bergelora" disemak dan dibetulkan

- Halaman Daerah menyatakan "kawasan kecil bergelora" (hingar) tanpa bukti. Diuji: perubahan mutlak kadar pengangguran antara dua tahun berturutan, ikut saiz tenaga buruh (yang lebih kecil antara dua tahun), baris Kedah yang disalin 2021-22 dikecualikan. Jadual baharu `an_area_stability`, insight `geo.stability.*`.
- **Hasil:** daerah (2018-2024) terkecil purata 0.61 mata/tahun berbanding terbesar 0.51 (korelasi tahun ke tahun 0.93 lawan 0.88), parlimen 0.72 lawan 0.64 (hanya 25 langkah untuk kumpulan terkecil), DUN 0.63 lawan 0.74 (arah songsang, hanya 29 langkah untuk kumpulan terbesar). Jurang kecil dan tidak konsisten merentas peringkat: data TIDAK membuktikan kawasan kecil lebih bergelora. Had 20k kekal sebagai langkah berjaga-jaga; ayat lede Daerah (BM/EN) dan kad "tertinggi" kini ikut nombor dari data. Komen `MIN_LF_K` dikemas kini.
- **Had:** kestabilan tahun ke tahun tidak sama dengan ketepatan (anggaran kawasan kecil yang dimodelkan atau dilicin akan nampak stabil walaupun tersasar); kaedah anggaran kawasan kecil tidak didokumenkan dalam fail (boleh ditambah sebagai soalan DOSM).

## 2026-12-21 — Dapatan Kedah ditambah ke draf soalan DOSM

- `docs/dosm-questions.md`: soalan baharu **4** (keutamaan sederhana): baris `lfs_parlimen` dan `lfs_dun` yang sama di Kedah (2021 dan 2022; 14 daripada 15 parlimen, 24 daripada 36 DUN; Langkawi sahaja berbeza), dan jumlah kawasan yang tidak sepadan jumlah negeri pada 2021 dan 2022 tetapi sepadan pada 2023 (A25 hingga A27). Soalan lama 4 hingga 11 dinomborkan semula 5 hingga 12 (nombor dalam entri PROGRESS "Draf soalan untuk DOSM" ikut susunan lama). Subjek mesej dikemas kini. Angka disemak semula terhadap `data/raw/` (Kedah 14/15, 24/36, nilai berulang). Draf masih **tidak dihantar**.

## 2026-12-21 — Halaman Parlimen dan DUN

- Halaman baharu `#/constituencies` (16 halaman kini): 4 KPI, 6 kad carta (taburan kadar pengangguran bagi parlimen dan DUN, perbezaan dalam setiap negeri, perubahan sejak 2021 naik dan turun, kestabilan mengikut saiz), jadual jurang dalam negeri, dan jadual penuh **222 kawasan parlimen** dan **600 kawasan DUN** (boleh isih). Analisis `constituencies` dalam `analyses.py` (jadual `an_con_parlimen`, `an_con_dun`, `an_con_u_bands`, `an_con_state_spread`, `an_con_size_bands`; insight `con.*`). Kawasan di bawah 20k tenaga buruh disenaraikan tetapi tidak disusun (had pilihan analis, sama dengan halaman Daerah).
- **Dapatan data (semua tidak berpunca dari kod kita; punca TIDAK disahkan):**
  - **A27:** di Kedah, 14 daripada 15 kawasan parlimen mempunyai angka SAMA (tenaga buruh, bekerja, menganggur, luar tenaga buruh) pada 2021 (48.6k) dan 14 pada 2022 (28.2k); 24 daripada 36 DUN Kedah sama pada kedua-dua tahun. Kelihatan disalin, bukan dianggar. Baris ditanda dan ditinggalkan daripada trend; 2023 tiada.
  - **A25:** jumlah kawasan parlimen tidak sepadan jumlah negeri pada 2021 (12 daripada 16 negeri lebih 2% beza, terburuk Sabah +26%) dan 2022 (Kedah -52%), tetapi 2023 sepadan dalam 0.02% untuk semua negeri. Kerana itu paras dan susunan hanya guna 2023.
  - **A26:** jumlah DUN dalam kawasan parlimen: 2023 hanya 2 daripada 209 kawasan beza lebih 5% (Kemaman -27%, Gua Musang +18%); 2021 (18) dan 2022 (14) lebih banyak.
- **Hasil:** kadar median kawasan parlimen 3.2% (2023), tertinggi P.187 Kinabatangan 9.8%, terendah P.078 Cameron Highlands 0.7%; jurang dalam negeri terlebar di W.P. Kuala Lumpur (5.6 mata) dan tersempit di Melaka (0.9); median kadar turun 0.9 mata sejak 2021 (90% kawasan lebih rendah), selaras dengan trend kebangsaan. Korelasi kadar 2021 ke 2023 sangat kuat (0.92; 0.89 untuk kawasan terkecil).
- **Hipotesis ditolak oleh data:** andaian "kawasan kecil lebih bergelora" (halaman Daerah) TIDAK disokong oleh sebaran atau kestabilan: kawasan kecil tidak lebih tidak stabil. Halaman ini tidak mendakwa hingar; ia menyatakan kaedah angka kawasan kecil tidak didokumenkan. Teks halaman Daerah tentang "kawasan kecil bergelora" belum disemak semula (cadangan: semak).
- **Had:** hanya kadar dan paras LFS (tiada gaji atau pendapatan pada peringkat ini); DUN di 13 negeri sahaja; tiga tahun sahaja (2021 hingga 2023); jadual penuh panjang (600 baris) pada cetakan; belum di GitHub Actions. Soalan untuk DOSM belum ditambah ke `docs/dosm-questions.md` (baris disalin, jumlah tidak sepadan 2021-22).

## 2026-12-21 — PyMuPDF dalam CI

- **Sebab:** semakan "print to PDF" (28 hingga 30 PDF) hanya berjalan di komputer user; di CI ia dilangkau dengan nota kerana PyMuPDF tiada.
- **Perubahan:** `analysis/requirements-audit.txt` (`pymupdf==1.28.2`, dipin), langkah "Install audit dependency" dalam `audit.yml` (setiap push dan PR) dan `update-data.yml` (hanya bila ada data baharu, sebelum audit penuh). Binaan data kekal stdlib sahaja. README: arahan pasang pilihan.
- **Diuji sebelum diubah (sekali pakai, di luar repo):** roda untuk Linux x86_64 dan Python 3.12 wujud (`cp310-abi3`, 26 MB, tiada kebergantungan lain); venv bersih memasang dan `python -I -c "import pymupdf"` berjaya; audit penuh dijalankan dengan Python venv itu sahaja: CLEAN, print to PDF 30 PDF.
- **Lesen:** metadata PyMuPDF menyatakan dwi-lesen GNU AGPL 3.0 atau lesen komersial Artifex. Ia hanya alat audit (tidak disajikan, tidak dibundel, tidak dalam binaan data); dicatat dalam `NOTICE.md` dan bukan nasihat undang-undang. Jika user mahu mengelak AGPL, pilihan: buang semakan PDF daripada CI atau tukar kepada alat lain.
- **Belum diuji:** audit cetak di Linux (fon dan penghasilan PDF Chrome Linux berbeza daripada Edge Windows; ini kali pertama semakan itu berjalan di sana, jadi kegagalan baharu mungkin muncul dan akan kelihatan pada larian audit pertama selepas push).

## 2026-12-21 — Draf soalan untuk DOSM

- Fail baharu `docs/dosm-questions.md`: draf mesej dan 11 soalan berbukti, disusun ikut keutamaan. **Tinggi:** (1) paras LFS bulanan/suku tahun/tahunan tidak sepadan (D07-D09, A16), (2) bulan 2025-11 (pekerja 17,092.5k antara 16,717.0k dan 16,764.3k; juga 2024-01), (3) siri gaji sebenar bukan penyahflasi CPI biasa (A04). **Sederhana:** (4) baris `overall` jadual etnik berbeza daripada nasional (A24), (5) siri kemiskinan mutlak 2016 ke 2019, (6) asas banci, (7) unit `trade_headline` dan lesen/definisi `productivity_annual_p14`. **Rendah:** (8) jumlah negeri 1984-1990 (`lfs_state_sex`), (9) ketakpadanan kecil bulan terkini, (10) KDNK negeri (Putrajaya, 2022), (11) min di bawah median pada sebahagian kumpulan.
- Angka dibaca daripada `data/checks.csv` dan fail mentah (dipadankan semula untuk 2025-11, A24, kemiskinan dan nama jadual); hipotesis ditanda sebagai hipotesis. **TIDAK dihantar** kepada sesiapa; blok hubungan ialah pemegang tempat, saluran dan pengirim ditentukan user. Angka dalam fail ini ditaip tangan (dokumen, bukan laporan web) jadi perlu disemak semula sebelum hantar jika data dikemas kini.

## 2026-12-21 — Halaman Gaji min lawan median

- Halaman baharu `#/meanmedian` (15 halaman kini): 4 KPI, 7 kad (min dan median, nisbah min/median, jurang RM semasa dan harga tahun asas, mengikut pekerjaan, pendidikan, negeri, jantina) dan 2 jadual (63 kumpulan, angka tahunan). Analisis `mean_median` dalam `analyses.py` (jadual `an_mean_median_trend/_groups/_state/_sex`, insight `mm.*`, semakan A23 dan A24). Tinjauan isi rumah (`wages_*`) sahaja; data formal tiada min.
- **Dapatan:** min ialah 1.294 kali median pada 2025 dan 1.291 pada 2010 (hampir tiada perubahan), min dan median masing-masing tumbuh 4.6%/thn; tertinggi 2020 (1.423, median jatuh 15.0% lebih daripada min 8.4%). Jurang dalam RM berganda (436 kepada 863) ialah kesan paras gaji, bukan bentuk skala gaji; pada harga tetap RM 436 kepada RM 641. Nisbah tertinggi mengikut negeri: Kelantan 1.73, Perlis 1.69 (sampel kecil, dikaveatkan); terendah Putrajaya 1.12. Semua teks dikira dari data (audit angka ditaip lulus).
- **A23 (lulus):** baris `overall` dalam lapan jadual gaji kumpulan sama dengan angka nasional (128 perbandingan, toleransi RM 0.5) dan min melebihi median pada semua 63 kumpulan.
- **A24 (amaran baharu):** baris `overall` jadual etnik berbeza daripada nasional pada semua 16 tahun (median RM -342 hingga RM -116). Punca TIDAK disahkan (fail tidak mendokumenkan liputan). Kumpulan etnik hanya dibanding sesama sendiri. Ini soalan untuk DOSM.
- README: jadual halaman dikemas kini (sebelum ini ketinggalan Pay detail, Districts, Sector productivity, Households).
- **Had:** nisbah min/median bukan ukuran ketaksamaan penuh (tiada Gini atau persentil di sini); nisbah mengikut negeri dan kumpulan kecil berubah-ubah; kategori antara jadual bertindih (contoh Industri dan Sektor menunjukkan kumpulan yang sama dengan nama berbeza); tiada ujian signifikan statistik; belum di GitHub Actions.

## 2026-12-21 — Keluaran separa CPI: semakan R10

- **Masalah:** jika DOSM menerbitkan bulan baharu CPI untuk `cpi_2d` sahaja, `cost_of_living` (analyses.py) runtuh dengan `ValueError: max() iterable argument is empty`. Selamat (tiada komit) tetapi mesej tidak menerangkan sebab.
- **R10 (gagal, fail-fast sebelum analisis):** lima jadual CPI bulanan (`cpi_2d`, `_core`, `_lowincome`, `_state`, `_strata`) mesti berakhir pada bulan yang sama, dan bulan terkini setiap jadual mesti sama lengkap (bilangan baris) dengan bulan sebelumnya. Mesej gagal: "newest month 2026-12, but cpi_2d_core ends 2026-11, ..." atau "cpi_2d: 2026-12 has 13 rows, 2026-11 had 14", dan "the next scheduled run tries again".
- **Diuji (binaan terhadap DOSM palsu):** hanya jadual utama dapat bulan baharu: R10 gagal dengan diagnosis (bukan traceback); semua jadual dapat tetapi satu bahagian hilang dalam bulan baharu: R10 gagal; keluaran lengkap: lulus.
- **Kesan operasi:** keluaran separa menyebabkan kerja harian gagal (emel notifikasi GitHub jika dihidupkan) pada setiap larian sehingga DOSM melengkapkan keluaran; tiada komit dan laman kekal pada data lama. Itu disengajakan.
- **Had / belum diuji:** hanya keluarga CPI bulanan dijaga; keluarga lain (KDNK enam jadual, gaji, HIES) belum ada semakan keselarasan tarikh; tanpa jaminan runtuh lain dalam `analyses.py` tidak wujud untuk keluaran separa jadual lain; `cost_of_living` sendiri tidak diubah.

## 2026-12-21 — R08 diperluas: CPI, gaji dan KDNK

- **Siri yang dijaga (bulan/tempoh terkini sahaja), `SPIKE_SERIES` dalam `build_data.py`:**

| Siri | Ukuran | Had | Sejarah diukur (di luar COVID) |
|---|---|---|---|
| CPI semua barang, teras, berpendapatan rendah | perubahan bulan ke bulan | 1.0% | maksimum 0.63% sejak 2022 (1.27% pada 2015-2018, era cukai dan bahan api) |
| Gaji median sektor formal | tahun ke tahun | 15% | maksimum 9.4% |
| Pekerja sektor formal | tahun ke tahun | 8% | maksimum 3.9% |
| Gaji median dan min tahunan (Malaysia, kedua-dua jantina) | tahun ke tahun | 20% | maksimum 8.7% (2020: -15%) |
| KDNK benar disesuaikan musim | suku ke suku | 4.0% | maksimum 3.6% (2022), biasa sekitar 1.4% |

- **Kenapa tahun-ke-tahun untuk gaji formal:** median melonjak kira-kira 10% setiap Disember (corak bermusim), jadi bulan-ke-bulan akan menyekat setiap Disember.
- **Had lebih longgar daripada LFS** (ambang lebih tinggi berbanding sejarah) kerana siri ini kurang dikenali dan lebih bising; maksudnya ia menangkap kesilapan besar, bukan perubahan sederhana. Semua had ialah pertimbangan, bukan nilai rasmi.
- **D43 (amaran):** mengira tempoh lalu (sejak tempoh penentukuran setiap siri, di luar COVID) yang melepasi had yang sama; sekarang lulus (0 pelanggaran). Tempoh yang sudah diterima dalam `accepted_spikes.csv` tidak dikira semula, supaya penerimaan cukup sekali (versi pertama memerlukan penerimaan R08 dan kemudian R09/D43; dibetulkan selepas ujian).
- **Penerimaan:** `data/accepted_spikes.csv`, lajur `table` kini ialah id siri (nama jadual untuk LFS dan CPI; `formal_wages.median`, `formal_wages.employees`, `wages_state.median`, `wages_state.mean`, `gdp_qtr_real_sa`).
- **Diuji (binaan terhadap DOSM palsu):** CPI, KDNK dan gaji formal: nilai biasa lulus, lonjakan (CPI +2%, KDNK +6%, gaji +35%) dihentikan dengan siri dan nilai dalam mesej; lonjakan CPI diterima dengan sebab lulus.
- **Dapatan sampingan (belum dibaiki):** jika DOSM menerbitkan bulan baharu CPI untuk `cpi_2d` sahaja (keluaran separa), `cost_of_living` dalam `analyses.py` runtuh dengan `ValueError: max() iterable argument is empty`. Tidak berbahaya (kerja gagal, tiada komit) tetapi mesejnya traceback mentah, bukan diagnosis.
- **Had / belum diuji:** hanya satu siri utama bagi setiap kumpulan dijaga (CPI mengikut bahagian dan negeri, gaji mengikut sektor dan negeri, KDNK mengikut sektor, perdagangan, IPI dan HIES tidak); gaji tahunan dikemas kini setahun sekali jadi had 20% longgar; nilai KDNK "abs" disahkan sebagai tahap benar (bukan semula) hanya melalui nama; belum di GitHub Actions dengan data baharu.

## 2026-12-21 — Semakan R09: amaran data baharu menyekat komit

- **Masalah:** hanya `R*` menyekat komit; amaran `D*` baharu (contoh: jadual status tidak padan jadual bulanan selepas keluaran separa DOSM) diterbit senyap.
- **R09 (gagal):** mana-mana semakan yang berstatus `pass` dalam `data/checks.csv` terakhir yang dikomit dan kini `warn` menghentikan binaan, dengan id, tajuk dan butiran dicetak. Amaran yang sudah wujud tidak menyekat. Semakan baharu (id tiada dalam binaan lalu) tidak dikira, jadi menambah semakan dalam kod tidak menghalang pembangun.
- **Cara lulus:** baris `id,reason` dalam `data/accepted_warnings.csv` selepas semakan manual. Tanpa sebab = diabaikan.
- **Ditemui oleh ujian simulasi:** versi pertama R09 menulis butiran berbeza antara binaan pertama dan binaan semula data yang sama, jadi audit "rebuild reproducible" gagal pada larian pertama selepas penerimaan. Dibaiki: hasil R09 kini tidak bergantung pada status binaan lalu selain keputusan lulus/gagal (butiran menyenaraikan id diterima yang masih amaran). Disahkan: `checks.csv` stabil pada binaan berulang.
- **Diuji (simulasi bot, remote tempatan, blok workflow sebenar):** keluaran separa (D18 jadi amaran): dihentikan, tiada komit; diterima tanpa sebab: masih dihentikan; diterima dengan sebab: audit penuh CLEAN, komit bot dibuat. Mesej gagal kini mencetak semakan yang gagal (sebelum ini hanya kiraan).
- **Had / belum diuji:** semakan yang berkelip (pass, warn, pass, warn) akan menyekat setiap kali ia kembali jadi amaran; amaran yang sudah ada tidak dinilai semula walaupun bertambah teruk (contoh D05 lebih banyak perbandingan melebihi toleransi); belum di GitHub Actions dengan data baharu; semakan lonjakan jadual lain (CPI, gaji, KDNK) masih tiada.

## 2026-12-21 — Audit penuh dalam update-data.yml

- **Sebab:** komit bot yang ditolak dengan `GITHUB_TOKEN` tidak mencetus workflow `Audit` (peraturan GitHub, daripada dokumentasi), jadi data baharu tidak pernah melalui audit pelayar (layout, kontras, carta, cetak).
- **Perubahan (`update-data.yml`):** langkah "Static audit" diganti dengan "Detect changes" (output `changed`), "Full audit" (`python -I analysis/audit.py`, hanya jika ada perubahan; termasuk semua semakan statik) dan "Commit changes" (hanya jika ada perubahan). Audit gagal = tiada komit. Sebelum push: `git pull --rebase origin main` supaya `main` yang bergerak semasa kerja tidak lagi menggagalkan push.
- **Diuji (simulasi tempatan):** blok `run:` diekstrak terus daripada fail workflow sebenar (bukan ditaip semula) dan dijalankan dengan `bash -e`: bulan baharu, audit penuh (Edge tempatan, 112 render, 28 PDF) lalu komit dan push OK; `main` bergerak dengan komit tidak berkaitan, rebase berjaya, push OK; tiada fail terubah di luar `data/` dan `site/` selepas audit.
- **Had / belum diuji:** belum dijalankan di GitHub Actions sebenar (Chrome Linux; audit.yml sudah lulus di sana tetapi bukan dalam workflow ini); kes konflik rebase sebenar tidak dihasilkan (suntingan palsu digabung bersih, jadi data yang digabung tidak diaudit semula selepas rebase); PyMuPDF tiada dalam CI jadi semakan PDF dilangkau dengan nota; audit menambah beberapa minit setiap hari ada data baharu sahaja (hari tanpa perubahan dilangkau). Amaran `D*` baharu masih tidak menyekat komit; semakan lonjakan jadual lain belum ada.

## 2026-12-21 — Semakan lonjakan bulanan R08 (dan D42)

- **R08 (gagal, menyekat komit):** bulan terkini `lfs_month` dan `lfs_month_sa` dibanding bulan sebelumnya. Gagal jika pekerja atau tenaga buruh berubah >1.0% atau kadar pengangguran >0.5 mata. Ambang di `build_data.py` (`SPIKE_LEVEL_PCT`, `SPIKE_RATE_PP`), mesej gagal menyebut jadual, bulan dan sebab.
- **Kalibrasi (daripada data sebenar, bukan tekaan):** 2015 hingga kini di luar COVID, bulan biasa bergerak paling banyak 0.8% (pekerja) dan 0.2 mata (kadar). Sebelum 2015 data jauh lebih bising (2010-2014 ada pergerakan sehingga 4.6%), jadi tidak dipakai untuk ambang. Ini pertimbangan, bukan nilai rasmi DOSM; ubah di pemalar jika perlu.
- **Replay pada sejarah sebenar:** R08 akan menyekat 2020-04 (COVID), 2024-01, 2025-11, 2025-12. Maknanya empat daripada ~140 bulan; dalam amalan satu henti palsu setiap beberapa tahun, dengan kos satu baris untuk diluluskan.
- **Cara lulus (selepas semak manual keluaran DOSM):** tambah baris `table,date,reason` dalam `data/accepted_spikes.csv`. Baris tanpa sebab diabaikan (diuji). R08 kemudian lulus dan sebab dipaparkan dalam butiran semakan.
- **D42 (amaran):** senarai bulan dalam sejarah yang melepasi had yang sama, dan tandakan jika bulan tahun lalu untuk perbandingan tahun-ke-tahun terkini ialah salah satunya. Pada data sedia ada: 2024-01, 2025-11, 2025-12. Perbandingan tahunan Nov 2026 akan dibanding dengan 2025-11 yang melonjak (+2.2%).
- **Diuji (simulasi bot, remote tempatan):** bulan normal, komit bot dibuat; lonjakan seperti 2025-11 sebagai bulan terkini: dihentikan, tiada komit; pengangguran 10x: dihentikan; baris diterima tanpa sebab: masih dihentikan; baris diterima dengan sebab: lulus dan komit.
- **Belum diuji / had:** hanya `lfs_month` dan `lfs_month_sa` dijaga; jadual lain (CPI, gaji, KDNK) belum ada semakan lonjakan. R08 tidak menangkap kesilapan kecil di bawah ambang. Tiada larian GitHub Actions sebenar. Dapatan terbuka lain daripada ujian bot (audit penuh tidak dicetus komit bot, perlumbaan push, amaran D* tidak menyekat) masih belum dibaiki.

## 2026-12-21 — Laluan commit bot diuji dengan data DOSM simulasi

- **Kaedah:** klon terpencil + remote bare tempatan (repo/GitHub sebenar tidak disentuh), pelayan DOSM palsu tempatan (ETag/Last-Modified), kod muat turun sebenar `build_data.fetch` dijalankan dengan `BASE_URL` ditukar, dan tiga langkah `update-data.yml` ditiru dengan `bash -e`. Skrip di scratchpad, bukan dalam repo.
- **Hasil (sebelum pembaikan):**
  - Tiada data baharu (DOSM sebenar, baca sahaja): git bersih, tiada komit hingar (termasuk `sources.csv`, ETag/Last-Modified stabil).
  - Bulan baharu + semakan semula bulan lalu: bina OK, audit statik OK, komit oleh `github-actions[bot]` ditolak ke remote, laporan tunjuk bulan baharu. **Laluan komit berfungsi hujung ke hujung (dalam simulasi).**
  - Gagal dengan selamat (keluar 1, tiada komit): fail dipotong, lajur dinamakan semula, halaman HTML 200, fail kosong, 503 pada satu fail. **Tetapi empat daripadanya gagal sebagai traceback Python mentah (`KeyError`/`TypeError`)**, bukan diagnosis `R*`, kerana `main()` terus ke analisis selepas `R*` gagal dan `checks.csv` tidak ditulis.
- **Pembaikan (`analysis/build_data.py`):** sumber tanpa baris atau kosong ditolak sebagai ralat parse `R01`; semakan **R07** baharu (sumber kehilangan >10% baris atau tempoh terkini berbanding binaan lalu = gagal); gagal-cepat selepas `R*` dengan mesej jelas ("R02 Source schema changed: lfs_month", "R07 ... 203 -> 101 rows", "R01 Parse failed ... no data rows"). Diuji semula dengan senario yang sama; laluan berjaya masih jalan (76 semakan).
- **Dapatan yang BELUM dibaiki (keputusan perlu):**
  1. **Tiada semakan kemunasabahan.** Bulan palsu konsisten dalaman dengan pengangguran 23.3% lulus pembinaan (0 gagal). Komit hanya dielakkan secara kebetulan: audit statik gagal kerana insight `covid.u_rate.months_to_pre_covid` hilang dan `views.js` merujuknya. Perubahan palsu yang lebih kecil akan diterbit.
  2. **Data sebenar DOSM sudah ada lonjakan 2025-11** (pekerja 17,092.5 berbanding 16,717.0 bulan sebelum dan 16,764.3 selepas). Bila Nov 2026 diterbit, tajuk "berbanding setahun lalu" akan jadi -1.07% walaupun bulan itu sendiri biasa. Tiada semakan yang menandakan lonjakan bulanan.
  3. **Amaran baharu dikomit senyap:** hanya `R*` menyekat komit; `D*` (konsistensi antara jadual, contoh D18 jadual status vs bulanan) hanya amaran. Keluaran separa DOSM (satu jadual dikemas kini dahulu) akan diterbit dengan amaran yang hanya kelihatan di halaman Kualiti data.
  4. **Komit bot tidak mencetus workflow `Audit`** (peraturan GitHub: push dengan `GITHUB_TOKEN` tidak memulakan workflow lain; tidak diuji di sini, pengetahuan dokumentasi), jadi audit penuh (layout, kontras, cetak) tidak berjalan pada data baharu. Vercel dijangka tetap deploy (webhook push; tidak diuji).
  5. **Perlumbaan push:** jika `main` bergerak semasa kerja berjalan, `git push` ditolak, kerja gagal, data tidak diterbit sehingga larian hari berikutnya. Disahkan dalam simulasi. Penyelesaian: `git pull --rebase` sebelum push.
- **Belum diuji:** larian sebenar di GitHub Actions dengan data baharu sebenar (hanya simulasi tempatan, Python 3.14 bukan 3.12 runner), notifikasi emel bila kerja gagal, Vercel deploy daripada komit bot, `gh repo view` dalam langkah audit (di sini amaran "repo not checked").

## 2026-12-21 — Semakan carta bar dalam audit

- **Sebab:** pepijat paksi carta garis bertahan lama kerana audit tidak mengukur data lawan kawasan plot. Carta bar (`LM.bars`) tidak diperiksa langsung, jadi aku tidak boleh menganggapnya selamat.
- **Semakan baharu (`analysis/audit.py`, harness):** (1) bar tidak keluar dari carta, (2) bilangan bar = baris jadual data, (3) tanda bar (kelas `neg`) = tanda nilai, (4) panjang bar berkadar dengan nilai dalam jadual, **sedar-pembundaran** (toleransi dua kali separuh unit digit terakhir + 3% nilai; versi pertama tanpa ini memberi 32 positif palsu pada carta jurang bermusim kerana jadual membundarkan nilai), (5) garis paksi tidak melalui label, (6) tiada `NaN`/`undefined`/`Infinity` dalam lukisan (juga untuk carta garis).
- **Pepijat sebenar ditemui:** garis paksi sifar `LM.bars` dilukis sepanjang carta, jadi menembusi teks label bila ada nilai negatif (45 kes: Harga, Jeda eksport, Jurang bermusim dll.). Dibaiki: paksi dilukis sebagai segmen pendek pada baris bar sahaja.
- **Dibuktikan boleh gagal** dengan suntikan pepijat pada salinan sementara `app.js` (dipulihkan): bar negatif 20% pendek (ditangkap, x68), kelas `neg` terbalik (x1276), lebar `NaN` (x124).
- **Had:** semakan panjang bar bergantung pada nilai yang dipaparkan dalam jadual data, jadi pepijat yang konsisten dengan jadual tidak ditangkap; carta bar tidak disemak untuk label terpotong di kiri (label dipendekkan ikut lebar).

## 2026-12-21 — Halaman Penduduk dan tenaga buruh (`#/workforce`) dan pepijat paksi carta

- **Halaman baharu (14 kini):** 4 KPI, 4 kad + jadual tahunan. Dari mana pertumbuhan tenaga buruh datang (lelaki/wanita x lebih ramai penduduk/penyertaan lebih tinggi), indeks tenaga buruh vs penduduk umur bekerja vs pekerjaan, orang ditanggung setiap seratus pekerja (kanak-kanak, 65+, umur bekerja tidak bekerja), anggaran penduduk vs tinjauan (tahunan/suku tahun/bulanan).
- **Analisis baharu (`labour_supply`):** `an_lf_growth_by_sex` (kaedah titik tengah, jumlah tepat, tambah merentas jantina), `an_dependants_per_worker`, `an_labour_supply_index`; insight `lfgrowth.*` dan `dependants.*`. Semakan baharu **A22** (lelaki + wanita = jumlah dalam semua tahun; kesan penduduk + penyertaan = perubahan tepat). Dapatan: 69% pertumbuhan tenaga buruh 2010-2024 dari lebih ramai penduduk (kaedah log di halaman Penduduk: 67%; pecahan bergantung pada kaedah, dinyatakan di halaman); wanita menyumbang 43% pertambahan dan 70% bahagian penyertaan; tanggungan setiap seratus pekerja 140 kepada 107 (kanak-kanak turun, 65+ naik).
- **PEPIJAT DITEMUI (carta, sejak awal):** `niceTicks` dalam `LM.line` berhenti pada `hi + langkah/2`, jadi bila nilai maksimum lebih daripada separuh langkah di atas tick terakhir, paksi menjadi lebih rendah daripada data dan garis melepasi garis atas (terpotong oleh tepi SVG bila lebihan besar; disahkan pada carta nisbah penduduk dan carta eksport). Dibaiki: tick berterusan sehingga tick pertama >= maksimum. **Audit tidak pernah menangkapnya.** Semakan baharu "chart data outside the plot area" (kotak sempadan laluan garis lawan garis grid); pada kod lama ia menandakan 80 kes dalam mod pantas sahaja (2 lebar), termasuk carta kadar pengangguran Ringkasan. Tidak semua kes terpotong nampak; sebahagian hanya melepasi garis atas sedikit. Selepas baiki: CLEAN. Carta bar (`LM.bars`) tidak diperiksa oleh semakan ini.
- **Had:** angka tanggungan mengira orang, bukan keperluan atau pendapatan; bilangan pekerja dari tinjauan, penduduk dari anggaran (jurang A12 sehingga 1.4%); 2025 guna asas banci baharu (W03), tempoh pecahan berhenti 2024. Belum diuji pada peranti sebenar.

## 2026-12-21 — Halaman Eksport dan pekerjaan (`#/exports`)

- **Halaman baharu (13 kini):** 6 kad + jadual tahunan, 4 KPI. Eksport vs output kilang, vs pekerjaan kilang, laluan indeks tahunan, ujian jeda, eksport domestik vs eksport semula, eksport 12 bulan terkini. Semua teks dari data; kekuatan hubungan ("negligible/weak/moderate/strong") dipilih mengikut nilai.
- **Analisis baharu (`analysis/analyses.py`, bahagian C2):** `an_exports_annual`, `an_exports_mfg_path`, `an_exports_lag`; insight `trade.*` (CAGR, bahagian domestik, korelasi domestik, jeda terbaik, ujian kepekaan, ambang kebetulan). Semakan baharu **A21**: domestik + eksport semula = jumlah dan eksport - import = baki dalam semua 443 bulan; yoy yang dikira sepadan siri `growth_yoy` DOSM (beza maksimum 0.05 mata).
- **Dapatan yang perlu dibaca berhati-hati (dipaparkan dengan kaveat di halaman):**
  - Eksport vs output kilang kuat dan stabil (r 0.86; 0.92 tanpa tahun terkini).
  - Eksport vs pekerjaan kilang **bergantung pada tempoh**: r 0.01 termasuk tahun terkini, 0.32 hingga tahun sebelumnya. Lonjakan eksport tahun terkini (+38% dalam 12 bulan; sama dengan siri DOSM sendiri) bersama pekerjaan hampir mendatar menenggelamkan hubungan.
  - Jeda 4 suku tahun memberi r 0.57, tanda sama sebelum dan selepas COVID (0.48 dan 0.65). Tetapi jeda dipilih terbaik daripada 5, n kecil (26), korelasi output pada jeda sama negatif (-0.51, mungkin kitaran), dan ambang kebetulan kasar ~0.39. **Dilabel "petunjuk untuk diuji", bukan dapatan.**
- **Had:** eksport harga semasa lawan output harga malar (hingar harga); unit nilai dagangan diandaikan RM (tidak disahkan); tiada deflator eksport. Audit: 13 halaman, 104 render, 26 PDF cetak, CLEAN.
- **Belum:** tiada ujian formal kointegrasi/Granger (sengaja, sampel terlalu kecil); halaman masih "semakan automatik sahaja".

## 2026-12-21 — Cetak ke PDF diuji dan dibaiki

- **Diuji:** 12 halaman x 2 bahasa dicetak ke PDF (A4) dengan Edge tanpa kepala 159, dibaca dengan PyMuPDF. Susun atur cetak asal (ditulis tapi tak pernah diuji) bermasalah: halaman Daerah 9 halaman, 5 hingga 8 daripadanya kebanyakan kosong (carta dan kad satu per halaman dengan ruang kosong besar), tema gelap tercetak sebagai kad gelap dengan teks hitam (kontras rosak), halaman akhir hanya mengandungi baris jenama, jadual dalam kotak skrol terpotong, tiada nama laporan/status/nombor halaman.
- **Pembaikan (`site/style.css` blok `@media print`, `site/app.js`):** A4 dengan margin; cetak sentiasa tema cerah; grid dua lajur untuk kad, kad `wide` ambil lebar penuh; jadual dicetak penuh (tiada kotak skrol), baris tidak dipecah; KPI empat lajur. Footer pada setiap halaman melalui kotak margin `@page` (nama laporan, "bukan produk rasmi DOSM", belum diaudit, atribusi CC BY 4.0, tarikh cetak, "Halaman x / y"); stylesheet dijana dari skrip (constructed stylesheet, patuh CSP) supaya ikut bahasa. Percubaan pertama guna `position: fixed` gagal (tidak berulang pada semua halaman), ditukar kepada kotak margin.
- **Punca baris tajuk jadual tidak berulang:** `<button>` (tajuk boleh disusun) dalam `<th>` menghalang Edge mengulang `thead`. Disahkan dengan ujian minimum dan bisect; `th button { display: contents }` dalam cetak membetulkannya.
- **Hasil:** halaman Daerah 9 ke 6 halaman, Pay detail 12 ke 5, Harga 10 ke 4, Overview 4 ke 2. Semua 24 PDF: footer dan nombor halaman pada setiap halaman, tiada halaman kosong, tiada teks di luar margin, jadual 162 daerah lengkap (162/162 nama) dengan tajuk berulang.
- **Audit baharu `run_print`:** A4, tiada halaman hampir kosong, footer dan nombor halaman setiap halaman, tiada teks di luar margin, tajuk jadual daerah berulang. Dibuktikan boleh gagal (tanpa pembaikan butang: "tajuk jadual tidak berulang, ditemui pada 1"). Memerlukan PyMuPDF; **tiada dalam CI**, jadi di CI ia dilangkau dengan nota (hanya berjalan setempat). Menambah PyMuPDF ke CI ialah keputusan yang belum dibuat.
- **Belum diuji:** Chrome, Firefox, Safari dan pencetak sebenar (hanya Edge); ujian manual dikemas kini dalam `docs/manual-test.md` bahagian D. Beberapa label sumber (contoh kategori pekerjaan) kekal Bahasa Inggeris pada versi BM; itu data sumber, bukan isu cetak.

## 2026-12-21 — Menu navigasi diganti dengan butang "Menu"

- **Masalah (disahkan dengan ukuran):** dengan 12 halaman, menu 12 butang membungkus ke 5-6 baris pada telefon. Pengepala 357px (EN) dan 405px (BM) pada skrin 640px = 56-63% skrin. Pada tablet dan desktop pun 165-213px dan melekit (sticky), kerana butang bahasa/tema jatuh ke baris sendiri. Audit tidak pernah mengukur ketinggian pengepala, jadi tidak ditangkap.
- **Pembaikan:** menu kini butang "Menu" (disclosure: `aria-expanded`, `aria-controls`) pada SEMUA lebar; panel menyenaraikan 12 halaman (2 lajur pada telefon, 5 lajur pada desktop). Escape dan klik luar menutup; memilih halaman menutup panel dan fokus pergi ke tajuk halaman. Susunan DOM: jenama, Menu, nav, bahasa/tema, supaya Tab melalui pautan selepas butang. Pengepala kini 13% (320px) dan 8% (1280px).
- Harga: pada desktop kini perlu satu klik tambahan untuk menukar halaman (sebelum ini menu sentiasa kelihatan). Pilihan lain yang tidak diambil: menu gulung mendatar (item tersembunyi), kumpulan menu menu-turun (lebih kompleks).
- Audit baharu (`menuChecks`): pengepala tertutup <= 20% tinggi skrin, butang melapor `aria-expanded` betul, panel terbuka dalam skrin, 12 pautan, setiap pautan >= 44px, tepat satu halaman semasa, Escape menutup dan memulangkan fokus. Dibuktikan boleh gagal: pada tapak lama gagal ("menu hilang"), dan dengan ambang 5% gagal (13% > 5%). 96 render, CLEAN.
- Belum diuji: telefon sebenar dan pembaca skrin (langkah ditambah dalam `docs/manual-test.md` bahagian C2).

## 2026-12-21 — Halaman Isi rumah dan kemiskinan

- Halaman baharu `#/households` (10 kad, 4 KPI): perubahan pendapatan sebenar dan paras pendapatan mengikut persentil terpilih (10, 25, 50, 75, 90), Gini jangka panjang, kemiskinan sejak putus siri 2019, kemiskinan/pendapatan median/Gini mengikut negeri, nisbah pendapatan isi rumah lawan gaji individu, jadual negeri (termasuk perbelanjaan dan lebihan bulanan), jadual korelasi antara penunjuk negeri (Pearson dan Spearman, 16 negeri).
- Tiada jadual terbitan baharu. Carta kemiskinan hanya dari tahun pertama selepas putus siri (W06 dipaparkan); siri penuh kekal di halaman Penduduk dengan kaveat.
- Had dinyatakan pada kad: pendapatan ialah per isi rumah (bukan setara gaji), dinyahflasi dengan CPI kebangsaan (bukan harga setiap isi rumah), tahun tinjauan tidak sekata, korelasi 16 negeri mudah dipengaruhi satu negeri, "lebihan bulanan" = min pendapatan tolak min perbelanjaan (bukan simpanan). Kemiskinan relatif ialah ukuran DOSM dan tidak dihasilkan semula.
- Kenaikan terbesar pendapatan sebenar pada persentil 32 (+11.8%) dan terkecil pada persentil 95 (-0.6%), terhad kepada persentil 5-95 oleh analisis (mengelakkan hujung taburan).
- Audit 96 render, CLEAN.

## 2026-12-21 — Halaman Kos sara hidup dikembangkan (bukan halaman baharu)

- Halaman `#/prices` (menu "Harga", tajuk "Kos sara hidup") SUDAH wujud dengan 2 carta; saya kembangkan menjadi 9 kad dan 6 KPI, bukan buat halaman kedua bertajuk sama. Tambahan: inflasi keseluruhan lawan teras (bulanan), gaji formal sepersepuluh bawah lawan harga berpendapatan rendah, kategori naik paling pantas/perlahan (dipilih dari data, bukan ditetapkan), harga berpendapatan rendah lawan semua isi rumah ikut kategori, bandar lawan luar bandar, jadual negeri x kategori (16 negeri), jadual semua kategori.
- Tiada jadual terbitan baharu; semua guna jadual sedia ada. Indeks harga negeri tidak dibandingkan paras (hanya pertumbuhan).
- Kaveat dikekalkan: tiada pemberat perbelanjaan dalam data terbuka (jangkaan jurang berpendapatan rendah tidak boleh dijejak kepada kategori); takrif "berpendapatan rendah" dan "teras" ialah milik DOSM, tidak dihasilkan semula. Nama kategori ialah nama Inggeris DOSM.
- Audit 88 render, CLEAN.

## 2026-12-21 — Halaman Produktiviti sektor, dan pembetulan shift-share

- Halaman baharu `#/sectors`: output setiap pekerja mengikut sektor (indeks 2015 = 100 dan paras), sumbangan dalam-sektor dan antara-sektor, pertumbuhan suku tahun terkini, jadual shift-share, 16 subsektor, 14 industri siri khas DOSM, KDNK setiap pekerja dan KDNK lawan pekerjaan mengikut negeri.
- Dua jadual terbitan baharu: `an_sector_productivity_path` dan `an_sector_productivity_qtr`.
- **PEMBETULAN ANALISIS:** sumbangan "antara sektor" setiap sektor dahulu dikira paras output x perubahan bahagian kerja. Jumlahnya betul (A01 pass) tetapi nilai setiap sektor mengelirukan (pertanian yang mengecil nampak negatif walaupun outputnya di bawah purata). Kini diukur terhadap purata ekonomi; jumlah dan insight `prod.shiftshare.*` tidak berubah (97.1% dalam sektor, 2.9% antara sektor); hanya nilai per sektor berubah (contoh pertanian -1,135 jadi +812).
- Kaveat: `productivity_annual_p14` (industri terpilih) ialah jadual yang lesennya belum disahkan; ia dalam folder data yang sama. "Industri terpilih" ialah label saya untuk siri khas (kod `special.*`), bukan istilah DOSM yang disahkan.
- Audit 88 render, CLEAN.

## 2026-12-21 — Audit CI gagal pada 4740141, dibaiki

- Audit GitHub gagal (lulus di Windows): label paksi "10,000" terpotong pada lebar 320px di halaman Gaji terperinci. Punca: margin kiri carta tetap 46px, fon Linux CI lebih lebar daripada Windows. Pembaikan: margin kiri carta kini mengikut label paksi terpanjang. Audit tempatan CLEAN; pengesahan sebenar menunggu CI selepas push.
- Pengajaran: audit tempatan (fon Windows) boleh lulus walaupun CI (fon Linux) gagal; sentiasa semak keputusan CI selepas push. Laman live (Vercel) sempat menunjukkan label terpotong pada telefon sempit untuk halaman itu.

## 2026-12-21 — Halaman Gaji terperinci

- Halaman baharu `#/wages` (Gaji terperinci), 12 kad: persentil gaji formal (P10/P50/P90) dan pertumbuhan sebenar mengikut persentil (bulanan), bahagian pekerja ikut jalur gaji, gaji median ikut pekerjaan/umur/kelayakan/industri (tinjauan isi rumah), nisbah gaji wanita/lelaki ikut umur, gaji formal ikut industri, jadual formal (jantina/umur/etnik), jadual semua 63 kumpulan tinjauan (digabung dengan nisbah wanita/lelaki), dan perbandingan dua sumber.
- Dua sumber (tinjauan isi rumah dan rekod formal) sentiasa diasingkan dan dilabel; liputan formal dikira dari insight (`formal.vs_survey.coverage`), bukan ditaip. Label jalur gaji dijana daripada nama lajur supaya tiada jumlah RM ditaip.
- Teks yang saya tulis dan kemudian buang kerana tidak disokong data: dakwaan "caruman gaji" untuk sumber formal (tidak disahkan; diganti kaveat A05) dan "dua pertiga". Kaitan kenaikan P10 dengan gaji minimum ditulis sebagai hipotesis yang tidak diuji.
- Nama industri tinjauan ialah nama rasmi bahasa Inggeris (tidak diterjemah). Audit 80 render, CLEAN.
- Belum dipaparkan: persentil pendapatan isi rumah (`an_income_percentiles`), trend gaji min vs median penuh (`an_wage_trend`).

## 2026-12-21 — Halaman Daerah

- Halaman baharu `#/districts` (Daerah): 162 daerah HIES (pendapatan median, perbelanjaan, Gini, kemiskinan) disambung ke pengangguran daerah LFS; 4 KPI, 7 carta bar (kemiskinan tertinggi, pendapatan terendah/tertinggi, pengangguran tertinggi/terendah untuk daerah dan kawasan parlimen), jadual 162 baris boleh diisih, korelasi kemiskinan-pengangguran dan pendapatan-pengangguran. Semua angka dari jadual terbitan dan insight, tiada angka ditaip.
- Guna `an_household_district`, `an_household_district_extremes`, `an_geo_extremes` yang sudah ada dalam `data.js`; `data_geo.js` (1.4 MB) TIDAK dimuat, jadi laman kekal ringan. Jadual parlimen/DUN penuh dan kes tiada-data tidak dipaparkan (hanya 10 tertinggi/terendah).
- Tahun berbeza: daerah 2024, parlimen 2023 (dinyatakan di kad). Pengangguran daerah hanya untuk daerah dengan tenaga buruh cukup besar (A11).
- Audit: senarai halaman dalam `analysis/audit.py` kini dibaca dari router `views.js` (sebelum ini ditaip tangan, halaman baharu akan terlepas senyap). 72 render, CLEAN.
- Kaveat daerah (A11, W05) dipaparkan dalam bahasa Inggeris sahaja (teks semakan data; corak sedia ada). W05: daerah/parlimen/DUN belum disemak silang dengan jumlah negeri.

## 2026-12-21 — Aksesibiliti: semakan automatik/emulasi, BUKAN pembaca skrin atau telefon sebenar

- DIUJI oleh Claude (pelayar pane, bukan pembaca skrin): pokok aksesibiliti (8 halaman: 1 h1, tiada loncat tajuk, header/nav/main/footer, setiap SVG berlabel, setiap jadual ada pengepala), tab order (skip link dahulu, 18 perhentian), Enter pada butang, fokus selepas tukar halaman, pengumuman, emulasi telefon sentuh 375px (ketik carta papar nilai, tiada limpahan mendatar, tiada sasaran <24px).
- BELUM DIUJI (hanya user boleh): NVDA/Narrator, VoiceOver/TalkBack, telefon sebenar, cetak/PDF. Skrip: `docs/manual-test.md`.
- Dibaiki hasil semakan: fokus pindah ke tajuk halaman (bukan `main`), butang tema menyatakan tindakan, pengumuman bahasa/tema (`role=status`), petunjuk "hover" disembunyi dari pembaca skrin, label carta menunjuk ke jadual data, garisan dibezakan juga oleh corak sempang (bukan warna sahaja), unit "%/yr" dan pautan langkau diterjemah ke BM, pengepala tidak melekit pada telefon (menutup ~40% skrin), sasaran sentuh 44px untuk "Jadual data" dan jenama.
- Had diketahui: nilai carta hanya boleh dicapai melalui jadual data (readout hover/ketik visual sahaja); chart tiada kawalan papan kekunci.

## 2026-12-21 — Lesen data DOSM disemak (CC BY 4.0)

- Dibaca terus dari halaman katalog OpenDOSM: "made open under CC BY 4.0", pautan lesen creativecommons.org/licenses/by/4.0. Dari 80 jadual, **79 disahkan satu persatu** (halaman katalog dibuka dan teks lesen ditemui; jadual `cpi_*` ialah id katalog `cpi_headline`/`cpi_core`/`cpi_state`/..., `mei` ialah `economic_indicators`).
- **1 jadual TIDAK disahkan**: `productivity_annual_p14` tiada halaman katalog yang dijumpai (folder `labour` sama dengan yang lain, tetapi ini andaian). Terma laman web DOSM dan terma di luar halaman katalog TIDAK disemak (tiada pautan ke terma di open.dosm.gov.my).
- Syarat CC BY 4.0 dipenuhi: kredit + pautan lesen + nyatakan perubahan, dalam `NOTICE.md`, README dan pengaki laporan (EN/BM). Laporan bukan angka rasmi DOSM dan tidak diendors.
- Lesen kod/kandungan projek sendiri (MIT, CC BY 4.0) tidak bercanggah dengan CC BY 4.0 data sumber.
- Bukan nasihat undang-undang.

## 2026-12-21 — GitHub Actions dinaikkan (Node 24)

- `actions/checkout` v4 -> v7, `actions/setup-python` v5 -> v7 (versi dari `releases/latest`; setup-python v7 membuang input `pip-install`, tidak digunakan di sini). Menghilangkan amaran penamatan Node 20.
- Pengesahan: lihat larian audit dan update-data selepas push (dicatat di bawah jika berbeza).

## 2026-12-21 — Hos di Vercel (LIVE, awam)

- URL: https://malaysia-labour-market.vercel.app (projek `brodyn-dev/malaysia-labour-market`). Dilog masuk oleh user melalui CLI (peranti); tiada token disimpan dalam repo (`.env.local` dan `.vercel` diabaikan git).
- `vercel link` menyambung projek terus ke repo GitHub: setiap push ke `main` (termasuk commit data oleh bot harian) akan redeploy sendiri. `.vercelignore` memastikan hanya `site/` + `vercel.json` dimuat naik (bukan `archive/`, `data/`, kod).
- Disahkan: semua fail 200 tanpa log masuk, header keselamatan ada, `archive/...pbix` dan `README.md` 404, 8 halaman render tanpa ralat konsol.
- Lesen data DOSM masih BELUM disahkan, namun laporan kini awam. Repo kekal PRIVATE (tidak diubah).
- Belum disemak: deploy automatik daripada commit bot (akan terbukti pada keluaran data seterusnya); domain tersuai tiada.

## 2026-12-21 — Sejarah ditulis semula (emel peribadi dibuang)

- Atas permintaan user: seluruh sejarah `main` (18 commit) ditulis semula kepada emel noreply; pokok fail sebelum/selepas SAMA (disahkan), emel tiada dalam kandungan fail. Force push dengan `--force-with-lease` terikat pada SHA remote; audit CI lulus pada kepala baharu.
- Semua SHA berubah. Klon lain perlu klon semula. Nama penulis (bukan emel) masih dalam commit.
- Had: SHA commit lama mungkin masih boleh dicapai di GitHub sehingga pengumpulan sampah (boleh minta Sokongan GitHub purge). Sandaran LOKAL (branch `backup/pre-noreply-rewrite`, `backup/pre-history-rewrite`, ref `refs/original/*`, fail `.bundle`) sudah DIPADAM atas arahan user, termasuk reflog dan objek tak dirujuk (`gc --prune=now`); tiada commit dengan emel peribadi tinggal di komputer ini. Tiada jalan kembali ke sejarah lama kecuali SHA lama di GitHub (belum di-purge).

## 2026-12-21 — Fail Power BI v1 dipindah ke archive/

- Atas permintaan user: semua 13 fail legacy (`.pbix` x2, `.pdf`, `.pptx`, PNG/JPG, `ilovepdf_pages-to-jpg/`, zip, `Malaysia_Labour_Market_Intelligence_v1.0/Slide*.PNG`) dipindah dengan `git mv` ke `archive/powerbi-v1/`. Tiada fail dipadam atau ditukar kandungan; sejarah git dikekalkan (rename).
- Pautan lama ke path root (contohnya dalam post LinkedIn atau portfolio) tidak lagi sah; GitHub akan menunjuk ke `archive/powerbi-v1/...`.

## 2026-12-21 — README, lesen, konfigurasi hosting

- Ditambah: `README.md`, `NOTICE.md`, `LICENSE` (MIT, kod), `LICENSE-CONTENT.md` (CC BY 4.0, laporan dan jadual terbitan; teks undang-undang penuh hanya dipautkan, tidak disalin), `vercel.json` (folder output `site`, header keselamatan, data tidak di-cache lama). Pemegang hak cipta ditulis "BRODYN | Business Intelligence & Analytics" (jenama sedia ada; user boleh tukar).
- Keputusan user: hos awam di Vercel; lesen MIT + CC BY 4.0.
- Lesen data asal DOSM BELUM disahkan (NOTICE.md menyatakan ini). Sahkan sebelum hos awam.
- Deploy BELUM dibuat: tiada alat deploy untuk Vercel dalam sesi ini; user perlu import repo di dashboard Vercel.

## 2026-12-21 — Push pertama dan pengesahan CI

- Push awal ditolak GitHub (GH007, emel peribadi). 13 commit lokal yang belum di-push ditulis semula kepada emel noreply (`335613517+brodyn-dev@users.noreply.github.com`, kandungan fail sama; sandaran branch `backup/pre-noreply-rewrite` kekal lokal), `user.email` repo-local ditukar, kemudian push biasa (tiada force). Commit lama di remote masih memakai emel peribadi: perlu ditangani SEBELUM repo dijadikan public.
- Audit CI (Linux, Chrome headless): CLEAN termasuk bahagian pelayar. Update data (cetus manual): berjaya, binaan Linux menghasilkan bait SAMA seperti Windows (tiada commit palsu, "No new data"). Amaran sahaja: Node 20 pada `actions/checkout@v4` dan `setup-python@v5` akan ditamatkan.
- Belum terbukti: laluan commit bot apabila data benar-benar berubah (belum ada data baru untuk diuji).

## 2026-12-21 — Fasa 5: auto-update (workflow ditulis)

- `.github/workflows/update-data.yml`: setiap hari 02:17 UTC (+ manual) bina data dari OpenDOSM, jalankan audit statik, commit `data/` dan `site/` hanya jika ada perubahan (binaan deterministik, jadi sumber sama = tiada commit). Jika semakan R* gagal, binaan keluar 1 dan tiada apa di-commit. Commit oleh `github-actions[bot]` (emel noreply).
- `.github/workflows/audit.yml`: audit penuh (termasuk pelayar) pada setiap push ke main dan PR.
- `audit.py`: tambah `--no-sandbox` Chrome bila `CI` ditetapkan.
- Lihat entri "Push pertama" di atas untuk hasil ujian sebenar.
- BELUM putus: hosting/deploy (tiada langkah deploy lagi; Vercel disebut sebagai pilihan). Komit botol ke `main` memerlukan `main` tidak dilindungi.

## 2026-12-21 — Fasa 6: audit automatik (CLEAN)

- `analysis/audit.py` (dari templat skill `laporan-data-pro`, disesuaikan). Jalankan `python -I analysis/audit.py` (`--static` untuk bahagian pantas). Statik: binaan semula boleh diulang (5 fail dijana, `--offline`), semakan data (R* mesti pass), kunci insight dan nama jadual dalam views wujud, tiada nombor ditaip tangan dalam teks, kesegaran data (amaran >120 hari), corak tak selamat, pasangan EN/BM, rahsia, keterlihatan repo. Pelayar (Edge headless): 8 halaman x BM/EN x 320/390/768/1280px, limpahan, label carta bertindih/terpotong, kontras WCAG AA kedua-dua tema, sasaran sentuh >=24px, setiap carta ada jadual data, ralat skrip.
- Penambahan sendiri pada templat: butang bahasa tunggal (klik hanya jika bahasa belum betul), semakan jadual data per carta, sasaran sentuh, kunci data, nombor ditaip, kesegaran.
- Jumpaan audit yang dibetulkan: label paksi 2025 terpotong di tepi kanan, kotak kaveat 15px (bacaan mesti satu saiz), butang isih jadual 16px lebar, dan "2.1" (paras ganti kesuburan) ditaip dalam teks, kini insight `fertility.replacement_level`.
- PENTING: repo ini ada remote `origin` ke GitHub (`brodyn-dev/malaysia-labour-market-intelligence`) dan `gh` melaporkan PRIVATE. Tiada apa di-push oleh aku; audit mengesahkan ia kekal PRIVATE.
- Audit TIDAK menggantikan: uji pembaca skrin, telefon sebenar, cetak/PDF, semakan reka bentuk visual oleh manusia.

## 2026-12-21 — Fasa 4: laporan web (rangka pertama)

- `site/`: `index.html` (CSP ketat, tiada inline style/innerHTML/CDN), `style.css` (tema cerah/gelap, cetak), `app.js` (BM/EN, router hash, carta SVG tulis sendiri dengan pelukis semula ikut lebar, jadual alternatif, jadual boleh isih), `views.js` (8 halaman: Ringkasan, Pekerjaan, Gaji, Harga, Negeri, Ekonomi, Penduduk, Kualiti data). `site/checks.js` dijana oleh pipeline (data semakan untuk halaman kualiti).
- Semua angka dalam teks dari `insights`/jadual; `LM.missing` merekod kunci hilang (kini kosong). Diuji dalam pane pelayar: 8 halaman x BM/EN tiada ralat, 390px tiada limpahan mendatar.
- Lalai yang aku pilih (boleh ubah): dwibahasa BM/EN, jenama "BRODYN | Business Intelligence & Analytics" dalam pengaki seperti v1, semua halaman bertanda "belum diaudit".
- BELUM: audit.py (Fasa 6), uji pembaca skrin/telefon sebenar/cetak, README, LICENSE (user pilih), NOTICE, service worker, GitHub Actions (Fasa 5), halaman geografi (data_geo.js belum digunakan), fail legacy Power BI belum dipindah ke archive/.

## 2026-12-21 — Tambah aktiviti sektor, perdagangan, harga pengeluar, kesuburan, jangka hayat

- 10 sumber baru (kini 80): `ipi`, `ipi_1d`, `services_volume_headline`, `services_volume_subsector`, `services_headline`, `iowrt`, `trade_headline`, `ppi`, `fertility`, `life_expectancy`. Sengaja ditinggalkan (berat atau jauh dari labour): `ipi_2d`, `ipi_export/domestic`, `tradeidx`, `bci_*`, `fertility_state`, `ppi_1d`, `sppi`, `population_state`.
- `analyses.activity_links()`: IPI pembuatan vs pekerjaan pembuatan, tinjauan establisymen perkhidmatan vs LFS, eksport vs pembuatan, PPI vs CPI, kesuburan, jangka hayat. Semakan A17-A20.
- Penemuan: IPI pembuatan hampir sama dengan nilai tambah pembuatan (r 0.998; kemungkinan nilai tambah suku tahun dibina dari IPI, hipotesis) tetapi hampir tiada kaitan dengan pekerjaan pembuatan (r 0.11 tanpa COVID). Eksport vs output pembuatan r 0.86 tetapi vs pekerjaan pembuatan r 0.01: output dan eksport naik tanpa pekerjaan mengikut. Tinjauan establisymen perkhidmatan meliputi ~44-47% pekerjaan perkhidmatan LFS, pertumbuhan pekerjaan selari dengan LFS (r 0.71). TFR 1.5 (2025), bawah paras ganti sejak 2013; kanak-kanak 0-14 turun 27.4% -> 21.2% (2010-2026). Jangka hayat 75.5 tahun (+1.4 sejak 2010).
- Had: skop tinjauan establisymen, unit imbangan dagangan, dan takrif gaji establisymen tidak disahkan; PPI vs CPI korelasi 0.45 sahaja (deskriptif).

## 2026-12-21 — Tambah penduduk, KDNK, penunjuk ekonomi (mei)

- 8 sumber baru (kini 70): `population_malaysia`, `gdp_qtr_real`, `gdp_qtr_real_sa`, `gdp_annual_real_supply`, `gdp_annual_nominal_income`, `gdp_state_real_supply`, `gdp_lookup`, `mei`. `population_state` (270k baris) sengaja TIDAK ditambah (terlalu berat; `lfs_qtr_state` sudah ada penduduk umur bekerja ikut negeri). Semakan D33-D41 (D40 amaran kecil: jumlah negeri 2022 beza 0.17%), A12-A16.
- `analyses.macro_links()`: struktur penduduk, penyebut LFS, KDNK vs pekerjaan (suku tahun), KDNK negeri vs pekerjaan, bahagian buruh, MEI vs pengangguran.
- Penemuan: penduduk 15-64 ialah 70.4% (masih naik, belum puncak) tapi 65+ naik 4.5%/thn (vs 1.4% untuk 15-64); nisbah tanggungan umur tua 7.4% -> 11.9% (2010-2026). 67% pertumbuhan tenaga buruh 2010-2024 dari penduduk, selebihnya penyertaan. Bahagian buruh KDNK (pampasan pekerja) 33.9% (2025), puncak 37.4% (2020), terendah 31.7% (2010); lebihan operasi 62%. Pampasan per pekerja nominal +3.45%/thn vs KDNK nominal per pekerja +3.78%/thn (2015-2025): setara (nominal vs nominal), jurang -0.33pp/thn. Median gaji survei +4.23%/thn (lebih laju daripada kedua-duanya).
- KDNK tidak menerangkan pengangguran/pekerjaan 2016-2026 (tanpa COVID): R2 0.004 dan 0.06. Semasa COVID: KDNK -16.9% (Apr 2020) tapi pekerjaan hanya -1.3%. Indeks petunjuk utama (MEI) tiada kaitan berguna dengan perubahan pengangguran kemudian (|r| <= 0.1 tanpa COVID). Pertumbuhan KDNK negeri vs pertumbuhan gaji sebenar: rho -0.32 (n=15, bukan sebab-akibat).
- Pengesahan: A02 jurang 1.34% = tepat bahagian duti import (p6 dalam jadual KDNK), bukan tekaan lagi.
- Had: bahagian buruh dianggar rendah kerana pendapatan bekerja sendiri dalam lebihan operasi (tak disahkan dalam nota DOSM); anggaran penduduk bukan warganegara tidak pasti; diffusion index >50 = konvensyen sahaja.

## 2026-12-21 — Tambah HIES (pendapatan, kemiskinan, Gini isi rumah)

- 10 sumber baru (kini 62): `hh_income`, `hh_income_state`, `hh_inequality`, `hh_inequality_state`, `hh_poverty`, `hh_poverty_state`, `hies_state`, `hies_district`, `hies_malaysia_percentile`, `hies_state_percentile`. Jadual persentil: hanya variable `median` masuk site (mean/min/max kekal di raw). Semakan baru D27-D32 (konsistensi dalaman HIES) dan A11 (padanan daerah HIES-LFS, 96%) lulus.
- **Pemberat belanjawan tiada** dalam katalog OpenDOSM (disemak), jadi "inflasi peribadi" tak dikira. HIES digunakan untuk pendapatan, ketaksamaan, kemiskinan dan kaitan dengan labour.
- `analyses.households()`: jadual `an_household_*`, `an_income_percentiles`, `an_poverty_national`. 2024: pendapatan median isi rumah RM7,017, Gini 0.390, kemiskinan mutlak 5.1%.
- Penemuan: pendapatan sebenar isi rumah naik +9.3% (2019-2024); kenaikan paling besar di hujung bawah dan tengah (p25 +11%, p10 +6%) dan hampir sifar di p90 (+0.6%), selari dengan mampatan gaji formal (p90/p10 6.0x -> 5.7x). Kemiskinan negeri sangat berkait dengan gaji (rho -0.84) dan pengangguran (+0.56); daerah: kemiskinan vs pengangguran rho +0.60 (n=114). Sabah paling miskin (17.7%), Pitas 50% (daerah). Kelantan: pendapatan sebenar +10% (2022-24) tapi 72.6% dibelanjakan. 1 daripada 16 negeri (Pahang) pendapatan sebenar jatuh.
- Had: pendapatan per isi rumah (bukan setara gaji individu; nisbah 2.5x bukan "bilangan pencari nafkah"); median negeri/daerah dari survei, hanya 2 titik (2022, 2024) untuk perubahan; korelasi bukan sebab-akibat.

## 2026-12-21 — Analisis COICOP (kos sara hidup) + kamus rasmi MSIC/COICOP

- Sumber baru (kini 52): `cpi_2d_lowincome`, `cpi_2d_strata` (urban/rural), `cpi_2d_core`, dan kamus rasmi `dictionaries/msic`, `dictionaries/mcoicop`. Nama bahagian CPI dan seksyen MSIC kini dari kamus DOSM, bukan taip tangan. **Andaian MSIC 2008 dahulu disahkan betul.** Semakan A09/A10 lulus.
- `analyses.cost_of_living()`: inflasi 13 bahagian (kadar, relatif vs keseluruhan, volatiliti), jalur indeks, gaji vs keperluan (makanan, perumahan, kesihatan, pengangkutan, pendidikan), isi rumah low-income, urban vs rural, headline vs core, p10 formal vs harga low-income, bahagian ikut negeri. 13 jadual `an_coicop_*`, `an_cpi_*`, `an_wage_vs_necessities`, `an_state_division_cagr`.
- Penemuan 2015-2025: harga makanan +32.5% (paling laju), gaji median nominal +51%, CPI keseluruhan +19.3%; gaji mengatasi semua kategori keperluan tapi paling kurang untuk makanan (indeks 114). Hanya 3 daripada 13 bahagian lebih mahal secara relatif (makanan, restoran, alkohol/tembakau). Maklumat & Komunikasi turun -1.1%/thn tapi naik 3.15% YoY Nov 2026 (tertinggi). Pengangkutan paling bergolak (-10% pada 2020).
- Low-income: CPI isi rumah berpendapatan rendah hampir sama dengan keseluruhan (-0.05pp/thn). Gaji formal p10 Jun 2026 +0.89% sebenar (vs CPI low-income), 2 daripada 12 bulan negatif.
- **Had:** CPI tiada pemberat, jadi semua analisis ialah perubahan HARGA bahagian, bukan sumbangan kepada inflasi. Gaji median nasional bukan gaji isi rumah low-income. Punca lonjakan volatiliti alkohol/tembakau tidak disahkan.

## 2026-12-21 — Tambah CPI negeri (cpi_2d_state) dan gaji sebenar ikut negeri

- Sumber ke-47: `cpi_2d_state` (45k baris, 13 bahagian). Hanya siri `overall` masuk `site/data_geo.js` (`SITE_FILTER`); penuh kekal di `data/raw/`. Semakan D25 (CPI nasional dalam julat negeri), D26 (16 negeri lengkap tiap bulan), A07 (padanan negeri-tahun) lulus.
- **Kaveat data:** setiap negeri 2010=100 sendiri, jadi paras indeks tak boleh dibanding antara negeri. Hanya pertumbuhan.
- Jadual baru: `an_real_wage_state`, `an_state_real_growth` (CAGR gaji sebenar 2015-2025, ukuran teguh purata 3 tahun, gaji formal sebenar YoY), dan lajur baru dalam `an_state_latest`.
- Penemuan: gaji median sebenar naik paling laju di Sarawak (+4.9%/thn; teguh +4.6%) dan paling perlahan di Johor (+0.1%; teguh +0.2%, nominal cuma +2.0%/thn berbanding nasional 4.2%). Kedudukan negeri stabil (A08, Spearman 0.88). Jun 2026: median formal jatuh dalam sebenar YoY di 3 daripada 16 negeri (Negeri Sembilan, Pahang, W.P. Labuan); satu bulan sahaja, boleh bising.
- Median survei negeri dibundarkan dan melompat (Johor 2014 2,000 -> 2015 2,200), jadi CAGR sensitif pada tahun permulaan. Jangan petik kedudukan satu negeri tanpa ukuran teguh.

## 2026-12-21 — Tambah CPI (3 dataset) dan semak gaji sebenar

- Sumber baru: `cpi_2d`, `cpi_2d_annual`, `cpi_2d_annual_inflation` dari `storage.dosm.gov.my/cpi/` (2010=100). Pipeline kini 46 sumber. Semakan baru D23/D24 (CPI konsisten dalaman) lulus.
- `analyses.real_wages()`: gaji sebenar kiraan sendiri, jadual `an_real_wage_compare` dan `an_formal_real_yoy` (gaji formal bulanan dinyahflasi CPI YoY). Insight baru: kadar sebenar median/p10/p90 formal, CPI terkini.
- Penemuan: siri gaji sebenar DOSM TIDAK sepadan CPI (A04); dakwaan awal jurang -15 mata terlalu besar (kini -2.6).
- Pemberat belanjawan ikut kategori (untuk "inflasi peribadi" / sumbangan kepada inflasi) TIADA dalam data terbuka OpenDOSM; katalog disemak, HIES hanya ada jumlah perbelanjaan. Jangan reka pemberat.
- **A16 (penting untuk laporan):** populasi umur bekerja siri LFS bulanan sehingga +4.8% (2022) dan suku tahun +4.0% di atas anggaran penduduk 15-64, manakala jadual tahunan padan (dalam 1.4%). Ini menerangkan D07-D09 (kemungkinan kesan vintaj pemberat penduduk; hipotesis, belum disahkan DOSM). Ambil KADAR dari bulanan, PARAS dari tahunan/suku tahun; jangan campur frekuensi.
- A15: KDNK W.P. Putrajaya hanya dari 2023; dikecualikan dari perbandingan 2015-2024 (output sebelum itu mungkin dalam negeri lain, belum disahkan).
- W06: kemiskinan mutlak melompat 0.4% (2016) -> 5.6% (2019), kemungkinan perubahan kaedah/garis kemiskinan; belum disahkan. Banding 2019 ke atas sahaja.

## 2026-12-21 — Rebuild v2 Fasa 3: analisis merentas dataset

- `analysis/analyses.py` (dipanggil dari `build_data.py`): 11 tema (headline+COVID+bermusim, status pekerjaan,
  tempoh menganggur, belia, guna tenaga kurang SRU/TRU, jantina, geografi negeri/daerah/parlimen,
  sektor+produktiviti shift-share, gaji survei, gaji formal bulanan, produktiviti vs gaji).
- Output: 24 jadual `data/derived/an_*.csv` + `data/derived/insights.csv` (151 fakta bernama, dengan unit,
  tempoh, sumber, nota). Laporan web MESTI baca nombor dari `insights`, bukan taip tangan.
- Semakan baru A01-A06: shift-share tepat, join nama negeri (fail kalau DOSM tukar nama), nilai finit.
- Pilihan analis yang dinamakan sebagai pemalar: `MIN_LF_K=20` (abaikan daerah LF <20k), `BASE_YEAR=2015`.
- Semakan kewajaran jumpa: puncak long-term Nov 2019 = bunyi sampel (diganti purata 3 bulan); gaji 2020 -15% =
  nilai DOSM sebenar (COVID). Shift-share: ~97% kenaikan output/pekerja 2015-2025 datang dari dalam sektor.
- Belum diuji: tafsiran SRU/TRU, sempadan baldi tempoh menganggur, nama seksyen MSIC (andaian MSIC 2008),
  korelasi negeri (n=16, korelasi bukan sebab-akibat). Belum dibuat: analisis berasaskan CPI/GDP/penduduk.

## 2026-12-21 — Rebuild v2 Fasa 1+2: pipeline data dan semakan

Keputusan user: bina semula dari kosong sebagai laporan web statik auto-update (macam laporan rujukan).

- Survey OpenDOSM: **43 dataset labour** boleh dimuat turun tanpa API key (LFS bulanan/suku/tahunan,
  status pekerjaan, tempoh menganggur, belia, SRU/TRU, negeri/daerah/parlimen/DUN, sektor, gaji survei,
  gaji formal, produktiviti). Server tak hantar header CORS, jadi browser tak boleh fetch terus;
  auto-update mesti melalui build berjadual (Fasa 5).
- `analysis/build_data.py` (stdlib sahaja): muat turun, parse ketat, jana `data/sources.csv`,
  `data/derived/*.csv`, `data/checks.csv`, `site/data.js`, `site/data_geo.js`. `data/raw/` disimpan
  dalam git supaya build boleh diulang offline (~1.2 MB, data awam).
- Kebolehulangan diuji: hash output sama untuk online, `--offline`, dan online semula.
- Semakan: 33 checks, 0 fail, 12 amaran (semua ketakpadanan dalam data sumber, bukan bug skrip).
- Pembetulan kepada anggaran awal aku: dataset ialah 43, bukan 44.
- Belum diuji: CI/GitHub Actions, paparan web, rendering, aksesibiliti.

## 2026-11-25 — Sync projek ke GitHub (private repo)

User decide nak backup/sync projek ni ke GitHub, bukan simpan local git je. Repo baru dibuat
di bawah akaun `brodyn-dev` (akaun GitHub yang dah authenticated kat mesin ni, sepadan dengan
branding "BRODYN" dalam dashboard):

- Nama repo: `malaysia-labour-market-intelligence`
- Visibility: **Private** (boleh tukar ke public nanti bila ready showcase)
- Remote `origin` → push dari commit sedia ada (`c4bc7c0` baseline)

Takde perubahan fail baru pada point ni — working tree clean sejak commit lepas.

## 2026-11-25 — Refresh data DOSM: Jul 2026 → Sep 2026

Data dalam `Malaysia_Labour_Market_Intelligence_v1.0.pbix` lapuk 2 bulan (dashboard tunjuk
"Latest Available Period: July 2026", padahal OpenDOSM dah ada data sampai September 2026).
Confirm via `open.dosm.gov.my/data-catalogue/lfs_month` — data OpenDOSM di-update ~11hb tiap
bulan (next update dijangka 11 Dec 2026).

User refresh terus dalam Power BI Desktop (buka `v1.0.pbix` → Home → Refresh → Save).
File berubah: 242,593 → 243,915 bytes, timestamp 25 Nov 2026 17:15. **Nota:** refresh kali ni
buat terus atas `v1.0.pbix`, bukan `WORKING.pbix` dulu macam workflow yang dicadangkan — takde
isu untuk portfolio project, tapi kalau nak lebih safe lain kali, edit WORKING dulu baru promote.

Expected value lepas refresh (dari OpenDOSM API, untuk cross-check manual — Claude Code tak
boleh baca angka terus dalam pbix sebab data model dia binary/VertiPaq):

| Period | Labour Force | Employed | Unemployed | Unemployment Rate |
|---|---|---|---|---|
| Jul 2026 (sebelum) | 17.37M | 16.85M | 520.3K | 3.0% |
| Sep 2026 (lepas refresh) | 17.40M | 16.89M | 513.2K | 2.9% |

**Belum settle:** screenshot/PDF/PPTX/JPG dalam folder ni (`Malaysia Labour Market Intelligence
Dashboard.png`, `*.pdf`, `*.pptx`, `ilovepdf_pages-to-jpg/`, `Malaysia_Labour_Market_Intelligence_v1.0/Slide*.PNG`)
**masih data lama (Jul 2026)** — kalau nak portfolio assets current, kena re-export manual dari
Power BI (Claude Code takde cara automate export ni juga, sama limitation macam refresh).

## 2026-11-25 — Baseline: analysis folder sedia ada + setup CLAUDE.md/PROGRESS.md/git

Folder ni sebelum ni **belum ada git**, tapi dah ada kerja sebenar siap (bukan projek kosong):

- **Deliverable utama**: `Malaysia_Labour_Market_Intelligence_v1.0.pbix` (30 Sep 2026) — Power BI
  dashboard "Malaysia Labour Market Intelligence", 2 page: Executive Overview (Labour Force,
  Employed, Unemployed, Unemployment Rate + trend charts dari 2010–2026) dan Unemployment Deep
  Dive (active vs inactive unemployment, duration breakdown, long-term share).
- Ada jugak `Malaysia_Labour_Market_Intelligence_WORKING.pbix` (24 Sep 2026) — nampak macam
  draft/working copy sebelum v1.0 di-finalize.
- Data source: Department of Statistics Malaysia (DOSM) / OpenDOSM. Note dalam dashboard:
  "Data prior to 2025 based on 2010 Census, data from 2025 onwards based on 2020 Census" — ada
  trend break kat situ, kena ingat bila interpret chart.
- Export/portfolio assets dah siap: PDF, PPTX, dan beberapa PNG/JPG screenshot (termasuk folder
  `ilovepdf_pages-to-jpg` dan `Malaysia_Labour_Market_Intelligence_v1.0/Slide1-3.PNG` — slide
  auto-generated dari Power BI "Export to PowerPoint").
- Branding: "BRODYN | Business Intelligence & Analytics", footer dashboard tulis "For learning
  and portfolio purposes only" — confirm ni portfolio project, bukan client deliverable.
- Struktur pbix (v1.0) dah guna format report baru (Report/definition/pages/*/visuals/*.json) —
  bermakna report layer sebenarnya JSON-based dalam pbix tu, data model dia tetap binary
  (`DataModel` part, ~190KB).

**Apa yang dibuat dalam session ni:**
- Create `CLAUDE.md` (overview projek + struktur fail + peraturan kerja pasal pbix binary).
- Create `PROGRESS.md` (fail ni).
- `git init` local (tak push/remote — tunggu user punya keputusan).

**Belum settle / kena tanya user bila relevant:**
- Tak confirm lagi sama ada WORKING.pbix tu still active development atau dah obsolete (boleh
  archive/delete lepas v1.0 stable).
- Tak tahu lagi plan seterusnya — nak tambah page baru, refresh data, atau publish ke Power BI
  Service untuk sharing.
