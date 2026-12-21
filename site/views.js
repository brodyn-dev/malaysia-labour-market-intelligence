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

  // ------------------------------------------------------------------ prices
  function prices() {
    const div = LM.rows("an_coicop_inflation").filter((r) => r.division !== "overall");
    const all = LM.rows("an_coicop_inflation").find((r) => r.division === "overall");
    return page(t("Cost of living", "Kos sara hidup"),
      t("Consumer prices by category against pay. Open data has no household spending weights, so no personal inflation rate is computed.", "Harga pengguna mengikut kategori berbanding gaji. Data terbuka tiada pemberat perbelanjaan isi rumah, maka tiada kadar inflasi peribadi dikira."),
      h("div", { class: "kpis" },
        kpi(t("Inflation, latest", "Inflasi, terkini"), `${n(all.yoy_latest_pct, 1)}%`, LM.dstr(all.latest_month)),
        kpi(t("Prices, 2015-2025", "Harga, 2015-2025"), `+${v("cpi.overall.cum_change_2015", 1)}%`, t("All items", "Semua item")),
        kpi(t("Food prices, 2015-2025", "Harga makanan, 2015-2025"), `+${v("necessities.food.cum_change", 1)}%`, ""),
        kpi(t("Median wage, 2015-2025", "Gaji median, 2015-2025"), `+${v("necessities.wage.cum_change", 1)}%`, t("Nominal", "Nominal"))),
      h("div", { class: "grid" },
        card(t("Wages against necessities", "Gaji berbanding keperluan"), t("Index, 2015 = 100. A line above the wage line means that item became more expensive relative to pay.", "Indeks, 2015 = 100. Garisan di atas garisan gaji bermaksud item itu menjadi lebih mahal berbanding gaji."),
          LM.line([ser("an_wage_vs_necessities", "year", "wage_median_idx", t("Median wage", "Gaji median"), 0), ser("an_wage_vs_necessities", "year", "cpi_food_idx", t("Food", "Makanan"), 1), ser("an_wage_vs_necessities", "year", "cpi_housing_idx", t("Housing & utilities", "Perumahan & utiliti"), 3), ser("an_wage_vs_necessities", "year", "cpi_overall_idx", t("All items", "Semua item"), 5)], { xKind: "y", ref: 100, title: t("Wage and price indices", "Indeks gaji dan harga") })),
        card(t("Price change by category", "Perubahan harga mengikut kategori"), t("Cumulative change in the consumer price index since 2015, by official category.", "Perubahan kumulatif indeks harga pengguna sejak 2015 mengikut kategori rasmi."),
          LM.bars(div.map((r) => ({ label: r.name, value: r.cum_change_pct })).sort((a, b) => b.value - a.value), { unit: "%", fmt: (x) => n(x, 1), title: t("Cumulative price change by category", "Perubahan harga kumulatif mengikut kategori") }),
          t("Cumulative change over the common window in the pipeline; categories are COICOP divisions.", "Perubahan kumulatif untuk tempoh sepunya dalam saluran data; kategori ialah bahagian COICOP."))));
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
    { id: "prices", en: "Prices", ms: "Harga", render: prices },
    { id: "states", en: "States", ms: "Negeri", render: states },
    { id: "districts", en: "Districts", ms: "Daerah", render: districts },
    { id: "economy", en: "Economy", ms: "Ekonomi", render: economy },
    { id: "people", en: "People", ms: "Penduduk", render: people },
    { id: "quality", en: "Data quality", ms: "Kualiti data", render: quality });
  LM.start();
})();
