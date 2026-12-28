# Message to DOSM (ready to send)

Status: **not sent**. Fill in the brackets, then send one language version yourself through DOSM's official enquiry channel.
Examples checked against the data files on 2026-12-28. Full evidence: [dosm-questions.md](dosm-questions.md).

---

## Bahasa Melayu

**Tajuk:** Lima soalan tentang data tenaga buruh dan pendapatan di OpenDOSM

Tuan/Puan,

Saya membina laporan awam tentang pasaran buruh Malaysia menggunakan data terbuka OpenDOSM
(https://labourmarket.brodynhq.com). Terima kasih kerana menerbitkan data ini secara terbuka. Semasa membandingkan
beberapa fail, saya menemui perkara di bawah dan ingin memastikan saya mentafsirkannya dengan betul.

**1. Asas penduduk**
Bilangan penduduk umur bekerja dalam fail tahunan (`lfs_state_sex`) dan suku tahun (`lfs_qtr_state`) hampir sama pada 2019 dan 2024,
tetapi berbeza antara 2020 dan 2023. Contohnya, bagi Sabah pada 2022: 2,357.4 ribu (tahunan) berbanding 3,064.5 ribu (purata suku tahun).
*Soalan:* Adakah fail tahunan menggunakan asas Banci 2020 mulai 2020, manakala fail bulanan dan suku tahun mulai 2024?
Adakah siri terdahulu akan disemak semula?

**2. Baris berulang bagi kawasan parlimen dan DUN**
Dalam `lfs_parlimen`, 14 daripada 15 kawasan di Kedah mempunyai angka yang sama pada 2021, dan sekali lagi pada 2022. Angka P.022 Pasir Mas
(Kelantan) 2021 pula sama dengan P.016 Baling (Kedah) 2023: tenaga buruh 66.9 ribu, bekerja 65.5 ribu, menganggur 1.4 ribu.
Dalam `lfs_dun` 2023, bekerja campur menganggur tidak sama dengan tenaga buruh bagi 56 kawasan DUN di Johor.
*Soalan:* Adakah baris ini perlu dibetulkan? Buat masa ini, adakah hanya data 2023 sesuai digunakan untuk bilangan orang?

**3. Ketepatan angka kawasan kecil**
*Soalan:* Adakah angka daerah, parlimen dan DUN (tenaga buruh, pendapatan dan kemiskinan) anggaran terus daripada survei atau hasil
model? Di manakah saya boleh mendapatkan ralat piawai atau julat keyakinannya?

**4. Gaji benar**
Siri `wages_real_state` membayangkan kenaikan harga 0.82% setahun bagi 2015 hingga 2025, sedangkan indeks harga pengguna naik 1.78% setahun.
*Soalan:* Apakah pendeflasi dan tahun asas yang digunakan?

**5. Kemiskinan mutlak**
Kadar kemiskinan mutlak ialah 0.4% pada 2016 dan 5.6% pada 2019.
*Soalan:* Adakah ini kerana garis kemiskinan disemak semula? Mulai tahun berapakah siri ini boleh dibandingkan?

Jika tidak dapat menjawab semuanya, jawapan bagi soalan 1 dan 2 paling membantu. Saya boleh menghantar senarai penuh baris
yang terlibat jika diperlukan.

Terima kasih.

[Nama]
[Emel atau nombor telefon]

---

## English

**Subject:** Five questions about labour force and income data on OpenDOSM

Dear Sir or Madam,

I maintain a public report on the Malaysian labour market built from OpenDOSM's open data
(https://labourmarket.brodynhq.com). Thank you for publishing it openly. While comparing several files I found the points below,
and I would like to make sure I am interpreting them correctly.

**1. Population base**
The working-age population in the annual file (`lfs_state_sex`) and the quarterly file (`lfs_qtr_state`) is almost the same in 2019 and 2024,
but differs from 2020 to 2023. For Sabah in 2022, for example: 2,357.4 thousand (annual) against 3,064.5 thousand (quarterly average).
*Question:* Do the annual files use the 2020 Census base from 2020, and the monthly and quarterly files from 2024?
Will earlier periods be revised?

**2. Repeated rows for parliamentary and state seats**
In `lfs_parlimen`, 14 of the 15 seats in Kedah have identical figures in 2021, and again in 2022. The 2021 figures for P.022 Pasir Mas
(Kelantan) are the same as those for P.016 Baling (Kedah) in 2023: labour force 66.9 thousand, employed 65.5 thousand, unemployed
1.4 thousand. In `lfs_dun` 2023, employed plus unemployed does not equal the labour force in the 56 Johor state seats.
*Question:* Do these rows need correcting? For now, is only the 2023 data suitable for numbers of people?

**3. Precision of small-area figures**
*Question:* Are the district, parliamentary and state seat figures (labour force, income and poverty) direct survey estimates or modelled?
Where can I find their standard errors or confidence intervals?

**4. Real wages**
The `wages_real_state` series implies that prices rose 0.82% a year from 2015 to 2025, while the consumer price index rose 1.78% a year.
*Question:* Which deflator and base year are used?

**5. Absolute poverty**
Absolute poverty is 0.4% in 2016 and 5.6% in 2019.
*Question:* Is this because the poverty line was revised? From which year is the series comparable?

If you cannot answer all of these, questions 1 and 2 would help most. I can send the full list of affected rows if useful.

Thank you.

[Name]
[Email or phone number]
