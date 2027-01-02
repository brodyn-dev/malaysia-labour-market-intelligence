# Message to DOSM (ready to send)

Status: **not sent**. Revised 2027-01-02: the DUN question now names the columns that look wrong. Fill in the brackets, then send one language
version yourself to `data@dosm.gov.my`, the address DOSM gives for data requests and statistical enquiries on its release pages.
Examples checked on 2027-01-02 against the files then on `storage.dosm.gov.my`, and the catalogue pages of `lfs_dun`, `lfs_parlimen`, `lfs_district`,
`lfs_month` and `lfs_year` were read the same day: their caveats mention none of this except the census year in question 3. The DUN and seat files were due
for an update on 31 December 2026, so check questions 1 and 2 again before sending if a new file has appeared. Full evidence: [dosm-questions.md](dosm-questions.md).

---

## Bahasa Melayu

**Tajuk:** Lajur kelihatan tertukar dalam lfs_dun 2023 (Johor, Melaka, Negeri Sembilan) dan tiga soalan lain

Tuan/Puan,

Saya membina laporan awam tentang pasaran buruh Malaysia menggunakan data terbuka OpenDOSM
(https://labourmarket.brodynhq.com). Terima kasih kerana menerbitkan data ini secara terbuka. Semasa membandingkan
beberapa fail, saya menemui perkara di bawah dan ingin memastikan saya mentafsirkannya dengan betul.

**1. Lajur dalam `lfs_dun` bagi tahun 2023**

- **Johor (semua 56 DUN):** `lf_employed` kelihatan mengandungi bilangan orang di luar tenaga buruh. Jumlahnya 833.4 ribu, hampir sama dengan
  `lf_outside` Johor dalam `lfs_parlimen` (833.8 ribu), sedangkan yang bekerja dalam `lfs_parlimen` ialah 2,017.9 ribu. `lf_outside` pula kelihatan
  sebagai angka itu dicampur penganggur. Contoh, N.01 Buloh Kasap: tenaga buruh 16.2 ribu, bekerja 7.7 ribu, menganggur 0.7 ribu, di luar tenaga buruh 8.4 ribu.
- **Melaka (28 DUN) dan Negeri Sembilan (36 DUN):** `lf_outside` kelihatan mengulangi angka tenaga buruh. Jumlahnya 508.2 ribu di Melaka dan 553.8 ribu
  di Negeri Sembilan, berbanding 217.1 ribu dan 283.6 ribu dalam `lfs_parlimen`.
- **Kesan:** `ep_ratio` turut terjejas di ketiga-tiga negeri (contohnya 31.3% di Buloh Kasap). `lf`, `lf_unemployed`, `u_rate` dan `p_rate` kelihatan konsisten.

*Soalan:* Bolehkah lajur ini disemak, dan adakah fail yang dibetulkan akan diterbitkan?

**2. Baris berulang bagi kawasan Parlimen**
Dalam `lfs_parlimen`, 14 daripada 15 kawasan di Kedah mempunyai angka yang sama antara satu sama lain pada 2021, dan sekali lagi pada 2022.
Angka P.022 Pasir Mas (Kelantan) 2021 pula sama dengan P.016 Baling (Kedah) 2023: tenaga buruh 66.9 ribu, bekerja 65.5 ribu, menganggur 1.4 ribu.
*Soalan:* Adakah baris ini perlu dibetulkan?

**3. Asas penduduk**
Bilangan penduduk umur bekerja dalam fail tahunan (`lfs_state_sex`) dan suku tahun (`lfs_qtr_state`) hampir sama pada 2019 dan 2024,
tetapi berbeza antara 2020 dan 2023. Contohnya, bagi Sabah pada 2022: 2,357.4 ribu (tahunan) berbanding 3,064.5 ribu (purata suku tahun).
Halaman katalog `lfs_month` menyatakan asas Banci 2020 digunakan mulai 2025, tetapi dalam fail suku tahun bilangan itu berubah pada suku pertama 2024
(Sabah turun 17.5% dalam satu suku tahun), dan hampir tidak berubah pada 2025.
*Soalan:* Mulai tahun berapakah asas Banci 2020 digunakan dalam fail tahunan, suku tahun dan bulanan?
Adakah siri terdahulu akan disemak semula?

**4. Ketepatan angka kawasan kecil**
Katalog menyatakan data survei dijumlahkan mengikut kawasan Parlimen dan DUN, tetapi tidak menyebut ralat pensampelan.
*Soalan:* Adakah ralat piawai relatif diterbitkan bagi angka daerah, Parlimen dan DUN? Jika tidak, adakah saiz minimum
yang dicadangkan sebelum dua kawasan dibandingkan?

Jika tidak dapat menjawab semuanya, jawapan bagi soalan 1 dan 2 paling membantu. Saya boleh menghantar senarai penuh baris
yang terlibat jika diperlukan.

Terima kasih.

[Nama]
[Emel atau nombor telefon]

---

## English

**Subject:** Columns that look swapped in lfs_dun 2023 (Johor, Melaka, Negeri Sembilan), and three other questions

Dear Sir or Madam,

I maintain a public report on the Malaysian labour market built from OpenDOSM's open data
(https://labourmarket.brodynhq.com). Thank you for publishing it openly. While comparing several files I found the points below,
and I would like to make sure I am interpreting them correctly.

**1. Columns in `lfs_dun` for 2023**

- **Johor (all 56 state seats):** `lf_employed` appears to hold the number of people outside the labour force. It adds up to 833.4 thousand, almost the same as
  Johor's `lf_outside` in `lfs_parlimen` (833.8 thousand), while employed people in `lfs_parlimen` add up to 2,017.9 thousand. `lf_outside` in turn appears to be
  that number plus the unemployed. For example, N.01 Buloh Kasap: labour force 16.2 thousand, employed 7.7 thousand, unemployed 0.7 thousand, outside 8.4 thousand.
- **Melaka (28 seats) and Negeri Sembilan (36 seats):** `lf_outside` appears to repeat the labour force. It adds up to 508.2 thousand in Melaka and 553.8 thousand
  in Negeri Sembilan, against 217.1 thousand and 283.6 thousand in `lfs_parlimen`.
- **Effect:** `ep_ratio` is affected in all three states (31.3% in Buloh Kasap, for example). `lf`, `lf_unemployed`, `u_rate` and `p_rate` look consistent.

*Question:* Could these columns be checked, and will a corrected file be published?

**2. Repeated rows for parliamentary seats**
In `lfs_parlimen`, 14 of the 15 seats in Kedah have the same figures as one another in 2021, and again in 2022. The 2021 figures for P.022 Pasir Mas
(Kelantan) are the same as those for P.016 Baling (Kedah) in 2023: labour force 66.9 thousand, employed 65.5 thousand, unemployed 1.4 thousand.
*Question:* Do these rows need correcting?

**3. Population base**
The working-age population in the annual file (`lfs_state_sex`) and the quarterly file (`lfs_qtr_state`) is almost the same in 2019 and 2024,
but differs from 2020 to 2023. For Sabah in 2022, for example: 2,357.4 thousand (annual) against 3,064.5 thousand (quarterly average).
The catalogue page for `lfs_month` says the 2020 Census base is used from 2025, but in the quarterly file this number changes in the first quarter of 2024
(Sabah falls 17.5% in one quarter) and barely moves in 2025.
*Question:* From which year is the 2020 Census base used in the annual, quarterly and monthly files?
Will earlier periods be revised?

**4. Precision of small-area figures**
The catalogue says survey data is added up by parliamentary and state seat, but gives no sampling error.
*Question:* Are relative standard errors published for district, parliamentary and state seat figures? If not, is there a minimum size
you recommend before comparing two areas?

If you cannot answer all of these, questions 1 and 2 would help most. I can send the full list of affected rows if useful.

Thank you.

[Name]
[Email or phone number]
