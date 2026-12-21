"use strict";
/* Views. Every number in the text comes from DATA (insights or tables), never typed by hand. */
(function () {
  const { h, t, n, v } = Object.assign({}, window.LM, { t: (...a) => window.LM.t(...a), n: (...a) => window.LM.n(...a), v: (...a) => window.LM.v(...a) });
  const LM = window.LM;
  const ms = (s) => LM.ms(s);
  const ser = (table, xKey, yKey, label, cls, filter) => ({
    label, cls, pts: LM.rows(table).filter((r) => !filter || filter(r)).map((r) => [ms(r[xKey]), r[yKey]]),
  });
  const since = (year) => (r) => ms(r.date ?? r.year) >= Date.UTC(year, 0, 1);
  const card = (title, desc, body, note, wide) => h("section", { class: "card" + (wide ? " wide" : "") }, h("h2", {}, title), desc ? h("p", {}, desc) : "", body, note ? h("p", { class: "note" }, note) : "");
  const kpi = (label, value, detail) => h("div", { class: "kpi" }, h("div", { class: "l" }, label), h("div", { class: "v" }, value), h("div", { class: "d" }, detail || "\u00a0"));
  const page = (title, lede, ...kids) => h("div", {}, h("span", { class: "status" }, t("Automated checks only, not yet audited", "Semakan automatik sahaja, belum diaudit")), h("h1", {}, title), h("p", { class: "lede" }, lede), ...kids);
  const chk = (id) => (window.CHECKS || []).find((c) => c.id === id);
  const cav = (id) => { const c = chk(id); return c ? h("p", { class: "cav" }, h("strong", {}, t("Caveat: ", "Kaveat: ")), c.title + ". " + c.detail) : ""; };
  const sgn = (x, d = 1) => (x > 0 ? "+" : "") + n(x, d);
  const pp = (key) => sgn(LM.val(key), 1);

  const cols = { grid: "grid" };

  // ------------------------------------------------------------------ overview
  function overview() {
    const mo = LM.pd("headline.u_rate.latest");
    const emp = LM.val("headline.lf_employed.latest") / 1000, lf = LM.val("headline.lf.latest") / 1000;
    return page(
      t("Malaysia labour market at a glance", "Pasaran buruh Malaysia sepintas lalu"),
      t(`Latest monthly labour force survey: ${mo}. Rates come from the monthly series; levels (people counts) are shown for orientation only.`, `Tinjauan tenaga buruh bulanan terkini: ${mo}. Kadar diambil daripada siri bulanan; paras (bilangan orang) untuk rujukan sahaja.`),
      h("div", { class: "kpis" },
        kpi(t("Unemployment rate", "Kadar pengangguran"), `${v("headline.u_rate.latest")}%`, t(`${pp("headline.u_rate.yoy_pp")} pp vs a year earlier`, `${pp("headline.u_rate.yoy_pp")} mata peratus berbanding setahun lalu`)),
        kpi(t("Participation rate", "Kadar penyertaan"), `${v("headline.p_rate.latest")}%`, t("Labour force / population 15-64", "Tenaga buruh / penduduk 15-64")),
        kpi(t("Employed", "Bekerja"), `${n(emp, 2)} M`, t(`${pp("headline.employed.yoy_pct")}% vs a year earlier`, `${pp("headline.employed.yoy_pct")}% berbanding setahun lalu`)),
        kpi(t("Labour force", "Tenaga buruh"), `${n(lf, 2)} M`, t(`Employment-to-population ${v("headline.ep_ratio.latest")}%`, `Nisbah pekerjaan-penduduk ${v("headline.ep_ratio.latest")}%`))),
      h("div", { class: "grid" },
        card(t("Unemployment rate", "Kadar pengangguran"),
          t(`It peaked at ${v("headline.u_rate.max")}% (${LM.pd("headline.u_rate.max")}) in the COVID shock and took ${v("covid.u_rate.months_to_pre_covid", 0)} months to return to the 2019 average of ${v("covid.u_rate.avg_2019")}%.`, `Ia memuncak pada ${v("headline.u_rate.max")}% (${LM.pd("headline.u_rate.max")}) semasa COVID dan mengambil ${v("covid.u_rate.months_to_pre_covid", 0)} bulan untuk kembali ke purata 2019, ${v("covid.u_rate.avg_2019")}%.`),
          LM.line([ser("headline_monthly", "date", "u_rate_calc", t("Unemployment rate", "Kadar pengangguran"), 0), ser("headline_monthly", "date", "u_rate_sa", t("Seasonally adjusted", "Pelarasan bermusim"), 1)], { unit: "%", fmt: (y) => n(y, 1), title: t("Unemployment rate, monthly", "Kadar pengangguran, bulanan") }),
          t("Monthly series. The two lines differ by seasonal pattern only.", "Siri bulanan. Dua garisan berbeza kerana corak bermusim sahaja.")),
        card(t("Participation and employment ratio", "Penyertaan dan nisbah pekerjaan"), "",
          LM.line([ser("headline_monthly", "date", "p_rate_calc", t("Participation rate", "Kadar penyertaan"), 0), ser("headline_monthly", "date", "ep_ratio_calc", t("Employment / population", "Pekerjaan / penduduk"), 2)], { unit: "%", title: t("Participation and employment ratio", "Penyertaan dan nisbah pekerjaan") })),
        card(t("Where people work", "Tempat orang bekerja"), t(`Services employ ${n(LM.rows("an_sector_share").at(-1).services, 1)}% of workers in ${LM.dstr(LM.rows("an_sector_share").at(-1).date, "y")}.`, `Perkhidmatan menggaji ${n(LM.rows("an_sector_share").at(-1).services, 1)}% pekerja pada ${LM.dstr(LM.rows("an_sector_share").at(-1).date, "y")}.`),
          LM.line([ser("an_sector_share", "date", "services", t("Services", "Perkhidmatan"), 0), ser("an_sector_share", "date", "industry", t("Industry", "Industri"), 1), ser("an_sector_share", "date", "agriculture", t("Agriculture", "Pertanian"), 2)], { unit: "%", xKind: "y", title: t("Share of employment by broad sector", "Bahagian pekerjaan mengikut sektor") }),
          t("Annual series.", "Siri tahunan.")),
        card(t("Read this first", "Baca ini dahulu"), "",
          h("div", {}, cav("A16"), cav("W03"), h("p", {}, t("Open the sections above for jobs, pay, prices, states, the wider economy, demography and the data checks.", "Buka bahagian di atas untuk pekerjaan, gaji, harga, negeri, ekonomi, demografi dan semakan data."))))));
  }

  // ------------------------------------------------------------------ jobs
  function jobs() {
    const y = LM.rows("an_youth");
    return page(t("Jobs and unemployment", "Pekerjaan dan pengangguran"),
      t("Who is out of work, for how long, and who is working fewer hours than they want.", "Siapa yang menganggur, berapa lama, dan siapa yang bekerja kurang jam daripada yang diingini."),
      h("div", { class: "kpis" },
        kpi(t("Youth unemployment (15-24)", "Pengangguran belia (15-24)"), `${v("youth.u_rate_15_24.latest")}%`, t(`${v("youth.ratio.latest")}x the overall rate, ${LM.pd("youth.u_rate_15_24.latest")}`, `${v("youth.ratio.latest")}x kadar keseluruhan, ${LM.pd("youth.u_rate_15_24.latest")}`)),
        kpi(t("Share of unemployed aged 15-24", "Bahagian penganggur berumur 15-24"), `${v("youth.share_of_unemployed.latest")}%`, ""),
        kpi(t("Time-related underemployment", "Bekerja kurang jam (TRU)"), `${v("underemp.tru.rate_latest")}%`, LM.pd("underemp.tru.rate_latest")),
        kpi(t("Skill-related underemployment", "Tidak guna kemahiran (SRU)"), `${v("underemp.sru.rate_latest")}%`, t("Definition not verified", "Takrif belum disahkan"))),
      h("div", { class: "grid" },
        card(t("Youth vs overall unemployment", "Pengangguran belia berbanding keseluruhan"), t(`The youth rate peaked at ${v("youth.u_rate_15_24.max")}% (${LM.pd("youth.u_rate_15_24.max")}).`, `Kadar belia memuncak pada ${v("youth.u_rate_15_24.max")}% (${LM.pd("youth.u_rate_15_24.max")}).`),
          LM.line([ser("an_youth", "date", "u_rate_15_24", t("Age 15-24", "Umur 15-24"), 1), ser("an_youth", "date", "u_rate_total", t("All ages", "Semua umur"), 0)], { unit: "%", title: t("Unemployment rate, youth and total", "Kadar pengangguran, belia dan keseluruhan") })),
        card(t("How long people stay unemployed", "Tempoh menganggur"), t(`Long-term unemployment (over 12 months) is now ${n(LM.rows("an_duration_mix").at(-1).long_term, 1)}% of the unemployed who are actively looking.`, `Pengangguran jangka panjang (lebih 12 bulan) kini ${n(LM.rows("an_duration_mix").at(-1).long_term, 1)}% daripada penganggur yang aktif mencari kerja.`),
          LM.line([ser("an_duration_mix", "date", "short_3mo", t("Up to 3 months", "Sehingga 3 bulan"), 2), ser("an_duration_mix", "date", "mid_4_6mo", "4-6", 0), ser("an_duration_mix", "date", "mid_7_12mo", "7-12", 4), ser("an_duration_mix", "date", "long_term", t("Over 12 months", "Lebih 12 bulan"), 1)], { unit: "%", title: t("Unemployment duration mix", "Campuran tempoh pengangguran") }),
          t("Bucket boundaries as published; not independently verified.", "Sempadan kategori mengikut terbitan; belum disahkan secara bebas.")),
        card(t("Women and men in the labour force", "Wanita dan lelaki dalam tenaga buruh"), t(`The participation gap narrowed from ${v("gender.p_gap.first")} to ${v("gender.p_gap.min")} points (${LM.per("gender.p_gap.min")}), then widened to ${v("gender.p_gap.latest")} (${LM.per("gender.p_gap.latest")}).`, `Jurang penyertaan mengecil daripada ${v("gender.p_gap.first")} kepada ${v("gender.p_gap.min")} mata (${LM.per("gender.p_gap.min")}), kemudian melebar kepada ${v("gender.p_gap.latest")} (${LM.per("gender.p_gap.latest")}).`),
          LM.line([ser("an_gender_year", "date", "p_rate_male", t("Men", "Lelaki"), 0), ser("an_gender_year", "date", "p_rate_female", t("Women", "Wanita"), 3)], { unit: "%", xKind: "y", title: t("Participation rate by sex", "Kadar penyertaan mengikut jantina") }), t("Annual series.", "Siri tahunan.")),
        card(t("Seasonality", "Musim"), t("Gap between the raw and seasonally adjusted unemployment rate, by calendar month.", "Beza antara kadar mentah dan pelarasan bermusim mengikut bulan kalendar."),
          LM.bars(LM.rows("an_seasonality").map((r) => ({ label: new Intl.DateTimeFormat(LM.lang === "ms" ? "ms-MY" : "en-GB", { month: "long", timeZone: "UTC" }).format(Date.UTC(2000, r.month - 1, 1)), value: r.avg_nsa_minus_sa_pp })), { fmt: (x) => n(x, 2), unit: " pp", title: t("Average seasonal gap", "Purata beza bermusim") }))));
  }

  // ------------------------------------------------------------------ pay
  function pay() {
    const last = LM.rows("an_real_wage_compare").at(-1);
    return page(t("Pay and productivity", "Gaji dan produktiviti"),
      t(`Median monthly pay from the household survey. Real pay here is deflated with the consumer price index (base 2010), not DOSM's own real series (they differ; see the note).`, `Gaji bulanan median daripada tinjauan isi rumah. Gaji sebenar di sini dinyahflasi dengan indeks harga pengguna (asas 2010), bukan siri sebenar DOSM sendiri (ia berbeza; lihat nota).`),
      h("div", { class: "kpis" },
        kpi(t("Median monthly wage", "Gaji bulanan median"), `RM ${n(LM.val("wage.median.latest"), 0)}`, LM.per("wage.median.latest")),
        kpi(t("Real growth, 2015-2025", "Pertumbuhan sebenar, 2015-2025"), `${v("wage.real_median.cagr_cpi_2015")}${t("%/yr", "%/thn")}`, t("CPI-deflated median", "Median dinyahflasi IHP")),
        kpi(t("Mean / median", "Min / median"), `${v("wage.mean_over_median.latest", 2)}x`, t("Higher = more skewed to top earners", "Lebih tinggi = condong kepada berpendapatan tinggi")),
        kpi(t("Women / men median pay", "Gaji median wanita / lelaki"), `${v("gender.wage_ratio.latest", 3)}`, LM.per("gender.wage_ratio.latest"))),
      h("div", { class: "grid" },
        card(t("Nominal and real median wage", "Gaji median nominal dan sebenar"), t(`Real median pay grew ${v("wage.real_median.cagr_cpi")}% a year since ${LM.per("wage.real_median.cagr_cpi").slice(0, 4)}.`, `Gaji median sebenar tumbuh ${v("wage.real_median.cagr_cpi")}% setahun sejak ${LM.per("wage.real_median.cagr_cpi").slice(0, 4)}.`),
          LM.line([ser("an_real_wage_compare", "date", "nominal_median", t("Nominal (RM)", "Nominal (RM)"), 0), ser("an_real_wage_compare", "date", "real_median_cpi_2010rm", t("Real, CPI-deflated (2010 RM)", "Sebenar, nyahflasi IHP (RM 2010)"), 2), ser("an_real_wage_compare", "date", "real_median_dosm", t("Real, DOSM series", "Sebenar, siri DOSM"), 1)], { xKind: "y", fmt: (y) => n(y, 0), title: t("Median monthly wage", "Gaji bulanan median") }),
          t(`DOSM's real series implies ${v("wage.implied_deflator.cagr_2015", 2)}%/yr inflation versus CPI ${n(LM.val("wage.implied_deflator.cagr_2015") - LM.val("wage.deflator_gap_vs_cpi"), 2)}%/yr (2015-2025), so it overstates real growth.`, `Siri sebenar DOSM membayangkan inflasi ${v("wage.implied_deflator.cagr_2015", 2)}%/thn berbanding IHP ${n(LM.val("wage.implied_deflator.cagr_2015") - LM.val("wage.deflator_gap_vs_cpi"), 2)}%/thn (2015-2025), maka ia melebihkan pertumbuhan sebenar.`)),
        card(t("Productivity vs pay", "Produktiviti berbanding gaji"), t(`Output per worker grew ${v("pvw.output_per_worker.cagr")}%/yr; real median pay ${v("pvw.real_median_wage.cagr")}%/yr (2015-2025). Gap in 2025: ${v("pvw.gap_pts")} index points.`, `Output setiap pekerja tumbuh ${v("pvw.output_per_worker.cagr")}%/thn; gaji median sebenar ${v("pvw.real_median_wage.cagr")}%/thn (2015-2025). Jurang 2025: ${v("pvw.gap_pts")} mata indeks.`),
          LM.line([ser("an_productivity_vs_wages", "date", "output_per_worker_idx", t("Output per worker", "Output setiap pekerja"), 0), ser("an_productivity_vs_wages", "date", "real_median_wage_idx", t("Real median wage", "Gaji median sebenar"), 2), ser("an_productivity_vs_wages", "date", "employment_idx", t("Employment", "Pekerjaan"), 5)], { xKind: "y", ref: 100, title: t("Index, 2015 = 100", "Indeks, 2015 = 100") }), t("Index, 2015 = 100.", "Indeks, 2015 = 100.")),
        card(t("Pay by education", "Gaji mengikut pendidikan"), t(`Degree holders earn ${v("wage.tertiary.median_latest", 0)} vs ${v("wage.secondary.median_latest", 0)} RM for secondary (median, ${LM.per("wage.tertiary.median_latest")}).`, `Pemegang ijazah memperoleh RM ${v("wage.tertiary.median_latest", 0)} berbanding RM ${v("wage.secondary.median_latest", 0)} untuk menengah (median, ${LM.per("wage.tertiary.median_latest")}).`),
          LM.line([ser("an_education_premium", "date", "tertiary", t("Tertiary", "Tertiari"), 0), ser("an_education_premium", "date", "secondary", t("Secondary", "Menengah"), 1), ser("an_education_premium", "date", "primary", t("Primary", "Rendah"), 2), ser("an_education_premium", "date", "none", t("No formal education", "Tiada pendidikan"), 3)], { xKind: "y", fmt: (y) => n(y, 0), title: t("Median monthly wage by education (RM)", "Gaji median bulanan mengikut pendidikan (RM)") })),
        card(t("Share of income to employees", "Bahagian pendapatan kepada pekerja"), t(`Compensation of employees was ${v("labour_share.latest")}% of GDP in ${LM.per("labour_share.latest")} (peak ${v("labour_share.peak")}% in ${LM.per("labour_share.peak")}).`, `Pampasan pekerja ${v("labour_share.latest")}% daripada KDNK pada ${LM.per("labour_share.latest")} (puncak ${v("labour_share.peak")}% pada ${LM.per("labour_share.peak")}).`),
          LM.line([ser("an_labour_share", "year", "labour_share_pct", t("Employees (compensation)", "Pekerja (pampasan)"), 0), ser("an_labour_share", "year", "operating_surplus_share_pct", t("Operating surplus", "Lebihan operasi"), 1)], { unit: "%", xKind: "y", title: t("Share of GDP", "Bahagian KDNK") }),
          t("Self-employed income sits in operating surplus, so the employee share is understated (not verified in DOSM notes).", "Pendapatan bekerja sendiri berada dalam lebihan operasi, maka bahagian pekerja dianggar rendah (tidak disahkan dalam nota DOSM)."))));
  }


  // ------------------------------------------------------------------ wages (detail)
  const LABELS = {
    managers: ["Managers", "Pengurus"], professionals: ["Professionals", "Profesional"], technicians: ["Technicians", "Juruteknik"], clerical: ["Clerical support", "Sokongan perkeranian"],
    service_sales: ["Service and sales", "Perkhidmatan dan jualan"], agriculture: ["Skilled agriculture", "Pertanian mahir"], craft: ["Craft and trades", "Pertukangan"], operators: ["Plant and machine operators", "Operator loji dan mesin"], elementary: ["Elementary", "Asas"],
    none: ["No formal schooling", "Tiada persekolahan formal"], primary: ["Primary", "Rendah"], secondary: ["Secondary", "Menengah"], tertiary: ["Tertiary", "Tertiari"],
    degree: ["Degree", "Ijazah"], diploma: ["Diploma", "Diploma"], spm: ["SPM", "SPM"], stpm: ["STPM", "STPM"],
    low_skilled: ["Low-skilled", "Berkemahiran rendah"], semi_skilled: ["Semi-skilled", "Separa mahir"], skilled: ["Skilled", "Mahir"],
    urban: ["Urban", "Bandar"], rural: ["Rural", "Luar bandar"], bumi: ["Bumiputera", "Bumiputera"], chinese: ["Chinese", "Cina"], indian: ["Indian", "India"], other: ["Other", "Lain-lain"], citizen: ["Citizens", "Warganegara"], noncitizen: ["Non-citizens", "Bukan warganegara"],
    male: ["Men", "Lelaki"], female: ["Women", "Wanita"], below_20: ["Under 20", "Bawah 20"], "65_above": ["65 and over", "65 dan ke atas"],
    manufacturing: ["Manufacturing", "Pembuatan"], services: ["Services", "Perkhidmatan"], mining: ["Mining", "Perlombongan"], construction: ["Construction", "Pembinaan"], agriculture_sector: ["Agriculture", "Pertanian"],
    beverages_tobacco: ["Beverages and tobacco", "Minuman dan tembakau"], electrical_electronic: ["Electrical and electronics", "Elektrik dan elektronik"], food: ["Food", "Makanan"], minerals_metals: ["Minerals and metals", "Mineral dan logam"],
    petroleum_chemical: ["Petroleum and chemicals", "Petroleum dan kimia"], textiles_apparel: ["Textiles and apparel", "Tekstil dan pakaian"], transport_other: ["Transport equipment and other", "Peralatan pengangkutan dan lain-lain"], wood_paper: ["Wood and paper", "Kayu dan kertas"],
    finance_insurance: ["Finance and insurance", "Kewangan dan insurans"], food_accommodation: ["Food and accommodation", "Makanan dan penginapan"], info_comm: ["Information and communication", "Maklumat dan komunikasi"],
    realestate_business: ["Real estate and business", "Hartanah dan perniagaan"], transport_storage: ["Transport and storage", "Pengangkutan dan penyimpanan"], utilities: ["Utilities", "Utiliti"], wholesale_retail: ["Wholesale and retail", "Borong dan runcit"],
  };
  const lab = (k) => (LABELS[k] ? t(LABELS[k][0], LABELS[k][1]) : String(k).replace(/_/g, " "));
  const DIMS = { age: ["Age", "Umur"], education: ["Education", "Pendidikan"], certificate: ["Certificate", "Sijil"], occupation: ["Occupation", "Pekerjaan"], industry: ["Industry", "Industri"], sector: ["Sector", "Sektor"], skill: ["Skill level", "Tahap kemahiran"], strata: ["Urban / rural", "Bandar / luar bandar"], ethnicity: ["Ethnicity and citizenship", "Etnik dan kewarganegaraan"] };
  // "share_below_<x>", "share_<a>_<b>", "share_<a>_plus": turn the column name into a readable pay band without typing any amount.
  const band = (col) => {
    const p = col.replace(/^share_/, "").split("_"), rm = (x) => `RM ${n(Number(x), 0)}`;
    return p[0] === "below" ? t(`Below ${rm(p[1])}`, `Bawah ${rm(p[1])}`) : p[1] === "plus" ? t(`${rm(p[0])} and over`, `${rm(p[0])} ke atas`) : t(`${rm(p[0])} to ${rm(p[1])}`, `${rm(p[0])} hingga ${rm(p[1])}`);
  };

  function wages() {
    const f = (d) => (x) => (x == null ? "—" : n(x, d));
    const rm0 = (x) => n(x, 0);
    const dim = LM.rows("an_wage_dimensions_latest"), gen = LM.rows("an_gender_pay_latest"), dist = LM.rows("an_formal_distribution");
    const of = (d) => dim.filter((r) => r.dimension === d);
    const medBars = (d, title, order) => LM.bars(of(d).map((r) => ({ label: lab(r.category), value: r.median })).sort(order ? () => 0 : (a, b) => b.value - a.value), { fmt: rm0, title });
    const bandCols = LM.table("an_formal_distribution").cols.filter((c) => c.startsWith("share_"));
    const joined = dim.map((r) => { const g = gen.find((x) => x.dimension === r.dimension && x.category === r.category); return { ...r, dim_label: t(...DIMS[r.dimension]), cat_label: lab(r.category), ratio: g ? g.ratio_f_over_m : null }; });
    const ageGap = gen.filter((r) => r.dimension === "age").map((r) => ({ label: lab(r.category), value: r.ratio_f_over_m }));
    const ind = LM.rows("an_formal_industry").map((r) => ({ label: lab(r.industry), value: r.median })).sort((a, b) => b.value - a.value);
    const demo = LM.rows("an_formal_demographics").map((r) => ({ ...r, cat_label: lab(r.category), dim_label: t(...({ sex: ["Sex", "Jantina"], age: ["Age", "Umur"], ethnicity: ["Ethnicity", "Etnik"] }[r.dimension])) }));
    const cmp = LM.rows("an_wage_sources_compare");
    return page(t("Pay in detail", "Gaji terperinci"),
      t(`Two sources, kept apart: the household survey (${LM.per("wage.median.latest")}, everyone who is paid, by occupation, education, age and more) and the monthly record of formal-sector employees (${LM.pd("formal.median.latest")}, covering ${v("formal.vs_survey.coverage", 0)}% as many people as the survey). Medians are used because a few very high earners pull the mean up.`,
        `Dua sumber, diasingkan: tinjauan isi rumah (${LM.per("wage.median.latest")}, semua yang bergaji, mengikut pekerjaan, pendidikan, umur dan lain-lain) dan rekod bulanan pekerja sektor formal (${LM.pd("formal.median.latest")}, meliputi ${v("formal.vs_survey.coverage", 0)}% daripada bilangan orang dalam tinjauan). Median digunakan kerana segelintir berpendapatan sangat tinggi menaikkan min.`),
      h("div", { class: "kpis" },
        kpi(t("Formal median pay", "Gaji median formal"), `RM ${n(LM.val("formal.median.latest"), 0)}`, t(`${sgn(LM.val("formal.median.yoy_pct"))}% vs a year earlier`, `${sgn(LM.val("formal.median.yoy_pct"))}% berbanding setahun lalu`)),
        kpi(t("Top / bottom tenth", "Sepersepuluh atas / bawah"), `${v("formal.p90_over_p10.latest", 1)}x`, t(`${v("formal.p90_over_p10.first", 1)}x at the start of the series`, `${v("formal.p90_over_p10.first", 1)}x pada awal siri`)),
        kpi(t("Lowest pay band", "Jalur gaji terendah"), `${v("formal.share_below_2000.latest")}%`, t(`of employees, from ${v("formal.share_below_2000.first")}% at the start`, `pekerja, daripada ${v("formal.share_below_2000.first")}% pada awal`)),
        kpi(t("Real pay, bottom tenth", "Gaji sebenar, sepersepuluh bawah"), `${sgn(LM.val("formal.real_p10_yoy.latest"))}%`, t(`vs a year earlier, after prices (${LM.pd("formal.real_p10_yoy.latest")})`, `berbanding setahun lalu, selepas harga (${LM.pd("formal.real_p10_yoy.latest")})`))),
      h("div", { class: "grid" },
        card(t("Formal pay: bottom, middle and top", "Gaji formal: bawah, tengah dan atas"), t("Monthly pay at the 10th, 50th (median) and 90th percentile of formal-sector employees.", "Gaji bulanan pada persentil ke-10, ke-50 (median) dan ke-90 pekerja sektor formal."),
          LM.line([ser("an_formal_distribution", "date", "p10", t("Bottom tenth (P10)", "Sepersepuluh bawah (P10)"), 0), ser("an_formal_distribution", "date", "p50", t("Median", "Median"), 1), ser("an_formal_distribution", "date", "p90", t("Top tenth (P90)", "Sepersepuluh atas (P90)"), 2)], { fmt: rm0, title: t("Formal monthly pay by percentile (RM)", "Gaji bulanan formal mengikut persentil (RM)") }),
          t("Monthly series; individual months can jump because the median sits on round pay figures.", "Siri bulanan; bulan tertentu boleh melonjak kerana median jatuh pada angka gaji bulat.")),
        card(t("Real pay growth by pay level", "Pertumbuhan gaji sebenar mengikut tahap gaji"), t("Year-on-year change after the consumer price index, for the bottom, middle and top of formal pay.", "Perubahan tahun ke tahun selepas indeks harga pengguna, bagi bawah, tengah dan atas gaji formal."),
          LM.line([ser("an_formal_real_yoy", "date", "p10_real_yoy_pct", t("Bottom tenth", "Sepersepuluh bawah"), 0), ser("an_formal_real_yoy", "date", "p50_real_yoy_pct", t("Median", "Median"), 1), ser("an_formal_real_yoy", "date", "p90_real_yoy_pct", t("Top tenth", "Sepersepuluh atas"), 2)], { unit: "%", ref: 0, title: t("Real pay growth by percentile (%)", "Pertumbuhan gaji sebenar mengikut persentil (%)") }),
          t("If the bottom tenth gains more than the rest, a minimum-wage change is one possible reason; this is a hypothesis and is not tested here.", "Jika sepersepuluh bawah naik lebih daripada yang lain, perubahan gaji minimum ialah satu sebab yang mungkin; ini hipotesis dan tidak diuji di sini.")),
        card(t("Share of employees by pay band", "Bahagian pekerja mengikut jalur gaji"), t("Share of formal-sector employees in each monthly pay band.", "Bahagian pekerja sektor formal dalam setiap jalur gaji bulanan."),
          LM.line(bandCols.map((c, i) => ser("an_formal_distribution", "date", c, band(c), i)), { unit: "%", zero: true, title: t("Employees by pay band (%)", "Pekerja mengikut jalur gaji (%)") })),
        card(t("Median pay by occupation", "Gaji median mengikut pekerjaan"), t(`Household survey, ${LM.per("wage.occupation.highest")}.`, `Tinjauan isi rumah, ${LM.per("wage.occupation.highest")}.`), medBars("occupation", t("Median pay by occupation (RM)", "Gaji median mengikut pekerjaan (RM)"))),
        card(t("Median pay by age", "Gaji median mengikut umur"), t("Household survey, by age group.", "Tinjauan isi rumah, mengikut kumpulan umur."), medBars("age", t("Median pay by age (RM)", "Gaji median mengikut umur (RM)"), true)),
        card(t("Median pay by qualification", "Gaji median mengikut kelayakan"), t("Highest certificate held.", "Sijil tertinggi dipegang."), medBars("certificate", t("Median pay by certificate (RM)", "Gaji median mengikut sijil (RM)"))),
        card(t("Median pay by industry", "Gaji median mengikut industri"), t("Official industry names (English); household survey.", "Nama industri rasmi (Inggeris); tinjauan isi rumah."), medBars("industry", t("Median pay by industry (RM)", "Gaji median mengikut industri (RM)"))),
        card(t("Women's pay relative to men's, by age", "Gaji wanita berbanding lelaki, mengikut umur"), t(`Ratio of women's to men's median pay; 1 means equal. Women earn less in ${v("gender.pay.share_cells_female_lower", 0)}% of the ${LM.rows("an_gender_pay_latest").length} groups compared.`, `Nisbah gaji median wanita kepada lelaki; 1 bermaksud sama. Wanita memperoleh kurang dalam ${v("gender.pay.share_cells_female_lower", 0)}% daripada ${LM.rows("an_gender_pay_latest").length} kumpulan dibandingkan.`),
          LM.bars(ageGap, { fmt: (x) => n(x, 2), title: t("Women's median pay as a share of men's, by age", "Gaji median wanita sebagai nisbah gaji lelaki, mengikut umur") }),
          t("Groups are not adjusted for hours, experience or job type, so a ratio below 1 is a gap, not proof of unequal pay for equal work.", "Kumpulan tidak dilaraskan untuk jam, pengalaman atau jenis kerja, maka nisbah di bawah 1 ialah jurang, bukan bukti gaji tidak sama untuk kerja sama.")),
        card(t("Formal pay by industry", "Gaji formal mengikut industri"), t(`Median monthly pay of formal-sector employees, ${LM.pd("formal.industry.highest")}; manufacturing and services industries only.`, `Gaji bulanan median pekerja sektor formal, ${LM.pd("formal.industry.highest")}; hanya industri pembuatan dan perkhidmatan.`), LM.bars(ind, { fmt: rm0, title: t("Formal median pay by industry (RM)", "Gaji median formal mengikut industri (RM)") })),
        card(t("Formal pay by sex, age and ethnicity", "Gaji formal mengikut jantina, umur dan etnik"), "", LM.sortTable([
          { key: "dim_label", label: t("Group", "Kumpulan") }, { key: "cat_label", label: t("Category", "Kategori") }, { key: "employees", label: t("Employees", "Pekerja"), fmt: f(0) },
          { key: "median", label: t("Median RM", "Median RM"), fmt: f(0) }, { key: "median_yoy_pct", label: t("Change vs year ago %", "Perubahan setahun %"), fmt: f(1) }], demo, { label: t("Formal pay by group", "Gaji formal mengikut kumpulan") }),
          t("Formal-sector records and the survey measure different groups of workers; see the caveat at the bottom of the page.", "Rekod sektor formal dan tinjauan mengukur kumpulan pekerja berbeza; lihat kaveat di bahagian bawah halaman."), true),
        card(t("All pay groups, household survey", "Semua kumpulan gaji, tinjauan isi rumah"), t(`${joined.length} groups in ${LM.per("wage.median.latest")}, with women's pay as a share of men's where published.`, `${joined.length} kumpulan pada ${LM.per("wage.median.latest")}, dengan gaji wanita sebagai nisbah gaji lelaki jika diterbitkan.`), LM.sortTable([
          { key: "dim_label", label: t("Group", "Kumpulan") }, { key: "cat_label", label: t("Category", "Kategori") }, { key: "recipients_k", label: t("Recipients, thousands", "Penerima, ribu"), fmt: f(1) },
          { key: "median", label: t("Median RM", "Median RM"), fmt: f(0) }, { key: "mean", label: t("Mean RM", "Min RM"), fmt: f(0) }, { key: "median_cagr_pct", label: t("Median growth %/yr", "Pertumbuhan median %/thn"), fmt: f(1) }, { key: "ratio", label: t("Women / men", "Wanita / lelaki"), fmt: f(2) }], joined, { label: t("All pay groups", "Semua kumpulan gaji"), sort: "median", dir: -1 }),
          t("Click a column heading to sort. Categories within a group can overlap with other groups (for example, citizens and ethnic groups), so do not add them up.", "Klik tajuk lajur untuk isih. Kategori dalam satu kumpulan boleh bertindih dengan kumpulan lain (contohnya warganegara dan kumpulan etnik), maka jangan jumlahkan."), true),
        card(t("Do the two sources agree?", "Adakah kedua-dua sumber selari?"), t(`The formal records cover about ${v("formal.vs_survey.coverage", 0)}% as many people as the survey, and the medians are close (ratio ${v("formal.vs_survey.median_ratio", 2)}).`, `Rekod formal meliputi kira-kira ${v("formal.vs_survey.coverage", 0)}% daripada bilangan orang dalam tinjauan, dan median hampir sama (nisbah ${v("formal.vs_survey.median_ratio", 2)}).`), LM.sortTable([
          { key: "year", label: t("Year", "Tahun") }, { key: "survey_median", label: t("Survey median RM", "Median tinjauan RM"), fmt: f(0) }, { key: "formal_avg_of_monthly_medians", label: t("Formal, average of monthly medians RM", "Formal, purata median bulanan RM"), fmt: f(0) },
          { key: "survey_recipients_k", label: t("Survey recipients, thousands", "Penerima tinjauan, ribu"), fmt: f(0) }, { key: "formal_avg_employees_k", label: t("Formal employees, thousands", "Pekerja formal, ribu"), fmt: f(0) }], cmp, { label: t("Source comparison", "Perbandingan sumber") }),
          t("The formal figure is an average of monthly medians, not a yearly median, so a small gap is expected.", "Angka formal ialah purata median bulanan, bukan median tahunan, maka sedikit beza dijangka."), true)),
      cav("A05"), cav("A04"));
  }

  // ------------------------------------------------------------------ prices
  function prices() {
    const div = LM.rows("an_coicop_inflation").filter((r) => r.division !== "overall");
    const all = LM.rows("an_coicop_inflation").find((r) => r.division === "overall");
    const f = (d) => (x) => (x == null ? "—" : n(x, d));
    const byCagr = [...div].sort((a, b) => b.cagr_pct - a.cagr_pct);
    const ends = [...byCagr.slice(0, 2), ...byCagr.slice(-2)];
    const gapRows = LM.rows("an_cpi_lowincome_gap").filter((r) => r.division !== "overall"), urbanRows = LM.rows("an_cpi_urban_rural").filter((r) => r.division !== "overall");
    const piv = new Map();
    LM.rows("an_state_division_cagr").forEach((r) => { if (!piv.has(r.state)) piv.set(r.state, { state: r.state }); piv.get(r.state)[r.division === "overall" ? "overall" : "d" + r.division] = r.cagr_pct; });
    const statePivot = [...piv.values()];
    return page(t("Cost of living", "Kos sara hidup"),
      t("Consumer prices by category against pay. Open data has no household spending weights, so no personal inflation rate is computed.", "Harga pengguna mengikut kategori berbanding gaji. Data terbuka tiada pemberat perbelanjaan isi rumah, maka tiada kadar inflasi peribadi dikira."),
      h("div", { class: "kpis" },
        kpi(t("Inflation, latest", "Inflasi, terkini"), `${n(all.yoy_latest_pct, 1)}%`, LM.dstr(all.latest_month)),
        kpi(t("Prices, 2015-2025", "Harga, 2015-2025"), `+${v("cpi.overall.cum_change_2015", 1)}%`, t("All items", "Semua item")),
        kpi(t("Food prices, 2015-2025", "Harga makanan, 2015-2025"), `+${v("necessities.food.cum_change", 1)}%`, ""),
        kpi(t("Median wage, 2015-2025", "Gaji median, 2015-2025"), `+${v("necessities.wage.cum_change", 1)}%`, t("Nominal", "Nominal")),
        kpi(t("Core inflation", "Inflasi teras"), `${v("core.yoy_latest", 2)}%`, t(`vs ${v("cpi.overall.yoy_latest", 2)}% headline (${LM.pd("core.yoy_latest")})`, `berbanding ${v("cpi.overall.yoy_latest", 2)}% keseluruhan (${LM.pd("core.yoy_latest")})`)),
        kpi(t("Low-income prices", "Harga berpendapatan rendah"), `${v("lowincome.cagr", 2)}${t("%/yr", "%/thn")}`, t(`vs ${v("cpi.overall.cagr_2015", 2)}%/yr for all households`, `berbanding ${v("cpi.overall.cagr_2015", 2)}%/thn untuk semua isi rumah`))),
      h("div", { class: "grid" },
        card(t("Wages against necessities", "Gaji berbanding keperluan"), t("Index, 2015 = 100. A line above the wage line means that item became more expensive relative to pay.", "Indeks, 2015 = 100. Garisan di atas garisan gaji bermaksud item itu menjadi lebih mahal berbanding gaji."),
          LM.line([ser("an_wage_vs_necessities", "year", "wage_median_idx", t("Median wage", "Gaji median"), 0), ser("an_wage_vs_necessities", "year", "cpi_food_idx", t("Food", "Makanan"), 1), ser("an_wage_vs_necessities", "year", "cpi_housing_idx", t("Housing & utilities", "Perumahan & utiliti"), 3), ser("an_wage_vs_necessities", "year", "cpi_overall_idx", t("All items", "Semua item"), 5)], { xKind: "y", ref: 100, title: t("Wage and price indices", "Indeks gaji dan harga") })),
        card(t("Price change by category", "Perubahan harga mengikut kategori"), t("Cumulative change in the consumer price index since 2015, by official category.", "Perubahan kumulatif indeks harga pengguna sejak 2015 mengikut kategori rasmi."),
          LM.bars(div.map((r) => ({ label: r.name, value: r.cum_change_pct })).sort((a, b) => b.value - a.value), { unit: "%", fmt: (x) => n(x, 1), title: t("Cumulative price change by category", "Perubahan harga kumulatif mengikut kategori") }),
          t("Cumulative change over the common window in the pipeline; categories are COICOP divisions.", "Perubahan kumulatif untuk tempoh sepunya dalam saluran data; kategori ialah bahagian COICOP.")),
        card(t("Headline and core inflation", "Inflasi keseluruhan dan teras"), t(`Year-on-year change in the consumer price index, all items and core (the index DOSM publishes separately as core). Latest: headline ${v("cpi.overall.yoy_latest", 2)}%, core ${v("core.yoy_latest", 2)}% (${LM.pd("core.yoy_latest")}).`, `Perubahan tahun ke tahun indeks harga pengguna, semua item dan teras (indeks yang DOSM terbitkan berasingan sebagai teras). Terkini: keseluruhan ${v("cpi.overall.yoy_latest", 2)}%, teras ${v("core.yoy_latest", 2)}% (${LM.pd("core.yoy_latest")}).`),
          LM.line([ser("an_cpi_core_monthly", "date", "headline_yoy_pct", t("Headline", "Keseluruhan"), 0), ser("an_cpi_core_monthly", "date", "core_yoy_pct", t("Core", "Teras"), 1)], { unit: "%", ref: 0, title: t("Headline and core inflation (%)", "Inflasi keseluruhan dan teras (%)") }),
          t(`The widest gap between the two was ${v("core.headline_minus_core_max", 1)} points (${LM.per("core.headline_minus_core_max")}). DOSM's definition of core is not reproduced here.`, `Jurang terluas antara keduanya ialah ${v("core.headline_minus_core_max", 1)} mata (${LM.per("core.headline_minus_core_max")}). Takrif teras DOSM tidak dihasilkan semula di sini.`)),
        card(t("Do the lowest-paid keep up with prices?", "Adakah yang bergaji terendah mengikut harga?"), t(`Formal pay growth at the bottom tenth against the low-income price index and its food component, year on year. Latest after prices: ${sgn(LM.val("p10.real_vs_lowincome_cpi.latest"), 2)}% (${LM.pd("p10.real_vs_lowincome_cpi.latest")}); months below zero: ${v("p10.negative_months_vs_lowincome_cpi", 0)}.`, `Pertumbuhan gaji formal sepersepuluh bawah berbanding indeks harga berpendapatan rendah dan komponen makanannya, tahun ke tahun. Terkini selepas harga: ${sgn(LM.val("p10.real_vs_lowincome_cpi.latest"), 2)}% (${LM.pd("p10.real_vs_lowincome_cpi.latest")}); bulan di bawah sifar: ${v("p10.negative_months_vs_lowincome_cpi", 0)}.`),
          LM.line([ser("an_formal_p10_vs_lowincome_prices", "date", "p10_yoy_pct", t("Pay, bottom tenth", "Gaji, sepersepuluh bawah"), 0), ser("an_formal_p10_vs_lowincome_prices", "date", "lowincome_cpi_yoy_pct", t("Low-income prices, all items", "Harga berpendapatan rendah, semua item"), 1), ser("an_formal_p10_vs_lowincome_prices", "date", "lowincome_food_yoy_pct", t("Low-income prices, food", "Harga berpendapatan rendah, makanan"), 2)], { unit: "%", ref: 0, title: t("Bottom-tenth pay and low-income prices (% a year)", "Gaji sepersepuluh bawah dan harga berpendapatan rendah (% setahun)") }),
          t("Formal-sector pay only (not the whole workforce), and the bottom tenth moves a lot month to month.", "Gaji sektor formal sahaja (bukan seluruh tenaga kerja), dan sepersepuluh bawah banyak berubah dari bulan ke bulan.")),
        card(t("Fastest and slowest-rising categories", "Kategori naik paling pantas dan paling perlahan"), t("Price index for the two categories that rose fastest and the two that rose slowest since the start year, with all items; start year = 100.", "Indeks harga bagi dua kategori yang naik paling pantas dan dua paling perlahan sejak tahun mula, dengan semua item; tahun mula = 100."),
          LM.line([...ends.map((r, i) => ser("an_coicop_index_path", "year", `idx_${r.division}`, r.name, i)), ser("an_coicop_index_path", "year", "idx_overall", t("All items", "Semua item"), 5)], { xKind: "y", ref: 100, title: t("Fastest and slowest-rising price categories (start year = 100)", "Kategori harga naik paling pantas dan paling perlahan (tahun mula = 100)") }),
          t("Category names are DOSM's English names.", "Nama kategori ialah nama Inggeris DOSM.")),
        card(t("Low-income households versus all households", "Isi rumah berpendapatan rendah berbanding semua isi rumah"), t(`Yearly price growth in DOSM's low-income index minus the all-households index, by category (percentage points). Overall: ${v("lowincome.cagr", 2)}% against ${v("cpi.overall.cagr_2015", 2)}% a year. Positive means prices rose faster for low-income households.`, `Pertumbuhan harga tahunan dalam indeks berpendapatan rendah DOSM tolak indeks semua isi rumah, mengikut kategori (mata peratus). Keseluruhan: ${v("lowincome.cagr", 2)}% berbanding ${v("cpi.overall.cagr_2015", 2)}% setahun. Positif bermaksud harga naik lebih pantas bagi isi rumah berpendapatan rendah.`),
          LM.bars([...gapRows].sort((a, b) => b.cagr_gap_pp - a.cagr_gap_pp).map((r) => ({ label: r.name, value: r.cagr_gap_pp })), { fmt: (x) => n(x, 2), title: t("Low-income minus all-households price growth by category (points a year)", "Pertumbuhan harga berpendapatan rendah tolak semua isi rumah mengikut kategori (mata setahun)") }),
          t("The two indices use DOSM's own definition of low-income households and the same categories; their spending weights are not published, so the overall gap cannot be traced to categories.", "Kedua-dua indeks guna takrif isi rumah berpendapatan rendah DOSM sendiri dan kategori sama; pemberat perbelanjaannya tidak diterbitkan, maka jurang keseluruhan tidak boleh dijejak kepada kategori.")),
        card(t("Urban versus rural prices", "Harga bandar berbanding luar bandar"), t(`Yearly price growth in rural minus urban areas, by category (percentage points). Overall: urban ${v("strata.urban.cagr", 2)}%, rural ${v("strata.rural.cagr", 2)}% a year. Price levels are not compared, only growth.`, `Pertumbuhan harga tahunan luar bandar tolak bandar, mengikut kategori (mata peratus). Keseluruhan: bandar ${v("strata.urban.cagr", 2)}%, luar bandar ${v("strata.rural.cagr", 2)}% setahun. Paras harga tidak dibandingkan, hanya pertumbuhan.`),
          LM.bars([...urbanRows].sort((a, b) => b.rural_minus_urban_cagr_pp - a.rural_minus_urban_cagr_pp).map((r) => ({ label: r.name, value: r.rural_minus_urban_cagr_pp })), { fmt: (x) => n(x, 2), title: t("Rural minus urban price growth by category (points a year)", "Pertumbuhan harga luar bandar tolak bandar mengikut kategori (mata setahun)") })),
        card(t("Price growth by state and category", "Pertumbuhan harga mengikut negeri dan kategori"), t(`Average yearly price growth over ${LM.per("state.cpi.overall.spread_pp").replace("..", "-")}, for ${statePivot.length} states and territories. Each state's index has its own base year, so only growth, not the level, is comparable. The spread between states for all items is ${v("state.cpi.overall.spread_pp", 2)} points.`, `Purata pertumbuhan harga tahunan sepanjang ${LM.per("state.cpi.overall.spread_pp").replace("..", "-")}, bagi ${statePivot.length} negeri dan wilayah. Indeks setiap negeri mempunyai tahun asasnya sendiri, maka hanya pertumbuhan, bukan paras, boleh dibandingkan. Sebaran antara negeri untuk semua item ialah ${v("state.cpi.overall.spread_pp", 2)} mata.`), LM.sortTable([
          { key: "state", label: t("State", "Negeri") }, { key: "overall", label: t("All items %/yr", "Semua item %/thn"), fmt: f(2) }, { key: "d01", label: t("Food %/yr", "Makanan %/thn"), fmt: f(2) }, { key: "d04", label: t("Housing %/yr", "Perumahan %/thn"), fmt: f(2) },
          { key: "d07", label: t("Transport %/yr", "Pengangkutan %/thn"), fmt: f(2) }, { key: "d06", label: t("Health %/yr", "Kesihatan %/thn"), fmt: f(2) }, { key: "d10", label: t("Education %/yr", "Pendidikan %/thn"), fmt: f(2) }], statePivot, { label: t("State price growth", "Pertumbuhan harga negeri"), sort: "overall", dir: -1 }),
          t("Click a column heading to sort. Categories are COICOP divisions: food 01, housing 04, health 06, transport 07, education 10.", "Klik tajuk lajur untuk isih. Kategori ialah bahagian COICOP: makanan 01, perumahan 04, kesihatan 06, pengangkutan 07, pendidikan 10."), true),
        card(t("All categories", "Semua kategori"), t("Price growth, change and volatility for every category, with the inflation DOSM published for selected years.", "Pertumbuhan harga, perubahan dan kebolehubahan untuk setiap kategori, dengan inflasi yang DOSM terbitkan bagi tahun terpilih."), LM.sortTable([
          { key: "name", label: t("Category", "Kategori") }, { key: "cagr_pct", label: t("Growth %/yr", "Pertumbuhan %/thn"), fmt: f(2) }, { key: "cum_change_pct", label: t("Cumulative %", "Kumulatif %"), fmt: f(1) }, { key: "yoy_latest_pct", label: t("Latest year-on-year %", "Tahun ke tahun terkini %"), fmt: f(2) },
          { key: "relative_price_vs_overall", label: t("Price vs all items", "Harga berbanding semua item"), fmt: f(2) }, { key: "volatility_sd_yoy_pp", label: t("Volatility, points", "Kebolehubahan, mata"), fmt: f(2) },
          { key: "published_inflation_2020_pct", label: t("Published 2020 %", "Diterbitkan 2020 %"), fmt: f(1) }, { key: "published_inflation_2022_pct", label: t("Published 2022 %", "Diterbitkan 2022 %"), fmt: f(1) }], LM.rows("an_coicop_inflation"), { label: t("All price categories", "Semua kategori harga"), sort: "cagr_pct", dir: -1 }),
          t("Price vs all items is the category index divided by the all-items index; above 1 means it became dearer than average. Volatility is the standard deviation of year-on-year changes.", "Harga berbanding semua item ialah indeks kategori dibahagi indeks semua item; di atas 1 bermaksud ia menjadi lebih mahal daripada purata. Kebolehubahan ialah sisihan piawai perubahan tahun ke tahun."), true)),
      cav("A10"), cav("A04"));
  }

  // ------------------------------------------------------------------ states
  function states() {
    const rows = LM.rows("an_state_latest");
    const f = (d) => (x) => (x == null ? "—" : n(x, d));
    return page(t("States", "Negeri"), t("Latest quarter by state. State price indices are each based on 2010 = 100, so only growth, not levels, is comparable between states.", "Suku tahun terkini mengikut negeri. Indeks harga negeri masing-masing berasaskan 2010 = 100, maka hanya pertumbuhan, bukan paras, boleh dibandingkan antara negeri."),
      h("div", { class: "grid" },
        card(t("Unemployment rate", "Kadar pengangguran"), "", LM.bars([...rows].sort((a, b) => b.u_rate - a.u_rate).map((r) => ({ label: r.state, value: r.u_rate })), { unit: "%", title: t("Unemployment rate by state", "Kadar pengangguran mengikut negeri") })),
        card(t("Real wage growth, 2015-2025 (3-year-average ends)", "Pertumbuhan gaji sebenar, 2015-2025 (hujung purata 3 tahun)"), t("Annual growth in the CPI-deflated median wage. State medians are rounded survey figures, so ends are averaged over three years.", "Pertumbuhan tahunan gaji median dinyahflasi IHP. Median negeri ialah angka tinjauan dibundarkan, maka hujung dipuratakan tiga tahun."),
          LM.bars([...rows].filter((r) => r.state_real_median_cagr_robust_pct != null).sort((a, b) => b.state_real_median_cagr_robust_pct - a.state_real_median_cagr_robust_pct).map((r) => ({ label: r.state, value: r.state_real_median_cagr_robust_pct })), { unit: t("%/yr", "%/thn"), title: t("Real wage growth by state", "Pertumbuhan gaji sebenar mengikut negeri") })),
        card(t("State table", "Jadual negeri"), "", LM.sortTable([
          { key: "state", label: t("State", "Negeri") }, { key: "u_rate", label: t("Unemployment %", "Pengangguran %"), fmt: f(1) }, { key: "p_rate", label: t("Participation %", "Penyertaan %"), fmt: f(1) },
          { key: "survey_wage_median", label: t("Median wage RM", "Gaji median RM"), fmt: f(0) }, { key: "output_per_worker_rm", label: t("Output / worker RM", "Output / pekerja RM"), fmt: f(0) },
          { key: "state_real_median_cagr_robust_pct", label: t("Real wage growth %/yr", "Pertumbuhan gaji sebenar %/thn"), fmt: f(1) }], rows, { label: t("State table", "Jadual negeri") }), t("Click a column heading to sort. Output per worker uses the latest year available for that state.", "Klik tajuk lajur untuk isih. Output setiap pekerja guna tahun terkini yang ada bagi negeri itu."), true)));
  }


  // ------------------------------------------------------------------ districts
  function districts() {
    const f = (d) => (x) => (x == null ? "—" : n(x, d));
    const nm = (r, k) => `${r[k]} (${r.state})`;
    const hh = LM.rows("an_household_district"), hx = LM.rows("an_household_district_extremes"), gx = LM.rows("an_geo_extremes");
    const pick = (rows, test) => rows.filter(test).sort((a, b) => a.rank - b.rank);
    const lead = (key, hi, lo) => (LM.val(key) > 0 ? hi : lo);
    const bars = (rows, labelKey, valueKey, unit, title, fmt) => LM.bars(rows.map((r) => ({ label: nm(r, labelKey), value: r[valueKey] })), { unit, title, fmt });
    const nRank = (rows) => rows.length;
    const poor = pick(hx, (r) => r.kind === "poorest"), low = pick(hx, (r) => r.kind === "lowest_income"), rich = pick(hx, (r) => r.kind === "richest");
    const dHi = pick(gx, (r) => r.level === "district" && r.kind === "highest"), dLo = pick(gx, (r) => r.level === "district" && r.kind === "lowest");
    const pHi = pick(gx, (r) => r.level === "parliament" && r.kind === "highest"), pLo = pick(gx, (r) => r.level === "parliament" && r.kind === "lowest");
    return page(t("Districts", "Daerah"),
      t(`Household income and poverty for ${v("district.count", 0)} districts (${LM.per("district.count")}), with district and parliamentary-constituency unemployment from the labour force survey. These are the most local figures in the report; small areas are noisy, so only areas with a large enough labour force are ranked.`,
        `Pendapatan dan kemiskinan isi rumah bagi ${v("district.count", 0)} daerah (${LM.per("district.count")}), serta pengangguran daerah dan kawasan parlimen daripada tinjauan tenaga buruh. Ini angka paling setempat dalam laporan; kawasan kecil bergelora, maka hanya kawasan dengan tenaga buruh cukup besar disusun.`),
      h("div", { class: "kpis" },
        kpi(t("Highest poverty rate", "Kadar kemiskinan tertinggi"), `${v("district.poverty.highest")}%`, LM.raw("district.poverty.highest")?.label),
        kpi(t("Lowest median income", "Pendapatan median terendah"), `RM ${v("district.income_median.lowest", 0)}`, LM.raw("district.income_median.lowest")?.label),
        kpi(t("Highest median income", "Pendapatan median tertinggi"), `RM ${v("district.income_median.highest", 0)}`, LM.raw("district.income_median.highest")?.label),
        kpi(t("Poverty vs unemployment", "Kemiskinan lawan pengangguran"), `r = ${v("district.corr.poverty_vs_unemployment", 2)}`, t("Correlation across districts", "Korelasi merentas daerah"))),
      h("p", { class: "lede" }, t(`Across districts, ${lead("district.corr.poverty_vs_unemployment", "higher", "lower")} poverty goes with ${lead("district.corr.poverty_vs_unemployment", "higher", "lower")} unemployment (r = ${v("district.corr.poverty_vs_unemployment", 2)}) and higher median income goes with ${lead("district.corr.income_vs_unemployment", "higher", "lower")} unemployment (r = ${v("district.corr.income_vs_unemployment", 2)}). This is an association between areas, not proof that one causes the other.`,
        `Merentas daerah, kemiskinan yang ${lead("district.corr.poverty_vs_unemployment", "lebih tinggi", "lebih rendah")} berkait dengan pengangguran yang ${lead("district.corr.poverty_vs_unemployment", "lebih tinggi", "lebih rendah")} (r = ${v("district.corr.poverty_vs_unemployment", 2)}) dan pendapatan median yang lebih tinggi berkait dengan pengangguran yang ${lead("district.corr.income_vs_unemployment", "lebih tinggi", "lebih rendah")} (r = ${v("district.corr.income_vs_unemployment", 2)}). Ini perkaitan antara kawasan, bukan bukti satu menyebabkan yang lain.`)),
      h("div", { class: "grid" },
        card(t("Highest poverty rate", "Kadar kemiskinan tertinggi"), t(`The ${nRank(poor)} districts with the highest share of households in poverty.`, `${nRank(poor)} daerah dengan bahagian isi rumah miskin tertinggi.`), bars(poor, "district", "poverty_pct", "%", t("Highest poverty rate by district", "Kadar kemiskinan tertinggi mengikut daerah"))),
        card(t("Lowest median household income", "Pendapatan median isi rumah terendah"), t("Monthly household income, not individual pay.", "Pendapatan bulanan isi rumah, bukan gaji individu."), bars(low, "district", "income_median", "", t("Lowest median household income by district (RM)", "Pendapatan median isi rumah terendah mengikut daerah (RM)"), (x) => n(x, 0))),
        card(t("Highest median household income", "Pendapatan median isi rumah tertinggi"), t("Monthly household income, not individual pay.", "Pendapatan bulanan isi rumah, bukan gaji individu."), bars(rich, "district", "income_median", "", t("Highest median household income by district (RM)", "Pendapatan median isi rumah tertinggi mengikut daerah (RM)"), (x) => n(x, 0))),
        card(t("Highest unemployment, districts", "Pengangguran tertinggi, daerah"), t(`Districts with the highest unemployment rate (${LM.per("geo.district.u_rate_highest")}); only districts with a large enough labour force are ranked (see the coverage note below).`, `Daerah dengan kadar pengangguran tertinggi (${LM.per("geo.district.u_rate_highest")}); hanya daerah dengan tenaga buruh cukup besar disusun (lihat nota liputan di bawah).`), bars(dHi, "area", "u_rate", "%", t("Highest unemployment by district", "Pengangguran tertinggi mengikut daerah"))),
        card(t("Lowest unemployment, districts", "Pengangguran terendah, daerah"), "", bars(dLo, "area", "u_rate", "%", t("Lowest unemployment by district", "Pengangguran terendah mengikut daerah"))),
        card(t("Highest unemployment, constituencies", "Pengangguran tertinggi, kawasan parlimen"), t(`Parliamentary constituencies, ${LM.per("geo.parliament.u_rate_highest")}. The constituency data is a different year from the district data.`, `Kawasan parlimen, ${LM.per("geo.parliament.u_rate_highest")}. Data parlimen berbeza tahun daripada data daerah.`), bars(pHi, "area", "u_rate", "%", t("Highest unemployment by constituency", "Pengangguran tertinggi mengikut kawasan parlimen"))),
        card(t("Lowest unemployment, constituencies", "Pengangguran terendah, kawasan parlimen"), "", bars(pLo, "area", "u_rate", "%", t("Lowest unemployment by constituency", "Pengangguran terendah mengikut kawasan parlimen"))),
        card(t("District table", "Jadual daerah"), t(`All ${hh.length} districts. A dash means the value is not published or the district is below the labour-force cut-off.`, `Semua ${hh.length} daerah. Tanda — bermaksud nilai tidak diterbitkan atau daerah di bawah had tenaga buruh.`), LM.sortTable([
          { key: "district", label: t("District", "Daerah") }, { key: "state", label: t("State", "Negeri") }, { key: "income_median", label: t("Median income RM", "Pendapatan median RM"), fmt: f(0) },
          { key: "expenditure_mean", label: t("Mean spending RM", "Min perbelanjaan RM"), fmt: f(0) }, { key: "gini", label: t("Gini", "Gini"), fmt: f(2) }, { key: "poverty_pct", label: t("Poverty %", "Kemiskinan %"), fmt: f(1) },
          { key: "u_rate", label: t("Unemployment %", "Pengangguran %"), fmt: f(1) }, { key: "lf_k", label: t("Labour force, thousands", "Tenaga buruh, ribu"), fmt: f(1) }], hh, { label: t("District table", "Jadual daerah"), sort: "poverty_pct", dir: -1 }),
          t("Click a column heading to sort. Income and poverty come from the household income survey; unemployment and labour force from the labour force survey, so the two surveys use different samples.", "Klik tajuk lajur untuk isih. Pendapatan dan kemiskinan daripada tinjauan pendapatan isi rumah; pengangguran dan tenaga buruh daripada tinjauan tenaga buruh, maka kedua-dua tinjauan guna sampel berbeza."), true)),
      cav("A11"), cav("W05"));
  }


  // ------------------------------------------------------------------ sector productivity
  const SECTORS = { agriculture: ["Agriculture", "Pertanian"], mining: ["Mining and quarrying", "Perlombongan dan pengkuarian"], manufacturing: ["Manufacturing", "Pembuatan"], construction: ["Construction", "Pembinaan"], services: ["Services", "Perkhidmatan"], overall: ["Whole economy", "Seluruh ekonomi"] };
  const BY_CODE = { p1: "agriculture", p2: "mining", p3: "manufacturing", p4: "construction", p5: "services" };
  const sec = (k) => t(...SECTORS[k]);

  function sectors() {
    const span = LM.per("prod.output_per_worker.cagr").replace("..", "-");
    const f = (d) => (x) => (x == null ? "—" : n(x, d));
    const rm0 = (x) => n(x, 0);
    const ss = LM.rows("an_productivity_shiftshare").map((r) => ({ ...r, name: sec(BY_CODE[r.code]) }));
    const qt = LM.rows("an_sector_productivity_qtr").map((r) => ({ ...r, name: sec(BY_CODE[r.code]) }));
    const subs = LM.rows("an_subsector_productivity"), pri = LM.rows("an_priority_sectors"), st = LM.rows("an_state_gdp_jobs");
    const lines = Object.keys(SECTORS).map((k, i) => ser("an_sector_productivity_path", "date", k, sec(k), i === 5 ? 5 : i));
    const stateGap = st.map((r) => ({ ...r, gap: r.gdp_minus_employed_pp }));
    return page(t("Sector productivity", "Produktiviti sektor"),
      t(`Output per worker, by sector. Output means real value added (volume, base-year prices), so it is not comparable with pay in current ringgit. Over ${span} output per worker grew ${v("prod.output_per_worker.cagr")}% a year, and ${v("prod.shiftshare.within_pct", 0)}% of the gain came from sectors getting more productive, not from workers moving to higher-output sectors.`,
        `Output setiap pekerja mengikut sektor. Output bermaksud nilai tambah benar (isi padu, harga tahun asas), maka tidak setanding dengan gaji dalam ringgit semasa. Sepanjang ${span} output setiap pekerja tumbuh ${v("prod.output_per_worker.cagr")}% setahun, dan ${v("prod.shiftshare.within_pct", 0)}% daripada kenaikan datang daripada sektor yang menjadi lebih produktif, bukan pekerja berpindah ke sektor output lebih tinggi.`),
      h("div", { class: "kpis" },
        kpi(t("Output per worker", "Output setiap pekerja"), `RM ${v("prod.output_per_worker.end", 0)}`, LM.per("prod.output_per_worker.end")),
        kpi(t("Growth per year", "Pertumbuhan setahun"), `${v("prod.output_per_worker.cagr")}${t("%/yr", "%/thn")}`, span),
        kpi(t("Gain from within sectors", "Kenaikan dalam sektor"), `${v("prod.shiftshare.within_pct", 0)}%`, t(`${v("prod.shiftshare.between_pct", 0)}% from workers moving between sectors`, `${v("prod.shiftshare.between_pct", 0)}% daripada pekerja berpindah antara sektor`)),
        kpi(t("Latest quarter", "Suku tahun terkini"), `${sgn(LM.val("prod.qtr.output_per_worker_yoy"))}%`, t(`output per worker vs a year earlier (${LM.pd("prod.qtr.output_per_worker_yoy")})`, `output setiap pekerja berbanding setahun lalu (${LM.pd("prod.qtr.output_per_worker_yoy")})`))),
      h("div", { class: "grid" },
        card(t("Output per worker by sector", "Output setiap pekerja mengikut sektor"), t("Each line is indexed to its own starting year (= 100), so growth can be compared even though the levels differ widely.", "Setiap garisan diindeks kepada tahun mulanya sendiri (= 100), maka pertumbuhan boleh dibandingkan walaupun paras berbeza jauh."),
          LM.line(lines, { xKind: "y", ref: 100, title: t("Output per worker by sector, start year = 100", "Output setiap pekerja mengikut sektor, tahun mula = 100") }),
          t("Annual series. Index values show growth since the start year, not which sector is more productive.", "Siri tahunan. Nilai indeks menunjukkan pertumbuhan sejak tahun mula, bukan sektor mana lebih produktif.")),
        card(t("Level of output per worker", "Paras output setiap pekerja"), t(`${LM.raw("prod.sector.highest_level")?.label} has few workers and very high output per worker, which squeezes the other bars; the values are in the data table.`, `${LM.raw("prod.sector.highest_level")?.label} mempunyai sedikit pekerja dan output setiap pekerja sangat tinggi, yang memampatkan bar lain; nilai ada dalam jadual data.`),
          LM.bars([...ss].sort((a, b) => b.output_per_worker_end - a.output_per_worker_end).map((r) => ({ label: r.name, value: r.output_per_worker_end })), { fmt: rm0, unit: "", title: t("Output per worker by sector (RM)", "Output setiap pekerja mengikut sektor (RM)") })),
        card(t("Gain inside each sector", "Kenaikan dalam setiap sektor"), t("How much each sector's own productivity change added to the economy-wide change in output per worker (RM per worker). Weighted by the sector's average share of jobs.", "Berapa banyak perubahan produktiviti sendiri setiap sektor menambah perubahan output setiap pekerja seluruh ekonomi (RM setiap pekerja). Ditimbang dengan purata bahagian pekerjaan sektor."),
          LM.bars([...ss].sort((a, b) => b.within_contrib_rm - a.within_contrib_rm).map((r) => ({ label: r.name, value: r.within_contrib_rm })), { fmt: rm0, title: t("Contribution from within each sector (RM per worker)", "Sumbangan dalam setiap sektor (RM setiap pekerja)") })),
        card(t("Gain from moving between sectors", "Kenaikan daripada berpindah antara sektor"), t("Positive: a sector with above-average output gained share of jobs, or one with below-average output lost share, which raises the economy-wide average. Negative: the reverse.", "Positif: sektor dengan output melebihi purata menambah bahagian pekerjaan, atau yang di bawah purata kehilangan bahagian, lalu menaikkan purata seluruh ekonomi. Negatif: sebaliknya."),
          LM.bars([...ss].sort((a, b) => b.between_contrib_rm - a.between_contrib_rm).map((r) => ({ label: r.name, value: r.between_contrib_rm })), { fmt: rm0, title: t("Contribution from job shifts between sectors (RM per worker)", "Sumbangan peralihan pekerjaan antara sektor (RM setiap pekerja)") }),
          t("The two contributions add up exactly to the total change (data check A01).", "Kedua-dua sumbangan berjumlah tepat perubahan keseluruhan (semakan data A01).")),
        card(t("Latest quarter, by sector", "Suku tahun terkini, mengikut sektor"), t(`Output per worker compared with the same quarter a year earlier (${LM.pd("prod.qtr.output_per_worker_yoy")}). One quarter is noisy; use it for direction, not trend.`, `Output setiap pekerja berbanding suku tahun sama setahun lalu (${LM.pd("prod.qtr.output_per_worker_yoy")}). Satu suku tahun bergelora; gunakan untuk arah, bukan trend.`),
          LM.bars([...qt].sort((a, b) => b.output_per_worker_yoy_pct - a.output_per_worker_yoy_pct).map((r) => ({ label: r.name, value: r.output_per_worker_yoy_pct })), { unit: "%", title: t("Output per worker, change vs a year earlier by sector (%)", "Output setiap pekerja, perubahan berbanding setahun lalu mengikut sektor (%)") })),
        card(t("Shift-share table", "Jadual shift-share"), t(`Five main sectors, ${span}. Shares of jobs, output per worker at the start and end, and the two contributions. Import duties belong to no sector, so the five sectors fall slightly short of the published total (data check A02).`, `Lima sektor utama, ${span}. Bahagian pekerjaan, output setiap pekerja pada awal dan akhir, dan dua sumbangan. Duti import tidak tergolong dalam sektor, maka lima sektor sedikit kurang daripada jumlah diterbitkan (semakan data A02).`), LM.sortTable([
          { key: "name", label: t("Sector", "Sektor") }, { key: "employment_share_start", label: t("Job share, start %", "Bahagian kerja, awal %"), fmt: f(1) }, { key: "employment_share_end", label: t("Job share, end %", "Bahagian kerja, akhir %"), fmt: f(1) },
          { key: "output_per_worker_start", label: t("Output / worker, start RM", "Output / pekerja, awal RM"), fmt: f(0) }, { key: "output_per_worker_end", label: t("Output / worker, end RM", "Output / pekerja, akhir RM"), fmt: f(0) },
          { key: "output_per_worker_cagr_pct", label: t("Growth %/yr", "Pertumbuhan %/thn"), fmt: f(2) }, { key: "within_contrib_rm", label: t("Within RM", "Dalam RM"), fmt: f(0) }, { key: "between_contrib_rm", label: t("Between RM", "Antara RM"), fmt: f(0) }], ss, { label: t("Shift-share table", "Jadual shift-share") }),
          t("Click a column heading to sort. Contributions use the average of the start and end values, so they sum exactly.", "Klik tajuk lajur untuk isih. Sumbangan guna purata nilai awal dan akhir, maka berjumlah tepat."), true),
        card(t("Manufacturing and services subsectors", "Subsektor pembuatan dan perkhidmatan"), t(`${subs.length} subsectors, latest year. Output per worker and its growth, with the number of workers.`, `${subs.length} subsektor, tahun terkini. Output setiap pekerja dan pertumbuhannya, dengan bilangan pekerja.`), LM.sortTable([
          { key: "subsector", label: t("Subsector", "Subsektor") }, { key: "employment_k", label: t("Workers, thousands", "Pekerja, ribu"), fmt: f(0) }, { key: "output_per_worker", label: t("Output / worker RM", "Output / pekerja RM"), fmt: f(0) }, { key: "output_per_worker_cagr_pct", label: t("Growth %/yr", "Pertumbuhan %/thn"), fmt: f(2) }], subs, { label: t("Subsector table", "Jadual subsektor"), sort: "output_per_worker", dir: -1 }),
          t("Subsector names are DOSM's English names.", "Nama subsektor ialah nama Inggeris DOSM."), true),
        card(t("Selected industries (DOSM special series)", "Industri terpilih (siri khas DOSM)"), t(`${pri.length} industries that DOSM publishes separately from the main sectors; they overlap with the sectors above, so do not add them up.`, `${pri.length} industri yang DOSM terbitkan berasingan daripada sektor utama; ia bertindih dengan sektor di atas, maka jangan jumlahkan.`), LM.sortTable([
          { key: "sector", label: t("Industry", "Industri") }, { key: "output_per_worker", label: t("Output / worker RM", "Output / pekerja RM"), fmt: f(0) }, { key: "output_per_worker_cagr_pct", label: t("Growth %/yr", "Pertumbuhan %/thn"), fmt: f(2) }], pri, { label: t("Selected industries", "Industri terpilih"), sort: "output_per_worker", dir: -1 }),
          t("Industry names are DOSM's English names.", "Nama industri ialah nama Inggeris DOSM."), true),
        card(t("GDP per employed person, by state", "KDNK setiap pekerja, mengikut negeri"), t("Real GDP divided by employed people in the latest year of state GDP. States differ in industry mix, so a higher figure is not the same as a better-run economy.", "KDNK benar dibahagi bilangan bekerja pada tahun terkini KDNK negeri. Negeri berbeza campuran industri, maka angka lebih tinggi bukan bermaksud ekonomi diurus lebih baik."),
          LM.bars([...st].sort((a, b) => b.gdp_per_employed_2024_rm - a.gdp_per_employed_2024_rm).map((r) => ({ label: r.state, value: r.gdp_per_employed_2024_rm })), { fmt: rm0, title: t("GDP per employed person by state (RM)", "KDNK setiap pekerja mengikut negeri (RM)") })),
        card(t("GDP growth versus job growth, by state", "Pertumbuhan KDNK berbanding pekerjaan, mengikut negeri"), t("Average yearly growth of GDP and of employment over the common window. The gap shows where output grew faster than jobs.", "Purata pertumbuhan tahunan KDNK dan pekerjaan sepanjang tempoh sepunya. Jurang menunjukkan di mana output tumbuh lebih pantas daripada pekerjaan."), LM.sortTable([
          { key: "state", label: t("State", "Negeri") }, { key: "gdp_cagr_pct", label: t("GDP growth %/yr", "Pertumbuhan KDNK %/thn"), fmt: f(2) }, { key: "employed_cagr_pct", label: t("Job growth %/yr", "Pertumbuhan pekerjaan %/thn"), fmt: f(2) },
          { key: "gap", label: t("Gap, points", "Jurang, mata"), fmt: f(2) }, { key: "real_wage_cagr_robust_pct", label: t("Real wage growth %/yr", "Pertumbuhan gaji sebenar %/thn"), fmt: f(2) }], stateGap, { label: t("State GDP and jobs", "KDNK dan pekerjaan negeri"), sort: "gap", dir: -1 }),
          t("Click a column heading to sort.", "Klik tajuk lajur untuk isih."), true)),
      cav("A15"), cav("A02"));
  }

  // ------------------------------------------------------------------ economy
  function economy() {
    return page(t("Economy and jobs", "Ekonomi dan pekerjaan"), t("How growth, trade and industrial activity relate to employment. Correlations are descriptive, not causal.", "Hubungan pertumbuhan, perdagangan dan aktiviti perindustrian dengan pekerjaan. Korelasi bersifat deskriptif, bukan sebab-akibat."),
      h("div", { class: "kpis" },
        kpi(t("GDP growth, latest", "Pertumbuhan KDNK, terkini"), `${v("gdp.yoy.latest")}%`, LM.pd("gdp.yoy.latest")),
        kpi(t("Employment growth, latest", "Pertumbuhan pekerjaan, terkini"), `${v("gdp.employed_yoy.latest")}%`, LM.pd("gdp.employed_yoy.latest")),
        kpi(t("Labour share of GDP", "Bahagian buruh dalam KDNK"), `${v("labour_share.latest")}%`, LM.per("labour_share.latest")),
        kpi(t("Exports vs factory jobs", "Eksport vs pekerjaan kilang"), `r = ${v("trade.exports_vs_mfg_jobs.corr", 2)}`, t("Correlation, excl. 2020-21", "Korelasi, tanpa 2020-21"))),
      h("div", { class: "grid" },
        card(t("GDP growth and job growth", "Pertumbuhan KDNK dan pekerjaan"), t(`Outside the COVID years GDP growth explains almost none of the change in unemployment (R² ${v("gdp.okun.r2", 2)}). In the worst quarter (${LM.pd("gdp.covid.worst_yoy", "q")}) GDP fell ${v("gdp.covid.worst_yoy")}% while employment moved ${v("gdp.covid.employed_yoy_at_worst")}%.`, `Di luar tahun COVID, pertumbuhan KDNK hampir tidak menerangkan perubahan pengangguran (R² ${v("gdp.okun.r2", 2)}). Pada suku terburuk (${LM.pd("gdp.covid.worst_yoy", "q")}) KDNK jatuh ${v("gdp.covid.worst_yoy")}% manakala pekerjaan berubah ${v("gdp.covid.employed_yoy_at_worst")}%.`),
          LM.line([ser("an_gdp_employment_qtr", "date", "gdp_yoy_pct", t("Real GDP", "KDNK sebenar"), 0), ser("an_gdp_employment_qtr", "date", "employed_yoy_pct", t("Employed", "Bekerja"), 1)], { xKind: "q", unit: "%", ref: 0, title: t("Year-on-year growth", "Pertumbuhan tahun ke tahun") }), t("Quarterly series, year-on-year.", "Siri suku tahun, tahun ke tahun.")),
        card(t("Factories: output and exports without jobs", "Kilang: output dan eksport tanpa pekerjaan"), t(`Manufacturing production tracks manufacturing value added (r ${v("ipi.mfg.corr_with_gdp", 2)}), yet barely tracks manufacturing employment (r ${v("ipi.mfg.corr_with_jobs", 2)}, excl. 2020-21).`, `Pengeluaran pembuatan menjejaki nilai tambah pembuatan (r ${v("ipi.mfg.corr_with_gdp", 2)}), tetapi hampir tidak menjejaki pekerjaan pembuatan (r ${v("ipi.mfg.corr_with_jobs", 2)}, tanpa 2020-21).`),
          LM.line([ser("an_ipi_vs_mfg_jobs", "date", "ipi_mfg_yoy_pct", t("Production index", "Indeks pengeluaran"), 0), ser("an_ipi_vs_mfg_jobs", "date", "mfg_employment_yoy_pct", t("Manufacturing employment", "Pekerjaan pembuatan"), 1)], { xKind: "q", unit: "%", ref: 0, title: t("Manufacturing, year-on-year growth", "Pembuatan, pertumbuhan tahun ke tahun") }),
          t("The near-perfect match with value added probably means quarterly value added is built from the production index (hypothesis).", "Padanan hampir sempurna dengan nilai tambah mungkin bermaksud nilai tambah suku tahun dibina daripada indeks pengeluaran (hipotesis).")),
        card(t("Who is in services establishments", "Pekerja di establisymen perkhidmatan"), t(`The establishment survey covers about ${v("services.establishment_coverage.latest", 0)}% of services jobs in the labour force survey, and its job growth follows the labour force survey (r ${v("services.employees_vs_lfs.corr", 2)}).`, `Tinjauan establisymen meliputi kira-kira ${v("services.establishment_coverage.latest", 0)}% pekerjaan perkhidmatan dalam tinjauan tenaga buruh, dan pertumbuhan pekerjaannya selari dengan tinjauan tenaga buruh (r ${v("services.employees_vs_lfs.corr", 2)}).`),
          LM.line([ser("an_services_establishments", "date", "employees_yoy_pct", t("Establishment survey", "Tinjauan establisymen"), 0), ser("an_services_establishments", "date", "lfs_services_employment_yoy_pct", t("Labour force survey", "Tinjauan tenaga buruh"), 1)], { xKind: "q", unit: "%", ref: 0, title: t("Services employment growth, two sources", "Pertumbuhan pekerjaan perkhidmatan, dua sumber") })),
        card(t("Leading indicators", "Penunjuk utama"), t(`The leading index rose ${v("mei.leading_yoy.latest")}% over the year to ${LM.pd("mei.leading_yoy.latest")}. It has no useful link to later changes in unemployment (best |r| ${n(Math.abs(LM.val("mei.best_lead_corr")), 2)}, excl. COVID), so treat it as a mood gauge, not a forecast.`, `Indeks utama naik ${v("mei.leading_yoy.latest")}% setahun hingga ${LM.pd("mei.leading_yoy.latest")}. Ia tiada kaitan berguna dengan perubahan pengangguran kemudian (|r| terbaik ${n(Math.abs(LM.val("mei.best_lead_corr")), 2)}, tanpa COVID), maka anggap ia ukuran sentimen, bukan ramalan.`), "")));
  }

  // ------------------------------------------------------------------ people
  function people() {
    const pr = LM.rows("an_poverty_national").at(-1);
    return page(t("People and households", "Penduduk dan isi rumah"), t("Population ageing, births, life expectancy, and household income and poverty.", "Penuaan penduduk, kelahiran, jangka hayat, serta pendapatan dan kemiskinan isi rumah."),
      h("div", { class: "kpis" },
        kpi(t("Working-age share (15-64)", "Bahagian umur bekerja (15-64)"), `${v("pop.share_15_64.latest")}%`, LM.per("pop.share_15_64.latest")),
        kpi(t("Aged 65+", "Berumur 65+"), `${v("pop.share_65_plus.latest")}%`, t(`${v("pop.share_65_plus.2010")}% in 2010`, `${v("pop.share_65_plus.2010")}% pada 2010`)),
        kpi(t("Fertility rate", "Kadar kesuburan"), `${v("fertility.tfr.latest")}`, t(`Below ${v("fertility.replacement_level")} since ${v("fertility.below_replacement_since", 0)}`, `Bawah ${v("fertility.replacement_level")} sejak ${v("fertility.below_replacement_since", 0)}`)),
        kpi(t("Absolute poverty", "Kemiskinan mutlak"), `${n(pr.absolute, 1)}%`, String(pr.year))),
      h("div", { class: "grid" },
        card(t("Age structure", "Struktur umur"), t(`${v("pop.lf_growth.from_population_pct", 0)}% of labour force growth in 2010-2024 came from more working-age people; the rest from higher participation.`, `${v("pop.lf_growth.from_population_pct", 0)}% pertumbuhan tenaga buruh 2010-2024 datang daripada lebih ramai penduduk umur bekerja; selebihnya daripada penyertaan lebih tinggi.`),
          LM.line([ser("an_population_structure", "year", "share_15_64_pct", "15-64", 0), ser("an_population_structure", "year", "share_0_14_pct", "0-14", 2), ser("an_population_structure", "year", "share_65_plus_pct", "65+", 1)], { unit: "%", xKind: "y", title: t("Share of population by age group", "Bahagian penduduk mengikut kumpulan umur") })),
        card(t("Births and life expectancy", "Kelahiran dan jangka hayat"), t(`Life expectancy at birth is ${v("life_expectancy.both.latest")} years (women ${v("life_expectancy.female_minus_male.latest")} years longer than men).`, `Jangka hayat semasa lahir ${v("life_expectancy.both.latest")} tahun (wanita ${v("life_expectancy.female_minus_male.latest")} tahun lebih panjang daripada lelaki).`),
          LM.line([ser("an_life_expectancy", "year", "both", t("Life expectancy (years)", "Jangka hayat (tahun)"), 0), ser("an_fertility", "year", "tfr", t("Births per woman", "Kelahiran setiap wanita"), 1)], { xKind: "y", title: t("Life expectancy and fertility", "Jangka hayat dan kesuburan") }), t("Two different units on one axis for orientation; read exact values in the data table.", "Dua unit berbeza pada satu paksi untuk orientasi; baca nilai tepat dalam jadual data.")),
        card(t("Household income", "Pendapatan isi rumah"), t(`Median household income, in 2010 ringgit, and the Gini coefficient (${v("hh.gini.latest", 3)}). Income here is per household, not per worker.`, `Pendapatan isi rumah median, dalam ringgit 2010, dan pekali Gini (${v("hh.gini.latest", 3)}). Pendapatan di sini per isi rumah, bukan per pekerja.`),
          LM.line([ser("an_household_income_national", "year", "income_median_real_2010rm", t("Real median household income (2010 RM)", "Pendapatan isi rumah median sebenar (RM 2010)"), 0)], { xKind: "y", fmt: (y) => n(y, 0), title: t("Real median household income", "Pendapatan isi rumah median sebenar") })),
        card(t("Poverty", "Kemiskinan"), t("The measurement basis changed between 2016 and 2019, so the jump is partly a break in the series.", "Asas pengukuran berubah antara 2016 dan 2019, maka lonjakan sebahagiannya ialah putus siri."),
          LM.line([ser("an_poverty_national", "year", "absolute", t("Absolute", "Mutlak"), 0), ser("an_poverty_national", "year", "hardcore", t("Hardcore", "Termiskin"), 1)], { unit: "%", xKind: "y", title: t("Poverty rate", "Kadar kemiskinan") }), cav("W06") ? chk("W06").detail : ""),
      ));
  }


  // ------------------------------------------------------------------ households and poverty
  const HH_VARS = { poverty_pct: ["Poverty rate", "Kadar kemiskinan"], income_median: ["Median household income", "Pendapatan isi rumah median"], gini: ["Gini coefficient", "Pekali Gini"], u_rate_avg_year: ["Unemployment rate", "Kadar pengangguran"], survey_wage_median: ["Median wage", "Gaji median"], spend_share_of_mean_income_pct: ["Spending share of income", "Bahagian perbelanjaan daripada pendapatan"] };

  function households() {
    const f = (d) => (x) => (x == null ? "—" : n(x, d));
    const rm0 = (x) => n(x, 0);
    const st = LM.rows("an_household_state");
    const pcts = LM.rows("an_income_percentiles").filter((r) => [10, 25, 50, 75, 90].includes(Number(r.percentile))).map((r) => ({ ...r, label: t(`${r.percentile}th percentile`, `Persentil ke-${r.percentile}`) }));
    const pl = (k) => String(LM.raw(k)?.label ?? "").replace("percentile", t("percentile", "persentil"));
    const cors = LM.rows("an_household_state_correlations").map((r) => ({ ...r, a: t(...HH_VARS[r.var_a]), b: t(...HH_VARS[r.var_b]) }));
    const span = LM.per("hh.pct10.real_change").replace("..", "-");
    const since19 = since(Number(LM.per("poverty.absolute.2019")));
    return page(t("Households and poverty", "Isi rumah dan kemiskinan"),
      t(`Income, inequality and poverty from the household income survey (${LM.per("hh.income_median.latest")}). Income here is per household, not per worker, so it cannot be compared with individual pay. Real changes use the consumer price index.`, `Pendapatan, ketaksamaan dan kemiskinan daripada tinjauan pendapatan isi rumah (${LM.per("hh.income_median.latest")}). Pendapatan di sini ialah setiap isi rumah, bukan setiap pekerja, maka tidak boleh dibandingkan dengan gaji individu. Perubahan sebenar guna indeks harga pengguna.`),
      h("div", { class: "kpis" },
        kpi(t("Median household income", "Pendapatan isi rumah median"), `RM ${v("hh.income_median.latest", 0)}`, t(`${sgn(LM.val("hh.income_median.real_change_2019_latest"))}% after prices since ${LM.per("poverty.absolute.2019")}`, `${sgn(LM.val("hh.income_median.real_change_2019_latest"))}% selepas harga sejak ${LM.per("poverty.absolute.2019")}`)),
        kpi(t("Gini coefficient", "Pekali Gini"), v("hh.gini.latest", 3), t(`${sgn(LM.val("hh.gini.change_2019_latest"), 3)} since ${LM.per("poverty.absolute.2019")}`, `${sgn(LM.val("hh.gini.change_2019_latest"), 3)} sejak ${LM.per("poverty.absolute.2019")}`)),
        kpi(t("Top / bottom tenth", "Sepersepuluh atas / bawah"), `${v("hh.p90_over_p10.latest", 1)}x`, t(`${v("hh.p90_over_p10.2019", 1)}x in ${LM.per("hh.p90_over_p10.2019")}`, `${v("hh.p90_over_p10.2019", 1)}x pada ${LM.per("hh.p90_over_p10.2019")}`)),
        kpi(t("Absolute poverty", "Kemiskinan mutlak"), `${v("poverty.absolute.latest", 1)}%`, t(`${v("poverty.absolute.2019", 1)}% in ${LM.per("poverty.absolute.2019")}`, `${v("poverty.absolute.2019", 1)}% pada ${LM.per("poverty.absolute.2019")}`))),
      h("div", { class: "grid" },
        card(t("Income change by income level", "Perubahan pendapatan mengikut tahap pendapatan"), t(`Change in household income after prices, ${span}, at selected points of the income distribution. Largest gain: ${pl("hh.pct.best_real_change")} (${sgn(LM.val("hh.pct.best_real_change"))}%); smallest: ${pl("hh.pct.worst_real_change")} (${sgn(LM.val("hh.pct.worst_real_change"))}%), among percentiles 5 to 95.`, `Perubahan pendapatan isi rumah selepas harga, ${span}, pada titik terpilih taburan pendapatan. Kenaikan terbesar: ${pl("hh.pct.best_real_change")} (${sgn(LM.val("hh.pct.best_real_change"))}%); terkecil: ${pl("hh.pct.worst_real_change")} (${sgn(LM.val("hh.pct.worst_real_change"))}%), antara persentil 5 hingga 95.`),
          LM.bars(pcts.map((r) => ({ label: r.label, value: r.real_change_pct })), { unit: "%", fmt: (x) => n(x, 1), title: t("Change in household income after prices by percentile (%)", "Perubahan pendapatan isi rumah selepas harga mengikut persentil (%)") }),
          t("Deflated with the national consumer price index, not with each household's own prices (spending weights are not published).", "Dinyahflasi dengan indeks harga pengguna kebangsaan, bukan harga setiap isi rumah (pemberat perbelanjaan tidak diterbitkan).")),
        card(t("Household income by income level", "Pendapatan isi rumah mengikut tahap pendapatan"), t(`Monthly household income at selected percentiles (${LM.per("hh.income_median.latest")}). A household at the 90th percentile has ${v("hh.p90_over_p10.latest", 1)} times the income of one at the 10th.`, `Pendapatan bulanan isi rumah pada persentil terpilih (${LM.per("hh.income_median.latest")}). Isi rumah pada persentil ke-90 mempunyai ${v("hh.p90_over_p10.latest", 1)} kali ganda pendapatan isi rumah pada persentil ke-10.`),
          LM.bars(pcts.map((r) => ({ label: r.label, value: r.income_latest })), { fmt: rm0, title: t("Monthly household income by percentile (RM)", "Pendapatan bulanan isi rumah mengikut persentil (RM)") })),
        card(t("Inequality over time", "Ketaksamaan dari semasa ke semasa"), t(`Gini coefficient of household income; it peaked at ${v("hh.gini.peak", 3)} in ${LM.per("hh.gini.peak")}. Lower means more equal.`, `Pekali Gini pendapatan isi rumah; ia memuncak pada ${v("hh.gini.peak", 3)} pada ${LM.per("hh.gini.peak")}. Lebih rendah bermaksud lebih sama rata.`),
          LM.line([ser("an_household_income_national", "year", "gini", t("Gini coefficient", "Pekali Gini"), 0)], { xKind: "y", fmt: (y) => n(y, 2), title: t("Gini coefficient of household income", "Pekali Gini pendapatan isi rumah") }),
          t("Survey years are unevenly spaced, so points are joined across gaps.", "Tahun tinjauan tidak sekata jaraknya, maka titik disambung merentas jurang.")),
        card(t("Poverty since the series break", "Kemiskinan sejak putus siri"), t("Absolute, hardcore and relative poverty from the first year after the break in the series. Absolute and hardcore use a poverty line; relative poverty is DOSM's own measure and is not reproduced here.", "Kemiskinan mutlak, termiskin dan relatif dari tahun pertama selepas putus siri. Mutlak dan termiskin guna garis kemiskinan; kemiskinan relatif ialah ukuran DOSM sendiri dan tidak dihasilkan semula di sini."),
          LM.line([ser("an_poverty_national", "year", "absolute", t("Absolute", "Mutlak"), 0, since19), ser("an_poverty_national", "year", "hardcore", t("Hardcore", "Termiskin"), 1, since19), ser("an_poverty_national", "year", "relative", t("Relative", "Relatif"), 2, since19)], { xKind: "y", unit: "%", title: t("Poverty rates since the series break (%)", "Kadar kemiskinan sejak putus siri (%)") }),
          t("Earlier years are on a different basis and are left out of this chart (see the caveat below).", "Tahun lebih awal berasaskan ukuran berbeza dan ditinggalkan daripada carta ini (lihat kaveat di bawah).")),
        card(t("Poverty rate by state", "Kadar kemiskinan mengikut negeri"), t(`Share of households below the poverty line, ${LM.per("state.hh.poverty.highest")}.`, `Bahagian isi rumah di bawah garis kemiskinan, ${LM.per("state.hh.poverty.highest")}.`),
          LM.bars([...st].sort((a, b) => b.poverty_pct - a.poverty_pct).map((r) => ({ label: r.state, value: r.poverty_pct })), { unit: "%", title: t("Poverty rate by state (%)", "Kadar kemiskinan mengikut negeri (%)") })),
        card(t("Median household income by state", "Pendapatan isi rumah median mengikut negeri"), t(`Monthly, ${LM.per("state.hh.income_median.highest")}. Highest ${LM.raw("state.hh.income_median.highest")?.label}; lowest ${LM.raw("state.hh.income_median.lowest")?.label}.`, `Bulanan, ${LM.per("state.hh.income_median.highest")}. Tertinggi ${LM.raw("state.hh.income_median.highest")?.label}; terendah ${LM.raw("state.hh.income_median.lowest")?.label}.`),
          LM.bars([...st].sort((a, b) => b.income_median - a.income_median).map((r) => ({ label: r.state, value: r.income_median })), { fmt: rm0, title: t("Median household income by state (RM)", "Pendapatan isi rumah median mengikut negeri (RM)") })),
        card(t("Inequality by state", "Ketaksamaan mengikut negeri"), t(`Gini coefficient of household income, ${LM.per("state.hh.gini.highest")}. Highest ${LM.raw("state.hh.gini.highest")?.label}; lowest ${LM.raw("state.hh.gini.lowest")?.label}.`, `Pekali Gini pendapatan isi rumah, ${LM.per("state.hh.gini.highest")}. Tertinggi ${LM.raw("state.hh.gini.highest")?.label}; terendah ${LM.raw("state.hh.gini.lowest")?.label}.`),
          LM.bars([...st].sort((a, b) => b.gini - a.gini).map((r) => ({ label: r.state, value: r.gini })), { fmt: (x) => n(x, 3), title: t("Gini coefficient by state", "Pekali Gini mengikut negeri") })),
        card(t("Household income against individual pay", "Pendapatan isi rumah berbanding gaji individu"), t(`Median household income divided by median individual wage. It was ${v("hh.household_over_wage.latest", 2)} in ${LM.per("hh.household_over_wage.latest")}. The two come from different surveys and measure different units, so the ratio is descriptive only.`, `Pendapatan isi rumah median dibahagi gaji individu median. Ia ${v("hh.household_over_wage.latest", 2)} pada ${LM.per("hh.household_over_wage.latest")}. Kedua-duanya daripada tinjauan berbeza dan mengukur unit berbeza, maka nisbah ini deskriptif sahaja.`),
          LM.line([ser("an_household_vs_wage", "year", "ratio_household_over_wage", t("Household income / individual wage", "Pendapatan isi rumah / gaji individu"), 0)], { xKind: "y", fmt: (y) => n(y, 2), title: t("Household median income divided by median wage", "Pendapatan isi rumah median dibahagi gaji median") })),
        card(t("State table", "Jadual negeri"), t("Income, spending, inequality and poverty for every state. Monthly surplus is mean income minus mean spending; it is not a measure of savings.", "Pendapatan, perbelanjaan, ketaksamaan dan kemiskinan bagi setiap negeri. Lebihan bulanan ialah min pendapatan tolak min perbelanjaan; ia bukan ukuran simpanan."), LM.sortTable([
          { key: "state", label: t("State", "Negeri") }, { key: "income_median", label: t("Median income RM", "Pendapatan median RM"), fmt: f(0) }, { key: "income_mean", label: t("Mean income RM", "Pendapatan min RM"), fmt: f(0) }, { key: "expenditure_mean", label: t("Mean spending RM", "Perbelanjaan min RM"), fmt: f(0) },
          { key: "spend_share_of_mean_income_pct", label: t("Spending share %", "Bahagian perbelanjaan %"), fmt: f(1) }, { key: "monthly_surplus_rm", label: t("Monthly surplus RM", "Lebihan bulanan RM"), fmt: f(0) }, { key: "gini", label: t("Gini", "Gini"), fmt: f(3) }, { key: "poverty_pct", label: t("Poverty %", "Kemiskinan %"), fmt: f(1) },
          { key: "income_median_real_change_2022_latest_pct", label: t("Real income change %", "Perubahan pendapatan sebenar %"), fmt: f(1) }], st, { label: t("State household table", "Jadual isi rumah negeri"), sort: "poverty_pct", dir: -1 }),
          t(`Click a column heading to sort. The real income change is over ${LM.per("state.hh.real_income_change.highest").replace("..", "-")}.`, `Klik tajuk lajur untuk isih. Perubahan pendapatan sebenar sepanjang ${LM.per("state.hh.real_income_change.highest").replace("..", "-")}.`), true),
        card(t("What goes with poverty across states", "Apa yang berkait dengan kemiskinan merentas negeri"), t(`Correlations between state indicators (${cors[0].n} states). Pearson measures straight-line association; Spearman uses ranks and is less affected by one extreme state. Association between states, not cause.`, `Korelasi antara penunjuk negeri (${cors[0].n} negeri). Pearson mengukur kaitan garis lurus; Spearman guna kedudukan dan kurang dipengaruhi satu negeri ekstrem. Kaitan antara negeri, bukan sebab.`), LM.sortTable([
          { key: "a", label: t("Indicator A", "Penunjuk A") }, { key: "b", label: t("Indicator B", "Penunjuk B") }, { key: "pearson", label: "Pearson", fmt: f(2) }, { key: "spearman", label: "Spearman", fmt: f(2) }], cors, { label: t("State correlations", "Korelasi negeri"), sort: "spearman", dir: 1 }),
          t("With only a few states, one unusual state can move a correlation a lot.", "Dengan bilangan negeri yang sedikit, satu negeri luar biasa boleh mengubah korelasi dengan banyak."), true)),
      cav("W06"), cav("D32"));
  }

  // ------------------------------------------------------------------ data quality
  function quality() {
    const checks = window.CHECKS || [], meta = window.DATA.meta;
    let filter = "all";
    const body = h("div", {});
    const tagOf = (s) => h("span", { class: "tag " + s }, s === "pass" ? t("pass", "lulus") : s === "warn" ? t("warning", "amaran") : t("fail", "gagal"));
    const render = () => {
      const rows = checks.filter((c) => filter === "all" || c.status === filter);
      body.replaceChildren(h("div", { class: "tablewrap", tabindex: "0", role: "region", "aria-label": t("Checks", "Semakan") },
        h("table", {}, h("thead", {}, h("tr", {}, ["ID", t("Status", "Status"), t("Check", "Semakan"), t("Result", "Keputusan")].map((x, i) => h("th", { scope: "col", class: i > 1 ? "t" : "" }, x)))),
          h("tbody", {}, rows.map((c) => h("tr", {}, h("th", { scope: "row" }, c.id), h("td", {}, tagOf(c.status)), h("td", { class: "t" }, c.title), h("td", { class: "t" }, c.detail)))))));
    };
    const btn = (id, label) => h("button", { type: "button", "aria-pressed": String(filter === id), onclick: (e) => { filter = id; e.target.parentNode.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", "false")); e.target.setAttribute("aria-pressed", "true"); render(); } }, label);
    render();
    const srcs = Object.entries(meta).filter(([k]) => !k.startsWith("_"));
    return page(t("Data quality and sources", "Kualiti data dan sumber"), t("Every build re-checks the data. Failures stop the build; warnings are quirks in the official data that are reported, not silently corrected.", "Setiap binaan menyemak semula data. Kegagalan menghentikan binaan; amaran ialah keanehan data rasmi yang dilaporkan, bukan dibetulkan senyap."),
      h("div", { class: "grid" },
        card(t("Checks", "Semakan"), t(`${checks.length} checks: ${checks.filter((c) => c.status === "pass").length} pass, ${checks.filter((c) => c.status === "warn").length} warnings, ${checks.filter((c) => c.status === "fail").length} failures.`, `${checks.length} semakan: ${checks.filter((c) => c.status === "pass").length} lulus, ${checks.filter((c) => c.status === "warn").length} amaran, ${checks.filter((c) => c.status === "fail").length} gagal.`),
          h("div", {}, h("div", { class: "filters" }, btn("all", t("All", "Semua")), btn("warn", t("Warnings", "Amaran")), btn("pass", t("Passing", "Lulus")), btn("fail", t("Failures", "Gagal"))), body), t("Check text is in English.", "Teks semakan dalam bahasa Inggeris."), true),
        card(t("Sources", "Sumber"), t(`${srcs.length} OpenDOSM tables.`, `${srcs.length} jadual OpenDOSM.`), LM.sortTable([
          { key: "name", label: t("Table", "Jadual") }, { key: "rows", label: t("Rows", "Baris"), fmt: (x) => n(x, 0) }, { key: "from", label: t("From", "Dari"), fmt: (x) => (x ? String(x).slice(0, 7) : "—") }, { key: "to", label: t("To", "Hingga"), fmt: (x) => (x ? String(x).slice(0, 7) : "—") },
        ], srcs.map(([name, m]) => ({ name, rows: m.rows, from: m.from, to: m.to })), { label: t("Sources", "Sumber") }), t("Some tables are lighter on the site than in the repository (filtered to headline series).", "Sesetengah jadual lebih ringkas di tapak berbanding repositori (ditapis kepada siri utama)."), true)));
  }

  LM.routes.push(
    { id: "overview", en: "Overview", ms: "Ringkasan", render: overview },
    { id: "jobs", en: "Jobs", ms: "Pekerjaan", render: jobs },
    { id: "pay", en: "Pay", ms: "Gaji", render: pay },
    { id: "wages", en: "Pay detail", ms: "Gaji terperinci", render: wages },
    { id: "prices", en: "Prices", ms: "Harga", render: prices },
    { id: "states", en: "States", ms: "Negeri", render: states },
    { id: "districts", en: "Districts", ms: "Daerah", render: districts },
    { id: "sectors", en: "Sector productivity", ms: "Produktiviti sektor", render: sectors },
    { id: "economy", en: "Economy", ms: "Ekonomi", render: economy },
    { id: "people", en: "People", ms: "Penduduk", render: people },
    { id: "households", en: "Households and poverty", ms: "Isi rumah dan kemiskinan", render: households },
    { id: "quality", en: "Data quality", ms: "Kualiti data", render: quality });
  LM.start();
})();
