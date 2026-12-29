"use strict";
/* Views. Every number in the text comes from DATA (insights or tables), never typed by hand. */
(function () {
  const { h, t, n, v } = Object.assign({}, window.LM, { t: (...a) => window.LM.t(...a), n: (...a) => window.LM.n(...a), v: (...a) => window.LM.v(...a) });
  const LM = window.LM;
  const ms = (s) => LM.ms(s);
  const CONF = 95; // confidence level of the ranges around a correlation (a choice of method, not a figure from the data)
  const ser = (table, xKey, yKey, label, cls, filter) => ({
    label, cls, pts: LM.rows(table).filter((r) => !filter || filter(r)).map((r) => [ms(r[xKey]), r[yKey]]),
  });
  const since = (year) => (r) => ms(r.date ?? r.year) >= Date.UTC(year, 0, 1);
  // The population base behind head counts changes in 2020 in annual files and in 2024 in monthly and quarterly ones (check A35).
  const censusNote = (year) => ({ year, text: t(`The population base appears to change in ${year}, so read the step into that year with care.`, `Asas penduduk kelihatan bertukar pada ${year}, jadi berhati-hati apabila membaca perubahan pada tahun itu.`) });
  // Every period a state table covers, newest first, for a chart's period picker. A period is offered only when most states have a figure.
  const statePeriods = (table, key, kind, filter) => {
    const by = new Map();
    LM.rows(table).forEach((r) => { if (r[key] != null && r.state !== "Malaysia" && (!filter || filter(r))) by.set(r.date, [...(by.get(r.date) || []), { state: r.state, label: r.state, value: r[key] }]); });
    const most = Math.max(...[...by.values()].map((l) => l.length));
    return [...by.keys()].sort().reverse().filter((d) => by.get(d).length > most / 2).map((d) => ({ label: LM.dstr(d, kind), items: () => [...by.get(d)].sort((a, b) => b.value - a.value) }));
  };
  // Long prose stays available but folded away: the first sentence of a description stays visible, the rest and any long note sit under "Notes".
  const firstSentence = (s, max) => { const m = /^(.+?(?<!W\.P|excl|vs)[.!?])(\s|$)/.exec(s || ""); return m && s.length > max ? [m[1], s.slice(m[0].length).trim()] : [s || "", ""]; };
  const more = (parts) => { const ps = parts.filter(Boolean); return ps.length ? h("details", { class: "more" }, h("summary", {}, t("Notes", "Nota")), ps.map((x) => h("p", { class: "note" }, x))) : ""; };
  const card = (title, desc, body, note, wide) => {
    const [head, rest] = firstSentence(desc, 110), shortNote = note && note.length <= 64;
    const el = h("section", { class: "card" + (wide ? " wide" : "") }, h("h2", {}, title), head ? h("p", { class: "note lead" }, head) : "", body, shortNote ? h("p", { class: "note" }, note) : "", more([rest, shortNote ? "" : note]));
    el._parts = { title, desc, body, note };
    return el;
  };
  // spark: optional array of numbers for a tiny trend line inside the tile.
  const kpi = (label, value, detail, spark) => h("div", { class: "kpi" }, h("div", { class: "l" }, label), h("div", { class: "v" }, value), h("div", { class: "d" }, detail || "\u00a0"), spark ? LM.spark(spark) : "");
  // A stat tile: label on top, the figure big at the bottom, a short note under it, optionally a trend line.
  // to: the page that explains the figure; the whole tile then links there.
  const stat = (label, value, detail, spark, to) => h("div", { class: "stat" + (to ? " to" : "") }, h("div", { class: "stat-l" }, to ? h("a", { href: LM.href(to), "data-route": to }, label) : label), h("div", { class: "stat-v" }, value), h("div", { class: "stat-d" }, detail || "\u00a0"), spark || "");
  // Lay a grid of cards out two to a row on a wide screen (wide cards are easier to read); a lone last card spans the full width. Cards flagged wide stay full width.
  function spread(grid) {
    const cards = [...grid.children];
    if (!cards.length) return;
    grid.classList.add("wide-grid");
    let run = [];
    const flush = () => {
      run.forEach((c, i) => c.classList.add(run.length % 2 === 1 && i === run.length - 1 ? "span-6" : "span-3"));
      if (run.length % 2 === 1) run[run.length - 1].classList.add("wide");
      run = [];
    };
    cards.forEach((c) => { if (c.classList.contains("wide")) { flush(); c.classList.add("span-6"); } else run.push(c); });
    flush();
  }
  // Most pages are a row of key figures plus a grid of charts. Lay that out as one hero (the first chart beside the figures) and a grid for the rest.
  function toHero(kids) {
    const ki = kids.findIndex((k) => k && k.classList && k.classList.contains("kpis")), gi = kids.findIndex((k) => k && k.classList && k.classList.contains("grid"));
    if (gi < 0) return kids;
    const grid = kids[gi], out = kids.slice();
    if (ki >= 0) {
      const first = grid.querySelector(":scope > section.card");
      if (first) {
        first.className = "hero-chart";
        const tiles = [...kids[ki].children].map((k) => stat(k.querySelector(".l").textContent, k.querySelector(".v").textContent, k.querySelector(".d").textContent.trim(), k.querySelector("svg.spark")));
        out[ki] = h("div", { class: "hero" }, first, h("div", { class: "stats" + (tiles.length === 4 ? " four" : tiles.length === 6 ? " six" : "") }, ...tiles));
      }
    }
    spread(grid);
    if (!grid.children.length) out.splice(gi, 1);
    return out;
  }
  // A long page keeps its main chart in view and folds the rest into named groups. Card order must stay as it is: shared links count the cards.
  const group = (id, title, about, ...cards) => {
    const grid = h("div", { class: "grid" }, cards);
    spread(grid);
    return h("details", { class: "grp", id }, h("summary", {}, h("h2", {}, title), h("p", {}, about), h("span", { class: "grp-n" }, t(`${cards.length} charts and tables`, `${cards.length} carta dan jadual`))), grid);
  };
  // title: a plain string, or { a, b } for the two-tone headline (a in ink, b dimmed) written from the data.
  const page = (title, lede, ...kids) => h("div", { class: "page" }, h("div", { class: "page-head" }, typeof title === "string" ? h("h1", {}, title) : h("h1", { class: "hero-h" }, title.a, h("span", { class: "dim" }, title.b)), h("p", { class: "lede" }, firstSentence(lede, 150)[0])), (firstSentence(lede, 150)[1] ? more([firstSentence(lede, 150)[1]]) : ""), ...toHero(kids), h("p", { class: "status" }, t("Checked automatically; not audited by an outside party", "Disemak secara automatik; belum diaudit oleh pihak luar")));
  const chk = (id) => (window.CHECKS || []).find((c) => c.id === id);
  // Cautions in plain words, in both languages. The technical wording of each check stays on the Data quality page.
  const CAUTIONS = {
    A02: () => [["The five sectors do not quite add up to the whole economy.", "Jumlah lima sektor tidak tepat sama dengan seluruh ekonomi."],
      ["Import duties count towards GDP but belong to no sector, and they explain the difference.", "Duti import dikira dalam KDNK tetapi tidak tergolong dalam mana-mana sektor, dan itulah punca perbezaannya."]],
    A05: () => [["The two pay sources count different jobs and different pay.", "Dua sumber gaji ini mengira pekerjaan dan bayaran yang berbeza."],
      [`Both cover Malaysian citizens only. The household survey covers public and private employees aged 15 to 64 and counts overtime but not bonuses. The formal-sector records cover jobs with EPF or SOCSO contributions, about ${v("formal.vs_survey.coverage", 0)}% as many people, and count bonuses but not overtime. Compare figures within one source, not across the two.`, `Kedua-duanya meliputi warganegara sahaja. Survei isi rumah meliputi pekerja awam dan swasta berumur 15 hingga 64 dan mengira kerja lebih masa tetapi bukan bonus. Rekod sektor formal meliputi pekerjaan dengan caruman KWSP atau PERKESO, kira-kira ${v("formal.vs_survey.coverage", 0)}% daripada bilangan itu, dan mengira bonus tetapi bukan kerja lebih masa. Bandingkan angka dalam sumber yang sama, bukan antara dua sumber.`]],
    A11: () => { const all = LM.rows("an_household_district"), cut = Math.min(...LM.rows("an_area_stability").filter((x) => x.lf_lo_k > 0).map((x) => x.lf_lo_k)), big = all.filter((x) => x.u_rate != null && x.lf_k >= cut).length; return [["Unemployment is less certain in small districts.", "Kadar pengangguran kurang pasti bagi daerah kecil."],
      [`Rankings and rank correlations use only the ${big} of ${all.length} districts with a labour force of at least ${n(cut, 0)} thousand. Income and unemployment come from two different surveys.`, `Senarai kedudukan dan korelasinya hanya menggunakan ${big} daripada ${all.length} daerah yang mempunyai tenaga buruh sekurang-kurangnya ${n(cut, 0)} ribu. Pendapatan dan pengangguran datang daripada dua survei berbeza.`]]; },
    A15: () => [["Putrajaya is left out of the growth comparison.", "Putrajaya tidak dimasukkan dalam perbandingan pertumbuhan."],
      ["Its GDP figures start too late. Before that its output was probably counted in another state, which could affect that state's growth. This has not been confirmed.", "Angka KDNK Putrajaya bermula terlalu lewat. Sebelum itu, output Putrajaya mungkin dikira dalam negeri lain dan boleh mengubah pertumbuhan negeri tersebut. Perkara ini belum disahkan."]],
    A16: () => { const k = "pop.monthly_wap_over_population.max", up = n(100 * (LM.val(k) - 1), 1); return [["Monthly and quarterly head counts run higher than the annual ones.", "Bilangan orang dalam siri bulanan dan suku tahun lebih tinggi daripada siri tahunan."],
      [`The annual survey stays close to the official population estimate, but the monthly one was up to ${up}% above it (${LM.per(k)}). The likely reason is population weights that were updated at different times; DOSM has not confirmed this. Use monthly figures for rates and annual figures for numbers of people.`, `Survei tahunan hampir sama dengan anggaran rasmi penduduk, tetapi survei bulanan pernah melebihinya sehingga ${up}% (${LM.per(k)}). Sebabnya mungkin pemberat penduduk yang dikemas kini pada masa berbeza; DOSM belum mengesahkannya. Gunakan angka bulanan untuk kadar dan angka tahunan untuk bilangan orang.`]]; },
    A20: () => [["Factory output and the production index are not two separate proofs.", "Nilai pengeluaran pembuatan dan indeks pengeluaran bukan dua bukti yang berasingan."],
      ["They move almost exactly together, so one is probably worked out from the other. This has not been confirmed.", "Kedua-duanya bergerak hampir serupa, jadi satu mungkin dikira daripada yang lain. Perkara ini belum disahkan."]],
    A24: () => [["Pay figures here cover Malaysian citizens.", "Angka gaji di sini meliputi warganegara sahaja."],
      [`Non-citizen employees are counted separately: their median pay was RM ${n(LM.val("wage.noncitizen.median_latest"), 0)} in ${LM.per("wage.noncitizen.median_latest")}, against RM ${n(LM.val("wage.median.latest"), 0)} for citizens.`, `Pekerja bukan warganegara dikira berasingan: gaji median mereka RM ${n(LM.val("wage.noncitizen.median_latest"), 0)} pada ${LM.per("wage.noncitizen.median_latest")}, berbanding RM ${n(LM.val("wage.median.latest"), 0)} bagi warganegara.`]],
    A25: () => { const g = LM.rows("an_state_base_gap").filter((x) => x.seats_wap_k != null), last = Math.max(...g.map((x) => x.year)); return [[`Seat head counts before ${last} use older state sizes.`, `Bilangan orang bagi kawasan sebelum ${last} menggunakan saiz negeri yang lama.`],
      [`In ${last} the seats add up to their state. Before that most follow the older population base instead, so only ${last} is used for numbers of people and rankings. Rates are less affected.`, `Pada ${last} jumlah kawasan sepadan dengan negeri. Sebelum itu kebanyakannya mengikut asas penduduk lama, jadi hanya ${last} digunakan untuk bilangan orang dan kedudukan. Kadar kurang terjejas.`]]; },
    A26: () => [["Some state seats (DUN) do not add up to their parliamentary seat.", "Jumlah sesetengah kawasan DUN tidak sama dengan angka kawasan parlimennya."],
      ["Most cases are copied rows in Kedah and Kelantan. A few others have no known reason, so read a single state seat with care.", "Kebanyakannya ialah baris yang disalin di Kedah dan Kelantan. Bagi beberapa yang lain, sebabnya tidak diketahui, jadi berhati-hati apabila membaca angka satu kawasan DUN."]],
    A27: () => [[`Some older figures for ${LM.raw("con.copies.states").label.replace(", ", " and ")} look copied from other seats.`, `Sesetengah angka lama bagi ${LM.raw("con.copies.states").label.replace(", ", " dan ")} kelihatan disalin daripada kawasan lain.`],
      ["The same rows appear again under different seats. They are left out of trends and rankings.", "Baris yang sama muncul semula di bawah kawasan berbeza. Baris ini dikecualikan daripada trend dan kedudukan."]],
    A34: () => { const far = LM.rows("an_why_state_output").filter((x) => Math.abs(x.from_published_pct) > 3).map((x) => `${x.state.replace("W.P. ", "")} (${sgn(x.from_published_pct, 1)}%)`).join(", "); return far && [["The sector split is less exact for some states.", "Pecahan mengikut sektor kurang tepat bagi sesetengah negeri."],
      [`Output per worker built from the five sectors differs from the published figure in: ${far}.`, `Produktiviti setiap pekerja yang dikira daripada lima sektor berbeza daripada angka terbitan DOSM bagi: ${far}.`]]; },
    W03: () => { const hi = LM.raw("base.gap.highest"), lo = LM.raw("base.gap.lowest"), g = LM.rows("an_state_base_gap").filter((x) => Math.abs(x.gap_pct) > 2).map((x) => x.year), y0 = Math.min(...g), y1 = Math.max(...g) + 1, nm = (x) => x.label.replace("W.P. ", ""); return g.length > 0 && [[`Do not read growth in numbers of people across ${y0} or ${y1} as real change.`, `Jangan anggap perubahan bilangan orang merentasi ${y0} atau ${y1} sebagai perubahan sebenar.`],
      [`The annual files switch to new state sizes in ${y0}, and the monthly and quarterly files in ${y1}. In between, ${nm(hi)} was up to ${n(hi.value, 0)}% larger and ${nm(lo)} up to ${n(Math.abs(lo.value), 0)}% smaller in the quarterly file. The likely reason is the 2020 Census. DOSM's page for the monthly file gives 2025 as the first year on the new base, but the data moves earlier. Rates such as unemployment are much less affected.`, `Fail tahunan bertukar kepada saiz negeri baharu pada ${y0}, manakala fail bulanan dan suku tahun pada ${y1}. Antara dua tahun itu, ${nm(hi)} sehingga ${n(hi.value, 0)}% lebih besar dan ${nm(lo)} sehingga ${n(Math.abs(lo.value), 0)}% lebih kecil dalam fail suku tahun. Sebabnya mungkin Banci 2020. Halaman DOSM bagi fail bulanan menyebut 2025 sebagai tahun pertama asas baharu, tetapi data berubah lebih awal. Kadar seperti pengangguran jauh kurang terjejas.`]]; },
    A36: () => [["District head counts add up to their state.", "Jumlah penduduk semua daerah sama dengan angka negeri."],
      [`The largest gap in any year is ${v("geo.district.vs_state.max_gap")}% (${LM.raw("geo.district.vs_state.max_gap").label}, ${LM.per("geo.district.vs_state.max_gap")}). That confirms the totals, not the accuracy of a single small district.`, `Jurang terbesar dalam mana-mana tahun ialah ${v("geo.district.vs_state.max_gap")}% (${LM.raw("geo.district.vs_state.max_gap").label}, ${LM.per("geo.district.vs_state.max_gap")}). Ini mengesahkan jumlahnya, bukan ketepatan satu daerah kecil.`]],
    A38: () => [["Local income figures move a lot between surveys.", "Angka pendapatan setempat banyak berubah dari satu survei ke satu survei."],
      [`Together the areas reproduce the state figures. But real income moved the same way in both survey intervals in only ${v("trend.parliament.same_direction_share", 0)}% of ranked seats, possibly because of COVID and small samples. The files give no margin of error, so read the broad pattern, not one area.`, `Apabila digabungkan, angka kawasan ini sepadan dengan angka negeri. Namun, pendapatan selepas inflasi bergerak ke arah yang sama dalam kedua-dua tempoh survei di hanya ${v("trend.parliament.same_direction_share", 0)}% kawasan parlimen yang diberi kedudukan, mungkin kerana COVID dan sampel yang kecil. Fail ini tidak memberikan julat ralat, jadi lihat corak keseluruhan, bukan satu kawasan.`]],
    A40: () => { const st = LM.raw("trend.district.changed_states").label; return st && [[`Districts in ${st} are not ranked by change.`, `Daerah di ${st} tidak diberi kedudukan mengikut perubahan.`],
      ["New districts were created there between the surveys, so an old district may now cover a smaller area. The parliamentary seat page covers these states, because its seats stayed the same.", "Daerah baharu diwujudkan di sana antara survei, jadi daerah lama mungkin kini meliputi kawasan lebih kecil. Halaman parlimen meliputi negeri ini, kerana senarai kawasannya tidak berubah."]]; },
    W06: () => { const rows = LM.rows("an_poverty_national"), y = Number(LM.per("poverty.absolute.2019")), b = rows.find((x) => Number(x.year) === y), a = rows.filter((x) => Number(x.year) < y && x.absolute != null).at(-1); return [[`Do not compare poverty before and after ${y}.`, `Jangan bandingkan kemiskinan sebelum dan selepas ${y}.`],
      [`The rate jumps from ${n(a.absolute, 1)}% in ${a.year} to ${n(b.absolute, 1)}% in ${b.year} because DOSM raised the poverty line, not because more people became poor. On the new line DOSM puts ${LM.per("poverty.absolute.2016_new_line")} at ${v("poverty.absolute.2016_new_line")}%, so poverty actually fell. The open file still has the old figure.`, `Kadar melonjak daripada ${n(a.absolute, 1)}% pada ${a.year} kepada ${n(b.absolute, 1)}% pada ${b.year} kerana DOSM menaikkan garis kemiskinan, bukan kerana lebih ramai orang jatuh miskin. Dengan garis baharu, DOSM menganggarkan kadar ${LM.per("poverty.absolute.2016_new_line")} pada ${v("poverty.absolute.2016_new_line")}%, jadi kemiskinan sebenarnya turun. Fail terbuka masih menyimpan angka lama.`]]; },
  };
  const cav = (id) => { const c = CAUTIONS[id] && CAUTIONS[id](); return c ? h("p", { class: "cav" }, h("strong", {}, t(...c[0]) + " "), t(...c[1]) + " " + t(`(Check ${id})`, `(Semakan ${id})`)) : ""; };
  const sgn = (x, d = 1) => (x > 0 ? "+" : "") + n(x, d);
  const pp = (key) => sgn(LM.val(key), 1);

  const cols = { grid: "grid" };

  // ------------------------------------------------------------------ overview
  // The short answer beside each question on the front page. Same figures as the page it leads to.
  function answers() {
    const rm = (x) => `RM ${n(x, 0)}`, span = (key) => LM.per(key).replace("..", "-"), short = (x) => x.replace("W.P. ", "");
    const jobs = LM.rows("an_wage_dimensions_latest").filter((r) => r.dimension === "occupation" && r.median != null).sort((a, b) => b.median - a.median), top = jobs[0], low = jobs.at(-1);
    const job = (r) => (r.category === "elementary" ? t("elementary jobs", "pekerjaan asas") : lab(r.category));
    const st = LM.rows("an_state_latest").filter((r) => r.u_rate != null).sort((a, b) => b.u_rate - a.u_rate), hi = st[0], lo = st.at(-1), when = LM.dstr(hi.date, "q");
    const real = LM.val("wage.real_median.cagr_cpi_2015"), sector = LM.raw("prod.sector.highest_level"), sectorKey = Object.keys(SECTORS).find((k) => SECTORS[k][0] === sector.label);
    const dp = LM.raw("district.poverty.highest"), youth = LM.pd("youth.u_rate_15_24.latest");
    return {
      jobs: t(`Aged 15-24: ${v("youth.u_rate_15_24.latest")}%, ${v("youth.ratio.latest")} times the overall rate (${youth})`, `Umur 15-24: ${v("youth.u_rate_15_24.latest")}%, ${v("youth.ratio.latest")} kali kadar keseluruhan (${youth})`),
      pay: real > 0 ? t(`Yes: the median rose ${n(real, 1)}% a year after inflation (${span("wage.real_median.cagr_cpi_2015")})`, `Ya: median naik ${n(real, 1)}% setahun selepas inflasi (${span("wage.real_median.cagr_cpi_2015")})`)
        : t(`No: the median changed ${n(real, 1)}% a year after inflation (${span("wage.real_median.cagr_cpi_2015")})`, `Tidak: median berubah ${n(real, 1)}% setahun selepas inflasi (${span("wage.real_median.cagr_cpi_2015")})`),
      wages: `${job(top)} ${rm(top.median)}, ${job(low)} ${rm(low.median)} (${LM.per("wage.median.latest")})`,
      meanmedian: t(`Mean ${rm(LM.val("wage.mean.latest"))}, middle earner ${rm(LM.val("wage.median.latest"))} (${LM.per("wage.mean.latest")})`, `Purata ${rm(LM.val("wage.mean.latest"))}, orang di tengah ${rm(LM.val("wage.median.latest"))} (${LM.per("wage.mean.latest")})`),
      prices: t(`Eating out ${pp("food.away.cum_change")}%, all prices ${pp("food.all_items.cum_change")}% (${span("food.away.cum_change")})`, `Makan di luar ${pp("food.away.cum_change")}%, semua harga ${pp("food.all_items.cum_change")}% (${span("food.away.cum_change")})`),
      households: t(`Median ${rm(LM.val("hh.income_median.latest"))} a month; ${v("poverty.absolute.latest")}% are poor (${LM.per("poverty.absolute.latest")})`, `Median ${rm(LM.val("hh.income_median.latest"))} sebulan; ${v("poverty.absolute.latest")}% miskin (${LM.per("poverty.absolute.latest")})`),
      states: t(`Unemployment: ${short(lo.state)} ${n(lo.u_rate, 1)}% to ${short(hi.state)} ${n(hi.u_rate, 1)}% (${when})`, `Pengangguran: ${short(lo.state)} ${n(lo.u_rate, 1)}% hingga ${short(hi.state)} ${n(hi.u_rate, 1)}% (${when})`),
      districts: t(`${dp.label}: ${n(dp.value, 1)}% of households are poor (${dp.period})`, `${dp.label}: ${n(dp.value, 1)}% isi rumah miskin (${dp.period})`),
      constituencies: t(`Unemployment by seat: ${v("con.parliament.u_lowest")}% to ${v("con.parliament.u_highest")}% (${LM.per("con.parliament.u_highest")})`, `Pengangguran mengikut kawasan: ${v("con.parliament.u_lowest")}% hingga ${v("con.parliament.u_highest")}% (${LM.per("con.parliament.u_highest")})`),
      economy: t(`In a year: GDP ${pp("gdp.yoy.latest")}%, jobs ${pp("gdp.employed_yoy.latest")}% (${LM.pd("gdp.yoy.latest", "q")})`, `Dalam setahun: KDNK ${pp("gdp.yoy.latest")}%, pekerjaan ${pp("gdp.employed_yoy.latest")}% (${LM.pd("gdp.yoy.latest", "q")})`),
      sectors: t(`${sectorKey ? sec(sectorKey) : sector.label}: ${rm(sector.value)} per worker (${sector.period})`, `${sectorKey ? sec(sectorKey) : sector.label}: ${rm(sector.value)} setiap pekerja (${sector.period})`),
      exports: t(`A year: exports ${pp("trade.exports.cagr")}%, factory jobs ${pp("trade.mfg_jobs.cagr")}% (${span("trade.exports.cagr")})`, `Setahun: eksport ${pp("trade.exports.cagr")}%, pekerjaan kilang ${pp("trade.mfg_jobs.cagr")}% (${span("trade.exports.cagr")})`),
      people: t(`Aged 65 and over: ${v("pop.share_65_plus.latest")}% (${LM.per("pop.share_65_plus.latest")}), ${v("pop.share_65_plus.2010")}% (${LM.per("pop.share_65_plus.2010")})`, `Umur 65 ke atas: ${v("pop.share_65_plus.latest")}% (${LM.per("pop.share_65_plus.latest")}), ${v("pop.share_65_plus.2010")}% (${LM.per("pop.share_65_plus.2010")})`),
    };
  }

  function overview() {
    const mo = LM.pd("headline.u_rate.latest");
    const emp = LM.val("headline.lf_employed.latest") / 1000;
    const peakAt = ms(String(LM.raw("headline.u_rate.max").period).slice(0, 10)), peak = LM.val("headline.u_rate.max");
    return h("div", { class: "home" },
      h("h1", { class: "hero-h" }, t("Malaysia's jobs, pay and prices, in official numbers", "Pekerjaan, gaji dan harga Malaysia, dalam angka rasmi")),
      h("p", { class: "lede" }, t(`An independent look at open data from the Department of Statistics Malaysia. Latest labour force survey: ${mo}.`, `Analisis bebas menggunakan data terbuka Jabatan Perangkaan Malaysia. Survei tenaga buruh terkini: ${mo}.`)),
      h("div", { class: "cta" },
        h("div", { class: "cta-t", role: "heading", "aria-level": "2" }, t("Where do you stand?", "Di mana kedudukan anda?")),
        h("p", { class: "cta-d" }, t("Type your pay or household income, or say how long you have been looking for work, and see where you fall among Malaysians. Nothing you type leaves your browser.", "Taip gaji atau pendapatan isi rumah anda, atau nyatakan sudah berapa lama mencari kerja, dan lihat kedudukan anda dalam kalangan rakyat Malaysia. Apa yang anda taip tidak keluar dari pelayar anda.")),
        h("a", { class: "cta-go", href: "#/me" }, t("Try it", "Cuba"))),
      h("div", { class: "hero" },
        h("div", { class: "stats" },
          stat(t("Unemployment rate", "Kadar pengangguran"), `${v("headline.u_rate.latest")}%`, t(`COVID peak ${v("headline.u_rate.max")}%; ${mo}`, `Puncak COVID ${v("headline.u_rate.max")}%; ${mo}`), LM.spark(tail("headline_monthly", "u_rate_calc", 72)), "jobs"),
          stat(t("Employed", "Bekerja"), `${n(emp, 2)} M`, t(`${pp("headline.employed.yoy_pct")}% vs a year earlier`, `${pp("headline.employed.yoy_pct")}% berbanding setahun lalu`), LM.spark(tail("lfs_month", "lf_employed", 72)), "people"),
          stat(t("Median monthly pay", "Gaji bulanan median"), `RM ${n(LM.val("wage.median.latest"), 0)}`, LM.per("wage.median.latest"), LM.spark(tail("an_real_wage_compare", "nominal_median", 16)), "pay"),
          stat(t("Consumer prices", "Harga pengguna"), `${v("cpi.overall.yoy_latest", 1)}%`, t(`Year on year, ${LM.pd("cpi.overall.yoy_latest")}`, `Tahun ke tahun, ${LM.pd("cpi.overall.yoy_latest")}`), LM.spark(tail("an_cpi_core_monthly", "headline_yoy_pct", 72)), "prices"))),
      LM.askList(answers()),
      h("div", { class: "hero" },
        h("div", { class: "hero-chart" }, h("h2", {}, t("Unemployment, month by month", "Pengangguran, bulan demi bulan")),
          LM.line([ser("headline_monthly", "date", "u_rate_calc", t("Unemployment rate", "Kadar pengangguran"), 0)],
            { unit: "%", fmt: (y) => n(y, 1), height: 340, endValue: true, title: t("Unemployment rate, monthly", "Kadar pengangguran, bulanan"), notes: [{ x: peakAt, y: peak, text: t(`COVID peak ${v("headline.u_rate.max")}%`, `Puncak COVID ${v("headline.u_rate.max")}%`) }] }),
          h("p", { class: "note" }, t("Monthly series, not seasonally adjusted.", "Siri bulanan, tanpa pelarasan bermusim.")))),
      (() => {
        const st = LM.rows("an_status_shares").at(-1), sec = LM.rows("an_sector_share").at(-1);
        const g = h("div", { class: "grid" },
          card(t("Where people work", "Pekerjaan mengikut sektor"), t(`Services employ ${n(sec.services, 1)}% of workers (${LM.dstr(sec.date, "y")}).`, `Sektor perkhidmatan menggaji ${n(sec.services, 1)}% pekerja (${LM.dstr(sec.date, "y")}).`),
            LM.areas([ser("an_sector_share", "date", "agriculture", t("Agriculture", "Pertanian"), 2), ser("an_sector_share", "date", "industry", t("Industry", "Industri"), 1), ser("an_sector_share", "date", "services", t("Services", "Perkhidmatan"), 0)], { unit: "%", max: 100, xKind: "y", title: t("Share of employment by broad sector", "Bahagian pekerjaan mengikut sektor") }), t("Annual series.", "Siri tahunan.")),
          card(t("What kind of job", "Jenis pekerjaan"), t(`Employees are ${n(st.employee, 0)}% of workers (${LM.dstr(st.date)}).`, `Pekerja bergaji ${n(st.employee, 0)}% daripada pekerja (${LM.dstr(st.date)}).`),
            LM.donut([{ label: t("Employees", "Pekerja bergaji"), value: st.employee }, { label: t("Own account", "Bekerja sendiri"), value: st.own_account }, { label: t("Employers", "Majikan"), value: st.employer }, { label: t("Unpaid family", "Pekerja keluarga tanpa gaji"), value: st.unpaid_family }], { unit: "%", center: { value: `${n(st.employee, 0)}%`, label: t("employees", "bergaji") }, title: t("Employment by status", "Pekerjaan mengikut status") })),
          card(t("Participation and employment ratio", "Penyertaan dan nisbah pekerjaan"), "",
            LM.line([ser("headline_monthly", "date", "p_rate_calc", t("Participation rate", "Kadar penyertaan"), 0), ser("headline_monthly", "date", "ep_ratio_calc", t("Employment / population", "Pekerjaan / penduduk"), 2)], { unit: "%", title: t("Participation and employment ratio", "Penyertaan dan nisbah pekerjaan") })));
        spread(g);
        return g;
      })(),
      h("details", { class: "card limits" }, h("summary", {}, t("Read this first", "Baca ini dahulu")), cav("A16"), cav("W03"),
        h("p", {}, t("Open the sections in the menu for jobs, pay, prices, states, the wider economy, demography and the data checks.", "Buka bahagian dalam menu untuk pekerjaan, gaji, harga, negeri, ekonomi, demografi dan semakan data."))),
      h("p", { class: "status" }, t("Checked automatically; not audited by an outside party", "Disemak secara automatik; belum diaudit oleh pihak luar")));
  }

  // ------------------------------------------------------------------ jobs
  const tail = (table, key, k = 60) => LM.rows(table).slice(-k).map((r) => r[key]);
  const month = (m, style = "long") => new Intl.DateTimeFormat(LM.lang === "ms" ? "ms-MY" : "en-GB", { month: style, timeZone: "UTC" }).format(Date.UTC(2000, m - 1, 1));
  function jobs() {
    const dur = LM.rows("an_duration_mix").at(-1);
    return page({ a: t(`Youth unemployment is ${v("youth.u_rate_15_24.latest")}%,`, `Pengangguran belia ${v("youth.u_rate_15_24.latest")}%,`), b: t(` ${v("youth.ratio.latest")} times the overall rate`, ` ${v("youth.ratio.latest")} kali kadar keseluruhan`) },
      t("Who is out of work, for how long, and who works fewer hours than they want.", "Siapa yang menganggur, berapa lama, dan siapa yang bekerja kurang jam atau di bawah kemahiran mereka."),
      h("div", { class: "kpis" },
        kpi(t("Youth unemployment (15-24)", "Pengangguran belia (15-24)"), `${v("youth.u_rate_15_24.latest")}%`, t(`${v("youth.ratio.latest")}x overall, ${LM.pd("youth.u_rate_15_24.latest")}`, `${v("youth.ratio.latest")}x keseluruhan, ${LM.pd("youth.u_rate_15_24.latest")}`), tail("an_youth", "u_rate_15_24")),
        kpi(t("Unemployed aged 15-24", "Penganggur berumur 15-24"), `${v("youth.share_of_unemployed.latest")}%`, t("of all unemployed", "daripada semua penganggur"), tail("youth_vs_total", "youth_15_24_share_of_unemployed")),
        kpi(t("Time-related underemployment", "Guna tenaga tidak penuh (masa)"), `${v("underemp.tru.rate_latest")}%`, LM.pd("underemp.tru.rate_latest"), tail("an_underemployment_qtr", "tru_rate_overall", 40)),
        kpi(t("Skill-related underemployment", "Guna tenaga tidak penuh (kemahiran)"), `${v("underemp.sru.rate_latest")}%`, t("Definition not verified", "Takrif belum disahkan"), tail("an_underemployment_qtr", "sru_rate_overall", 40))),
      h("div", { class: "grid" },
        card(t("Youth vs overall unemployment", "Pengangguran belia berbanding keseluruhan"), t(`Youth peaked at ${v("youth.u_rate_15_24.max")}% (${LM.pd("youth.u_rate_15_24.max")}).`, `Kadar belia memuncak pada ${v("youth.u_rate_15_24.max")}% (${LM.pd("youth.u_rate_15_24.max")}).`),
          LM.line([ser("an_youth", "date", "u_rate_15_24", t("Age 15-24", "Umur 15-24"), 1), ser("an_youth", "date", "u_rate_total", t("All ages", "Semua umur"), 0)], { unit: "%", height: 320, title: t("Unemployment rate, youth and total", "Kadar pengangguran, belia dan keseluruhan") })),
        card(t("Who makes up the unemployment rate?", "Siapa yang membentuk kadar pengangguran?"), t(`People aged 15-24 are ${v("why.age.youth_lf_share_pct", 0)}% of the labour force but add ${v("why.age.youth_points", 1)} of the ${n(LM.val("why.age.youth_points") + LM.val("why.age.older_points"), 1)} points of unemployment (${LM.pd("why.age.youth_points")}).`, `Mereka yang berumur 15-24 membentuk ${v("why.age.youth_lf_share_pct", 0)}% tenaga buruh tetapi menyumbang ${v("why.age.youth_points", 1)} daripada ${n(LM.val("why.age.youth_points") + LM.val("why.age.older_points"), 1)} mata pengangguran (${LM.pd("why.age.youth_points")}).`),
          LM.areas([ser("an_why_unemployment_age", "date", "youth_points", t("Aged 15-24", "Umur 15-24"), 0), ser("an_why_unemployment_age", "date", "older_points", t("Aged 25 and over", "Umur 25 ke atas"), 1)], { unit: "%", fmt: (x) => n(x, 1), title: t("Unemployment rate split by age group, share of the whole labour force", "Kadar pengangguran dipecah mengikut umur, bahagian daripada seluruh tenaga buruh") }),
          t(`The two layers add up to the overall unemployment rate. Among people aged 25 and over the rate is ${v("why.age.older_u_rate", 1)}%, worked out here from the published youth rate and the totals.`, `Jumlah dua lapisan ini ialah kadar pengangguran keseluruhan. Bagi umur 25 ke atas kadarnya ${v("why.age.older_u_rate", 1)}%, dikira di sini daripada kadar belia yang diterbitkan dan jumlah keseluruhan.`)),
        card(t("How long people stay unemployed", "Tempoh menganggur"), t(`Over 12 months: ${n(dur.long_term, 1)}% of active jobseekers.`, `Lebih 12 bulan: ${n(dur.long_term, 1)}% pencari kerja aktif.`),
          LM.areas([ser("an_duration_mix", "date", "short_3mo", t("Up to 3 months", "Hingga 3 bulan"), 2), ser("an_duration_mix", "date", "mid_4_6mo", t("4 to 6", "4 hingga 6"), 0), ser("an_duration_mix", "date", "mid_7_12mo", t("7 to 12", "7 hingga 12"), 4), ser("an_duration_mix", "date", "long_term", t("Over 12 months", "Lebih 12 bulan"), 1)], { unit: "%", max: 100, title: t("Unemployment duration mix", "Pecahan tempoh menganggur") }),
          t("Bucket boundaries as published; not independently verified.", "Sempadan kategori mengikut terbitan DOSM; belum disahkan.")),
        card(t("Long-term unemployed", "Penganggur jangka panjang"), t("Each square is one percent of active jobseekers.", "Setiap petak ialah satu peratus pencari kerja aktif."),
          h("div", { class: "wf-row" }, LM.waffle(dur.long_term, { label: t("Looking for over 12 months", "Mencari lebih 12 bulan"), title: t("Share of jobseekers unemployed over 12 months", "Bahagian pencari kerja menganggur lebih 12 bulan") }),
            h("p", { class: "note lead" }, t(`${n(dur.long_term, 1)}% have looked for over a year (${LM.dstr(dur.date)}).`, `${n(dur.long_term, 1)}% mencari lebih setahun (${LM.dstr(dur.date)}).`)))),
        card(t("Women and men in the labour force", "Wanita dan lelaki dalam tenaga buruh"), t(`Gap ${v("gender.p_gap.latest")} points (${LM.per("gender.p_gap.latest")}), from ${v("gender.p_gap.min")} (${LM.per("gender.p_gap.min")}).`, `Jurang ${v("gender.p_gap.latest")} mata (${LM.per("gender.p_gap.latest")}), daripada ${v("gender.p_gap.min")} (${LM.per("gender.p_gap.min")}).`),
          LM.line([ser("an_gender_year", "date", "p_rate_male", t("Men", "Lelaki"), 0), ser("an_gender_year", "date", "p_rate_female", t("Women", "Wanita"), 1)], { unit: "%", xKind: "y", title: t("Participation rate by sex", "Kadar penyertaan mengikut jantina") }), t("Annual series.", "Siri tahunan.")),
        card(t("Skills not used, by age", "Guna tenaga tidak penuh berkaitan kemahiran, mengikut umur"), t(`Skill-related underemployment, ${LM.pd("underemp.sru.rate_latest")}.`, `Guna tenaga tidak penuh berkaitan kemahiran, ${LM.pd("underemp.sru.rate_latest")}.`),
          LM.bars(LM.rows("an_underemployment_age_latest").filter((r) => r.metric === "sru").map((r) => ({ label: r.age === "overall" ? t("All ages", "Semua umur") : r.age, value: r.rate })), { fmt: (x) => n(x, 1), unit: "%", title: t("Skill-related underemployment by age", "Guna tenaga tidak penuh berkaitan kemahiran mengikut umur") })),
        card(t("Seasonality", "Kesan musim"), t("Raw minus seasonally adjusted rate, by month.", "Kadar asal tolak kadar selepas pelarasan bermusim, mengikut bulan."),
          LM.cols(LM.rows("an_seasonality").map((r) => ({ label: month(r.month, "short"), value: r.avg_nsa_minus_sa_pp })), { fmt: (x) => n(x, 2), unit: " pp", title: t("Average seasonal gap", "Purata beza bermusim") }))));
  }

  // ------------------------------------------------------------------ pay
  const GROUPED = { occupation: ["Occupation", "Pekerjaan"], industry: ["Industry", "Industri"], certificate: ["Certificate", "Sijil"], age: ["Age", "Umur"], skill: ["Skill level", "Tahap kemahiran"] };
  function pay() {
    const last = LM.rows("an_real_wage_compare").at(-1);
    return page({ a: t(`Median pay is RM ${n(LM.val("wage.median.latest"), 0)},`, `Gaji median RM ${n(LM.val("wage.median.latest"), 0)},`), b: t(` growing ${v("wage.real_median.cagr_cpi_2015")}% a year after prices since ${LM.per("wage.real_median.cagr_cpi_2015").split("..")[0]}`, ` tumbuh ${v("wage.real_median.cagr_cpi_2015")}% setahun selepas inflasi sejak ${LM.per("wage.real_median.cagr_cpi_2015").split("..")[0]}`) },
      t(`Median monthly pay from the household survey. It covers Malaysian citizens in public and private jobs. Real pay takes out inflation with the consumer price index (2010 prices), the same way DOSM does.`, `Gaji bulanan median daripada survei isi rumah. Ia meliputi warganegara dalam sektor awam dan swasta. Gaji benar dikira selepas inflasi dengan indeks harga pengguna (harga 2010), sama seperti cara DOSM.`),
      h("div", { class: "kpis" },
        kpi(t("Median monthly wage", "Gaji bulanan median"), `RM ${n(LM.val("wage.median.latest"), 0)}`, LM.per("wage.median.latest"), tail("an_real_wage_compare", "nominal_median", 16)),
        kpi(t("Real growth, 2015-2025", "Pertumbuhan benar, 2015-2025"), `${v("wage.real_median.cagr_cpi_2015")}${t("%/yr", "%/thn")}`, t("CPI-deflated median", "Median selepas dilaraskan dengan IHP"), tail("an_real_wage_compare", "real_median_cpi_2010rm", 16)),
        kpi(t("Mean / median", "Purata / median"), `${v("wage.mean_over_median.latest", 2)}x`, t("Higher = more skewed to top earners", "Lebih tinggi = lebih ditarik oleh gaji besar"), tail("an_wage_trend", "mean_over_median", 16)),
        kpi(t("Women / men median pay", "Gaji median wanita / lelaki"), `${v("gender.wage_ratio.latest", 3)}`, LM.per("gender.wage_ratio.latest"), tail("an_gender_year", "wage_median_ratio_f_over_m", 16))),
      h("div", { class: "grid" },
        card(t("Nominal and real median wage", "Gaji median nominal dan benar"), t(`Real median pay grew ${v("wage.real_median.cagr_cpi")}% a year since ${LM.per("wage.real_median.cagr_cpi").slice(0, 4)}.`, `Gaji median benar tumbuh ${v("wage.real_median.cagr_cpi")}% setahun sejak ${LM.per("wage.real_median.cagr_cpi").slice(0, 4)}.`),
          LM.line([ser("an_real_wage_compare", "date", "nominal_median", t("Nominal (RM)", "Nominal (RM)"), 0), ser("an_real_wage_compare", "date", "real_median_cpi_2010rm", t("Real, CPI-deflated (2010 RM)", "Benar, dilaraskan IHP (RM 2010)"), 2)], { xKind: "y", fmt: (y) => n(y, 0), title: t("Median monthly wage, Malaysian citizens (RM)", "Gaji bulanan median, warganegara (RM)") }),
          t("Both lines cover Malaysian citizens. The real line is pay divided by the consumer price index; DOSM's own real pay for citizens gives the same figures.", "Kedua-dua garisan meliputi warganegara. Garisan benar ialah gaji dibahagi indeks harga pengguna; gaji benar DOSM bagi warganegara memberi angka yang sama.")),
        card(t("Why did average pay rise?", "Kenapa gaji purata naik?"), t(`Mean pay rose RM ${n(LM.val("why.pay.rise"), 0)} a month, from RM ${n(LM.val("why.pay.start"), 0)} to RM ${n(LM.val("why.pay.end"), 0)}.`, `Gaji purata naik RM ${n(LM.val("why.pay.rise"), 0)} sebulan, daripada RM ${n(LM.val("why.pay.start"), 0)} kepada RM ${n(LM.val("why.pay.end"), 0)}.`),
          LM.bars([[t("Keeping up with prices", "Mengikut kenaikan harga"), "prices"], [t("More better-paid jobs", "Lebih banyak kerja bergaji tinggi"), "mix"], [t("Better pay, same jobs", "Gaji naik dalam kerja yang sama"), "beyond_prices"]].map(([label, k]) => ({ label, value: LM.val("why.pay." + k) })), { fmt: (x) => n(x, 0), parts: { total: LM.val("why.pay.rise") }, title: t(`What the rise in mean monthly pay is made of, ${LM.per("why.pay.rise").replace("..", "-")} (RM)`, `Pecahan kenaikan gaji bulanan purata, ${LM.per("why.pay.rise").replace("..", "-")} (RM)`) }),
          t("The last bar is what is left after consumer prices. Jobs are nine broad occupation groups, so moves to better-paid work inside a group count as higher pay in the same job. This shows where the rise sits, not what caused it.", "Bar terakhir ialah baki selepas inflasi. Pekerjaan ialah sembilan kumpulan luas, jadi perpindahan ke kerja yang lebih baik dalam kumpulan yang sama dikira sebagai kenaikan gaji dalam kerja yang sama. Ini menunjukkan di mana kenaikan berlaku, bukan sebabnya."), true),
        card(t("Productivity vs pay", "Produktiviti berbanding gaji"), t(`Output per worker grew ${v("pvw.output_per_worker.cagr")}%/yr; real median pay ${v("pvw.real_median_wage.cagr")}%/yr (2015-2025). Gap in 2025: ${v("pvw.gap_pts")} index points.`, `Produktiviti setiap pekerja tumbuh ${v("pvw.output_per_worker.cagr")}%/thn; gaji median benar ${v("pvw.real_median_wage.cagr")}%/thn (2015-2025). Jurang 2025: ${v("pvw.gap_pts")} mata indeks.`),
          LM.line([ser("an_productivity_vs_wages", "date", "output_per_worker_idx", t("Output per worker", "Produktiviti setiap pekerja"), 0), ser("an_productivity_vs_wages", "date", "real_median_wage_idx", t("Real median wage", "Gaji median benar"), 2), ser("an_productivity_vs_wages", "date", "employment_idx", t("Employment", "Pekerjaan"), 5)], { xKind: "y", ref: 100, breakNote: censusNote(2024), title: t("Output, pay and jobs (index, 2015 = 100)", "Produktiviti, gaji dan pekerjaan (indeks, 2015 = 100)") }), t("Index, 2015 = 100.", "Indeks, 2015 = 100.")),
        card(t("Pay by education", "Gaji mengikut pendidikan"), t(`People with tertiary education (diploma, degree or higher) earn RM ${v("wage.tertiary.median_latest", 0)} against RM ${v("wage.secondary.median_latest", 0)} with secondary education (median, ${LM.per("wage.tertiary.median_latest")}).`, `Mereka yang berpendidikan tertiari (diploma, ijazah atau lebih tinggi) memperoleh RM ${v("wage.tertiary.median_latest", 0)} berbanding RM ${v("wage.secondary.median_latest", 0)} bagi pendidikan menengah (median, ${LM.per("wage.tertiary.median_latest")}).`),
          LM.line([ser("an_education_premium", "date", "tertiary", t("Tertiary", "Tertiari"), 0), ser("an_education_premium", "date", "secondary", t("Secondary", "Menengah"), 1), ser("an_education_premium", "date", "primary", t("Primary", "Rendah"), 2), ser("an_education_premium", "date", "none", t("No formal education", "Tiada pendidikan"), 3)], { xKind: "y", fmt: (y) => n(y, 0), title: t("Median monthly wage by education, Malaysian citizens (RM)", "Gaji median bulanan mengikut pendidikan, warganegara (RM)") })),
        card(t("Who gets the income", "Ke mana pendapatan negara pergi"), t(`Employees ${v("labour_share.latest")}% of GDP (${LM.per("labour_share.latest")}); peak ${v("labour_share.peak")}% (${LM.per("labour_share.peak")}).`, `Pampasan pekerja ${v("labour_share.latest")}% daripada KDNK (${LM.per("labour_share.latest")}); puncak ${v("labour_share.peak")}% (${LM.per("labour_share.peak")}).`),
          LM.areas([ser("an_labour_share", "year", "labour_share_pct", t("Employees (compensation)", "Pampasan pekerja"), 0), ser("an_labour_share", "year", "operating_surplus_share_pct", t("Operating surplus", "Lebihan operasi"), 1), ser("an_labour_share", "year", "net_taxes_share_pct", t("Net taxes", "Cukai bersih"), 4)], { unit: "%", max: 100, xKind: "y", title: t("Shares of GDP", "Bahagian KDNK") }),
          t("Self-employed income sits in operating surplus, so the employee share is understated (not verified in DOSM notes).", "Pendapatan bekerja sendiri berada dalam lebihan operasi, jadi bahagian sebenar pekerja mungkin lebih tinggi daripada angka ini (belum disahkan dalam nota DOSM).")),
        card(t("Women and men, pay by age", "Wanita dan lelaki, gaji mengikut umur"), t(`Median monthly pay, ${LM.per("gender.wage_ratio.latest")}.`, `Gaji median bulanan, ${LM.per("gender.wage_ratio.latest")}.`),
          LM.dumbbell(LM.rows("an_gender_pay_latest").filter((r) => r.dimension === "age").map((r) => ({ label: r.category, a: r.female_median, b: r.male_median })), { aLabel: t("Women", "Wanita"), bLabel: t("Men", "Lelaki"), fmt: (x) => n(x, 0), title: t("Median pay by age, women and men, Malaysian citizens (RM)", "Gaji median mengikut umur, wanita dan lelaki, warganegara (RM)") })),
        card(t("Why do women earn less on average?", "Kenapa gaji purata wanita lebih rendah?"), t(`Women's mean pay is RM ${n(Math.abs(LM.val("why.gender.gap_rm")), 0)} a month ${LM.val("why.gender.gap_rm") < 0 ? "below" : "above"} men's (${LM.per("why.gender.gap_rm")}).`, `Gaji purata wanita RM ${n(Math.abs(LM.val("why.gender.gap_rm")), 0)} sebulan ${LM.val("why.gender.gap_rm") < 0 ? "lebih rendah" : "lebih tinggi"} daripada lelaki (${LM.per("why.gender.gap_rm")}).`),
          LM.bars([{ label: t("Different jobs", "Pekerjaan berbeza"), value: LM.val("why.gender.mix_rm") }, { label: t("Pay in the same jobs", "Gaji dalam pekerjaan yang sama"), value: LM.val("why.gender.within_rm") }], { fmt: (x) => n(x, 0), parts: { total: LM.val("why.gender.gap_rm") }, title: t("Women's mean monthly pay compared with men's, split by occupation (RM)", "Gaji bulanan purata wanita berbanding lelaki, dipecah mengikut pekerjaan (RM)") }),
          t("A positive bar raises women's average, a negative bar lowers it. Hours worked, experience and exact job are not in the open data, so the second bar is not a measure of discrimination.", "Bar positif menaikkan purata wanita, bar negatif menurunkannya. Jam kerja, pengalaman dan jawatan sebenar tiada dalam data terbuka, jadi bar kedua bukan ukuran diskriminasi."), true),
        card(t("Does the answer change with the grouping?", "Adakah jawapannya berubah jika pekerja dikumpulkan dengan cara lain?"), t(`In ${v("why.gender.groupings_within_negative", 0)} of ${v("why.gender.groupings", 0)} ways of grouping workers, women earn less than men inside the same group on average.`, `Dalam ${v("why.gender.groupings_within_negative", 0)} daripada ${v("why.gender.groupings", 0)} cara mengumpulkan pekerja, gaji purata wanita lebih rendah daripada lelaki dalam kumpulan yang sama.`),
          LM.sortTable([{ key: "name", label: t("Grouped by", "Dikumpulkan mengikut") }, { key: "groups", label: t("Groups", "Kumpulan") }, { key: "mix_rm", label: t("Different groups RM", "Kerana kumpulan berbeza, RM"), fmt: (x) => sgn(x, 0) }, { key: "within_rm", label: t("Same group RM", "Dalam kumpulan sama, RM"), fmt: (x) => sgn(x, 0) }, { key: "gap_rm", label: t("Total gap RM", "Jumlah jurang RM"), fmt: (x) => sgn(x, 0) }],
            LM.rows("an_why_gender_pay").map((r) => ({ ...r, name: t(...GROUPED[r.grouping]) })), { label: t("Pay gap by grouping", "Jurang gaji mengikut pengumpulan"), sort: "within_rm" }),
          t("Each row splits the same gap in a different way, so the rows must not be added together.", "Setiap baris memecahkan jurang yang sama dengan cara berbeza, jadi baris tidak boleh dijumlahkan."))));
  }


  // ------------------------------------------------------------------ wages (detail)
  const LABELS = {
    managers: ["Managers", "Pengurus"], professionals: ["Professionals", "Profesional"], technicians: ["Technicians", "Juruteknik"], clerical: ["Clerical support", "Sokongan perkeranian"],
    service_sales: ["Service and sales", "Perkhidmatan dan jualan"], agriculture: ["Skilled agriculture", "Pertanian mahir"], craft: ["Craft and trades", "Pertukangan"], operators: ["Plant and machine operators", "Operator loji dan mesin"], elementary: ["Elementary", "Asas"],
    none: ["No formal schooling", "Tiada persekolahan formal"], primary: ["Primary", "Rendah"], secondary: ["Secondary", "Menengah"], tertiary: ["Tertiary", "Tertiari"],
    degree: ["Degree", "Ijazah"], diploma: ["Diploma", "Diploma"], spm: ["SPM", "SPM"], stpm: ["STPM", "STPM"],
    low_skilled: ["Low-skilled", "Berkemahiran rendah"], semi_skilled: ["Semi-skilled", "Separuh mahir"], skilled: ["Skilled", "Mahir"],
    urban: ["Urban", "Bandar"], rural: ["Rural", "Luar bandar"], bumi: ["Bumiputera", "Bumiputera"], chinese: ["Chinese", "Cina"], indian: ["Indian", "India"], other: ["Other", "Lain-lain"], citizen: ["Citizens", "Warganegara"], noncitizen: ["Non-citizens", "Bukan warganegara"],
    male: ["Men", "Lelaki"], female: ["Women", "Wanita"], below_20: ["Under 20", "Bawah 20"], "65_above": ["65 and over", "65 dan ke atas"],
    manufacturing: ["Manufacturing", "Pembuatan"], services: ["Services", "Perkhidmatan"], mining: ["Mining", "Perlombongan"], construction: ["Construction", "Pembinaan"], agriculture_sector: ["Agriculture", "Pertanian"],
    beverages_tobacco: ["Beverages and tobacco", "Minuman dan tembakau"], electrical_electronic: ["Electrical and electronics", "Elektrik dan elektronik"], food: ["Food", "Makanan"], minerals_metals: ["Minerals and metals", "Mineral dan logam"],
    petroleum_chemical: ["Petroleum and chemicals", "Petroleum dan kimia"], textiles_apparel: ["Textiles and apparel", "Tekstil dan pakaian"], transport_other: ["Transport equipment and other", "Peralatan pengangkutan dan lain-lain"], wood_paper: ["Wood and paper", "Kayu dan kertas"],
    finance_insurance: ["Finance and insurance", "Kewangan dan insurans"], food_accommodation: ["Food and accommodation", "Makanan dan penginapan"], info_comm: ["Information and communication", "Maklumat dan komunikasi"],
    realestate_business: ["Real estate and business", "Hartanah dan perniagaan"], transport_storage: ["Transport and storage", "Pengangkutan dan penyimpanan"], utilities: ["Utilities", "Utiliti"], wholesale_retail: ["Wholesale and retail", "Borong dan runcit"],
  };
  /** Industries carry their official English name; DOSM's own Malay name is used on Malay pages. */
  const industry = (name) => (LM.lang === "ms" && LM.rows("an_industry_names").find((r) => r.name === name)?.name_ms) || name;
  const lab = (k) => (LABELS[k] ? t(LABELS[k][0], LABELS[k][1]) : industry(String(k)).replace(/_/g, " "));
  /** The label of a pay group. "agriculture" is an occupation in one grouping and a sector in another. */
  const catLab = (r) => lab(r.dimension === "sector" && r.category === "agriculture" ? "agriculture_sector" : r.category);
  const DIMS = { age: ["Age", "Umur"], education: ["Education", "Pendidikan"], certificate: ["Certificate", "Sijil"], occupation: ["Occupation", "Pekerjaan"], industry: ["Industry", "Industri"], sector: ["Sector", "Sektor"], skill: ["Skill level", "Tahap kemahiran"], strata: ["Urban / rural", "Bandar / luar bandar"], ethnicity: ["Ethnicity and citizenship", "Etnik dan kewarganegaraan"] };
  // "share_below_<x>", "share_<a>_<b>", "share_<a>_plus": turn the column name into a readable pay band without typing any amount.
  const band = (col) => {
    const p = col.replace(/^share_/, "").split("_"), rm = (x) => `RM ${n(Number(x), 0)}`;
    return p[0] === "below" ? t(`Below ${rm(p[1])}`, `Bawah ${rm(p[1])}`) : p[1] === "plus" ? t(`${rm(p[0])} and over`, `${rm(p[0])} ke atas`) : t(`${rm(p[0])} to ${rm(p[1])}`, `${rm(p[0])} hingga ${rm(p[1])}`);
  };

  // ---------- formal pay by sector and age
  const sectorName = (k) => ({ agriculture: t("Agriculture", "Pertanian"), mining: t("Mining", "Perlombongan"), manufacturing: t("Manufacturing", "Pembuatan"), construction: t("Construction", "Pembinaan"), services: t("Services", "Perkhidmatan") }[k] || lab(k));
  const ageOrder = () => [...new Set(LM.rows("an_formal_sector_age").map((r) => r.age))].sort((a, b) => (parseInt(a.replace(/\D*/, ""), 10) - parseInt(b.replace(/\D*/, ""), 10)) || (a.startsWith("below") ? -1 : b.startsWith("below") ? 1 : 0));
  function sectorByAge() {
    const rows = LM.rows("an_formal_sector_age"), ages = ageOrder(), out = h("div", {});
    const draw = (age) => out.replaceChildren(LM.bars(rows.filter((r) => r.age === age).map((r) => ({ label: sectorName(r.sector), value: r.median })).sort((a, b) => b.value - a.value), { fmt: (x) => n(x, 0), valueLabel: t(`Median pay, RM, age ${lab(age)}`, `Gaji median, RM, umur ${lab(age)}`), title: t(`Formal median pay by sector, age ${lab(age)}, Malaysian citizens (RM)`, `Gaji median formal mengikut sektor, umur ${lab(age)}, warganegara (RM)`) }));
    const first = ages[ages.findIndex((a) => a.startsWith("below")) + 2] || ages[0];
    const pick = h("select", { id: "sector-age", onchange: (e) => { draw(e.target.value); LM.flushMount(); } }, ages.map((a) => h("option", { value: a, selected: a === first ? "selected" : null }, lab(a))));
    draw(first);
    return h("div", {}, h("p", {}, h("label", { for: "sector-age" }, t("Age group ", "Kumpulan umur ")), pick), out);
  }
  function sectorAgeGrid() {
    const rows = LM.rows("an_formal_sector_age"), sectors = [...new Set(rows.map((r) => r.sector))];
    const data = ageOrder().map((age, i) => ({ i, age: lab(age), ...Object.fromEntries(sectors.map((s) => [s, (rows.find((r) => r.age === age && r.sector === s) || {}).median])) }));
    return LM.sortTable([{ key: "i", label: t("Age", "Umur"), fmt: (i) => data[i].age }, ...sectors.map((s) => ({ key: s, label: sectorName(s), fmt: (x) => (x == null ? "—" : n(x, 0)) }))], data, { label: t("Formal median pay by sector and age", "Gaji median formal mengikut sektor dan umur"), sort: "i", dir: 1 });
  }

  function wages() {
    const f = (d) => (x) => (x == null ? "—" : n(x, d));
    const rm0 = (x) => n(x, 0);
    const dim = LM.rows("an_wage_dimensions_latest"), gen = LM.rows("an_gender_pay_latest"), dist = LM.rows("an_formal_distribution");
    const of = (d) => dim.filter((r) => r.dimension === d);
    const medBars = (d, title, order) => LM.bars(of(d).map((r) => ({ label: catLab(r), value: r.median })).sort(order ? () => 0 : (a, b) => b.value - a.value), { fmt: rm0, title });
    const bandCols = LM.table("an_formal_distribution").cols.filter((c) => c.startsWith("share_"));
    const joined = dim.map((r) => { const g = gen.find((x) => x.dimension === r.dimension && x.category === r.category); return { ...r, dim_label: t(...DIMS[r.dimension]), cat_label: catLab(r), ratio: g ? g.ratio_f_over_m : null }; });
    const ageGap = gen.filter((r) => r.dimension === "age").map((r) => ({ label: lab(r.category), value: r.ratio_f_over_m }));
    const ind = LM.rows("an_formal_industry").map((r) => ({ label: lab(r.industry), value: r.median })).sort((a, b) => b.value - a.value);
    const demo = LM.rows("an_formal_demographics").map((r) => ({ ...r, cat_label: lab(r.category), dim_label: t(...({ sex: ["Sex", "Jantina"], age: ["Age", "Umur"], ethnicity: ["Ethnicity", "Etnik"] }[r.dimension])) }));
    const cmp = LM.rows("an_wage_sources_compare");
    return page({ a: t(`Formal-sector citizens' median pay is RM ${n(LM.val("formal.median.latest"), 0)},`, `Gaji median warganegara sektor formal RM ${n(LM.val("formal.median.latest"), 0)},`), b: t(` and the top tenth earns ${v("formal.p90_over_p10.latest", 1)} times the bottom`, ` dan desil teratas memperoleh ${v("formal.p90_over_p10.latest", 1)} kali desil terbawah`) },
      t(`Two sources, kept apart: the household survey (${LM.per("wage.median.latest")}, employees in public and private jobs, by occupation, education, age and more) and the monthly record of formal-sector jobs (${LM.pd("formal.median.latest")}, covering ${v("formal.vs_survey.coverage", 0)}% as many people as the survey). Both cover Malaysian citizens. Medians are used because a few very high earners pull the mean up.`,
        `Dua sumber yang diasingkan: survei isi rumah (${LM.per("wage.median.latest")}, pekerja sektor awam dan swasta, mengikut pekerjaan, pendidikan, umur dan lain-lain) dan rekod bulanan pekerjaan sektor formal (${LM.pd("formal.median.latest")}, meliputi ${v("formal.vs_survey.coverage", 0)}% daripada bilangan orang dalam survei). Kedua-duanya meliputi warganegara sahaja. Median digunakan kerana segelintir orang yang bergaji sangat tinggi menaikkan purata.`),
      h("div", { class: "kpis" },
        kpi(t("Formal median pay", "Gaji median formal"), `RM ${n(LM.val("formal.median.latest"), 0)}`, t(`${sgn(LM.val("formal.median.yoy_pct"))}% vs a year earlier`, `${sgn(LM.val("formal.median.yoy_pct"))}% berbanding setahun lalu`)),
        kpi(t("Top / bottom tenth", "Desil teratas / bawah"), `${v("formal.p90_over_p10.latest", 1)}x`, t(`${v("formal.p90_over_p10.first", 1)}x at the start of the series`, `${v("formal.p90_over_p10.first", 1)}x pada awal siri`)),
        kpi(t("Lowest pay band", "Jalur gaji terendah"), `${v("formal.share_below_2000.latest")}%`, t(`of employees, from ${v("formal.share_below_2000.first")}% at the start`, `pekerja, daripada ${v("formal.share_below_2000.first")}% pada awal`)),
        kpi(t("Real pay, bottom tenth", "Gaji benar, desil terbawah"), `${sgn(LM.val("formal.real_p10_yoy.latest"))}%`, t(`vs a year earlier, after prices (${LM.pd("formal.real_p10_yoy.latest")})`, `berbanding setahun lalu, selepas inflasi (${LM.pd("formal.real_p10_yoy.latest")})`))),
      h("div", { class: "grid" },
        card(t("Formal pay: bottom, middle and top", "Gaji formal: bawah, tengah dan atas"), t("Monthly pay at the 10th, 50th (median) and 90th percentile of formal-sector employees (Malaysian citizens).", "Gaji bulanan pada persentil ke-10, ke-50 (median) dan ke-90 pekerja sektor formal warganegara."),
          LM.line([ser("an_formal_distribution", "date", "p10", t("Bottom tenth (P10)", "Desil terbawah (P10)"), 0), ser("an_formal_distribution", "date", "p50", t("Median", "Median"), 1), ser("an_formal_distribution", "date", "p90", t("Top tenth (P90)", "Desil teratas (P90)"), 2)], { fmt: rm0, title: t("Formal monthly pay by percentile, Malaysian citizens (RM)", "Gaji bulanan formal mengikut persentil, warganegara (RM)") }),
          t("Monthly series; individual months can jump because the median sits on round pay figures.", "Siri bulanan; bulan tertentu boleh melonjak kerana median jatuh pada angka gaji bulat."))),
      group("growth", t("How pay is changing", "Bagaimana gaji berubah"), t("Pay growth after inflation, and how many people are in each pay band.", "Pertumbuhan gaji selepas inflasi, dan bahagian pekerja dalam setiap jalur gaji."),
        card(t("Real pay growth by pay level", "Pertumbuhan gaji benar mengikut tahap gaji"), t("Year-on-year change after the consumer price index, for the bottom, middle and top of formal pay.", "Perubahan tahun ke tahun selepas mengambil kira inflasi (indeks harga pengguna), bagi peringkat bawah, tengah dan atas gaji formal."),
          LM.line([ser("an_formal_real_yoy", "date", "p10_real_yoy_pct", t("Bottom tenth", "Desil terbawah"), 0), ser("an_formal_real_yoy", "date", "p50_real_yoy_pct", t("Median", "Median"), 1), ser("an_formal_real_yoy", "date", "p90_real_yoy_pct", t("Top tenth", "Desil teratas"), 2)], { unit: "%", ref: 0, title: t("Real formal pay growth by percentile, Malaysian citizens (%)", "Pertumbuhan gaji formal benar mengikut persentil, warganegara (%)") }),
          t("If the bottom tenth gains more than the rest, a minimum-wage change is one possible reason; this is a hypothesis and is not tested here.", "Jika desil terbawah naik lebih daripada yang lain, perubahan gaji minimum ialah satu sebab yang mungkin; ini hanya andaian dan tidak diuji di sini.")),
        card(t("Share of employees by pay band", "Bahagian pekerja mengikut jalur gaji"), t("Share of formal-sector employees (Malaysian citizens) in each monthly pay band.", "Bahagian pekerja sektor formal warganegara dalam setiap jalur gaji bulanan."),
          LM.line(bandCols.map((c, i) => ser("an_formal_distribution", "date", c, band(c), i)), { unit: "%", zero: true, title: t("Formal employees by pay band, Malaysian citizens (%)", "Pekerja formal mengikut jalur gaji, warganegara (%)") }))),
      group("survey", t("Pay by job, age and qualification", "Gaji mengikut pekerjaan, umur dan kelayakan"), t("From the household survey, including women's pay beside men's.", "Daripada survei isi rumah, termasuk gaji wanita berbanding lelaki."),
        card(t("Median pay by occupation", "Gaji median mengikut pekerjaan"), t(`Household survey, ${LM.per("wage.occupation.highest")}.`, `Survei isi rumah, ${LM.per("wage.occupation.highest")}.`), medBars("occupation", t("Median pay by occupation, Malaysian citizens (RM)", "Gaji median mengikut pekerjaan, warganegara (RM)"))),
        card(t("Median pay by age", "Gaji median mengikut umur"), t("Household survey, by age group.", "Survei isi rumah, mengikut kumpulan umur."), medBars("age", t("Median pay by age, Malaysian citizens (RM)", "Gaji median mengikut umur, warganegara (RM)"), true)),
        card(t("Median pay by qualification", "Gaji median mengikut kelayakan"), t("Highest certificate held.", "Mengikut sijil tertinggi yang dimiliki."), medBars("certificate", t("Median pay by certificate, Malaysian citizens (RM)", "Gaji median mengikut sijil, warganegara (RM)"))),
        card(t("Median pay by industry", "Gaji median mengikut industri"), t("Official industry names; household survey.", "Nama industri rasmi DOSM; survei isi rumah."), medBars("industry", t("Median pay by industry, Malaysian citizens (RM)", "Gaji median mengikut industri, warganegara (RM)"))),
        card(t("Women's pay relative to men's, by age", "Gaji wanita berbanding lelaki, mengikut umur"), t(`Ratio of women's to men's median pay; 1 means equal. Women earn less in ${v("gender.pay.share_cells_female_lower", 0)}% of the ${LM.rows("an_gender_pay_latest").length} groups compared.`, `Nisbah gaji median wanita kepada lelaki; 1 bermaksud sama. Gaji wanita lebih rendah dalam ${v("gender.pay.share_cells_female_lower", 0)}% daripada ${LM.rows("an_gender_pay_latest").length} kumpulan yang dibandingkan.`),
          LM.bars(ageGap, { fmt: (x) => n(x, 2), title: t("Women's median pay as a share of men's, by age", "Gaji median wanita sebagai nisbah gaji lelaki, mengikut umur") }),
          t("Groups are not adjusted for hours, experience or job type, so a ratio below 1 is a gap, not proof of unequal pay for equal work.", "Kumpulan tidak dilaraskan untuk jam, pengalaman atau jenis kerja, jadi nisbah di bawah 1 ialah jurang, bukan bukti bahawa wanita dibayar kurang untuk kerja yang sama."))),
      group("formal", t("Formal pay by industry and sector", "Gaji formal mengikut industri dan sektor"), t("From monthly formal-job records. Pick an age to compare sectors.", "Daripada rekod bulanan pekerjaan formal. Pilih umur untuk membandingkan sektor."),
        card(t("Formal pay by industry", "Gaji formal mengikut industri"), t(`Median monthly pay of formal-sector employees (Malaysian citizens), ${LM.pd("formal.industry.highest")}; manufacturing and services industries only.`, `Gaji bulanan median pekerja sektor formal warganegara, ${LM.pd("formal.industry.highest")}; hanya industri pembuatan dan perkhidmatan.`), LM.bars(ind, { fmt: rm0, title: t("Formal median pay by industry, Malaysian citizens (RM)", "Gaji median formal mengikut industri, warganegara (RM)") })),
        card(t("Formal pay by sector: pick an age", "Gaji formal mengikut sektor: pilih umur"), t(`Median monthly pay of formal-sector employees (Malaysian citizens), ${LM.pd("formal.sector_age.start_highest")}.`, `Gaji bulanan median pekerja sektor formal warganegara, ${LM.pd("formal.sector_age.start_highest")}.`), sectorByAge(),
          t("These are different people at each age today, not one person's pay over a career. Sectors are broad and differ greatly in size.", "Setiap umur mewakili orang yang berbeza hari ini, bukan perjalanan gaji seorang pekerja. Setiap sektor sangat luas dan saiznya jauh berbeza.") + " " + t(`Mining is ${v("formal.sector_age.mining_share", 1)}% of formal employees.`, `Perlombongan ialah ${v("formal.sector_age.mining_share", 1)}% daripada pekerja formal.`)),
        card(t("Formal pay by sector and age", "Gaji formal mengikut sektor dan umur"), t("Median monthly pay in RM for every age group.", "Gaji bulanan median dalam RM bagi setiap kumpulan umur."), sectorAgeGrid(),
          t(`${v("formal.sector_age.unclassified_share", 1)}% of formal employees have no sector recorded and are left out.`, `${v("formal.sector_age.unclassified_share", 1)}% pekerja formal tiada sektor direkodkan dan tidak dimasukkan.`), true),
        card(t("Formal pay by sex, age and ethnicity", "Gaji formal mengikut jantina, umur dan etnik"), "", LM.sortTable([
          { key: "dim_label", label: t("Group", "Kumpulan") }, { key: "cat_label", label: t("Category", "Kategori") }, { key: "employees", label: t("Employees", "Pekerja"), fmt: f(0) },
          { key: "median", label: t("Median RM", "Median RM"), fmt: f(0) }, { key: "median_yoy_pct", label: t("Change vs year ago %", "Perubahan setahun %"), fmt: f(1) }], demo, { label: t("Formal pay by group", "Gaji formal mengikut kumpulan") }),
          t("Formal-sector records and the survey measure different groups of workers; see the note at the bottom of the page.", "Rekod sektor formal dan survei mengukur kumpulan pekerja berbeza; lihat nota di bahagian bawah halaman."), true)),
      group("sources", t("Full table and the two pay sources", "Jadual penuh dan dua sumber gaji"), t("Every pay group in one table, and how the survey compares with formal records.", "Semua kumpulan gaji dalam satu jadual, dan perbandingan survei dengan rekod formal."),
        card(t("All pay groups, household survey", "Semua kumpulan gaji, survei isi rumah"), t(`${joined.length} groups in ${LM.per("wage.median.latest")}, with women's pay as a share of men's where published.`, `${joined.length} kumpulan pada ${LM.per("wage.median.latest")}, dengan gaji wanita sebagai nisbah gaji lelaki jika diterbitkan.`), LM.sortTable([
          { key: "dim_label", label: t("Group", "Kumpulan") }, { key: "cat_label", label: t("Category", "Kategori") }, { key: "recipients_k", label: t("Recipients, thousands", "Penerima, ribu"), fmt: f(1) },
          { key: "median", label: t("Median RM", "Median RM"), fmt: f(0) }, { key: "mean", label: t("Mean RM", "Purata RM"), fmt: f(0) }, { key: "median_cagr_pct", label: t("Median growth %/yr", "Pertumbuhan median %/thn"), fmt: f(1) }, { key: "ratio", label: t("Women / men", "Wanita / lelaki"), fmt: f(2) }], joined, { label: t("All pay groups", "Semua kumpulan gaji"), sort: "median", dir: -1 }),
          t("Click a column heading to sort. Categories within a group can overlap with other groups (for example, citizens and ethnic groups), so do not add them up.", "Klik tajuk lajur untuk menyusun jadual. Kategori dalam satu kumpulan boleh bertindih dengan kumpulan lain (contohnya warganegara dan kumpulan etnik), jadi jangan jumlahkan."), true),
        card(t("Survey and formal pay, by age", "Gaji survei dan formal, mengikut umur"), t(`Same year, same ages, Malaysian citizens. Formal pay runs from ${sgn(LM.val("formal.vs_survey.age_lowest"), 0)}% (ages ${LM.raw("formal.vs_survey.age_lowest").label}) to ${sgn(LM.val("formal.vs_survey.age_highest"), 0)}% (ages ${LM.raw("formal.vs_survey.age_highest").label}) against the survey.`, `Tahun yang sama, umur yang sama, warganegara sahaja. Gaji formal berbeza antara ${sgn(LM.val("formal.vs_survey.age_lowest"), 0)}% (umur ${LM.raw("formal.vs_survey.age_lowest").label}) dan ${sgn(LM.val("formal.vs_survey.age_highest"), 0)}% (umur ${LM.raw("formal.vs_survey.age_highest").label}) berbanding survei.`),
          LM.dumbbell(LM.rows("an_wage_sources_groups").filter((r) => r.dimension === "age").map((r) => ({ label: r.category, a: r.survey_median, b: r.formal_median })), { aLabel: t("Survey", "Survei"), bLabel: t("Formal records", "Rekod formal"), fmt: f(0), title: t(`Median monthly pay by age in two sources, Malaysian citizens, ${LM.per("formal.vs_survey.coverage")} (RM)`, `Gaji bulanan median mengikut umur dalam dua sumber, warganegara, ${LM.per("formal.vs_survey.coverage")} (RM)`) }),
          t(`Since ${LM.per("formal.vs_survey.growth_survey").slice(0, 4)} the survey median grew ${v("formal.vs_survey.growth_survey")}% a year and the formal median ${v("formal.vs_survey.growth_formal")}%, before taking out inflation. The sources count different jobs and different kinds of pay, so a gap is not an error in either one.`, `Sejak ${LM.per("formal.vs_survey.growth_survey").slice(0, 4)} median survei naik ${v("formal.vs_survey.growth_survey")}% setahun dan median formal ${v("formal.vs_survey.growth_formal")}%, sebelum mengambil kira inflasi. Dua sumber ini mengira pekerjaan dan jenis bayaran berbeza, jadi jurang ini tidak bermaksud salah satu sumber silap.`)),
        card(t("Do the two sources agree?", "Adakah kedua-dua sumber selari?"), t(`The formal records cover about ${v("formal.vs_survey.coverage", 0)}% as many people as the survey, and the medians are close (ratio ${v("formal.vs_survey.median_ratio", 2)}).`, `Rekod formal meliputi kira-kira ${v("formal.vs_survey.coverage", 0)}% daripada bilangan orang dalam survei, dan median hampir sama (nisbah ${v("formal.vs_survey.median_ratio", 2)}).`), LM.sortTable([
          { key: "year", label: t("Year", "Tahun") }, { key: "survey_median", label: t("Survey median RM", "Median survei RM"), fmt: f(0) }, { key: "formal_avg_of_monthly_medians", label: t("Formal, average of monthly medians RM", "Formal, purata median bulanan RM"), fmt: f(0) },
          { key: "survey_recipients_k", label: t("Survey recipients, thousands", "Penerima survei, ribu"), fmt: f(0) }, { key: "formal_avg_employees_k", label: t("Formal employees, thousands", "Pekerja formal, ribu"), fmt: f(0) }], cmp, { label: t("Source comparison", "Perbandingan sumber") }),
          t("The formal figure is an average of monthly medians, not a yearly median, so a small gap is expected.", "Angka formal ialah purata median bulanan, bukan median tahunan, jadi sedikit perbezaan memang dijangka."), true)),
      cav("A24"), cav("A05"));
  }

  // ------------------------------------------------------------------ mean versus median pay
  function meanMedian() {
    const f0 = (x) => (x == null ? "—" : n(x, 0)), f3 = (x) => (x == null ? "—" : n(x, 3)), f2 = (x) => (x == null ? "—" : n(x, 2));
    const tr = LM.rows("an_mean_median_trend"), grp = LM.rows("an_mean_median_groups"), st = LM.rows("an_mean_median_state"), sx = LM.rows("an_mean_median_sex");
    const lb = (key) => LM.raw(key)?.label;
    const ratioMove = LM.val("mm.ratio.latest") - LM.val("mm.ratio.first");
    const same = Math.abs(ratioMove) < 0.02;
    const pace = LM.val("mm.cagr_gap_pp");
    const paceText = Math.abs(pace) < 0.25 ? t("so the two grew at about the same pace", "jadi kedua-duanya tumbuh pada kadar yang hampir sama") : pace > 0 ? t("so the mean grew faster than the median", "jadi purata tumbuh lebih pantas daripada median") : t("so the mean grew more slowly than the median", "jadi purata tumbuh lebih perlahan daripada median");
    const inGroup = (d) => grp.filter((r) => r.dimension === d);
    const ratioBars = (d, title, keepOrder) => LM.bars(inGroup(d).map((r) => ({ label: catLab(r), value: r.ratio })).sort(keepOrder ? () => 0 : (a, b) => b.value - a.value), { fmt: f2, title });
    const table = grp.map((r) => Object.assign({}, r, { dim_label: t(...DIMS[r.dimension]), cat_label: catLab(r) }));
    const gapNow = LM.val("mm.gap_rm.latest"), gapThen = LM.val("mm.gap_rm.first");
    return page({ a: t(`Mean pay is ${v("mm.ratio.latest", 2)} times the median,`, `Gaji purata ${v("mm.ratio.latest", 2)} kali median,`), b: t(" so the average sits above the middle earner", " jadi ia melebihi gaji orang di tengah") },
      t(`The median is the pay of the person in the middle; the mean is the total divided by the number of people, so a few very high pay packets lift it. How far the mean sits above the median says how stretched the top of the pay scale is. Household survey, Malaysian citizens, annual (${LM.per("mm.ratio.latest")}).`,
        `Median ialah gaji orang di tengah; purata ialah jumlah dibahagi bilangan orang, jadi beberapa gaji yang sangat tinggi menaikkannya. Jarak purata di atas median menunjukkan betapa tingginya gaji golongan teratas berbanding yang lain. Survei isi rumah, warganegara, tahunan (${LM.per("mm.ratio.latest")}).`),
      h("div", { class: "kpis" },
        kpi(t("Mean pay", "Gaji purata"), `RM ${f0(LM.val("wage.mean.latest"))}`, t(`${v("mm.ratio.latest", 2)} times the median`, `${v("mm.ratio.latest", 2)} kali median`)),
        kpi(t("Median pay", "Gaji median"), `RM ${f0(LM.val("wage.median.latest"))}`, t(`${LM.per("wage.median.latest")}, middle of the pay scale`, `${LM.per("wage.median.latest")}, gaji orang di tengah`)),
        kpi(t("Mean divided by median", "Purata dibahagi median"), `${v("mm.ratio.latest", 3)}x`, t(`${v("mm.ratio.first", 3)}x in ${LM.per("mm.ratio.first")}`, `${v("mm.ratio.first", 3)}x pada ${LM.per("mm.ratio.first")}`)),
        kpi(t("Gap between them", "Jurang antara keduanya"), `RM ${f0(gapNow)}`, t(`RM ${f0(gapThen)} in ${LM.per("mm.gap_rm.first")}, at current prices`, `RM ${f0(gapThen)} pada ${LM.per("mm.gap_rm.first")}, pada harga semasa`))),
      h("div", { class: "grid" },
        card(t("Mean and median, by state", "Purata dan median, mengikut negeri"), t("The longer the bar between the dots, the more the top lifts the mean.", "Semakin panjang garisan antara dua titik, semakin kuat gaji tinggi menaikkan purata."),
          LM.dumbbell([...st].sort((a, b) => b.gap_rm - a.gap_rm).map((r) => ({ label: r.state.replace("W.P. ", ""), a: r.median, b: r.mean })), { aLabel: t("Median", "Median"), bLabel: t("Mean", "Purata"), fmt: f0, title: t("Median and mean pay by state, Malaysian citizens (RM)", "Gaji median dan purata mengikut negeri, warganegara (RM)") })),
        card(t("Mean and median, by occupation", "Purata dan median, mengikut pekerjaan"), t("Monthly pay, latest year.", "Gaji bulanan, tahun terkini."),
          LM.dumbbell(inGroup("occupation").map((r) => ({ label: lab(r.category), a: r.median, b: r.mean })).sort((a, b) => b.b - a.b), { aLabel: t("Median", "Median"), bLabel: t("Mean", "Purata"), fmt: f0, title: t("Median and mean pay by occupation, Malaysian citizens (RM)", "Gaji median dan purata mengikut pekerjaan, warganegara (RM)") }), t("Household survey. Small groups make one pay figure matter more.", "Survei isi rumah. Dalam kumpulan kecil, satu angka gaji boleh memberi kesan besar."))),
      group("change", t("How the gap has changed", "Bagaimana jurang berubah"), t("Mean and median pay year by year, and the gap between them in ringgit.", "Gaji purata dan median dari tahun ke tahun, dan jurang antara keduanya dalam ringgit."),
        card(t("Mean and median pay", "Gaji purata dan median"),
          t(`Between ${LM.per("mm.mean.cagr").replace("..", "-")} the mean grew ${v("mm.mean.cagr", 1)}% a year and the median ${v("mm.median.cagr", 1)}% a year, ${paceText}. Both fell in the pandemic year (${LM.per("mm.median.weakest_yoy")}), the median by ${n(Math.abs(LM.val("mm.median.weakest_yoy")), 1)}% and the mean by ${n(Math.abs(LM.val("mm.mean.weakest_yoy")), 1)}%.`,
            `Antara ${LM.per("mm.mean.cagr").replace("..", "-")} purata tumbuh ${v("mm.mean.cagr", 1)}% setahun dan median ${v("mm.median.cagr", 1)}% setahun, ${paceText}. Kedua-duanya jatuh pada tahun pandemik (${LM.per("mm.median.weakest_yoy")}), median sebanyak ${n(Math.abs(LM.val("mm.median.weakest_yoy")), 1)}% dan purata sebanyak ${n(Math.abs(LM.val("mm.mean.weakest_yoy")), 1)}%.`),
          LM.line([ser("an_mean_median_trend", "date", "mean", t("Mean", "Purata"), 0), ser("an_mean_median_trend", "date", "median", t("Median", "Median"), 1)], { xKind: "y", unit: "RM", zero: true, fmt: f0, title: t("Mean and median monthly pay, Malaysian citizens (RM)", "Gaji bulanan purata dan median, warganegara (RM)") }),
          t("Current prices, so part of the rise is price growth. Figures are rounded and the median can move in steps.", "Harga semasa, jadi sebahagian kenaikan ialah kenaikan harga. Angka dibundarkan dan median boleh bergerak berperingkat.")),
        card(t("How far the mean sits above the median", "Sejauh mana purata berada di atas median"),
          t(`The mean was ${v("mm.ratio.first", 3)} times the median in ${LM.per("mm.ratio.first")} and ${v("mm.ratio.latest", 3)} times in ${LM.per("mm.ratio.latest")}${same ? t(", so the shape of the pay scale has barely changed over the period", ", jadi bentuk skala gaji hampir tidak berubah sepanjang tempoh") : ratioMove > 0 ? t(", so the top has pulled away from the middle", ", jadi bahagian atas semakin menjauhi tengah") : t(", so the top has moved closer to the middle", ", jadi bahagian atas semakin menghampiri tengah")}. It was highest in ${LM.per("mm.ratio.peak")} (${v("mm.ratio.peak", 3)}) and lowest in ${LM.per("mm.ratio.lowest")} (${v("mm.ratio.lowest", 3)}); it rose in ${v("mm.ratio.rose_years", 0)} of ${v("mm.ratio.years", 0)} years.`,
            `Purata ialah ${v("mm.ratio.first", 3)} kali median pada ${LM.per("mm.ratio.first")} dan ${v("mm.ratio.latest", 3)} kali pada ${LM.per("mm.ratio.latest")}${same ? ", jadi bentuk skala gaji hampir tidak berubah sepanjang tempoh" : ratioMove > 0 ? ", jadi bahagian atas semakin menjauhi tengah" : ", jadi bahagian atas semakin menghampiri tengah"}. Ia tertinggi pada ${LM.per("mm.ratio.peak")} (${v("mm.ratio.peak", 3)}) dan terendah pada ${LM.per("mm.ratio.lowest")} (${v("mm.ratio.lowest", 3)}); ia naik dalam ${v("mm.ratio.rose_years", 0)} daripada ${v("mm.ratio.years", 0)} tahun.`),
          LM.line([ser("an_mean_median_trend", "date", "ratio", t("Mean / median", "Purata / median"), 0)], { xKind: "y", fmt: f2, title: t("Mean divided by median", "Purata dibahagi median") }),
          t("A ratio of 1 would mean the mean equals the median. The ratio describes the shape of pay, not who gains or loses, and it is not a full measure of inequality.", "Nisbah 1 bermakna purata sama dengan median. Nisbah ini menunjukkan taburan gaji, bukan siapa yang untung atau rugi, dan ia bukan ukuran lengkap ketidaksamarataan.")),
        card(t("The gap in ringgit", "Jurang dalam ringgit"),
          t(`The gap between mean and median went from RM ${f0(gapThen)} to RM ${f0(gapNow)} at current prices. At constant base-year prices (overall consumer prices) it went from RM ${f0(LM.val("mm.real_gap.first"))} to RM ${f0(LM.val("mm.real_gap.latest"))}. A gap in ringgit grows with pay levels even when the ratio does not move.`,
            `Jurang antara purata dan median berubah daripada RM ${f0(gapThen)} kepada RM ${f0(gapNow)} pada harga semasa. Pada harga tahun asas yang tetap (harga pengguna keseluruhan) ia berubah daripada RM ${f0(LM.val("mm.real_gap.first"))} kepada RM ${f0(LM.val("mm.real_gap.latest"))}. Apabila gaji naik, jurang dalam ringgit turut membesar walaupun nisbahnya tidak berubah.`),
          LM.line([ser("an_mean_median_trend", "date", "gap_rm", t("Current prices", "Harga semasa"), 0), ser("an_mean_median_trend", "date", "real_gap_2010rm", t("Base-year prices", "Harga tahun asas"), 2)], { xKind: "y", unit: "RM", zero: true, fmt: f0, title: t("Mean minus median pay, Malaysian citizens (RM)", "Gaji purata tolak median, warganegara (RM)") }),
          t("Base-year prices use the overall consumer price index with 2010 as the base; this is our own calculation, not a DOSM series.", "Harga tahun asas menggunakan indeks harga pengguna keseluruhan dengan 2010 sebagai asas; ini pengiraan kami, bukan siri DOSM."))),
      group("groups", t("Where the gap is widest", "Di mana jurang paling besar"), t("The gap by occupation, education and state, and for men and women.", "Jurang mengikut pekerjaan, pendidikan dan negeri, serta bagi lelaki dan wanita."),
        card(t("By occupation", "Mengikut pekerjaan"),
          t(`The mean is above the median in ${v("mm.groups.share_mean_above_median", 0)}% of the ${v("mm.groups.n", 0)} groups below. Among occupations the ratio is highest for ${lab(lb("mm.occupation.ratio_highest"))} (${v("mm.occupation.ratio_highest", 2)}) and lowest for ${lab(lb("mm.occupation.ratio_lowest"))} (${v("mm.occupation.ratio_lowest", 2)}).`,
            `Purata melebihi median dalam ${v("mm.groups.share_mean_above_median", 0)}% daripada ${v("mm.groups.n", 0)} kumpulan di bawah. Antara pekerjaan, nisbah tertinggi bagi ${lab(lb("mm.occupation.ratio_highest"))} (${v("mm.occupation.ratio_highest", 2)}) dan terendah bagi ${lab(lb("mm.occupation.ratio_lowest"))} (${v("mm.occupation.ratio_lowest", 2)}).`),
          ratioBars("occupation", t("Mean divided by median, by occupation", "Purata dibahagi median, mengikut pekerjaan")),
          t("Household survey, latest year. A high ratio means a few high earners within the group, or a small group where one pay figure matters more.", "Survei isi rumah, tahun terkini. Nisbah tinggi bermakna beberapa orang bergaji tinggi dalam kumpulan itu, atau kumpulannya kecil sehingga satu angka gaji memberi kesan besar.")),
        card(t("By education", "Mengikut pendidikan"),
          t(`Among education levels the ratio is highest for ${lab(lb("mm.education.ratio_highest"))} (${v("mm.education.ratio_highest", 2)}) and lowest for ${lab(lb("mm.education.ratio_lowest"))} (${v("mm.education.ratio_lowest", 2)}).`,
            `Antara tahap pendidikan, nisbah tertinggi bagi ${lab(lb("mm.education.ratio_highest"))} (${v("mm.education.ratio_highest", 2)}) dan terendah bagi ${lab(lb("mm.education.ratio_lowest"))} (${v("mm.education.ratio_lowest", 2)}).`),
          ratioBars("education", t("Mean divided by median, by education", "Purata dibahagi median, mengikut pendidikan"), true),
          t("Household survey, latest year.", "Survei isi rumah, tahun terkini.")),
        card(t("By state", "Mengikut negeri"),
          t(`${v("mm.state.n", 0)} states in ${LM.per("mm.state.ratio_highest")}: the ratio is highest in ${lb("mm.state.ratio_highest")} (${v("mm.state.ratio_highest", 2)}) and lowest in ${lb("mm.state.ratio_lowest")} (${v("mm.state.ratio_lowest", 2)}). It is higher than in the first year in ${v("mm.state.n_wider_than_first", 0)} of ${v("mm.state.n", 0)} states.`,
            `${v("mm.state.n", 0)} negeri pada ${LM.per("mm.state.ratio_highest")}: nisbah tertinggi di ${lb("mm.state.ratio_highest")} (${v("mm.state.ratio_highest", 2)}) dan terendah di ${lb("mm.state.ratio_lowest")} (${v("mm.state.ratio_lowest", 2)}). Ia lebih tinggi daripada tahun pertama di ${v("mm.state.n_wider_than_first", 0)} daripada ${v("mm.state.n", 0)} negeri.`),
          LM.bars(st.map((r) => ({ label: r.state, value: r.ratio })).sort((a, b) => b.value - a.value), { fmt: f2, title: t("Mean divided by median, by state", "Purata dibahagi median, mengikut negeri") }),
          t("State figures come from a sample survey; small samples make the ratio noisier, so compare states with care.", "Angka negeri datang daripada survei sampel; nisbah lebih mudah berubah jika sampelnya kecil, jadi berhati-hati apabila membandingkan negeri.")),
        card(t("Men and women", "Lelaki dan wanita"),
          t(`In ${LM.per("mm.sex.ratio_male.latest")} the mean was ${v("mm.sex.ratio_male.latest", 2)} times the median for men and ${v("mm.sex.ratio_female.latest", 2)} times for women.`, `Pada ${LM.per("mm.sex.ratio_male.latest")} purata ialah ${v("mm.sex.ratio_male.latest", 2)} kali median bagi lelaki dan ${v("mm.sex.ratio_female.latest", 2)} kali bagi wanita.`),
          LM.line([ser("an_mean_median_sex", "date", "ratio_male", t("Men", "Lelaki"), 0), ser("an_mean_median_sex", "date", "ratio_female", t("Women", "Wanita"), 1)], { xKind: "y", fmt: f2, title: t("Mean divided by median, by sex", "Purata dibahagi median, mengikut jantina") }),
          t("This compares the shape of pay within each sex. It says nothing about the pay gap between them; see Pay by group.", "Ini membandingkan taburan gaji dalam kalangan lelaki dan dalam kalangan wanita. Ia tidak menerangkan jurang gaji antara mereka; lihat halaman Gaji mengikut kumpulan."))),
      group("tables", t("Full tables", "Jadual penuh"), t("Every group in the latest year, and the figures for every year.", "Semua kumpulan pada tahun terkini, dan angka bagi setiap tahun."),
        card(t("All groups", "Semua kumpulan"), t(`${v("mm.groups.n", 0)} groups in ${LM.per("mm.groups.n")}. The ratio is higher than in the first year of the table for ${v("mm.groups.share_wider_than_first", 0)}% of the groups that have a first year.`, `${v("mm.groups.n", 0)} kumpulan pada ${LM.per("mm.groups.n")}. Nisbah lebih tinggi daripada tahun pertama jadual bagi ${v("mm.groups.share_wider_than_first", 0)}% kumpulan yang mempunyai angka tahun pertama.`),
          LM.sortTable([
            { key: "dim_label", label: t("Group", "Kumpulan") }, { key: "cat_label", label: t("Category", "Kategori") }, { key: "recipients_k", label: t("Recipients, thousands", "Penerima, ribu"), fmt: (x) => (x == null ? "—" : n(x, 1)) },
            { key: "median", label: t("Median RM", "Median RM"), fmt: f0 }, { key: "mean", label: t("Mean RM", "Purata RM"), fmt: f0 }, { key: "gap_rm", label: t("Gap RM", "Jurang RM"), fmt: f0 },
            { key: "ratio", label: t("Mean / median", "Purata / median"), fmt: f3 }, { key: "ratio_change", label: t("Change in ratio since first year", "Perubahan nisbah sejak tahun pertama"), fmt: f3 }], table, { label: t("Mean and median pay by group", "Gaji purata dan median mengikut kumpulan"), sort: "ratio", dir: -1 }),
          t("Click a column heading to sort. Groups overlap with other groups, so do not add them up. The first year differs by table.", "Klik tajuk lajur untuk menyusun jadual. Kumpulan bertindih dengan kumpulan lain, jadi jangan dijumlahkan. Tahun pertama berbeza mengikut jadual."), true),
        card(t("Yearly figures", "Angka tahunan"), t("Household survey, Malaysian citizens, both sexes.", "Survei isi rumah, warganegara, kedua-dua jantina."),
          LM.sortTable([{ key: "date", label: t("Year", "Tahun"), fmt: (x) => String(x).slice(0, 4) }, { key: "median", label: t("Median RM", "Median RM"), fmt: f0 }, { key: "mean", label: t("Mean RM", "Purata RM"), fmt: f0 },
            { key: "gap_rm", label: t("Gap RM", "Jurang RM"), fmt: f0 }, { key: "ratio", label: t("Mean / median", "Purata / median"), fmt: f3 }, { key: "median_yoy_pct", label: t("Median change %", "Perubahan median %"), fmt: (x) => (x == null ? "—" : n(x, 1)) },
            { key: "mean_yoy_pct", label: t("Mean change %", "Perubahan purata %"), fmt: (x) => (x == null ? "—" : n(x, 1)) }], tr, { label: t("Yearly mean and median pay", "Gaji purata dan median tahunan"), sort: "date", dir: -1 }),
          t("Click a column heading to sort.", "Klik tajuk lajur untuk menyusun jadual."), true)),
      cav("A24"), cav("A05"));
  }

  // Household income and poverty since the first survey year, shared by the seat and district pages. Only areas that cover the same land in every survey are ranked.
  function incomeTrend(level) {
    const all = LM.rows("an_area_income_trend").filter((r) => r.level === level), rk = all.filter((r) => r.ranked), y0 = all[0].first_year, y1 = all[0].last_year, isSeat = level === "parliament";
    const k = (key) => `trend.${level}.${key}`, name = (r) => `${r.area} (${r.state})`, f = (d) => (x) => (x == null ? "—" : n(x, d));
    const by = (key, dir) => [...rk].sort((a, b) => dir * (a[key] - b[key]) || a.area.localeCompare(b.area));
    const up = by("real_change_pct", -1).filter((r) => r.real_change_pct > 0).slice(0, 8), down = by("real_change_pct", 1).filter((r) => r.real_change_pct < 0).slice(0, 8), poor = by(`poverty_${y1}`, -1).slice(0, 10);
    const place = isSeat ? t("seats", "kawasan") : t("districts", "daerah"), where = isSeat ? t("parliamentary seat", "kawasan parlimen") : t("district", "daerah");
    const some = isSeat ? "" : t(` ${LM.raw("trend.district.changed_states").label} are left out here (see the notes at the bottom).`, ` ${LM.raw("trend.district.changed_states").label} tidak dimasukkan di sini (lihat nota di bahagian bawah).`);
    const basis = t(`Median household income after each state's own inflation, ${y0} to ${y1}. It is income per household, not pay per person.${some}`, `Pendapatan isi rumah median selepas inflasi negeri masing-masing, ${y0} hingga ${y1}. Ini pendapatan seisi rumah, bukan gaji setiap orang.${some}`);
    const survey = [...new Set(Object.keys(all[0]).map((x) => (x.match(/^income_(\d{4})$/) || [])[1]).filter(Boolean))].sort();
    return [
      card(t("Where household income rose most", "Di mana pendapatan isi rumah paling naik"), t(`Income rose faster than prices in ${v(k("income_up_share"), 0)}% of the ${v(k("n"), 0)} ranked ${place}.`, `Pendapatan naik lebih pantas daripada harga di ${v(k("income_up_share"), 0)}% daripada ${v(k("n"), 0)} ${place} yang diberi kedudukan.`),
        LM.bars(up.map((r) => ({ label: name(r), value: r.real_change_pct })), { unit: "%", title: t(`Largest rises in median household income after inflation, by ${where}, ${y0} to ${y1}`, `Kenaikan terbesar pendapatan isi rumah median selepas inflasi, mengikut ${where}, ${y0} hingga ${y1}`) }), basis),
      card(t("Where household income fell most", "Di mana pendapatan isi rumah paling turun"), t(`The middle one of the ranked ${place} gained ${v(k("income_change_median"))}%.`, `Perubahan median antara ${place} yang diberi kedudukan ialah ${v(k("income_change_median"))}%.`),
        LM.bars(down.map((r) => ({ label: name(r), value: r.real_change_pct })), { unit: "%", title: t(`Largest falls in median household income after inflation, by ${where}, ${y0} to ${y1}`, `Penurunan terbesar pendapatan isi rumah median selepas inflasi, mengikut ${where}, ${y0} hingga ${y1}`) }), basis),
      card(t(`Poorest ${place}, ${y0} and ${y1}`, `${isSeat ? "Kawasan" : "Daerah"} termiskin, ${y0} dan ${y1}`), t(`Since ${y0} poverty fell in ${v(k("poverty_down_share"), 0)}% of ranked ${place} and rose in ${v(k("poverty_up_share"), 0)}%.`, `Sejak ${y0} kemiskinan turun di ${v(k("poverty_down_share"), 0)}% ${place} yang diberi kedudukan dan naik di ${v(k("poverty_up_share"), 0)}%.`),
        LM.dumbbell(poor.map((r) => ({ label: name(r), a: r[`poverty_${y0}`], b: r[`poverty_${y1}`] })), { aLabel: String(y0), bLabel: String(y1), unit: "%", title: t(`Households in absolute poverty in the ten poorest ranked ${place}, ${y0} and ${y1}`, `Isi rumah dalam kemiskinan mutlak di sepuluh ${place} termiskin yang diberi kedudukan, ${y0} dan ${y1}`) }),
        t(`Ranked by poverty in ${y1}. Biggest fall: ${LM.raw(k("poverty_fall")).label}, ${n(Math.abs(LM.val(k("poverty_fall"))), 1)} points. Biggest rise: ${LM.raw(k("poverty_rise")).label}, ${v(k("poverty_rise"))} points.${some}`, `Kedudukan mengikut kemiskinan pada ${y1}. Penurunan terbesar: ${LM.raw(k("poverty_fall")).label}, ${n(Math.abs(LM.val(k("poverty_fall"))), 1)} mata. Kenaikan terbesar: ${LM.raw(k("poverty_rise")).label}, ${v(k("poverty_rise"))} mata.${some}`), true),
      card(t(`Income and poverty in every ${isSeat ? "seat" : "district"}`, `Pendapatan dan kemiskinan di setiap ${isSeat ? "kawasan" : "daerah"}`), t(`${all.length} ${place}, ${survey.join(", ")}. The change is after inflation.`, `${all.length} ${place}, ${survey.join(", ")}. Perubahan dikira selepas inflasi.`),
        LM.sortTable([{ key: "area", label: isSeat ? t("Seat", "Kawasan") : t("District", "Daerah") }, { key: "state", label: t("State", "Negeri") }, ...survey.map((y) => ({ key: `income_${y}`, label: t(`Median income ${y}, RM`, `Pendapatan median ${y}, RM`), fmt: f(0) })),
          { key: "real_change_pct", label: t("Change after inflation, %", "Perubahan selepas inflasi, %"), fmt: f(1) }, ...survey.map((y) => ({ key: `poverty_${y}`, label: t(`Poverty ${y}, %`, `Kemiskinan ${y}, %`), fmt: f(1) })), { key: "poverty_change_pp", label: t("Change, points", "Perubahan, mata"), fmt: f(1) }],
          all.map((r) => (r.comparable ? r : { ...r, real_change_pct: null, poverty_change_pp: null })), { label: t("Income and poverty by area", "Pendapatan dan kemiskinan mengikut kawasan"), sort: "real_change_pct", dir: -1 }),
        t("Click a column heading to sort. Incomes are the published figures, before taking out inflation. A dash under change means the area cannot be compared across the survey years.", "Klik tajuk lajur untuk menyusun jadual. Pendapatan ialah angka terbitan DOSM, sebelum mengambil kira inflasi. Tanda — pada perubahan bermaksud kawasan itu tidak boleh dibandingkan antara tahun survei."), true)];
  }

  // ------------------------------------------------------------------ parliamentary seats and state seats (DUN)
  function constituencies() {
    const f1 = (x) => (x == null ? "—" : n(x, 1)), f2 = (x) => (x == null ? "—" : n(x, 2)), f0 = (x) => (x == null ? "—" : n(x, 0));
    const P = LM.rows("an_con_parlimen"), D = LM.rows("an_con_dun"), bands = LM.rows("an_con_u_bands"), spread = LM.rows("an_con_state_spread"), sizes = LM.rows("an_con_size_bands");
    const y1 = String(LM.val("con.year")), y0 = String(LM.val("con.first_year")), cut = n(Math.min(...sizes.filter((s) => s.lf_hi_k != null && s.lf_lo_k > 0).map((s) => s.lf_lo_k)), 0);
    const bandLabel = (b) => (b.lo == null ? `${t("Under", "Bawah")} ${n(b.hi, 0)}%` : b.hi == null ? `${n(b.lo, 0)}% ${t("and over", "dan ke atas")}` : `${n(b.lo, 0)}-${n(b.hi, 0)}%`);
    const sizeLabel = (s) => (s.lf_lo_k === 0 ? `${t("Under", "Bawah")} ${n(s.lf_hi_k, 0)}k` : s.lf_hi_k == null ? `${n(s.lf_lo_k, 0)}k ${t("and over", "dan ke atas")}` : `${n(s.lf_lo_k, 0)}-${n(s.lf_hi_k, 0)}k`);
    const rk = P.filter((r) => r.ranked), moved = rk.filter((r) => r.change_pp != null);
    const up = [...moved].sort((a, b) => b.change_pp - a.change_pp).slice(0, 8), down = [...moved].sort((a, b) => a.change_pp - b.change_pp).slice(0, 8);
    const seat = (r) => `${r.area} (${r.state})`;
    const pers = LM.val("con.persistence.ranked"), smallBand = sizes.find((s) => s.level === "parliament" && s.band === 0), bigBand = sizes.find((s) => s.level === "parliament" && s.band === 3);
    const strong = (r) => (r >= 0.9 ? t("very strong", "sangat kuat") : r >= 0.7 ? t("strong", "kuat") : r >= 0.4 ? t("moderate", "sederhana") : t("weak", "lemah"));
    const dirWord = LM.val("con.change.median_pp") < 0 ? t("fell", "turun") : t("rose", "naik");
    const wide = (b) => ({ ...b, label: bandLabel(b) });
    const ptab = P.map((r) => ({ ...r, copied_note: r.copied_first ? t("first year copied", "tahun pertama disalin") : "" }));
    const dtab = D.map((r) => ({ ...r, copied_note: r.copied_first ? t("first year copied", "tahun pertama disalin") : "" }));
    const seatCols = (isDun) => [
      { key: "state", label: t("State", "Negeri") }, ...(isDun ? [{ key: "parliament", label: t("Parliamentary seat", "Kawasan parlimen") }] : []), { key: "area", label: isDun ? t("State seat", "Kawasan DUN") : t("Seat", "Kawasan") },
      { key: "lf_k", label: t("Labour force, thousands", "Tenaga buruh, ribu"), fmt: f1 }, { key: "u_rate", label: t("Unemployment %", "Pengangguran %"), fmt: f1 }, { key: "p_rate", label: t("Participation %", "Penyertaan %"), fmt: f1 },
      { key: "gap_vs_state_pp", label: t("Gap to state, points", "Jurang dengan negeri, mata"), fmt: f1 }, { key: "u_rate_first", label: t(`Unemployment ${y0} %`, `Pengangguran ${y0} %`), fmt: f1 },
      { key: "change_pp", label: t("Change, points", "Perubahan, mata"), fmt: f1 }, { key: "copied_note", label: t("Note", "Catatan") }];
    return page({ a: t(`Unemployment runs from ${v("con.parliament.u_lowest")}% to ${v("con.parliament.u_highest")}%,`, `Pengangguran dari ${v("con.parliament.u_lowest")}% hingga ${v("con.parliament.u_highest")}%,`), b: t(" depending on the parliamentary seat", " mengikut kawasan parlimen") },
      t(`Labour force survey estimates for ${v("con.parliament.n", 0)} parliamentary seats and ${v("con.dun.n", 0)} state seats (DUN, ${v("con.dun.n_states", 0)} states), ${y1} with ${y0} for comparison. Household income and poverty come from the household income survey. These are the most local figures in the report. Seats with a labour force under ${cut} thousand are listed but not ranked, and rows that look copied are left out of trends (see the notes at the bottom).`,
        `Anggaran survei tenaga buruh bagi ${v("con.parliament.n", 0)} kawasan parlimen dan ${v("con.dun.n", 0)} kawasan DUN (${v("con.dun.n_states", 0)} negeri), ${y1} dengan ${y0} sebagai perbandingan. Pendapatan dan kemiskinan isi rumah datang daripada survei pendapatan isi rumah. Inilah angka paling setempat dalam laporan ini. Kawasan dengan tenaga buruh di bawah ${cut} ribu disenaraikan tetapi tidak diberi kedudukan, dan baris yang kelihatan disalin dikecualikan daripada trend (lihat nota di bahagian bawah).`),
      h("div", { class: "kpis" },
        kpi(t("Income beat inflation", "Pendapatan melebihi inflasi"), `${v("trend.parliament.income_up_share", 0)}%`, t(`of ranked seats, ${LM.per("trend.parliament.n").replace("..", "-")}`, `daripada kawasan yang diberi kedudukan, ${LM.per("trend.parliament.n").replace("..", "-")}`)),
        kpi(t("Poverty rose", "Kemiskinan naik"), `${v("trend.parliament.poverty_up_share", 0)}%`, t(`of ranked seats, ${LM.per("trend.parliament.n").replace("..", "-")}`, `daripada kawasan yang diberi kedudukan, ${LM.per("trend.parliament.n").replace("..", "-")}`)),
        kpi(t("Highest unemployment", "Pengangguran tertinggi"), `${v("con.parliament.u_highest")}%`, LM.raw("con.parliament.u_highest")?.label),
        kpi(t("Lowest unemployment", "Pengangguran terendah"), `${v("con.parliament.u_lowest")}%`, LM.raw("con.parliament.u_lowest")?.label)),
      h("div", { class: "grid" },
        card(t(`Unemployment, ${y0} and ${y1}`, `Pengangguran, ${y0} dan ${y1}`), t("Each dot is a ranked parliamentary seat; dots on the diagonal did not change.", "Setiap titik ialah kawasan parlimen yang diberi kedudukan; titik pada garisan pepenjuru bermaksud kadarnya tidak berubah."),
          LM.scatter(moved.map((r) => ({ x: r.u_rate_first, y: r.u_rate, label: r.area.replace(/^P\.\d+\s*/, ""), group: r.state })), { xLabel: t(`Unemployment ${y0}, %`, `Pengangguran ${y0}, %`), yLabel: t(`Unemployment ${y1}, %`, `Pengangguran ${y1}, %`), fmtX: (x) => n(x, 1), fmtY: (x) => n(x, 1), trend: true, labelN: 4, title: t(`Seat unemployment, ${y0} against ${y1}`, `Pengangguran kawasan, ${y0} berbanding ${y1}`) }),
          t("Survey estimates for small areas carry wide error; read the pattern, not single seats.", "Anggaran survei bagi kawasan kecil mempunyai ralat yang besar; lihat corak keseluruhan, bukan satu kawasan."))),
      group("spread", t("How unemployment differs between seats", "Perbezaan pengangguran antara kawasan"), t("Parliamentary and state seats by rate, and the gap inside each state.", "Kawasan parlimen dan DUN mengikut kadar, dan jurang dalam setiap negeri."),
        card(t("Parliamentary seats by unemployment rate", "Kawasan parlimen mengikut kadar pengangguran"),
          t(`Among the ${v("con.parliament.n_ranked", 0)} ranked seats the median rate is ${v("con.parliament.u_median")}% and the standard deviation ${v("con.parliament.u_sd")} points; ${v("con.parliament.above_state_share", 0)}% of seats are above their own state's rate.`,
            `Antara ${v("con.parliament.n_ranked", 0)} kawasan yang diberi kedudukan, kadar median ${v("con.parliament.u_median")}% dan sisihan piawai ${v("con.parliament.u_sd")} mata; ${v("con.parliament.above_state_share", 0)}% kawasan melebihi kadar negeri masing-masing.`),
          LM.bars(bands.map((b) => ({ label: bandLabel(b), value: b.parliament })), { fmt: f0, title: t("Number of seats by unemployment rate", "Bilangan kawasan mengikut kadar pengangguran") }),
          t(`Seats with a labour force of at least ${cut} thousand, ${y1}.`, `Kawasan dengan tenaga buruh sekurang-kurangnya ${cut} ribu, ${y1}.`)),
        card(t("State seats (DUN) by unemployment rate", "Kawasan DUN mengikut kadar pengangguran"),
          t(`Only ${v("con.dun.n_ranked", 0)} of ${v("con.dun.n", 0)} state seats reach the ${cut} thousand cut-off. Among them the median rate is ${v("con.dun.u_median")}%, from ${v("con.dun.u_lowest")}% at ${LM.raw("con.dun.u_lowest")?.label} to ${v("con.dun.u_highest")}% at ${LM.raw("con.dun.u_highest")?.label}.`,
            `Hanya ${v("con.dun.n_ranked", 0)} daripada ${v("con.dun.n", 0)} kawasan DUN mencapai had ${cut} ribu. Dalam kalangan kawasan ini, kadar median ialah ${v("con.dun.u_median")}%, daripada ${v("con.dun.u_lowest")}% di ${LM.raw("con.dun.u_lowest")?.label} kepada ${v("con.dun.u_highest")}% di ${LM.raw("con.dun.u_highest")?.label}.`),
          LM.bars(bands.map((b) => ({ label: bandLabel(b), value: b.dun })), { fmt: f0, title: t("Number of state seats by unemployment rate", "Bilangan kawasan DUN mengikut kadar pengangguran") }),
          t(`DUN exist in ${v("con.dun.n_states", 0)} states only; the full list is in the table at the bottom.`, `Angka DUN hanya ada bagi ${v("con.dun.n_states", 0)} negeri; senarai penuh ada dalam jadual di bawah.`)),
        card(t("Differences inside each state", "Perbezaan dalam setiap negeri"),
          t(`The gap between the highest and lowest ranked seat is widest in ${LM.raw("con.spread.widest")?.label} (${v("con.spread.widest")} points) and narrowest in ${LM.raw("con.spread.narrowest")?.label} (${v("con.spread.narrowest")} points). ${v("con.spread.states", 0)} states have enough ranked seats to compare.`,
            `Jurang antara kawasan tertinggi dan terendah yang diberi kedudukan paling lebar di ${LM.raw("con.spread.widest")?.label} (${v("con.spread.widest")} mata) dan paling sempit di ${LM.raw("con.spread.narrowest")?.label} (${v("con.spread.narrowest")} mata). ${v("con.spread.states", 0)} negeri mempunyai cukup kawasan untuk dibandingkan.`),
          LM.bars(spread.map((r) => ({ label: r.state, value: r.range_pp })), { fmt: f1, title: t("Highest minus lowest seat rate, points", "Kadar kawasan tertinggi tolak terendah, mata") }),
          t("A wide gap can reflect real local differences, a city and its outskirts, or estimation error; the data cannot tell which.", "Jurang yang lebar mungkin menunjukkan perbezaan setempat yang sebenar, perbezaan bandar dengan pinggirnya, atau ralat anggaran; data ini tidak dapat membezakannya."))),
      group("change", t("How unemployment changed", "Bagaimana pengangguran berubah"), t("Where it fell and rose most, and how far to trust the change in one seat.", "Di mana ia paling turun dan paling naik, dan sejauh mana perubahan satu kawasan boleh dipercayai."),
        card(t("Where unemployment fell most", "Di mana pengangguran paling turun"),
          t(`Between ${y0} and ${y1} the median seat's rate ${dirWord} by ${n(Math.abs(LM.val("con.change.median_pp")), 1)} points, and ${v("con.change.share_lower", 0)}% of seats are lower than before (${v("con.persistence.n", 0)} ranked seats with usable figures in both years). A move shared by most seats mostly follows the national trend.`,
            `Antara ${y0} dan ${y1} kadar kawasan median ${dirWord} sebanyak ${n(Math.abs(LM.val("con.change.median_pp")), 1)} mata, dan ${v("con.change.share_lower", 0)}% kawasan lebih rendah daripada sebelum ini (${v("con.persistence.n", 0)} kawasan yang mempunyai angka boleh guna bagi kedua-dua tahun). Jika kebanyakan kawasan berubah serentak, lazimnya ia mengikut trend negara.`),
          LM.bars(down.map((r) => ({ label: seat(r), value: r.change_pp })), { fmt: f1, title: t("Largest falls in unemployment rate, points", "Penurunan terbesar kadar pengangguran, mata") }),
          t("Rows copied in the first year are left out (see the notes at the bottom).", "Baris yang disalin pada tahun pertama dikecualikan (lihat nota di bahagian bawah).")),
        card(t("Where unemployment rose most", "Di mana pengangguran paling naik"), "",
          LM.bars(up.map((r) => ({ label: seat(r), value: r.change_pp })), { fmt: f1, title: t("Largest rises in unemployment rate, points", "Kenaikan terbesar kadar pengangguran, mata") }),
          t("Ranked seats only. A large move can be a real change or a difference in how the two years were estimated.", "Hanya kawasan yang diberi kedudukan. Perubahan besar mungkin benar-benar berlaku, atau berpunca daripada cara anggaran dibuat pada kedua-dua tahun.")),
        card(t("How stable are seat unemployment rates?", "Sejauh mana kadar pengangguran kawasan stabil?"),
          t(`A seat's rate in ${y0} is a ${strong(pers)} guide to its rate in ${y1} (correlation ${v("con.persistence.ranked", 2)} across ${v("con.persistence.n", 0)} ranked seats). The link is ${strong(smallBand.persistence_r)} even for the smallest seats (${sizeLabel(smallBand)} ${n(smallBand.persistence_r, 2)}) and ${strong(bigBand.persistence_r)} for the largest (${sizeLabel(bigBand)}, ${n(bigBand.persistence_r, 2)}). Persistence this high does not show survey noise, but it also does not show how reliable one seat is: DOSM adds up its survey answers by seat but publishes no margin of error.`,
            `Kadar sesebuah kawasan pada ${y0} ialah panduan yang ${strong(pers)} bagi kadarnya pada ${y1} (korelasi ${v("con.persistence.ranked", 2)} merentas ${v("con.persistence.n", 0)} kawasan). Kaitan itu ${strong(smallBand.persistence_r)} walaupun bagi kawasan terkecil (${sizeLabel(smallBand)}, ${n(smallBand.persistence_r, 2)}) dan ${strong(bigBand.persistence_r)} bagi yang terbesar (${sizeLabel(bigBand)}, ${n(bigBand.persistence_r, 2)}). Kestabilan setinggi ini bukan tanda ralat survei, tetapi ia juga tidak membuktikan angka satu kawasan boleh dipercayai: DOSM menjumlahkan jawapan survei mengikut kawasan tetapi tidak menerbitkan julat ralat.`),
          LM.sortTable([{ key: "level_label", label: t("Level", "Peringkat") }, { key: "size", label: t("Labour force", "Tenaga buruh") }, { key: "seats", label: t("Seats", "Kawasan"), fmt: f0 }, { key: "u_sd", label: t("Spread of rates, points", "Sebaran kadar, mata"), fmt: f2 },
            { key: "persistence_r", label: t(`Correlation ${y0} to ${y1}`, `Korelasi ${y0} ke ${y1}`), fmt: f2 }], sizes.map((s) => ({ ...s, level_label: s.level === "dun" ? t("State seats", "Kawasan DUN") : t("Parliament", "Parlimen"), size: sizeLabel(s) })), { label: t("Seat size, spread and stability", "Saiz kawasan, sebaran dan kestabilan"), sort: "level_label", dir: 1 }),
          t("Spread mixes real differences between places with estimation error, so a larger spread does not mean worse data.", "Sebaran merangkumi perbezaan sebenar antara tempat dan juga ralat anggaran, jadi sebaran yang lebih besar tidak bermakna datanya lebih lemah.")),
        card(t("Unemployment within each state", "Pengangguran dalam setiap negeri"), t("Ranked parliamentary seats only.", "Hanya kawasan parlimen yang diberi kedudukan."),
          LM.sortTable([{ key: "state", label: t("State", "Negeri") }, { key: "seats_ranked", label: t("Ranked seats", "Diberi kedudukan"), fmt: f0 }, { key: "seats_total", label: t("All seats", "Semua kawasan"), fmt: f0 }, { key: "state_u_rate", label: t("State rate %", "Kadar negeri %"), fmt: f1 },
            { key: "lowest_seat", label: t("Lowest seat", "Kawasan terendah") }, { key: "u_min", label: t("Lowest %", "Terendah %"), fmt: f1 }, { key: "highest_seat", label: t("Highest seat", "Kawasan tertinggi") }, { key: "u_max", label: t("Highest %", "Tertinggi %"), fmt: f1 }, { key: "range_pp", label: t("Range, points", "Julat, mata"), fmt: f1 }],
            spread, { label: t("Seats within each state", "Kawasan dalam setiap negeri"), sort: "range_pp", dir: -1 }),
          t("Click a column heading to sort.", "Klik tajuk lajur untuk menyusun jadual."), true)),
      group("income", t("Household income and poverty", "Pendapatan dan kemiskinan isi rumah"), t("Where income rose and fell most, and the poorest seats.", "Di mana pendapatan paling naik dan paling turun, dan kawasan termiskin."),
        ...incomeTrend("parliament")),
      group("seats", t("Find your seat", "Cari kawasan anda"), t("Unemployment in every parliamentary and state seat, in two tables.", "Pengangguran di setiap kawasan parlimen dan DUN, dalam dua jadual."),
        card(t("Unemployment in every seat", "Pengangguran di setiap kawasan"), t(`${v("con.parliament.n", 0)} seats, ${y1}. The unemployment rate ${y0} and the change are blank where the first-year row is copied or missing.`, `${v("con.parliament.n", 0)} kawasan, ${y1}. Kadar pengangguran ${y0} dan perubahan dibiarkan kosong jika baris tahun pertama disalin atau tiada.`),
          LM.sortTable(seatCols(false), ptab, { label: t("All parliamentary seats", "Semua kawasan parlimen"), sort: "state", dir: 1 }),
          t("Click a column heading to sort. Unranked seats (labour force under the cut-off) are included here.", "Klik tajuk lajur untuk menyusun jadual. Kawasan yang tidak diberi kedudukan (tenaga buruh di bawah had) turut disenaraikan di sini."), true),
        card(t("All state seats (DUN)", "Semua kawasan DUN"), t(`${v("con.dun.n", 0)} seats in ${v("con.dun.n_states", 0)} states, ${y1}.`, `${v("con.dun.n", 0)} kawasan di ${v("con.dun.n_states", 0)} negeri, ${y1}.`),
          LM.sortTable(seatCols(true), dtab, { label: t("All state seats (DUN)", "Semua kawasan DUN"), sort: "state", dir: 1 }),
          t("Click a column heading to sort. Most state seats are small, so read single figures with care.", "Klik tajuk lajur untuk menyusun jadual. Kebanyakan kawasan DUN kecil, jadi berhati-hati apabila membaca angka satu kawasan."), true)),
      cav("A38"), cav("A25"), cav("A26"), cav("A27"));
  }

  // ------------------------------------------------------------------ where do I stand: a personal comparison.
  // It runs only in the browser: what the visitor types is never sent, saved or put in the address. The state below lives in memory only,
  // so switching language keeps the answers but leaving the page forgets them.
  const me = { mode: "pay", pay: "", state: "", age: "", cert: "", industry: "", hh: "", hhState: "", hhDistrict: "", skTime: "", sector: "", thenPay: "", thenYear: "", skAge: "", skState: "", skDistrict: "", grCert: "", grAge: "", grState: "", sfGroup: "", target: "" };
  const SVGNS = "http://www.w3.org/2000/svg";
  const svgEl = (tag, attrs, ...kids) => {
    const e = document.createElementNS(SVGNS, tag);
    for (const [k, val] of Object.entries(attrs || {})) e.setAttribute(k, val);
    kids.flat().forEach((c) => { if (c != null) e.append(c.nodeType ? c : document.createTextNode(String(c))); });
    return e;
  };
  // Whole ringgit; a comma or a dot used as a thousands separator is accepted.
  const meNum = (s) => {
    const str = String(s).trim();
    const x = parseFloat(/^\d{1,3}(\.\d{3})+$/.test(str) ? str.replace(/\./g, "") : str.replace(/[^0-9.]/g, ""));
    return Number.isFinite(x) ? x : null;
  };
  // knots: [{x, c}] ascending in x, c = share (0 to 100) at or below x. Linear between published points.
  function meRank(knots, x) {
    if (x < knots[0].x) return { kind: "under", c: knots[0].c };
    const last = knots[knots.length - 1];
    if (x > last.x) return { kind: "over", c: last.c };
    for (let i = 1; i < knots.length; i++) {
      if (x <= knots[i].x) { const a = knots[i - 1], b = knots[i]; return { kind: "est", c: b.x > a.x ? a.c + ((b.c - a.c) * (x - a.x)) / (b.x - a.x) : b.c }; }
    }
    return { kind: "over", c: last.c };
  }
  const meGap = (you, ref) => {
    const d = (you / ref - 1) * 100;
    return Math.abs(d) < 2 ? t("about the same as", "hampir sama dengan") : t(`${n(Math.abs(d), 0)}% ${d > 0 ? "above" : "below"}`, `${n(Math.abs(d), 0)}% ${d > 0 ? "melebihi" : "di bawah"}`);
  };
  const rm = (x) => `RM ${n(x, 0)}`;
  // A strip from the lowest to the highest share, with published points as ticks and a marker where the visitor falls.
  function meStrip(ticks, rank, aria) {
    const wrap = h("div", { class: "chart" }), holder = h("div", {});
    const pos = rank.kind === "under" ? 0 : rank.kind === "over" ? 100 : rank.c;
    const draw = () => {
      const W = Math.max(240, holder.clientWidth || 320), bx = 16, bw = W - 32, X = (c) => bx + (c / 100) * bw, H = 90;
      const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": aria });
      svg.append(svgEl("rect", { class: "track", x: bx, y: 40, width: bw, height: 14, rx: 7 }));
      const placed = [];  // label extents already drawn; a label that would touch one is left out (the data table has every value)
      const labelAt = (i) => {
        const x = X(ticks[i].c), txt = rm(ticks[i].v), wpx = txt.length * 8, anchor = i === 0 ? "start" : i === ticks.length - 1 ? "end" : "middle";
        const lo = anchor === "start" ? x : anchor === "end" ? x - wpx : x - wpx / 2, hi = lo + wpx;
        if (placed.some((p) => lo < p.hi + 10 && hi > p.lo - 10)) return;
        placed.push({ lo, hi });
        svg.append(svgEl("text", { x, y: 76, "text-anchor": anchor }, txt));
      };
      ticks.forEach((tk) => { const x = X(tk.c); svg.append(svgEl("line", { class: "axis", x1: x, x2: x, y1: 38, y2: 58 })); });
      [0, ticks.length - 1, Math.floor(ticks.length / 2)].forEach(labelAt);
      const mx = X(pos);
      svg.append(svgEl("path", { class: "marker", d: `M${mx} 38 l-8 -12 h16 z` }),
        svgEl("text", { class: "bar-l", x: mx, y: 14, "text-anchor": mx < 40 ? "start" : mx > W - 40 ? "end" : "middle" }, t("You", "Anda")));
      holder.replaceChildren(svg);
    };
    LM.afterMount(wrap, draw);
    const table = h("details", { class: "alt" }, h("summary", {}, t("Data table", "Jadual data")),
      h("div", { class: "tablewrap", tabindex: "0", role: "region", "aria-label": t("Data table", "Jadual data") },
        h("table", {}, h("thead", {}, h("tr", {}, h("th", { scope: "col" }, t("Share below", "Peratus di bawah")), h("th", { scope: "col" }, t("Amount, RM", "Jumlah, RM")))),
          h("tbody", {}, ticks.map((tk) => h("tr", {}, h("th", { scope: "row" }, `${n(tk.c, 0)}%`), h("td", {}, n(tk.v, 0))))))));
    wrap.append(holder, table);
    return wrap;
  }
  const meCompare = (title, desc, you, ref, refLabel, note) => {
    const c = card(title, desc, LM.bars([{ label: `${t("You", "Anda")} (RM)`, value: you }, { label: `${refLabel} (RM)`, value: ref }], { fmt: (x) => n(x, 0), title }), note);
    const d = (you / ref - 1) * 100, diff = Math.abs(you - ref), g = refLabel.toLowerCase();
    c._you = Math.abs(d) < 2 ? t(`Your ${rm(you)} is within ${rm(diff)} of the ${g}.`, `Jumlah anda, ${rm(you)}, beza tidak lebih ${rm(diff)} daripada ${g}.`)
      : t(`Your ${rm(you)} is ${rm(diff)} a month ${d > 0 ? "more" : "less"} than the ${g}, about ${rm(diff * 12)} over a year.`, `Jumlah anda, ${rm(you)}, ${d > 0 ? "lebih" : "kurang"} ${rm(diff)} sebulan daripada ${g}, kira-kira ${rm(diff * 12)} setahun.`);
    c._viz = { kind: "vs", a: { label: t("You", "Anda"), value: you }, b: { label: refLabel, value: ref }, fmt: rm, tone: d >= 2 ? "up" : d <= -2 ? "down" : "flat", gap: d,
      big: Math.abs(d) < 2 ? t("About the same", "Hampir sama") : `${d > 0 ? "+" : "\u2212"}${n(Math.abs(d), 0)}%`, cap: t(`against the ${refLabel.toLowerCase()}`, `berbanding ${refLabel.toLowerCase()}`) };
    const mine = me.mode === "house" ? t("my household income", "pendapatan isi rumah saya") : t("my pay", "gaji saya");
    c._viz.secret = true;
    c._viz.post = [refLabel, Math.abs(d) < 2 ? t(`${mine} is about the same as the ${g}`, `${mine} hampir sama dengan ${g}`)
      : t(`${mine} is ${d > 0 ? "higher" : "lower"} than the ${g}`, `${mine} ${d > 0 ? "lebih tinggi" : "lebih rendah"} daripada ${g}`)];
    return c;
  };
  // How a comparison reads on the "at a glance" slide: its short name, the phrase used in the sentence, and where the figure comes from.
  const inGlance = (c, row, phrase, src, extra) => { Object.assign(c._viz, { row, phrase, src, sub: t(`median ${rm(c._viz.b.value)}, ${src}`, `median ${rm(c._viz.b.value)}, ${src}`) }, extra); return c; };
  // Past pay restated at today's prices, against pay now. National average prices, not one person's spending.
  const meGrowth = (now, then, pi) => {
    const need = then * pi.factor, d = (now / need - 1) * 100, flat = Math.abs(d) < 2, month = LM.dstr(pi.latest, "m");
    const title = t("Has your pay kept up with prices?", "Adakah gaji anda seiring dengan kenaikan harga?"), ref = t(`Your ${pi.year} pay at today's prices`, `Gaji ${pi.year} anda pada harga kini`);
    const c = card(title, t(`${rm(then)} in ${pi.year} buys about what ${rm(need)} buys in ${month}. You now earn ${rm(now)}.`, `${rm(then)} pada ${pi.year} sama nilai dengan ${rm(need)} pada ${month}. Gaji anda sekarang ${rm(now)}.`),
      LM.bars([{ label: `${t("You now", "Anda sekarang")} (RM)`, value: now }, { label: `${ref} (RM)`, value: need }], { fmt: (x) => n(x, 0), title }),
      t(`Uses the national consumer price index: the ${pi.year} average against ${month}. Your own spending and area can differ. It compares two pay figures and says nothing about a change of job or hours.`, `Menggunakan indeks harga pengguna nasional: purata ${pi.year} berbanding ${month}. Perbelanjaan dan kawasan anda mungkin berbeza. Ia membandingkan dua angka gaji dan tidak mengambil kira pertukaran kerja atau jam.`));
    c._you = flat ? t("After prices, your pay buys about the same as before.", "Selepas inflasi, kuasa beli gaji anda lebih kurang sama seperti dahulu.")
      : d > 0 ? t(`After prices, you are ahead by about ${rm(now - need)} a month.`, `Selepas inflasi, kuasa beli anda bertambah kira-kira ${rm(now - need)} sebulan.`)
      : t(`Prices have moved faster than your pay: you are about ${rm(need - now)} a month short of where you were.`, `Harga naik lebih laju daripada gaji anda: kuasa beli anda berkurang kira-kira ${rm(need - now)} sebulan berbanding dahulu.`);
    const word = flat ? t("About the same", "Hampir sama") : `${d > 0 ? "+" : "\u2212"}${n(Math.abs(d), 0)}%`;
    c._viz = { kind: "vs", a: { label: t("You", "Anda"), value: now }, b: { label: ref, value: need }, refShort: String(pi.year), secret: true, fmt: rm, tone: flat ? "flat" : d > 0 ? "up" : "down", gap: d, growth: true, row: t("Your pay after prices", "Gaji anda selepas inflasi"),
      big: word, cap: t(`buying power of your pay since ${pi.year}`, `kuasa beli gaji anda sejak ${pi.year}`),
      post: [t("My pay after prices", "Gaji saya selepas inflasi"), t(`change in what my pay can buy since ${pi.year}`, `perubahan kuasa beli gaji saya berbanding ${pi.year}`)] };
    return c;
  };
  // The same old pay restated at today's food prices: how much food a month of pay buys, then and now.
  const meFood = (now, then, pi) => {
    const need = then * pi.food_factor, d = (now / need - 1) * 100, dAway = pi.away_factor ? (now / (then * pi.away_factor) - 1) * 100 : null, month = LM.dstr(pi.latest, "m"), rose = (f) => n((f - 1) * 100, 1);
    const tone = (x) => (Math.abs(x) < 2 ? "flat" : x > 0 ? "up" : "down"), amount = (x) => ({ flat: t("about as much", "lebih kurang sama banyak"), up: t(`about ${n(Math.abs(x), 0)}% more`, `kira-kira ${n(Math.abs(x), 0)}% lebih banyak`), down: t(`about ${n(Math.abs(x), 0)}% less`, `kira-kira ${n(Math.abs(x), 0)}% lebih sedikit`) }[tone(x)]);
    const title = t("Your pay against food prices", "Gaji anda berbanding harga makanan"), ref = t(`Your ${pi.year} pay at today's food prices`, `Gaji ${pi.year} anda pada harga makanan kini`);
    const bars = [{ label: `${t("You now", "Anda sekarang")} (RM)`, value: now }, { label: `${ref} (RM)`, value: need }];
    if (dAway != null) bars.push({ label: t("At today's eating-out prices (RM)", "Mengikut harga makan di luar sekarang (RM)"), value: then * pi.away_factor });
    const c = card(title, t(`From the ${pi.year} average to ${month}, food prices rose ${rose(pi.food_factor)}%${dAway == null ? "" : `, eating out ${rose(pi.away_factor)}%`} and all prices ${rose(pi.factor)}%.`, `Dari purata ${pi.year} hingga ${month}, harga makanan naik ${rose(pi.food_factor)}%${dAway == null ? "" : `, makan di luar ${rose(pi.away_factor)}%`} dan semua harga ${rose(pi.factor)}%.`),
      LM.bars(bars, { fmt: (x) => n(x, 0), title }),
      t("Uses DOSM's national food and beverages price index. It asks how much food a month of pay could buy, not how much you spend on food.", "Menggunakan indeks harga makanan dan minuman nasional DOSM. Ia mengira berapa banyak makanan yang boleh dibeli dengan gaji sebulan, bukan perbelanjaan makanan anda."));
    c._you = t(`A month of your pay buys ${amount(d)} food ${tone(d) === "flat" ? "as" : "than"} in ${pi.year}.`, `Gaji sebulan anda boleh membeli makanan ${amount(d)} berbanding ${pi.year}.`)
      + (dAway == null ? "" : t(` Counting eating out only: ${amount(dAway)}.`, ` Jika dikira makan di luar sahaja: ${amount(dAway)}.`));
    c._viz = { kind: "vs", a: { label: t("You", "Anda"), value: now }, b: { label: ref, value: need }, refShort: String(pi.year), secret: true, fmt: rm, tone: tone(d), gap: d, growth: true, row: title,
      big: tone(d) === "flat" ? t("About the same", "Hampir sama") : `${d > 0 ? "+" : "\u2212"}${n(Math.abs(d), 0)}%`, cap: t(`food your pay can buy since ${pi.year}`, `makanan yang mampu dibeli sejak ${pi.year}`),
      post: [t("My pay against food prices", "Gaji saya berbanding harga makanan"), t(`change in the food my pay can buy since ${pi.year}`, `perubahan makanan yang mampu dibeli sejak ${pi.year}`)] };
    return c;
  };
  const unempSpec = (la, va, lb, vb) => ({ kind: "vs", a: { label: la, value: va }, b: { label: lb, value: vb }, fmt: (x) => n(x, 1) + "%", tone: va > vb ? "down" : va < vb ? "up" : "flat", big: `${n(va, 1)}%`, cap: t(`unemployed, against ${n(vb, 1)}% for ${lb}`, `menganggur, berbanding ${n(vb, 1)}% bagi ${lb}`),
    post: [t(`Unemployment: ${la}`, `Pengangguran: ${la}`), t(`of the labour force is out of work (${lb}: ${n(vb, 1)}%)`, `daripada tenaga buruh menganggur (${lb}: ${n(vb, 1)}%)`)] });

  // Each result carries one visible line (_you) that reads the figure back against the visitor's own answers.
  const oneIn = (pct) => Math.max(1, Math.round(100 / pct));
  const youLine = (c) => (c._goal ? c._goal() : c._you ? h("p", { class: "sl-you" }, c._you) : "");
  // The next published point above an amount: what "one step up" means in ringgit.
  const nextStep = (knots, x) => knots.find((k) => k.x > x);
  const stepLine = (knots, x, who) => {
    const up = nextStep(knots, x);
    if (!up) return t(`You are above the highest point DOSM publishes here, so there is no next step to show.`, `Anda melebihi titik tertinggi yang diterbitkan DOSM di sini, jadi tiada tahap seterusnya untuk ditunjukkan.`);
    return t(`Next step up: about ${rm(up.x)} a month would put you above ${n(up.c, 0)}% of ${who}, ${rm(up.x - x)} more than now.`, `Tahap seterusnya: kira-kira ${rm(up.x)} sebulan akan meletakkan anda di atas ${n(up.c, 0)}% ${who}, ${rm(up.x - x)} lebih daripada sekarang.`);
  };

  // "What would it take?": pick one of DOSM's published points above the pay typed in. The choice stays while other boxes change.
  // Shown in more than one place, so a change in one updates the others. It restates today's table; it does not forecast pay.
  const meTarget = (points, x, who, when) => {
    const above = points.filter((k) => k.x > x), all = [];
    if (!above.length) return null;
    const pick = () => above.find((k) => String(k.c) === me.target) || above[0];
    const show = () => { const k = pick(); all.forEach((o) => { o.sel.value = String(k.c); o.line.textContent = t(`${rm(k.x)} a month: ${rm(k.x - x)} more than now, a rise of ${n((k.x / x - 1) * 100, 1)}%.`, `${rm(k.x)} sebulan: ${rm(k.x - x)} lebih daripada sekarang, kenaikan ${n((k.x / x - 1) * 100, 1)}%.`); }); };
    return () => {
      const sel = h("select", { onchange: (e) => { me.target = e.target.value; show(); } }, above.map((k) => h("option", { value: String(k.c) }, `${n(k.c, 0)}%`))), line = h("strong", { role: "status" });
      all.push({ sel, line });
      const box = h("div", { class: "sl-you goal" }, h("label", {}, h("span", {}, t("Pay needed to earn more than", "Gaji untuk melebihi")), sel, h("span", {}, t(`of ${who}`, who))), line, h("small", {}, t(`Published figures for ${when}, not a forecast. They change as pay changes.`, `Angka terbitan bagi ${when}, bukan ramalan. Ia berubah apabila gaji berubah.`)));
      show();
      return box;
    };
  };

  // Results as a short story: one result per slide, led by a big number and a picture, then a snapshot poster to save as a PDF.
  // Everything is drawn from the visitor's own answers in the browser; nothing is sent anywhere.
  function meSlide(c) {
    const p = c._parts, sp = c._viz;
    if (!sp) {
      // No headline figure for this result: show its sentence large with the chart under it.
      return h("section", { class: "card slide" }, h("h2", {}, p.title), p.desc ? h("div", { class: "slide-lead" }, firstSentence(p.desc, 0)[0]) : "", youLine(c), p.body, more([p.desc && firstSentence(p.desc, 0)[1], p.note]));
    }
    let vis = null, tail = [];
    if (sp.kind === "rank") vis = LM.waffle(sp.pct, { label: sp.cap, title: p.title });
    else if (sp.kind === "vs") vis = LM.versus(sp.a, sp.b, { fmt: sp.fmt, title: p.title });
    else vis = p.body;
    if (sp.kind !== "keep") tail.push(h("details", { class: "more" }, h("summary", {}, t("Full chart", "Carta penuh")), p.body));
    return h("section", { class: "card slide hero-slide k-" + sp.kind + " tone-" + (sp.tone || "flat") },
      h("h2", {}, p.title),
      h("div", { class: "sl-big" }, sp.big),
      h("div", { class: "sl-cap" }, sp.cap),
      youLine(c),
      h("div", { class: "sl-vis" }, vis),
      h("div", { class: "sl-more" }, ...tail, more([p.desc, p.note])));
  }
  // The shareable picture: a 9:16 poster drawn on a canvas in the browser. It carries the comparisons only, never the typed amount.
  // One headline figure, then every other result as a row, so nothing is left out however many boxes were filled.
  function mePoster(specs, answers, when) {
    const W = 1080, H = 1920, cv = document.createElement("canvas"), g = cv.getContext("2d");
    cv.width = W; cv.height = H;
    const face = getComputedStyle(document.body).fontFamily, font = (size, weight = 700) => { g.font = `${weight} ${size}px ${face}`; };
    const white = "#f7f8fc", muted = "#a3abc4", line = "#ffffff1f", lime = "#c8f169", coral = "#ff9b7a";
    const toneOf = (sp) => (sp.tone === "up" ? lime : sp.tone === "down" ? coral : white);
    const shape = (x, y, w, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const box = (x, y, w, hh, r, fill) => { shape(x, y, w, hh, r); g.fillStyle = fill; g.fill(); };
    const panel = (x, y, w, hh) => { box(x, y, w, hh, 40, "#ffffff0d"); shape(x, y, w, hh, 40); g.strokeStyle = line; g.lineWidth = 2; g.stroke(); };
    const glow = (x, y, r, color) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, color + "55"); gr.addColorStop(1, color + "00"); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
    const spaced = (txt, x, y, gap) => { g.letterSpacing = gap; g.fillText(txt, x, y); g.letterSpacing = "0px"; };
    const fit = (txt, x, y, max, size) => { let z = size; font(z, 800); while (g.measureText(txt).width > max && z > 24) font(z -= 2, 800); g.fillText(txt, x, y); };
    const lines = (txt, max) => {
      const out = [""];
      for (const w of String(txt).split(" ")) { const next = (out[out.length - 1] + " " + w).trim(); if (g.measureText(next).width > max && out[out.length - 1]) out.push(w); else out[out.length - 1] = next; }
      return out;
    };
    // Draws up to `rows` lines and returns how many were used.
    const wrap = (txt, x, y, max, step, rows) => {
      const out = lines(txt, max);
      out.slice(0, rows).forEach((l, i) => g.fillText(i === rows - 1 && out.length > rows ? l + "…" : l, x, y + i * step));
      return Math.min(out.length, rows);
    };
    const bg = g.createLinearGradient(0, 0, W * 0.4, H); bg.addColorStop(0, "#171c34"); bg.addColorStop(1, "#0a0d18");
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    glow(1040, 60, 640, "#7b5cff"); glow(0, 1900, 700, "#2f6d8f");
    g.textBaseline = "alphabetic"; g.textAlign = "left";
    g.fillStyle = lime; font(28, 700); spaced("MALAYSIA LABOUR MARKET", 72, 112, "5px");
    g.fillStyle = white; fit(t("Where do I stand?", "Di mana kedudukan saya?"), 72, 212, 936, 80);
    g.fillStyle = muted; font(28, 500); g.fillText(when, 72, 266);
    // Fonts differ between devices, so long text is made smaller until it fits instead of being cut off.
    const fitLines = (txt, max, size, weight, rows) => { let z = size; font(z, weight); while (lines(txt, max).length > rows && z > 16) font(--z, weight); return z; };
    const said = answers.join("  \u00b7  "), saidSize = fitLines(said, 936, 26, 500, 2);
    wrap(said, 72, 310, 936, Math.round(saidSize * 1.4), 2);

    const [hero, ...others] = specs.slice(0, 8), count = others.length;
    const first = 385, bottom = 1720, gap = 28;
    const rowH = count ? Math.min(190, Math.floor((bottom - first - 500 - gap - 32) / count)) : 0, listH = count ? rowH * count + 32 : 0;
    const heroH = count ? Math.min(820, bottom - first - gap - listH) : 900;
    // With few results the two panels are shorter than the space: centre them instead of leaving a hole.
    const top = first + Math.max(0, (bottom - first - heroH - (count ? gap + listH : 0)) / 2);
    panel(60, top, 960, heroH);
    const mid = top + heroH / 2;
    g.fillStyle = muted; font(28, 700); spaced(String(hero.post[0]).toUpperCase(), 110, top + 70, "2px");
    const cx = 290, cy = mid + 25, R = Math.min(180, heroH / 2 - 100);
    g.textAlign = "center";
    if (hero.kind === "rank") {
      // A ring filled to the share of people below.
      g.lineCap = "round"; g.lineWidth = 34;
      g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.strokeStyle = "#ffffff17"; g.stroke();
      g.beginPath(); g.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.01, Math.min(1, hero.pct / 100))); g.strokeStyle = lime; g.stroke();
    }
    g.fillStyle = hero.kind === "rank" ? white : toneOf(hero);
    fit(hero.big, cx, cy + 34, R * 1.55, 104);
    g.textAlign = "left";
    g.fillStyle = white;
    const heroSize = fitLines(hero.post[1], 440, 44, 700, 5), step = Math.round(heroSize * 1.27);
    const used = Math.min(lines(hero.post[1], 440).length, 5);
    wrap(hero.post[1], 530, cy - (used * step) / 2 + 40, 440, step, 5);

    if (count) {
      const y0 = top + heroH + gap;
      panel(60, y0, 960, listH);
      others.forEach((sp, i) => {
        const y = y0 + 16 + i * rowH, centre = y + rowH / 2;
        if (i) { g.fillStyle = line; g.fillRect(110, y, 860, 2); }
        box(92, centre - 30, 6, 60, 3, toneOf(sp));
        g.textAlign = "left";
        // Many results make short rows: then the small line gets one row, made smaller until it fits.
        const room = rowH < 130 ? 1 : 2, subSize = fitLines(sp.post[1], 560, 25, 500, room);
        const sub = Math.min(lines(sp.post[1], 560).length, room), block = 36 + sub * 31;
        const ty = centre - block / 2 + 26;
        g.fillStyle = white; fitLines(sp.post[0], 560, 32, 700, 1); wrap(sp.post[0], 122, ty, 560, 36, 1);
        g.fillStyle = muted; font(subSize, 500); wrap(sp.post[1], 122, ty + 36, 560, 31, room);
        g.textAlign = "right"; g.fillStyle = toneOf(sp); fit(sp.big, 970, centre + 22, 260, 62);
      });
      g.textAlign = "left";
    }
    g.fillStyle = white; font(34, 600); g.fillText(t("Find where you stand", "Cari kedudukan anda"), 72, 1790);
    g.fillStyle = lime; fit(location.host, 72, 1842, 936, 44);
    g.fillStyle = muted; font(24, 500); g.fillText(hero.asOf ? `${hero.asOf} ${t("Estimates, not advice.", "Anggaran, bukan nasihat.")}` : t("Estimates from DOSM open data. Not advice.", "Anggaran daripada data terbuka DOSM. Bukan nasihat."), 72, 1884);
    return cv;
  }
  function meShare(specs, answers, when) {
    const img = h("img", { class: "share-img", width: "1080", height: "1920", alt: t("Your result as a picture: ", "Keputusan anda sebagai gambar: ") + specs.slice(0, 8).map((sp) => `${sp.post[0]}: ${sp.big} ${sp.post[1]}`).join("; ") + (specs[0]?.asOf ? `. ${specs[0].asOf}` : "") });
    const note = h("p", { class: "sum-d", role: "status" }, t("The amount you typed is not written on the picture, but it does show how you compare.", "Jumlah yang anda taip tidak ditulis pada gambar, tetapi kedudukan anda berbanding orang lain tetap kelihatan."));
    let file, url;
    const save = () => { if (!url) return; const a = h("a", { href: url, download: "where-do-i-stand.png" }); document.body.append(a); a.click(); a.remove(); };
    const share = async () => {
      if (!file) return;
      if (!(navigator.canShare && navigator.canShare({ files: [file] }))) { save(); note.textContent = t("This browser cannot share pictures directly, so it was saved. Post it from your gallery or downloads.", "Pelayar ini tidak boleh berkongsi gambar secara terus, jadi gambar itu telah disimpan. Kongsikannya dari galeri atau folder muat turun anda."); return; }
      try { await navigator.share({ files: [file] }); } catch (e) { if (e.name !== "AbortError") save(); }
    };
    // Drawn when the slide is first opened, so the file is ready before the button is pressed (sharing needs a fresh tap).
    const draw = () => {
      if (img.src) return;
      const cv = mePoster(specs, answers, when);
      img.src = cv.toDataURL("image/png");
      cv.toBlob((b) => { file = new File([b], "where-do-i-stand.png", { type: "image/png" }); url = URL.createObjectURL(b); }, "image/png");
    };
    return { draw, el: h("div", { class: "share" }, img,
      h("div", { class: "share-go" }, h("button", { type: "button", class: "share-main", onclick: share }, t("Share your result", "Kongsi keputusan anda")), h("button", { type: "button", class: "tool", onclick: save }, t("Save picture", "Simpan gambar"))), note) };
  }
  // Every comparison on one view, with a sentence that says how they fit together. Each row opens its own slide.
  // jump = null draws the same view as an example, without buttons.
  const andList = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} ${t("and", "dan")} ${xs[xs.length - 1]}`);
  function meVerdict(cards) {
    const specs = cards.map((c) => c._viz).filter(Boolean), groups = specs.filter((sp) => sp.phrase), of = (tone) => andList(groups.filter((sp) => sp.tone === tone).map((sp) => sp.phrase));
    const ranks = specs.filter((sp) => sp.kind === "rank"), up = of("up"), down = of("down"), flat = of("flat"), out = [];
    if (groups.length) {
      const bits = [up && t(`above the median for ${up}`, `melebihi median bagi ${up}`), down && t(`below the median for ${down}`, `di bawah median bagi ${down}`), flat && t(`about the same as the median for ${flat}`, `hampir sama dengan median bagi ${flat}`)].filter(Boolean);
      const who = groups[0].house ? t("Your household income is", "Pendapatan isi rumah anda") : t("Your pay is", "Gaji anda");
      out.push(`${who} ${up && down ? bits.slice(0, 2).join(t(", but ", ", tetapi ")) + (flat ? `, ${t("and", "dan")} ${bits[2]}` : "") : bits.join(t(", and ", ", dan "))}.`);
      if (up && down) out.push(t("Both can be true at once, because each line compares you with a different group.", "Kedua-duanya boleh benar pada masa yang sama, kerana setiap baris membandingkan anda dengan kumpulan berbeza."));
    }
    if (ranks.length && (!groups.length || groups[0].house)) out.unshift(...ranks.map((sp) => `${sp.big} ${sp.cap}.`));
    cards.filter((c) => c._viz && c._viz.growth).forEach((c) => out.push(c._you));
    return out.length ? out.join(" ") : cards[0]._you || "";
  }
  function meGlance(cards, jump) {
    const rows = cards.map((c, i) => ({ c, i, sp: c._viz })).filter((r) => r.sp), gaps = rows.filter((r) => r.sp.gap != null), most = Math.max(...gaps.map((r) => Math.abs(r.sp.gap)), 1);
    const GW = 100, GH = 8, bar = (sp) => {
      if (sp.kind !== "rank" && sp.gap == null) return "";
      const wide = sp.gap == null ? sp.pct : (Math.abs(sp.gap) / most) * 50, x = sp.gap == null || sp.gap >= 0 ? (sp.gap == null ? 0 : 50) : 50 - wide;
      return svgEl("svg", { class: "gl-bar", viewBox: `0 0 ${GW} ${GH}`, preserveAspectRatio: "none", "aria-hidden": "true", focusable: "false" }, svgEl("rect", { class: "tr", x: 0, y: 0, width: GW, height: GH }),
        svgEl("rect", { class: "up", x, y: 0, width: Math.max(1, wide), height: GH }), sp.gap == null ? null : svgEl("rect", { class: "mid", x: 49.7, y: 0, width: 0.6, height: GH }));
    };
    const inside = ({ c, sp }) => [h("span", { class: "gl-t" }, h("strong", {}, sp.row || c._parts.title), h("small", {}, sp.sub || `${sp.big} ${sp.cap}`)), h("span", { class: "gl-n" }, sp.big), bar(sp)];
    const srcs = [...new Set(rows.map((r) => r.sp.src).filter(Boolean))];
    return h("section", { class: "card slide glance" },
      h("h2", { tabindex: "-1" }, jump ? t("All your results at a glance", "Semua keputusan anda sepintas lalu") : t("Example: what you will see", "Contoh: apa yang anda akan lihat")),
      h("p", { class: "gl-say" }, meVerdict(cards)),
      jump && cards[0]._goal ? cards[0]._goal() : "",
      h("ul", { class: "gl" }, rows.map((r) => h("li", {}, jump ? h("button", { type: "button", class: "gl-row", onclick: () => jump(r.i) }, ...inside(r)) : h("div", { class: "gl-row" }, ...inside(r))))),
      gaps.length ? h("p", { class: "note" }, t("Bars to the right of the middle line are above the comparison, bars to the left are below it.", "Bar di kanan garis tengah bermaksud anda melebihi perbandingan itu; bar di kiri bermaksud anda di bawahnya.")) : "",
      srcs.length > 1 ? h("p", { class: "note" }, t(`The groups come from different sources (${andList(srcs)}), so do not add or average the lines.`, `Kumpulan datang daripada sumber berbeza (${andList(srcs)}), jadi jangan jumlahkan atau puratakan baris ini.`)) : "");
  }
  function meStory(cards, answers) {
    const slides = cards.map(meSlide);
    const specs = cards.map((c) => c._viz).filter(Boolean);
    const when = new Date().toLocaleDateString(LM.lang === "ms" ? "ms-MY" : "en-GB", { year: "numeric", month: "long", day: "numeric" });
    const MW = 100, MH = 8, meter = (pct) => svgEl("svg", { class: "sum-meter", viewBox: `0 0 ${MW} ${MH}`, "aria-hidden": "true", focusable: "false" }, svgEl("rect", { class: "tr", x: 0, y: 0, width: MW, height: MH, rx: MH / 2 }), svgEl("rect", { class: "fl", x: 0, y: 0, width: Math.max(MH / 2, pct), height: MH, rx: MH / 2 }));
    const tile = (sp, i) => h("div", { class: "sum-tile" + (i === 0 ? " first" : "") + (sp.tone ? " tone-" + sp.tone : "") }, h("div", { class: "sum-big" }, sp.big), h("div", { class: "sum-cap" }, sp.cap), sp.kind === "rank" ? meter(sp.pct) : "");
    const poster = specs.length ? meShare(specs, answers.filter((a) => !a.includes("RM ")), when) : null;
    const summary = h("section", { class: "slide summary" },
      poster ? poster.el : "",
      h("div", { class: "sum-k" }, t(`Your snapshot, ${when}`, `Ringkasan anda, ${when}`)),
      answers.length ? h("div", { class: "ans-list" }, answers.map((a) => h("span", { class: "ans" }, a))) : "",
      specs.length ? h("div", { class: "sum-grid" }, specs.map(tile)) : h("div", { class: "sum-big" }, t("No comparison yet", "Belum ada perbandingan")),
      specs.length === 1 ? h("p", { class: "sum-d" }, t("Fill in the optional boxes to add more.", "Isi kotak pilihan untuk menambah perbandingan.")) : "",
      h("div", { class: "sum-foot" },
        h("p", { class: "sum-d" }, t("Estimates from DOSM data; not advice. Computed in your browser.", "Anggaran daripada data DOSM; bukan nasihat. Dikira dalam pelayar anda."))));
    // With two or more comparisons the story opens on all of them together; each detail slide can return there.
    const glance = specs.length > 1 ? meGlance(cards, (k) => { go(k + 1, true); slides[k].querySelector("h2").focus({ preventScroll: true }); }) : null;
    if (glance) slides.forEach((s) => { s.querySelector("h2").setAttribute("tabindex", "-1"); s.append(h("p", { class: "gl-back" }, h("button", { type: "button", class: "linkish", onclick: () => { go(0, true); glance.querySelector("h2").focus({ preventScroll: true }); } }, t("See all results together", "Lihat semua keputusan bersama")))); });
    const all = [...(glance ? [glance] : []), ...slides, summary];
    let i = 0;
    const status = h("span", { class: "story-n", role: "status" });
    const bar = h("div", { class: "story-bar", "aria-hidden": "true" }, all.map(() => h("span", {})));
    const back = h("button", { type: "button", class: "tool", onclick: () => go(i - 1, true) }, t("Back", "Kembali"));
    const next = h("button", { type: "button", class: "tool story-next", onclick: () => go(i + 1, true) }, t("Next", "Seterusnya"));
    function go(k, user) {
      i = Math.max(0, Math.min(all.length - 1, k));
      all.forEach((s, j) => { s.hidden = j !== i; });
      [...bar.children].forEach((b, j) => b.classList.toggle("on", j <= i));
      status.textContent = t(`${i + 1} of ${all.length}`, `${i + 1} daripada ${all.length}`);
      back.disabled = i === 0; next.disabled = i === all.length - 1;
      LM.flushMount();
      if (poster && all[i] === summary) poster.draw();
      // On a phone a slide can be taller than the screen: bring the next one back to its top.
      if (user && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
    }
    const el = h("div", { class: "story", onkeydown: (e) => { if (!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) { if (e.key === "ArrowRight") go(i + 1, true); else if (e.key === "ArrowLeft") go(i - 1, true); } } },
      bar, ...all, h("div", { class: "story-nav" }, back, status, next));
    go(0);
    return el;
  }
  const meAnswers = (m = me) => {
    const a = [], add = (label, val) => { if (val) a.push(`${label} ${val}`); };
    if (m.mode === "pay") { add(t("monthly pay", "gaji bulanan"), m.pay && rm(meNum(m.pay) || 0)); add(t("state", "negeri"), m.state); add(t("age", "umur"), m.age && lab(m.age)); add(t("qualification", "kelayakan"), m.cert && lab(m.cert)); add(t("industry", "industri"), m.industry && lab(m.industry)); add(t("sector", "sektor"), m.sector && sectorName(m.sector)); add(t("earlier pay", "gaji dahulu"), m.thenPay && m.thenYear && `${rm(meNum(m.thenPay) || 0)} (${m.thenYear})`); }
    else if (m.mode === "house") { add(t("household income", "pendapatan isi rumah"), m.hh && rm(meNum(m.hh) || 0)); add(t("state", "negeri"), m.hhState); add(t("district", "daerah"), m.hhDistrict); }
    else if (m.mode === "seek") { add(t("job search", "mencari kerja"), m.skTime && seekLabel(m.skTime)); add(t("age", "umur"), m.skAge && lab(m.skAge)); add(t("state", "negeri"), m.skState); add(t("district", "daerah"), m.skDistrict); }
    else if (m.mode === "grad") { add(t("qualification", "kelayakan"), m.grCert && lab(m.grCert)); add(t("age", "umur"), m.grAge && lab(m.grAge)); add(t("state", "negeri"), m.grState); }
    else if (m.mode === "self") add(t("work type", "jenis kerja"), m.sfGroup && selfLabel(m.sfGroup));
    return a;
  };

  function mePayResults(x, q) {
    const knots = LM.rows("an_me_wage_knots").map((r) => ({ x: r.wage, c: r.cum_pct, kind: r.kind }));
    const rk = meRank(knots, x), when = LM.pd("me.wage.median", "m"), err = v("me.wage.knot_error", 1), med = LM.val("me.wage.median");
    const who = t("Malaysian citizens in formal-sector jobs", "warganegara dalam sektor formal");
    const lead = rk.kind === "est" ? t(`About ${n(rk.c, 0)}% of ${who} earn less than you, and about ${n(100 - rk.c, 0)}% earn more.`, `Kira-kira ${n(rk.c, 0)}% ${who} berpendapatan kurang daripada anda, dan kira-kira ${n(100 - rk.c, 0)}% berpendapatan lebih.`)
      : rk.kind === "under" ? t(`Fewer than ${n(rk.c, 0)}% of ${who} earn less than you.`, `Kurang daripada ${n(rk.c, 0)}% ${who} berpendapatan kurang daripada anda.`)
      : t(`More than ${n(rk.c, 0)}% of ${who} earn less than you.`, `Lebih daripada ${n(rk.c, 0)}% ${who} berpendapatan kurang daripada anda.`);
    const ticks = knots.filter((k) => k.kind === "percentile").map((k) => ({ c: k.c, v: k.x }));
    const out = [card(t("Where your pay sits", "Kedudukan gaji anda"), "",
      h("div", {}, h("p", { role: "status" }, h("strong", {}, lead)), meStrip(ticks, rk, t("Where your pay falls among Malaysian citizens in formal-sector jobs. The data table has the values.", "Kedudukan gaji anda dalam kalangan warganegara dalam sektor formal. Jadual data mengandungi nilai."))),
      t(`An estimate for gross monthly pay of formal-sector employees who are Malaysian citizens, ${when}. The position can be off by about ${err} points. The median is ${rm(med)}.`, `Anggaran bagi gaji kasar bulanan pekerja sektor formal warganegara, ${when}. Kedudukan ini mungkin tersasar kira-kira ${err} mata. Mediannya ${rm(med)}.`))];
    out[0]._viz = { kind: "rank", pct: rk.c, big: rk.kind === "est" ? `${n(rk.c, 0)}%` : rk.kind === "under" ? `<${n(rk.c, 0)}%` : `>${n(rk.c, 0)}%`, cap: t("of Malaysian citizens in formal-sector jobs earn less than you", "warganegara dalam sektor formal berpendapatan kurang daripada anda"),
      post: [t("My pay", "Gaji saya"), t("of Malaysian citizens in formal-sector jobs earn less than me", "warganegara dalam sektor formal berpendapatan kurang daripada saya")] };
    out[0]._viz.asOf = t(`Pay position: DOSM data, ${when}.`, `Kedudukan gaji: data DOSM, ${when}.`);
    out[0]._you = stepLine(knots.filter((k) => k.kind === "percentile"), x, who);
    out[0]._goal = meTarget(knots.filter((k) => k.kind === "percentile"), x, who, when);
    const formal = t(`formal-sector pay, ${when}`, `gaji sektor formal, ${when}`);
    out[0]._viz.src = formal;
    const then = meNum(q.thenPay), pi = q.thenYear && LM.rows("an_me_price_index").find((r) => String(r.year) === q.thenYear);
    if (then > 0 && then <= 1e6 && pi) { out.push(meGrowth(x, then, pi)); if (pi.food_factor) out.push(meFood(x, then, pi)); }
    if (q.sector && q.age) {
      const r0 = LM.rows("an_formal_sector_age").find((r) => r.sector === q.sector && r.age === q.age);
      if (r0) out.push(inGlance(meCompare(t("Same age, same sector", "Umur sama, sektor sama"),
        t(`${sectorName(q.sector)}, age ${lab(q.age)} (${n(r0.employees, 0)} formal-sector citizen employees): median pay ${rm(r0.median)}. Your pay is ${meGap(x, r0.median)} this median.`, `${sectorName(q.sector)}, umur ${lab(q.age)} (${n(r0.employees, 0)} pekerja sektor formal warganegara): gaji median ${rm(r0.median)}. Gaji anda ${meGap(x, r0.median)} median ini.`),
        x, r0.median, t("Sector and age median", "Median sektor dan umur"),
        t(`Formal-sector employees (Malaysian citizens), ${LM.dstr(r0.date, "m")}. A broad sector mixes many different jobs.`, `Pekerja sektor formal warganegara, ${LM.dstr(r0.date, "m")}. Sektor luas merangkumi banyak jenis kerja berbeza.`)), t("Same age, same sector", "Umur sama, sektor sama"), t("people your age in your sector", "orang seumur anda dalam sektor anda"), formal));
    }
    if (q.age) {
      const r0 = q.fAge.find((r) => r.category === q.age);
      if (r0) out.push(inGlance(meCompare(t("Compared with your age group", "Berbanding kumpulan umur anda"),
        t(`Age ${lab(q.age)} (${n(r0.employees, 0)} formal-sector citizen employees): median pay ${rm(r0.median)}. Your pay is ${meGap(x, r0.median)} this median.`, `Umur ${lab(q.age)} (${n(r0.employees, 0)} pekerja sektor formal warganegara): gaji median ${rm(r0.median)}. Gaji anda ${meGap(x, r0.median)} median ini.`),
        x, r0.median, t("Age group median", "Median kumpulan umur"),
        t(`Formal-sector employees (Malaysian citizens), ${LM.dstr(r0.date, "m")}. Age is only a rough stand-in for experience, which DOSM does not publish.`, `Pekerja sektor formal warganegara, ${LM.dstr(r0.date, "m")}. Umur hanya gambaran kasar tentang pengalaman; DOSM tidak menerbitkan angka pengalaman.`)), t(`Age ${lab(q.age)}`, `Umur ${lab(q.age)}`), t("your age group", "kumpulan umur anda"), formal));
    }
    if (q.state) {
      const r0 = q.stW.find((r) => r.state === q.state);
      if (r0) out.push(inGlance(meCompare(t("Compared with your state", "Berbanding negeri anda"),
        t(`${r0.state} (${n(r0.employees, 0)} formal-sector citizen employees): median pay ${rm(r0.median)}. Your pay is ${meGap(x, r0.median)} this median.`, `${r0.state} (${n(r0.employees, 0)} pekerja sektor formal warganegara): gaji median ${rm(r0.median)}. Gaji anda ${meGap(x, r0.median)} median ini.`),
        x, r0.median, t("State median", "Median negeri"),
        t(`Formal-sector employees (Malaysian citizens), ${LM.dstr(r0.date, "m")}, by the state of the employer's registration, which can differ from where people live.`, `Pekerja sektor formal warganegara, ${LM.dstr(r0.date, "m")}, mengikut negeri pendaftaran majikan, yang mungkin berbeza daripada tempat tinggal.`)), q.state, t("your state", "negeri anda"), formal));
    }
    for (const [key, dim, title] of [["cert", "certificate", t("Compared with your education", "Berbanding pendidikan anda")], ["industry", "industry", t("Compared with your industry", "Berbanding industri anda")]]) {
      if (!q[key]) continue;
      const r0 = q.dims.find((r) => r.dimension === dim && r.category === q[key]);
      if (r0) out.push(inGlance(meCompare(title,
        t(`${lab(q[key])} (${n(r0.recipients_k, 0)} thousand employees): median pay ${rm(r0.median)}. Your pay is ${meGap(x, r0.median)} this median.`, `${lab(q[key])} (${n(r0.recipients_k, 0)} ribu pekerja): gaji median ${rm(r0.median)}. Gaji anda ${meGap(x, r0.median)} median ini.`),
        x, r0.median, key === "cert" ? t("Education median", "Median pendidikan") : t("Industry median", "Median industri"),
        t(`DOSM Salaries and Wages Survey, ${String(r0.date).slice(0, 4)}. A different source and year from the position above, so the two are not exactly comparable.`, `Survei Gaji dan Upah DOSM, ${String(r0.date).slice(0, 4)}. Sumber dan tahun berbeza daripada kedudukan di atas, jadi kedua-duanya tidak setara sepenuhnya.`)), lab(q[key]), key === "cert" ? t("your education", "pendidikan anda") : t("your industry", "industri anda"), t(`pay survey, ${String(r0.date).slice(0, 4)}`, `survei gaji, ${String(r0.date).slice(0, 4)}`)));
    }
    return out;
  }

  function meHouseResults(x, q) {
    const P = LM.rows("an_me_hh_percentile"), year = String(LM.val("me.hh.year"));
    const knotsFor = (s) => P.filter((r) => r.state === s).map((r) => ({ x: r.income, c: r.percentile }));
    const sentence = (rk, where) => rk.kind === "est" ? t(`Your household income is higher than that of about ${n(rk.c, 0)}% of households ${where}.`, `Pendapatan isi rumah anda lebih tinggi daripada kira-kira ${n(rk.c, 0)}% isi rumah ${where}.`)
      : rk.kind === "under" ? t(`Your household income is in the lowest percentile group of households ${where}.`, `Pendapatan isi rumah anda dalam kumpulan persentil terendah isi rumah ${where}.`)
      : t(`Your household income is in the highest percentile group of households ${where}.`, `Pendapatan isi rumah anda dalam kumpulan persentil tertinggi isi rumah ${where}.`);
    const stripOf = (s, rk, aria) => meStrip(knotsFor(s).filter((k) => [10, 25, 50, 75, 90].includes(k.c)).map((k) => ({ c: k.c, v: k.x })), rk, aria);
    const noteBase = t(`Total monthly household income as DOSM's Household Income Survey measures it, ${year}: the whole household, not per person. The position is an estimate between published percentile points.`, `Jumlah pendapatan isi rumah bulanan seperti diukur Survei Pendapatan Isi Rumah DOSM, ${year}: seluruh isi rumah, bukan seorang. Kedudukan ialah anggaran antara titik persentil yang diterbitkan.`);
    const rkMy = meRank(knotsFor("Malaysia"), x);
    const out = [card(t("Your household in Malaysia", "Isi rumah anda di Malaysia"), "",
      h("div", {}, h("p", { role: "status" }, h("strong", {}, sentence(rkMy, t("in Malaysia", "di Malaysia")))), stripOf("Malaysia", rkMy, t("Where your household income falls among Malaysian households. The data table has the values.", "Kedudukan pendapatan isi rumah anda dalam kalangan isi rumah Malaysia. Jadual data mengandungi nilai."))),
      t(`${noteBase} The median household is ${rm(LM.val("me.hh.median"))}.`, `${noteBase} Isi rumah median ${rm(LM.val("me.hh.median"))}.`))];
    out[0]._viz = { kind: "rank", pct: rkMy.c, big: rkMy.kind === "est" ? `${n(rkMy.c, 0)}%` : rkMy.kind === "under" ? `<${n(rkMy.c, 0)}%` : `>${n(rkMy.c, 0)}%`, cap: t("of Malaysian households have less income than yours", "isi rumah Malaysia berpendapatan kurang daripada anda"),
      post: [t("My household income", "Pendapatan isi rumah saya"), t("of Malaysian households have less income than mine", "isi rumah Malaysia berpendapatan kurang daripada saya")] };
    out[0]._viz.asOf = t(`Household position: DOSM survey, ${year}.`, `Kedudukan isi rumah: survei DOSM, ${year}.`);
    const quarters = (s) => knotsFor(s).filter((k) => [25, 50, 75, 90].includes(k.c));
    out[0]._you = stepLine(quarters("Malaysia"), x, t("Malaysian households", "isi rumah Malaysia"));
    if (q.hhState) {
      const rk = meRank(knotsFor(q.hhState), x), s0 = q.hhS.find((r) => r.state === q.hhState);
      out.push(card(t(`Your household in ${q.hhState}`, `Isi rumah anda di ${q.hhState}`), "",
        h("div", {}, h("p", {}, h("strong", {}, sentence(rk, t(`in ${q.hhState}`, `di ${q.hhState}`)))), stripOf(q.hhState, rk, t("Where your household income falls among households in your state. The data table has the values.", "Kedudukan pendapatan isi rumah anda dalam kalangan isi rumah di negeri anda. Jadual data mengandungi nilai.")),
          s0 ? h("p", {}, t(`In ${s0.state}: median household income ${rm(s0.income_median)}, mean ${rm(s0.income_mean)}, average household spending ${rm(s0.expenditure_mean)}, and the absolute poverty rate was ${n(s0.poverty_pct, 1)}%.`, `Di ${s0.state}: pendapatan isi rumah median ${rm(s0.income_median)}, purata ${rm(s0.income_mean)}, perbelanjaan purata isi rumah ${rm(s0.expenditure_mean)}, dan kadar kemiskinan mutlak ${n(s0.poverty_pct, 1)}%.`)) : ""),
        t(`${noteBase} Spending is what households report spending on average, not a price level.`, `${noteBase} Perbelanjaan ialah purata yang dilaporkan isi rumah, bukan paras harga.`)));
    }
    if (q.hhState) { const rk2 = meRank(knotsFor(q.hhState), x); out[1]._viz = { kind: "rank", pct: rk2.c, big: rk2.kind === "est" ? `${n(rk2.c, 0)}%` : rk2.kind === "under" ? `<${n(rk2.c, 0)}%` : `>${n(rk2.c, 0)}%`, cap: t(`of households in ${q.hhState} have less income than yours`, `isi rumah di ${q.hhState} berpendapatan kurang daripada anda`),
      post: [t(`In ${q.hhState}`, `Di ${q.hhState}`), t(`of households in ${q.hhState} have less income than mine`, `isi rumah di ${q.hhState} berpendapatan kurang daripada saya`)] }; }
    if (q.hhState) {
      const s1 = q.hhS.find((r) => r.state === q.hhState);
      out[1]._you = stepLine(quarters(q.hhState), x, t(`households in ${q.hhState}`, `isi rumah di ${q.hhState}`))
        + (s1 ? t(` Average household spending there is ${rm(s1.expenditure_mean)} a month, ${n((s1.expenditure_mean / x) * 100, 0)}% of your income.`, ` Perbelanjaan purata isi rumah di sana ${rm(s1.expenditure_mean)} sebulan, ${n((s1.expenditure_mean / x) * 100, 0)}% daripada pendapatan anda.`) : "");
    }
    if (q.hhState && q.hhDistrict) {
      const d0 = q.hhD.find((r) => r.state === q.hhState && r.district === q.hhDistrict);
      if (d0) out.push(inGlance(meCompare(t(`Compared with ${d0.district}`, `Berbanding ${d0.district}`),
        t(`${d0.district}, ${d0.state}: median household income ${rm(d0.income_median)}, mean ${rm(d0.income_mean)}, average spending ${rm(d0.expenditure_mean)}, absolute poverty rate ${n(d0.poverty_pct, 1)}%. Your household income is ${meGap(x, d0.income_median)} the district median.`,
          `${d0.district}, ${d0.state}: pendapatan isi rumah median ${rm(d0.income_median)}, purata ${rm(d0.income_mean)}, perbelanjaan purata ${rm(d0.expenditure_mean)}, kadar kemiskinan mutlak ${n(d0.poverty_pct, 1)}%. Pendapatan isi rumah anda ${meGap(x, d0.income_median)} median daerah.`),
        x, d0.income_median, t("District median", "Median daerah"), t(`Household Income Survey, ${d0.year}. District figures rest on fewer households, so read them as a rough guide.`, `Survei Pendapatan Isi Rumah, ${d0.year}. Angka daerah berasaskan lebih sedikit isi rumah, jadi baca sebagai panduan kasar.`)), d0.district, d0.district, t(`household survey, ${d0.year}`, `survei isi rumah, ${d0.year}`), { house: true }));
    }
    return out;
  }

  const AGE4 = ["15-24", "25-34", "35-44", "45+"], SEEK = ["3mo", "6mo", "12mo", "long"], CERTS = ["none", "spm", "stpm", "diploma", "degree"];
  const seekLabel = (b) => ({ "3mo": t("Under 3 months", "Kurang 3 bulan"), "6mo": t("3 to 6 months", "3 hingga 6 bulan"), "12mo": t("6 to 12 months", "6 hingga 12 bulan"), long: t("Over 12 months", "Lebih 12 bulan") }[b]);
  const youTag = t("you", "anda");

  // Unemployment where the visitor lives (state, district) and, for 15-24, the youth rate.
  function meUnempCards(state, district, age, q) {
    const out = [], su = q.stU, nat = su.find((r) => r.state === "Malaysia");
    const qtr = LM.dstr(nat.date, "q");
    if (state) {
      const s0 = su.find((r) => r.state === state);
      if (s0) out.push(card(t("Unemployment in your state", "Pengangguran di negeri anda"),
        t(`${state}: ${n(s0.u_rate, 1)}% of the labour force was unemployed in ${qtr}, against ${n(nat.u_rate, 1)}% for Malaysia.`, `${state}: ${n(s0.u_rate, 1)}% tenaga buruh menganggur pada ${qtr}, berbanding ${n(nat.u_rate, 1)}% bagi Malaysia.`),
        LM.bars([{ label: `${state} (%)`, value: s0.u_rate }, { label: "Malaysia (%)", value: nat.u_rate }], { fmt: (x) => n(x, 1), title: t("Unemployment rate, state and Malaysia", "Kadar pengangguran, negeri dan Malaysia") }),
        t(`Labour Force Survey, ${qtr}. A state rate is estimated from a sample and moves from quarter to quarter.`, `Survei Tenaga Buruh, ${qtr}. Kadar negeri dianggar daripada sampel dan berubah antara suku tahun.`)));
    }
    if (state && district) {
      const d0 = q.hhD.find((r) => r.state === state && r.district === district);
      if (d0) out.push(card(t(`Unemployment in ${d0.district}`, `Pengangguran di ${d0.district}`),
        t(`${d0.district}: ${n(d0.u_rate, 1)}% of the labour force was unemployed in ${d0.year}, against ${n(nat.u_rate, 1)}% for Malaysia in ${qtr}.`, `${d0.district}: ${n(d0.u_rate, 1)}% tenaga buruh menganggur pada ${d0.year}, berbanding ${n(nat.u_rate, 1)}% bagi Malaysia pada ${qtr}.`),
        LM.bars([{ label: `${d0.district} (%)`, value: d0.u_rate }, { label: "Malaysia (%)", value: nat.u_rate }], { fmt: (x) => n(x, 1), title: t("Unemployment rate, district and Malaysia", "Kadar pengangguran, daerah dan Malaysia") }),
        t(`District figures are annual and come from fewer people${d0.lf_k < q.cutK ? ", and this district has a small labour force, so read it as a rough guide" : ""}.`, `Angka daerah ialah angka tahunan dan berdasarkan bilangan orang yang lebih kecil${d0.lf_k < q.cutK ? ", dan daerah ini mempunyai tenaga buruh kecil, jadi baca sebagai panduan kasar" : ""}.`)));
    }
    if (age === "15-24") {
      const yo = LM.rows("an_youth").slice(-1)[0];
      out.push(card(t("Unemployment at your age", "Pengangguran pada umur anda"),
        t(`Among people aged ${age}, ${n(yo.u_rate_15_24, 1)}% of the labour force was unemployed in ${LM.dstr(yo.date, "m")}, against ${n(yo.u_rate_total, 1)}% for everyone.`, `Dalam kalangan mereka yang berumur ${age}, ${n(yo.u_rate_15_24, 1)}% tenaga buruh menganggur pada ${LM.dstr(yo.date, "m")}, berbanding ${n(yo.u_rate_total, 1)}% bagi semua.`),
        LM.bars([{ label: `${age} (%)`, value: yo.u_rate_15_24 }, { label: t("All ages (%)", "Semua umur (%)"), value: yo.u_rate_total }], { fmt: (x) => n(x, 1), title: t("Unemployment rate, young people and all ages", "Kadar pengangguran, belia dan semua umur") }),
        t("Monthly Labour Force Survey. DOSM's open tables give an unemployment rate by age only for young people.", "Survei Tenaga Buruh bulanan. Jadual terbuka DOSM memberikan kadar pengangguran mengikut umur bagi belia sahaja.")));
    }
    let j = 0;
    const gapLine = (place, rate) => {
      const d = Math.round((rate - nat.u_rate) * 10) / 10;
      if (!(rate > 0)) return t(`Where you are, ${place}, DOSM records almost no unemployment.`, `Di tempat anda, ${place}, DOSM merekodkan hampir tiada pengangguran.`);
      return t(`Where you are, ${place}, about 1 in ${oneIn(rate)} people in the labour force is out of work, ${d === 0 ? "the same as Malaysia" : `${n(Math.abs(d), 1)} points ${d > 0 ? "worse" : "better"} than Malaysia`}.`,
        `Di tempat anda, ${place}, kira-kira 1 daripada ${oneIn(rate)} orang dalam tenaga buruh menganggur, ${d === 0 ? "sama dengan Malaysia" : `${n(Math.abs(d), 1)} mata ${d > 0 ? "lebih teruk" : "lebih baik"} daripada Malaysia`}.`);
    };
    const sNow = state && su.find((r) => r.state === state), dNow = state && district && q.hhD.find((r) => r.state === state && r.district === district);
    if (sNow) out[j++]._you = gapLine(state, sNow.u_rate);
    if (dNow) out[j++]._you = gapLine(dNow.district, dNow.u_rate);
    if (age === "15-24") {
      const y2 = LM.rows("an_youth").slice(-1)[0], times = y2.u_rate_15_24 / y2.u_rate_total;
      out[j++]._you = t(`At your age, about 1 in ${oneIn(y2.u_rate_15_24)} in the labour force is out of work, ${n(times, 1)} times the rate for everyone. Finding it slow at this stage is common.`,
        `Pada umur anda, kira-kira 1 daripada ${oneIn(y2.u_rate_15_24)} dalam tenaga buruh menganggur, ${n(times, 1)} kali ganda kadar semua orang. Mengambil masa untuk mendapat kerja pada umur ini perkara biasa.`);
    }
    let k = 0;
    if (state && su.find((r) => r.state === state)) out[k++]._viz = unempSpec(state, su.find((r) => r.state === state).u_rate, "Malaysia", nat.u_rate);
    if (state && district) { const d1 = q.hhD.find((r) => r.state === state && r.district === district); if (d1) out[k++]._viz = unempSpec(d1.district, d1.u_rate, "Malaysia", nat.u_rate); }
    if (age === "15-24") { const y1 = LM.rows("an_youth").slice(-1)[0]; out[k++]._viz = unempSpec(age, y1.u_rate_15_24, t("all ages", "semua umur"), y1.u_rate_total); }
    return out;
  }

  function meSeekResults(q) {
    const mix = LM.rows("an_me_duration");
    const i = SEEK.indexOf(q.skTime), same = mix.find((r) => r.bucket === q.skTime).share_pct, longer = mix.filter((r) => r.order > i).reduce((s, r) => s + r.share_pct, 0), shorter = Math.max(0, 100 - same - longer);
    const [p0, p1] = String(LM.raw("me.seek.months").period).split("..").map((s) => LM.dstr(s + "-01", "m"));
    const out = [card(t("Your search so far", "Pencarian kerja anda setakat ini"),
      t(`Among people actively looking for work, about ${n(same, 0)}% have been looking for about as long as you, about ${n(longer, 0)}% for longer and about ${n(shorter, 0)}% for less time.`,
        `Dalam kalangan yang aktif mencari kerja, kira-kira ${n(same, 0)}% telah mencari selama tempoh yang sama dengan anda, kira-kira ${n(longer, 0)}% lebih lama dan kira-kira ${n(shorter, 0)}% lebih singkat.`),
      LM.bars(mix.map((r) => ({ label: seekLabel(r.bucket) + (r.bucket === q.skTime ? ` (${youTag})` : ""), value: r.share_pct })), { fmt: (x) => n(x, 0), unit: "%", valueLabel: t("Share of active job seekers, %", "Bahagian pencari kerja aktif, %"), title: t("How long active job seekers have been looking", "Tempoh mencari kerja, pencari kerja aktif") }),
      t(`Average of ${v("me.seek.months", 0)} months, ${p0} to ${p1}, from the monthly Labour Force Survey; about ${n(LM.val("me.seek.active_persons"), 0)} thousand people were actively looking in the latest month. These shares leave out the unemployed who are not actively looking (${v("me.seek.inactive_share", 0)}% of the unemployed): for example people waiting for application results, ill, or who believe no work was available. They describe everybody who is looking, not your chances.`,
        `Purata ${v("me.seek.months", 0)} bulan, ${p0} hingga ${p1}, daripada Survei Tenaga Buruh bulanan; kira-kira ${n(LM.val("me.seek.active_persons"), 0)} ribu orang aktif mencari pada bulan terkini. Kadar ini tidak termasuk penganggur yang tidak aktif mencari (${v("me.seek.inactive_share", 0)}% penganggur): contohnya menunggu keputusan permohonan, sakit, atau percaya tiada kerja yang boleh dipohon. Ia menggambarkan semua pencari kerja, bukan peluang anda.`))];
    out[0]._viz = { kind: "keep", big: `${n(same, 0)}%`, cap: t("of active job seekers have looked for as long as you", "pencari kerja aktif sudah mencari selama tempoh yang sama dengan anda"),
      post: [t(`My job search: ${seekLabel(q.skTime).toLowerCase()}`, `Pencarian kerja saya: ${seekLabel(q.skTime).toLowerCase()}`), t(`of active job seekers in Malaysia have been looking for ${seekLabel(q.skTime).toLowerCase()}, the same as me`, `pencari kerja aktif di Malaysia sudah mencari ${seekLabel(q.skTime).toLowerCase()}, sama seperti saya`)] };
    const mine = seekLabel(q.skTime).toLowerCase();
    out[0]._you = i === 0 ? t(`You answered ${mine}: you are early in the search, and about ${n(longer, 0)}% of job seekers have already been at it longer than you.`, `Jawapan anda ${mine}: anda masih di peringkat awal mencari kerja, dan kira-kira ${n(longer, 0)}% pencari kerja sudah mencari lebih lama daripada anda.`)
      : q.skTime === "long" ? t(`You answered ${mine}. That is the longest group, and you are not alone in it: about ${n(same, 0)}% of active job seekers are there.`, `Jawapan anda ${mine}. Itu kumpulan paling lama, dan anda tidak keseorangan: kira-kira ${n(same, 0)}% pencari kerja aktif berada di situ.`)
      : t(`You answered ${mine}: about ${n(shorter, 0)}% of active job seekers have looked for less time than you, and ${n(longer, 0)}% for longer.`, `Jawapan anda ${mine}: kira-kira ${n(shorter, 0)}% pencari kerja aktif mencari dalam tempoh lebih singkat daripada anda, dan ${n(longer, 0)}% lebih lama.`);
    return out.concat(meUnempCards(q.skState, q.skDistrict, q.skAge, q));
  }

  const SELF = ["own_account", "employer", "unpaid_family"];
  const selfLabel = (g) => ({ own_account: t("Own-account worker (no paid staff)", "Bekerja sendiri (tanpa pekerja bergaji)"), employer: t("Employer (with paid staff)", "Majikan (ada pekerja bergaji)"), unpaid_family: t("Unpaid family worker", "Pekerja keluarga tanpa gaji"), employee: t("Employee", "Pekerja bergaji") }[g]);

  const selfPlural = (g) => ({ own_account: t("own-account workers", "mereka yang bekerja sendiri"), employer: t("employers", "majikan"), unpaid_family: t("unpaid family workers", "pekerja keluarga tanpa gaji") }[g]);

  function meSelfResults(q) {
    const mix = LM.rows("an_me_status"), me0 = mix.find((r) => r.group === q.sfGroup), yrs = LM.rows("an_me_status_year");
    const [p0, p1] = String(LM.raw("me.status.months").period).split("..").map((s) => LM.dstr(s + "-01", "m"));
    const first = yrs[0], lastY = yrs[yrs.length - 1], d = Math.round(lastY[q.sfGroup] * 10) / 10 - Math.round(first[q.sfGroup] * 10) / 10;
    const toHouse = h("p", {}, t("Household income covers earnings from any source, so it can still be compared: ", "Pendapatan isi rumah merangkumi pendapatan daripada apa-apa sumber, jadi ia masih boleh dibandingkan: "),
      h("button", { type: "button", class: "linkish", onclick: () => document.querySelector('input[name="me-mode"][value="house"]').click() }, t("Compare your household income", "Bandingkan pendapatan isi rumah anda")));
    const outS = [
      card(t("How common is your kind of work?", "Berapa ramai yang bekerja seperti anda?"),
        t(`About ${n(me0.share_pct, 1)}% of employed people are ${selfPlural(q.sfGroup)}, around ${n(me0.persons_k, 0)} thousand people.`, `Kira-kira ${n(me0.share_pct, 1)}% orang bekerja ialah ${selfPlural(q.sfGroup)}, sekitar ${n(me0.persons_k, 0)} ribu orang.`),
        LM.bars(mix.map((r) => ({ label: selfLabel(r.group) + (r.group === q.sfGroup ? ` (${youTag})` : ""), value: r.share_pct })), { fmt: (x) => n(x, 1), unit: "%", valueLabel: t("Share of employed people, %", "Bahagian orang bekerja, %"), title: t("Employed people by employment status", "Orang bekerja mengikut status pekerjaan") }),
        t(`Average of ${v("me.status.months", 0)} months, ${p0} to ${p1}, from the monthly Labour Force Survey, out of about ${n(LM.val("me.status.employed_persons"), 0)} thousand employed people. National figures only: DOSM's open tables do not split these by state, age or industry.`,
          `Purata ${v("me.status.months", 0)} bulan, ${p0} hingga ${p1}, daripada Survei Tenaga Buruh bulanan, daripada sekitar ${n(LM.val("me.status.employed_persons"), 0)} ribu orang bekerja. Angka nasional sahaja: jadual terbuka DOSM tidak membahagikannya mengikut negeri, umur atau industri.`)),
      card(t("Over the years", "Sepanjang tahun"),
        t(`The share of ${selfPlural(q.sfGroup)} was ${n(first[q.sfGroup], 1)}% in ${first.year} and ${n(lastY[q.sfGroup], 1)}% in ${lastY.year}, ${d >= 0 ? "up" : "down"} ${n(Math.abs(d), 1)} percentage points.`,
          `Bahagian ${selfPlural(q.sfGroup)} ialah ${n(first[q.sfGroup], 1)}% pada ${first.year} dan ${n(lastY[q.sfGroup], 1)}% pada ${lastY.year}, ${d >= 0 ? "naik" : "turun"} ${n(Math.abs(d), 1)} mata peratus.`),
        LM.bars(yrs.map((r) => ({ label: r.year, value: r[q.sfGroup] })), { fmt: (x) => n(x, 1), unit: "%", valueLabel: t("Share of employed people, %", "Bahagian orang bekerja, %"), title: t("Share of employed people in your group, by year", "Bahagian orang bekerja dalam kumpulan anda, mengikut tahun") }),
        t("Yearly averages of the monthly shares, complete years only.", "Purata tahunan kadar bulanan, tahun lengkap sahaja.")),
      card(t("Income is the missing piece", "Angka pendapatan tidak tersedia"),
        t("DOSM's open pay tables cover employees only, so there is no figure for what own-account workers or employers earn, and none for how steady that income is.", "Jadual gaji terbuka DOSM hanya merangkumi pekerja bergaji, jadi tiada angka bagi pendapatan mereka yang bekerja sendiri atau majikan, dan tiada angka tentang kestabilan pendapatan mereka."), toHouse),
    ];
    outS[0]._viz = { kind: "keep", big: `${n(me0.share_pct, 1)}%`, cap: t(`of employed people are ${selfPlural(q.sfGroup)}`, `orang bekerja ialah ${selfPlural(q.sfGroup)}`),
      post: [t("How I work", "Cara saya bekerja"), t(`of employed people in Malaysia are ${selfPlural(q.sfGroup)}, like me`, `orang bekerja di Malaysia ialah ${selfPlural(q.sfGroup)}, seperti saya`)] };
    outS[1]._viz = { kind: "keep", big: `${d >= 0 ? "+" : "\u2212"}${n(Math.abs(d), 1)} ${t("pts", "mata")}`, cap: t(`since ${first.year}, share of ${selfPlural(q.sfGroup)}`, `sejak ${first.year}, bahagian ${selfPlural(q.sfGroup)}`),
      post: [t("Over the years", "Sepanjang tahun"), t(`change since ${first.year} in the share of employed people who are ${selfPlural(q.sfGroup)}`, `perubahan sejak ${first.year} dalam bahagian orang bekerja yang merupakan ${selfPlural(q.sfGroup)}`)] };
    outS[0]._you = t(`You are one of about ${n(me0.persons_k, 0)} thousand, roughly 1 in ${oneIn(me0.share_pct)} employed people in Malaysia.`, `Anda salah seorang daripada kira-kira ${n(me0.persons_k, 0)} ribu orang, lebih kurang 1 daripada ${oneIn(me0.share_pct)} orang bekerja di Malaysia.`);
    outS[1]._you = d === 0 ? t(`Your way of working is about as common now as in ${first.year}.`, `Bahagian orang yang bekerja seperti anda hampir tidak berubah sejak ${first.year}.`)
      : t(`Your way of working has become ${d > 0 ? "more" : "less"} common: it was about ${n(first[q.sfGroup], 1)}% of employed people in ${first.year} and ${n(lastY[q.sfGroup], 1)}% in ${lastY.year}.`, `${d > 0 ? "Semakin ramai" : "Semakin kurang"} orang bekerja seperti anda: kira-kira ${n(first[q.sfGroup], 1)}% orang bekerja pada ${first.year} dan ${n(lastY[q.sfGroup], 1)}% pada ${lastY.year}.`);
    outS[2]._you = t("So this page cannot say whether you earn more or less than others who work like you. Your household income is the closest comparison it can make.", "Jadi halaman ini tidak dapat menyatakan sama ada anda berpendapatan lebih atau kurang daripada orang lain yang bekerja seperti anda. Pendapatan isi rumah ialah perbandingan paling dekat yang boleh dibuat.");
    return outS;
  }

  function meGradResults(q) {
    const dims = q.dims.filter((r) => r.dimension === "certificate"), mine = dims.find((r) => r.category === q.grCert), overall = LM.val("me.survey.median"), yr = LM.per("me.survey.median");
    const out = [];
    if (mine) out.push(card(t("Pay for your certificate", "Gaji mengikut sijil anda"),
      t(`${lab(q.grCert)} holders (${n(mine.recipients_k, 0)} thousand employees): median pay ${rm(mine.median)}, which is ${meGap(mine.median, overall)} the median of all employees who are citizens (${rm(overall)}).`,
        `Pemegang ${lab(q.grCert)} (${n(mine.recipients_k, 0)} ribu pekerja): gaji median ${rm(mine.median)}, iaitu ${meGap(mine.median, overall)} median semua pekerja warganegara (${rm(overall)}).`),
      LM.bars(CERTS.filter((c) => dims.some((r) => r.category === c)).map((c) => ({ label: lab(c) + (c === q.grCert ? ` (${youTag})` : ""), value: dims.find((r) => r.category === c).median })), { fmt: (x) => n(x, 0), valueLabel: t("Median pay, RM", "Gaji median, RM"), title: t("Median monthly pay by certificate, RM", "Gaji bulanan median mengikut sijil, RM") }),
      t(`DOSM Salaries and Wages Survey, ${yr}, all employees with that certificate whatever their age or experience, so it mixes new and long-serving workers.`, `Survei Gaji dan Upah DOSM, ${yr}, semua pekerja dengan sijil itu tanpa mengira umur atau pengalaman, jadi ia mencampurkan pekerja baharu dan lama.`)));
    const early = q.fAge.filter((r) => ["below_20", "20-24", "25-29", "30-34"].includes(r.category));
    out.push(card(t("Early in a career", "Pada awal kerjaya"),
      t("Formal-sector employees (Malaysian citizens) of every education level, by age group. It shows how pay typically rises in the first years of work; it is not pay for graduates only.", "Pekerja sektor formal warganegara semua tahap pendidikan, mengikut kumpulan umur. Ia menunjukkan bagaimana gaji lazimnya naik pada tahun-tahun awal bekerja; ia bukan gaji graduan sahaja."),
      LM.bars(early.map((r) => ({ label: lab(r.category), value: r.median })), { fmt: (x) => n(x, 0), valueLabel: t("Median pay, RM", "Gaji median, RM"), title: t("Median monthly pay by age group, RM", "Gaji bulanan median mengikut kumpulan umur, RM") }),
      t(`Formal-sector employees (Malaysian citizens), ${LM.dstr(early[0].date, "m")}.`, `Pekerja sektor formal warganegara, ${LM.dstr(early[0].date, "m")}.`)));
    const sru = LM.rows("an_underemployment_age_latest").filter((r) => r.metric === "sru"), all = sru.find((r) => r.age === "overall"), byAge = AGE4.map((a) => sru.find((r) => r.age === a)).filter(Boolean);
    if (all && byAge.length) {  // the "Working below" card only exists with both
      const hi = [...byAge].sort((a, b) => b.rate - a.rate)[0], mineA = byAge.find((r) => r.age === q.grAge), tert = ["diploma", "degree"].includes(q.grCert);
      const lead = mineA ? t(`Among employed people with a tertiary education aged ${mineA.age}, about ${n(mineA.rate, 0)}% work in semi-skilled or low-skilled jobs, against ${n(all.rate, 0)}% across all ages.`, `Dalam kalangan pekerja berpendidikan tinggi berumur ${mineA.age}, kira-kira ${n(mineA.rate, 0)}% bekerja dalam pekerjaan separuh mahir atau berkemahiran rendah, berbanding ${n(all.rate, 0)}% merentas semua umur.`)
        : t(`Among employed people with a tertiary education, about ${n(all.rate, 0)}% work in semi-skilled or low-skilled jobs. The rate is highest at ages ${hi.age} (${n(hi.rate, 0)}%).`, `Dalam kalangan pekerja berpendidikan tinggi, kira-kira ${n(all.rate, 0)}% bekerja dalam pekerjaan separuh mahir atau berkemahiran rendah. Kadar tertinggi pada umur ${hi.age} (${n(hi.rate, 0)}%).`);
      out.push(card(t("Working below the qualification", "Bekerja di bawah kelayakan"),
        (tert ? "" : t("This measure is about people with a tertiary education, so it shows what happens to graduates rather than to your certificate. ", "Ukuran ini tentang pekerja berpendidikan tinggi, jadi ia menggambarkan keadaan graduan, bukan pemegang sijil seperti anda. ")) + lead,
        LM.bars(byAge.map((r) => ({ label: r.age + (r.age === q.grAge ? ` (${youTag})` : ""), value: r.rate })), { fmt: (x) => n(x, 0), unit: "%", valueLabel: t("Skill-related underemployment, %", "Guna tenaga tidak penuh berkaitan kemahiran, %"), title: t("Tertiary-educated workers in semi-skilled or low-skilled jobs, by age", "Pekerja berpendidikan tinggi dalam pekerjaan separuh mahir atau berkemahiran rendah, mengikut umur") }),
        t(`DOSM calls this skill-related underemployment (Labour Force Survey, ${LM.dstr(all.date, "q")}). Semi-skilled covers clerical, service and sales, skilled agricultural, craft and machine operator jobs; low-skilled covers elementary jobs. It measures a mismatch between qualification and job, and cannot tell whether a job is a stepping stone.`,
          `DOSM menamakannya guna tenaga tidak penuh berkaitan kemahiran (Survei Tenaga Buruh, ${LM.dstr(all.date, "q")}). Separuh mahir merangkumi perkeranian, perkhidmatan dan jualan, pertanian mahir, pertukangan dan operator mesin; berkemahiran rendah merangkumi pekerjaan asas. Ia mengukur ketidakpadanan antara kelayakan dan pekerjaan, tetapi tidak menunjukkan sama ada pekerjaan itu batu loncatan.`)));
    }
    out.forEach((c) => {
      if (mine && c._parts.title === t("Pay for your certificate", "Gaji mengikut sijil anda")) c._viz = { kind: "vs", a: { label: lab(q.grCert), value: mine.median }, b: { label: t("All employees", "Semua pekerja"), value: overall }, fmt: rm, tone: mine.median >= overall ? "up" : "down", big: rm(mine.median), cap: t(`median pay, ${meGap(mine.median, overall)} all employees`, `gaji median, ${meGap(mine.median, overall)} semua pekerja`),
        post: [t(`Pay with a ${lab(q.grCert)}`, `Gaji dengan ${lab(q.grCert)}`), t(`is the median monthly pay, against ${rm(overall)} for all employees`, `ialah gaji bulanan median, berbanding ${rm(overall)} bagi semua pekerja`)] };
      if (c._parts.title === t("Working below the qualification", "Bekerja di bawah kelayakan")) { const s2 = LM.rows("an_underemployment_age_latest").filter((r) => r.metric === "sru"), a2 = s2.find((r) => r.age === "overall"), m2 = s2.find((r) => r.age === q.grAge); c._viz = { kind: "keep", big: `${n((m2 || a2).rate, 0)}%`, cap: t("of tertiary-educated workers are in semi- or low-skilled jobs", "pekerja berpendidikan tinggi dalam pekerjaan separuh mahir atau berkemahiran rendah"),
        post: [t("Working below the qualification", "Bekerja di bawah kelayakan"), t(`of diploma and degree holders${m2 ? ` aged ${m2.age}` : ""} work in semi- or low-skilled jobs`, `pemegang diploma dan ijazah${m2 ? ` berumur ${m2.age}` : ""} bekerja dalam pekerjaan separuh mahir atau berkemahiran rendah`)] }; }
    });
    const by = (id) => dims.find((r) => r.category === id), up = CERTS.slice(CERTS.indexOf(q.grCert) + 1).map(by).find((r) => r && mine && r.median > mine.median);
    const young = { "15-24": ["20-24", "30-34"], "25-34": ["25-29", "30-34"] }[q.grAge], age0 = early.find((r) => r.category === (young || ["20-24"])[0]), age1 = early.find((r) => r.category === (young || [0, "30-34"])[1]);
    out.forEach((c) => {
      if (mine && c._parts.title === t("Pay for your certificate", "Gaji mengikut sijil anda")) c._you = t(`With a ${lab(q.grCert)}, the middle worker earns ${rm(mine.median)} a month, about ${rm(mine.median * 12)} a year. `, `Dengan ${lab(q.grCert)}, gaji pekerja di tengah-tengah ialah ${rm(mine.median)} sebulan, kira-kira ${rm(mine.median * 12)} setahun. `)
        + (up ? t(`For ${lab(up.category)} holders the median is ${rm(up.median - mine.median)} a month higher.`, `Bagi pemegang ${lab(up.category)}, median ${rm(up.median - mine.median)} sebulan lebih tinggi.`) : t("No certificate in these tables has a higher median.", "Tiada sijil dalam jadual ini mempunyai median lebih tinggi."));
      if (c._parts.title === t("Early in a career", "Pada awal kerjaya") && age0 && age1) c._you = (young ? t("Around your age: ", "Sekitar umur anda: ") : t("If you were starting out: ", "Jika baru bermula: "))
        + t(`the median is ${rm(age0.median)} at ${lab(age0.category)} and ${rm(age1.median)} at ${lab(age1.category)}, ${rm(age1.median - age0.median)} more a month.`, `median ${rm(age0.median)} pada umur ${lab(age0.category)} dan ${rm(age1.median)} pada ${lab(age1.category)}, ${rm(age1.median - age0.median)} lebih sebulan.`);
      if (c._parts.title === t("Working below the qualification", "Bekerja di bawah kelayakan")) {
        const r1 = byAge.find((r) => r.age === q.grAge) || all;
        c._you = ["diploma", "degree"].includes(q.grCert)
          ? t(`For people like you${r1 === all ? "" : ` aged ${r1.age}`}, that is about 1 in ${oneIn(r1.rate)}. If your job does not use your ${lab(q.grCert)}, you are far from the only one.`, `Bagi orang seperti anda${r1 === all ? "" : ` berumur ${r1.age}`}, itu kira-kira 1 daripada ${oneIn(r1.rate)}. Jika kerja anda tidak menggunakan ${lab(q.grCert)} anda, anda tidak keseorangan.`)
          : t(`This counts diploma and degree holders only. Worth knowing if you plan to study further: about 1 in ${oneIn(r1.rate)} of them works below that level.`, `Ukuran ini mengira pemegang diploma dan ijazah sahaja. Berguna jika anda bercadang sambung belajar: kira-kira 1 daripada ${oneIn(r1.rate)} daripada mereka bekerja di bawah tahap itu.`);
      }
    });
    return out.concat(meUnempCards(q.grState, "", q.grAge, q));
  }

  const meLimits = (mode) => {
    const L = {
      pay: [["It compares you with groups. A gap is not a verdict: experience, job title, hours, employer and skills are not in these tables.", "Keputusan ini membandingkan anda dengan satu kumpulan. Jurang bukan penilaian terhadap anda: pengalaman, jawatan, jam kerja, majikan dan kemahiran tiada dalam jadual ini."],
        ["Pay figures cover formal-sector employees who are Malaysian citizens, and gross monthly pay. Non-citizens, self-employed, informal and unpaid family workers are not in them, and take-home pay is lower.", "Angka gaji merangkumi pekerja sektor formal warganegara dan gaji kasar bulanan. Bukan warganegara, mereka yang bekerja sendiri, pekerja tidak formal dan pekerja keluarga tanpa gaji tiada di dalamnya, dan gaji bersih lebih rendah."],
        ["The groups come from different sources and dates; each box says which one.", "Kumpulan datang daripada sumber dan tarikh berbeza; setiap kotak menyatakan yang mana."],
        ["Living costs cannot be compared between states: DOSM's price index starts from a different base in each state.", "Kos sara hidup tidak boleh dibandingkan antara negeri: indeks harga DOSM bermula daripada asas berbeza bagi setiap negeri."]],
      house: [["It compares you with groups. A gap is not a verdict.", "Keputusan ini membandingkan anda dengan satu kumpulan. Jurang bukan penilaian terhadap anda."],
        ["Household income is for the whole household, not per person. DOSM's open tables do not give household size or type, so they cannot show how many people share it.", "Pendapatan isi rumah ialah jumlah bagi seluruh isi rumah, bukan seorang. Jadual terbuka DOSM tidak memberikan saiz atau jenis isi rumah, jadi laman ini tidak dapat menunjukkan berapa ramai yang berkongsi pendapatan itu."],
        ["Living costs cannot be compared between states: DOSM's price index starts from a different base in each state.", "Kos sara hidup tidak boleh dibandingkan antara negeri: indeks harga DOSM bermula daripada asas berbeza bagi setiap negeri."]],
      seek: [["These shares describe everybody who is looking, not your chances of finding work. DOSM's open tables here have no job vacancies or hiring times.", "Kadar ini menggambarkan semua pencari kerja, bukan peluang anda mendapat kerja. Jadual terbuka DOSM di sini tiada kekosongan jawatan atau tempoh pengambilan."],
        ["Only people actively looking are in the groups; the unemployed who are not actively looking are left out.", "Kumpulan ini hanya merangkumi pencari kerja aktif; penganggur yang tidak aktif mencari kerja dikecualikan."],
        ["A small monthly sample can swing, so the groups use the average of the latest months.", "Sampel bulanan yang kecil boleh berubah-ubah, jadi kumpulan menggunakan purata bulan terkini."],
        ["Unemployment rates by age exist only for young people, so older visitors see state and district rates.", "Kadar pengangguran mengikut umur hanya ada untuk belia, jadi pengguna yang lebih berumur akan melihat kadar negeri dan daerah."]],
      self: [["These tables describe how many people work this way, not how well it pays. DOSM's open pay tables cover employees only.", "Jadual ini menggambarkan berapa ramai bekerja begini, bukan sama ada pendapatannya lumayan. Jadual gaji terbuka DOSM hanya merangkumi pekerja bergaji."],
        ["Own-account workers are a mixed group: a trader, a freelancer and a platform driver all count, and the data cannot tell them apart.", "Kumpulan bekerja sendiri merangkumi pelbagai jenis kerja: peniaga, pekerja bebas dan pemandu platform semuanya dikira, dan data tidak dapat membezakannya."],
        ["The figures are national: no split by state, age or industry is published in these tables.", "Ini angka peringkat negara: tiada pecahan negeri, umur atau industri dalam jadual ini."]],
      grad: [["Pay by certificate is for all employees with that certificate, of every age and experience: it mixes new and long-serving workers.", "Gaji mengikut sijil ialah untuk semua pekerja dengan sijil itu, semua umur dan pengalaman: ia mencampurkan pekerja baharu dan lama."],
        ["DOSM's open tables here do not give graduates' own unemployment, field of study or starting pay.", "Jadual terbuka DOSM di sini tidak memberikan kadar pengangguran graduan, bidang pengajian atau gaji permulaan."],
        ["Working below the qualification is a mismatch between certificate and job; it cannot tell whether the job leads somewhere.", "Bekerja di bawah kelayakan bermaksud sijil tidak sepadan dengan pekerjaan; angka ini tidak menunjukkan sama ada pekerjaan itu membuka peluang yang lebih baik."],
        ["Pay and underemployment come from different surveys and dates; each box says which one.", "Gaji dan guna tenaga tidak penuh berkaitan kemahiran datang daripada survei dan tarikh berbeza; setiap kotak menyatakan yang mana."]],
    };
    return h("details", { class: "card limits" }, h("summary", {}, t("What this cannot tell you", "Apa yang keputusan ini tidak tunjukkan")),
      h("ul", {}, (L[mode] || L.pay).map(([en, ms2]) => h("li", {}, t(en, ms2))), h("li", {}, t("Nothing you type is sent, saved or put in the address bar.", "Apa yang anda taip tidak dihantar, disimpan atau diletakkan dalam bar alamat."))));
  };

  function meView() {
    const stW = LM.rows("an_me_state_wage").filter((r) => r.state !== "Malaysia"), fAge = LM.rows("an_formal_demographics").filter((r) => r.dimension === "age");
    const dims = LM.rows("an_wage_dimensions_latest"), hhS = LM.rows("an_household_state"), hhD = LM.rows("an_household_district"), stU = LM.rows("an_me_state_unemp");
    const cutK = Math.min(...LM.rows("an_area_stability").filter((s) => s.lf_lo_k > 0).map((s) => s.lf_lo_k));
    const certs = CERTS.filter((c) => dims.some((r) => r.dimension === "certificate" && r.category === c));
    const inds = dims.filter((r) => r.dimension === "industry").map((r) => r.category);
    const q = { stW, fAge, dims, hhS, hhD, stU, cutK };
    const out = h("div", { class: "me-out" });
    let timer;
    // Phone only: the form fills the screen, and the page cannot know when someone has finished filling it in,
    // so the jump to the result is theirs to make.
    const showResult = () => {
      clearTimeout(timer); refresh();
      if (go.hidden) return;
      document.activeElement.blur();
      out.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    };
    const go = h("button", { type: "button", class: "me-go", onclick: showResult }, t("Show my result", "Tunjukkan keputusan saya"));
    const prompts = {
      pay: [t("Enter your monthly gross pay. Your position appears at once; the optional boxes add more comparisons.", "Masukkan gaji kasar bulanan anda. Kedudukan anda muncul serta-merta; isi kotak pilihan untuk menambah perbandingan.")],
      house: [t("Enter your total monthly household income. Your position appears at once; the optional boxes add more comparisons.", "Masukkan jumlah pendapatan bulanan isi rumah anda. Kedudukan anda muncul serta-merta; isi kotak pilihan untuk menambah perbandingan.")],
      seek: [t("Choose how long you have been looking for work. The answer appears at once; the optional boxes add more.", "Pilih sudah berapa lama anda mencari kerja. Jawapan muncul serta-merta; isi kotak pilihan untuk melihat lebih banyak.")],
      self: [t("Choose how you work. The answer appears at once.", "Pilih cara anda bekerja. Jawapan muncul serta-merta.")],
      grad: [t("Choose your highest certificate. The answer appears at once; the optional boxes add more.", "Pilih sijil tertinggi anda. Jawapan muncul serta-merta; isi kotak pilihan untuk melihat lebih banyak.")],
    };
    // Before anything is typed: the same view, worked out for a made-up person from the same tables, and labelled as an example.
    const example = (mode) => {
      const knots = LM.rows("an_me_wage_knots").filter((r) => r.kind === "percentile"), ex = {
        pay: { pay: String(knots[Math.floor(knots.length * 0.7)].wage), age: "30-34", state: "Selangor", cert: "degree" },
        house: { hh: String(LM.val("me.hh.median")), hhState: "Selangor" },
        seek: { skTime: "6mo", skAge: "15-24", skState: "Selangor" }, grad: { grCert: "degree", grAge: "25-34", grState: "Selangor" }, self: { sfGroup: "own_account" } }[mode];
      const none = Object.fromEntries(Object.keys(me).map((k) => [k, ""])), who = { ...none, ...ex, mode }, eq = { ...q, ...who };
      const got = mode === "pay" ? mePayResults(meNum(ex.pay), eq) : mode === "house" ? meHouseResults(meNum(ex.hh), eq) : mode === "seek" ? meSeekResults(eq) : mode === "self" ? meSelfResults(eq) : meGradResults(eq);
      const el = meGlance(got, null);
      el.classList.add("example");
      el.querySelector("h2").after(h("p", { class: "gl-who" }, t("A made-up person, not you: ", "Contoh rekaan, bukan anda: ") + meAnswers(who).join(", ") + "."));
      LM.clearPending(); // the detail charts behind the example are never shown
      return el;
    };
    const refresh = () => {
      LM.clearPending();
      const mode = me.mode, qq = { ...q, ...me };
      const money = mode === "pay" || mode === "house", raw = mode === "pay" ? me.pay : me.hh, x = money ? meNum(raw) : null;
      const chosen = mode === "seek" ? me.skTime : mode === "grad" ? me.grCert : mode === "self" ? me.sfGroup : String(raw).trim();
      let cards, isResult = false;
      const noIncome = h("p", {}, t("No pay or income right now? ", "Tiada gaji atau pendapatan sekarang? "),
        h("button", { type: "button", class: "linkish", onclick: () => document.querySelector('input[name="me-mode"][value="seek"]').click() }, t("Compare your job search instead", "Bandingkan tempoh anda mencari kerja")));
      if (!chosen) cards = [card(t("Start with one answer", "Mulakan dengan mengisi satu kotak"), prompts[mode][0]), ...(money ? [noIncome] : []), example(mode)];
      else if (money && x === 0) cards = [card(t("No income to compare", "Tiada pendapatan untuk dibandingkan"),
        t("The pay and income tables only describe people and households who have some. If you are between jobs, the job-search comparison is the one that fits.", "Jadual gaji dan pendapatan hanya menggambarkan mereka yang ada pendapatan. Jika anda sedang mencari kerja baharu, bandingkan tempoh anda mencari kerja."), noIncome)];
      else if (money && (x == null || x < 0 || x > 1e6)) cards = [h("p", { class: "err", role: "status" }, t("Enter a monthly amount in ringgit, above zero and not unreasonably large.", "Masukkan jumlah bulanan dalam ringgit, melebihi sifar dan tidak terlalu besar."))];
      else { cards = mode === "pay" ? mePayResults(x, qq) : mode === "house" ? meHouseResults(x, qq) : mode === "seek" ? meSeekResults(qq) : mode === "self" ? meSelfResults(qq) : meGradResults(qq); isResult = true; }
      out.replaceChildren(...(isResult ? [meStory(cards, meAnswers())] : cards), meLimits(mode));
      LM.flushMount();
      go.hidden = !isResult;
    };
    const later = () => { clearTimeout(timer); timer = setTimeout(refresh, 250); };
    const field = (id, label, why, control) => h("div", { class: "field" }, h("label", { for: id }, label), control, why ? h("p", { class: "note hint" }, why) : "");
    const sel = (id, value, opts, set, placeholder) => h("select", { id, onchange: (e) => { set(e.target.value); refresh(); } },
      h("option", { value: "" }, placeholder || t("Not specified", "Tidak dinyatakan")), opts.map(([val, text]) => h("option", { value: val, selected: val === value ? true : null }, text)));
    const money = (id, key) => h("input", { id, type: "text", inputmode: "numeric", autocomplete: "off", value: me[key], enterkeyhint: "done", oninput: (e) => { me[key] = e.target.value; later(); }, onkeydown: (e) => { if (e.key === "Enter") e.target.blur(); } });
    // Age and state stay in view because they add the most and few people open a closed section; the rest waits behind a button.
    const more = (open, label, ...kids) => h("details", { class: "me-add", open: open ? true : null }, h("summary", {}, label), ...kids);
    const duo = (...kids) => h("div", { class: "duo" }, ...kids);
    // A district list that follows the chosen state.
    const distPicker = (id, getState, getDist, setDist) => {
      const el = h("select", { id, onchange: (e) => { setDist(e.target.value); refresh(); } });
      const fill = () => el.replaceChildren(h("option", { value: "" }, t("Not specified", "Tidak dinyatakan")),
        ...hhD.filter((r) => r.state === getState()).map((r) => h("option", { value: r.district, selected: r.district === getDist() ? true : null }, r.district)));
      fill();
      return { el, fill };
    };
    const hhDist = distPicker("me-hh-district", () => me.hhState, () => me.hhDistrict, (val) => { me.hhDistrict = val; });
    const skDist = distPicker("me-sk-district", () => me.skState, () => me.skDistrict, (val) => { me.skDistrict = val; });
    const stateOpts = hhS.map((r) => [r.state, r.state]), ageOpts = AGE4.map((a) => [a, a]);
    const payFields = h("div", {},
      field("me-pay", t("Monthly gross pay, before tax (RM)", "Gaji kasar bulanan, sebelum cukai (RM)"), "", money("me-pay", "pay")),
      duo(field("me-age", t("Age group", "Kumpulan umur"), "", sel("me-age", me.age, fAge.map((r) => [r.category, lab(r.category)]), (val) => { me.age = val; })),
        field("me-state", t("State", "Negeri"), "", sel("me-state", me.state, stW.map((r) => [r.state, r.state]), (val) => { me.state = val; }))),
      h("p", { class: "note hint" }, t("Both optional. For state, choose where your employer is registered, not where you live.", "Kedua-duanya pilihan. Bagi negeri, pilih tempat majikan anda berdaftar, bukan tempat tinggal.")),
      more(me.cert || me.industry || me.sector || me.thenPay, t("Add education, industry or old pay", "Tambah pendidikan, industri atau gaji lama"),
        field("me-cert", t("Highest certificate", "Sijil tertinggi"), t("There is no separate figure for a Master's or PhD.", "Tiada angka berasingan untuk Sarjana atau PhD."), sel("me-cert", me.cert, certs.map((c) => [c, lab(c)]), (val) => { me.cert = val; })),
        field("me-industry", t("Industry", "Industri"), "", sel("me-industry", me.industry, inds.map((c) => [c, lab(c)]), (val) => { me.industry = val; })),
        field("me-sector", t("Sector", "Sektor"), t("Needs an age group too: compares people of your age in the same sector.", "Isi kumpulan umur juga untuk dibandingkan dengan orang seumur anda dalam sektor yang sama."), sel("me-sector", me.sector, [...new Set(LM.rows("an_formal_sector_age").map((r) => r.sector))].map((s) => [s, sectorName(s)]), (val) => { me.sector = val; })),
        duo(field("me-then-pay", t("Old monthly pay (RM)", "Gaji bulanan lama (RM)"), "", money("me-then-pay", "thenPay")),
          field("me-then-year", t("In which year?", "Pada tahun berapa?"), "", sel("me-then-year", me.thenYear, LM.rows("an_me_price_index").map((r) => [String(r.year), String(r.year)]).reverse(), (val) => { me.thenYear = val; }, t("Choose", "Pilih")))),
        h("p", { class: "note hint" }, t("Old pay shows whether your pay kept up with prices, and with food prices.", "Gaji lama menunjukkan sama ada gaji anda seiring dengan kenaikan harga, termasuk harga makanan."))));
    const hhFields = h("div", {},
      field("me-hh", t("Total monthly household income (RM)", "Jumlah pendapatan bulanan isi rumah (RM)"), t("Everyone together, not per person.", "Jumlah pendapatan semua ahli rumah, bukan seorang."), money("me-hh", "hh")),
      duo(
        field("me-hh-state", t("State", "Negeri"), "", sel("me-hh-state", me.hhState, stateOpts, (val) => { me.hhState = val; me.hhDistrict = ""; hhDist.fill(); })),
        field("me-hh-district", t("District", "Daerah"), "", hhDist.el)), h("p", { class: "note hint" }, t("Both optional. Choose a state first to see its districts.", "Kedua-duanya pilihan. Pilih negeri dahulu, kemudian daerah.")));
    const seekFields = h("div", {},
      field("me-sk-time", t("How long have you been looking for work?", "Sudah berapa lama anda mencari kerja?"), t("DOSM publishes how long people have been looking.", "DOSM menerbitkan tempoh orang mencari kerja."),
        sel("me-sk-time", me.skTime, SEEK.map((b) => [b, seekLabel(b)]), (val) => { me.skTime = val; }, t("Choose", "Pilih"))),
      field("me-sk-age", t("Age group (optional)", "Kumpulan umur (pilihan)"), t("DOSM gives an unemployment rate by age only for young people.", "DOSM memberikan kadar pengangguran mengikut umur bagi belia sahaja."), sel("me-sk-age", me.skAge, ageOpts, (val) => { me.skAge = val; })),
      duo(field("me-sk-state", t("State", "Negeri"), "", sel("me-sk-state", me.skState, stateOpts, (val) => { me.skState = val; me.skDistrict = ""; skDist.fill(); })),
        field("me-sk-district", t("District", "Daerah"), "", skDist.el)), h("p", { class: "note hint" }, t("Both optional. Choose a state first to see its districts.", "Kedua-duanya pilihan. Pilih negeri dahulu, kemudian daerah.")));
    const gradFields = h("div", {},
      field("me-gr-cert", t("Highest certificate (or the one you are studying for)", "Sijil tertinggi (atau yang sedang dipelajari)"), t("There is no separate figure for a Master's or PhD.", "Tiada angka berasingan untuk Sarjana atau PhD."),
        sel("me-gr-cert", me.grCert, certs.filter((c) => c !== "none").map((c) => [c, lab(c)]), (val) => { me.grCert = val; }, t("Choose", "Pilih"))),
      duo(field("me-gr-age", t("Age group", "Kumpulan umur"), "", sel("me-gr-age", me.grAge, ageOpts, (val) => { me.grAge = val; })),
        field("me-gr-state", t("State", "Negeri"), "", sel("me-gr-state", me.grState, stateOpts, (val) => { me.grState = val; }))), h("p", { class: "note hint" }, t("Both optional.", "Kedua-duanya pilihan.")));
    const selfFields = h("div", {},
      field("me-sf-group", t("How do you work?", "Bagaimana anda bekerja?"), t("DOSM publishes employment status for all employed people.", "DOSM menerbitkan status pekerjaan bagi semua orang bekerja."),
        sel("me-sf-group", me.sfGroup, SELF.map((g) => [g, selfLabel(g)]), (val) => { me.sfGroup = val; }, t("Choose", "Pilih"))));
    const groups = { pay: payFields, house: hhFields, seek: seekFields, grad: gradFields, self: selfFields };
    const showMode = () => Object.entries(groups).forEach(([k, el]) => { el.hidden = k !== me.mode; });
    showMode();
    const setMode = (m) => { me.mode = m; showMode(); refresh(); };
    const chip = (val, text) => h("label", { class: "chip" }, h("input", { type: "radio", name: "me-mode", value: val, checked: me.mode === val ? true : null, onchange: () => setMode(val) }), h("span", {}, text));
    const form = h("section", { class: "card me-form" },
      h("fieldset", { class: "seg" }, h("legend", {}, t("What do you want to compare?", "Apa yang anda mahu bandingkan?")), chip("pay", t("My pay", "Gaji saya")), chip("house", t("My household", "Isi rumah saya")), chip("seek", t("Looking for work", "Mencari kerja")), chip("grad", t("Graduate or student", "Graduan atau pelajar")), chip("self", t("Working for myself", "Bekerja sendiri"))),
      payFields, hhFields, seekFields, gradFields, selfFields, go, h("p", { class: "note hint" }, t("Nothing you type is sent, saved or put in the address bar.", "Apa yang anda taip tidak dihantar, disimpan atau diletakkan dalam bar alamat.")));
    refresh();
    return page(t("Where do I stand?", "Di mana kedudukan saya?"),
      t("Type your pay or your household income, or say whether you are looking for work, studying or working for yourself, and see where you fall among Malaysians, using official DOSM figures. It is a comparison with groups, not advice.", "Taip gaji atau pendapatan isi rumah anda, atau nyatakan sama ada anda mencari kerja, belajar atau bekerja sendiri, dan lihat kedudukan anda dalam kalangan rakyat Malaysia, menggunakan angka rasmi DOSM. Ini perbandingan dengan kumpulan, bukan nasihat."),
      h("div", { class: "me" }, form, out));
  }

  // ------------------------------------------------------------------ prices
  // What pushed food prices up: the split uses weights estimated from DOSM's own indices (check A44), so every card that shows it says so.
  function foodPrices() {
    const all = LM.rows("an_food_drivers"), items = LM.rows("an_food_items"), nm = (r) => t(r.name, r.name_ms), f1 = (x) => (x == null ? "—" : n(x, 1));
    const of = (p) => all.filter((r) => r.period === p), item = (k) => { const c = LM.raw(k).label, r = items.find((x) => x.code === c); return r ? nm(r) : ""; };
    const when = (p) => { const r = of(p)[0], w = (d) => LM.dstr(d, "m"); return t(`${w(r.start)} to ${w(r.end)}`, `${w(r.start)} hingga ${w(r.end)}`); };
    const top = (p) => { const r = of(p).find((x) => x.code === LM.raw(`food.${p}.home_top`).label); return nm(r); };
    const est = t("Each part is this site's estimate: DOSM does not publish how much each food counts in its open files, so the weights were worked out from its published indices.", "Setiap bahagian ialah anggaran laman ini: DOSM tidak menerbitkan pemberat setiap makanan dalam fail terbukanya, jadi pemberat itu dikira daripada indeks yang diterbitkannya.");
    const bars = (p) => LM.bars([...of(p)].sort((a, b) => b.points - a.points).map((r) => ({ label: nm(r), value: r.points })), { fmt: (x) => n(x, p === "latest" ? 2 : 1), unit: t(" points", " mata"), parts: { total: LM.val(`food.${p}.change`) }, title: t(`What the rise in food prices is made of, ${when(p)} (percentage points)`, `Pecahan kenaikan harga makanan, ${when(p)} (mata peratus)`) });
    const ranked = items.filter((r) => r.change_pct != null && r.code !== "00111").sort((a, b) => b.change_pct - a.change_pct);
    const yrs = LM.per("food.away.cum_change").replace("..", "-");
    return [
      card(t("What pushed food prices up?", "Apa yang menaikkan harga makanan?"), t(`Eating out accounts for ${v("food.ten_years.away_points", 1)} of the ${v("food.ten_years.change", 1)}-point rise. Next is ${top("ten_years").toLowerCase()}, ${v("food.ten_years.home_top", 1)} points.`, `Makan di luar menyumbang ${v("food.ten_years.away_points", 1)} daripada kenaikan ${v("food.ten_years.change", 1)} mata. Seterusnya ${top("ten_years").toLowerCase()}, ${v("food.ten_years.home_top", 1)} mata.`),
        bars("ten_years"), est + " " + t("It shows which foods the rise came from, not why sellers raised prices.", "Ia menunjukkan makanan yang menyumbang kepada kenaikan, bukan sebab penjual menaikkan harga."), true),
      card(t("Eating out and food at home", "Makan di luar dan makanan di rumah"), t(`Eating out rose ${v("food.away.cum_change", 1)}% over ${yrs}, food at home ${v("food.home.cum_change", 1)}%, all prices ${v("food.all_items.cum_change", 1)}%.`, `Makan di luar naik ${v("food.away.cum_change", 1)}% sepanjang ${yrs}, makanan di rumah ${v("food.home.cum_change", 1)}%, semua harga ${v("food.all_items.cum_change", 1)}%.`),
        LM.line([ser("an_food_index", "year", "away_idx", t("Eating out", "Makan di luar"), 0), ser("an_food_index", "year", "home_idx", t("Food at home", "Makanan di rumah"), 1), ser("an_food_index", "year", "all_items_idx", t("All items", "Semua item"), 5)], { xKind: "y", ref: 100, title: t("Price index of eating out, food at home and all items (start year = 100)", "Indeks harga makan di luar, makanan di rumah dan semua item (tahun mula = 100)") }),
        t("Published DOSM indices, yearly averages. The cost of a meal out includes cooking, staff and premises as well as ingredients; the index does not separate them.", "Indeks terbitan DOSM, purata tahunan. Harga makan di luar merangkumi kos memasak, pekerja dan premis selain bahan; indeks tidak mengasingkannya.")),
      card(t("When did food prices rise?", "Bilakah harga makanan naik?"), t(`The biggest yearly rise was in ${LM.per("food.peak_year")}: ${v("food.peak_year", 1)}%, of which eating out was ${v("food.peak_year.away_points", 1)} points.`, `Kenaikan tahunan terbesar ialah pada ${LM.per("food.peak_year")}: ${v("food.peak_year", 1)}%, termasuk ${v("food.peak_year.away_points", 1)} mata daripada makan di luar.`),
        LM.line([ser("an_food_by_year", "year", "away_points", t("Eating out", "Makan di luar"), 0), ser("an_food_by_year", "year", "home_points", t("Food at home and drinks", "Makanan di rumah dan minuman"), 1)], { xKind: "y", ref: 0, unit: "%", fmt: (x) => n(x, 1), title: t("Yearly rise in food prices split into eating out and food at home, December to December (percentage points)", "Kenaikan tahunan harga makanan dipecah kepada makan di luar dan makanan di rumah, Disember ke Disember (mata peratus)") }), est),
      card(t("What is pushing food prices up now?", "Apa yang menaikkan harga makanan sekarang?"), t(`Food prices rose ${v("food.latest.change", 1)}% over the latest 12 months; eating out was ${v("food.latest.away_share", 0)}% of that.`, `Harga makanan naik ${v("food.latest.change", 1)}% dalam 12 bulan terkini; makan di luar membentuk ${v("food.latest.away_share", 0)}% daripadanya.`),
        bars("latest"), est),
      card(t("Which foods rose most?", "Makanan mana yang paling naik?"), t(`Apart from eating out. The smallest rise was ${item("food.item.lowest").toLowerCase()}, ${v("food.item.lowest", 1)}%.`, `Tidak termasuk makan di luar. Kenaikan paling kecil ialah ${item("food.item.lowest").toLowerCase()}, ${v("food.item.lowest", 1)}%.`),
        LM.bars(ranked.slice(0, 10).map((r) => ({ label: nm(r), value: r.change_pct })), { unit: "%", fmt: f1, title: t(`Largest price rises by type of food bought for home, ${yrs}`, `Kenaikan harga terbesar mengikut jenis makanan untuk di rumah, ${yrs}`) }),
        t("Published DOSM indices, yearly averages. A large rise in a small item adds little to the total; the first chart shows what counts.", "Indeks terbitan DOSM, purata tahunan. Kenaikan besar bagi barang yang kecil bahagian perbelanjaannya hanya menambah sedikit kepada jumlah; lihat carta pertama untuk penyumbang utama.")),
      card(t("Prices of every type of food", "Harga setiap jenis makanan"), t(`${items.length} types. Fastest over the latest 12 months: ${item("food.item.latest_highest").toLowerCase()}, ${v("food.item.latest_highest", 1)}%.`, `${items.length} jenis. Paling pantas dalam 12 bulan terkini: ${item("food.item.latest_highest").toLowerCase()}, ${v("food.item.latest_highest", 1)}%.`),
        LM.sortTable([{ key: "label", label: t("Type of food", "Jenis makanan") }, { key: "change_pct", label: t(`Change ${yrs}, %`, `Perubahan ${yrs}, %`), fmt: f1 }, { key: "yoy_latest_pct", label: t("Latest 12 months, %", "12 bulan terkini, %"), fmt: f1 }, { key: "grp", label: t("Group", "Kumpulan") }],
          items.map((r) => ({ ...r, label: nm(r), grp: t(r.group, r.group_ms) })), { label: t("Food prices by type", "Harga makanan mengikut jenis"), sort: "change_pct", dir: -1 }),
        t("Click a column heading to sort. A dash means DOSM started that series later.", "Klik tajuk lajur untuk menyusun jadual. Tanda — bermaksud siri itu bermula lebih lewat."), true),
    ];
  }

  /** The official category name in the reader's language; DOSM publishes both. */
  const catName = (r) => t(r.name, r.name_ms);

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
    return page({ a: t(`Inflation is ${n(all.yoy_latest_pct, 1)}%,`, `Inflasi ${n(all.yoy_latest_pct, 1)}%,`), b: t(` and prices are ${v("cpi.overall.cum_change_2015", 1)}% higher over ten years`, ` dan harga ${v("cpi.overall.cum_change_2015", 1)}% lebih tinggi dalam sepuluh tahun`) },
      t("Consumer prices by category against pay. What pushed food prices up is split by type of food. Open data has no household spending weights, so no personal inflation rate is computed.", "Harga pengguna mengikut kategori berbanding gaji. Kenaikan harga makanan dipecahkan mengikut jenis makanan. Data terbuka tiada pemberat perbelanjaan isi rumah, jadi tiada kadar inflasi peribadi dikira."),
      h("div", { class: "kpis" },
        kpi(t("Inflation, latest", "Inflasi, terkini"), `${n(all.yoy_latest_pct, 1)}%`, LM.dstr(all.latest_month)),
        kpi(t("Prices, 2015-2025", "Harga, 2015-2025"), `+${v("cpi.overall.cum_change_2015", 1)}%`, t("All items", "Semua item")),
        kpi(t("Food prices, 2015-2025", "Harga makanan, 2015-2025"), `+${v("necessities.food.cum_change", 1)}%`, ""),
        kpi(t("Median wage, 2015-2025", "Gaji median, 2015-2025"), `+${v("necessities.wage.cum_change", 1)}%`, t("Nominal", "Nominal")),
        kpi(t("Core inflation", "Inflasi teras"), `${v("core.yoy_latest", 2)}%`, t(`vs ${v("cpi.overall.yoy_latest", 2)}% headline (${LM.pd("core.yoy_latest")})`, `berbanding ${v("cpi.overall.yoy_latest", 2)}% keseluruhan (${LM.pd("core.yoy_latest")})`)),
        kpi(t("Low-income prices", "Harga isi rumah berpendapatan rendah"), `${v("lowincome.cagr", 2)}${t("%/yr", "%/thn")}`, t(`vs ${v("cpi.overall.cagr_2015", 2)}%/yr for all households`, `berbanding ${v("cpi.overall.cagr_2015", 2)}%/thn untuk semua isi rumah`))),
      h("div", { class: "grid" },
        card(t("Wages against necessities", "Gaji berbanding keperluan"), t("Index, 2015 = 100. A line above the wage line means that item became more expensive relative to pay.", "Indeks, 2015 = 100. Jika garisan sesuatu item berada di atas garisan gaji, item itu naik lebih cepat daripada gaji."),
          LM.line([ser("an_wage_vs_necessities", "year", "wage_median_idx", t("Median wage", "Gaji median"), 0), ser("an_wage_vs_necessities", "year", "cpi_food_idx", t("Food", "Makanan"), 1), ser("an_wage_vs_necessities", "year", "cpi_housing_idx", t("Housing & utilities", "Perumahan & utiliti"), 3), ser("an_wage_vs_necessities", "year", "cpi_overall_idx", t("All items", "Semua item"), 5)], { xKind: "y", ref: 100, title: t("Wage and price indices", "Indeks gaji dan harga") })),
        card(t("Price change by category", "Perubahan harga mengikut kategori"), t("Cumulative change in the consumer price index since 2015, by official category.", "Perubahan kumulatif indeks harga pengguna sejak 2015 mengikut kategori rasmi."),
          LM.bars(div.map((r) => ({ label: catName(r), value: r.cum_change_pct })).sort((a, b) => b.value - a.value), { unit: "%", fmt: (x) => n(x, 1), title: t("Cumulative price change by category", "Perubahan harga kumulatif mengikut kategori") }),
          t("Cumulative change over the common window in the pipeline; categories are COICOP divisions.", "Perubahan kumulatif bagi tempoh yang ada dalam semua siri; kategori ialah bahagian COICOP."))),
      group("food", t("Food prices", "Harga makanan"), t("What pushed them up, eating out against cooking at home, and every type of food.", "Apa yang menaikkannya, makan di luar berbanding memasak di rumah, dan setiap jenis makanan."),
        ...foodPrices()),
      group("inflation", t("Inflation, low pay and other categories", "Inflasi, gaji rendah dan kategori lain"), t("Inflation without fresh food and fuel, whether the lowest pay keeps up, and what rose fastest.", "Inflasi tanpa makanan segar dan bahan api, sama ada gaji terendah dapat mengejar kenaikan harga, dan apa yang naik paling pantas."),
        card(t("Headline and core inflation", "Inflasi keseluruhan dan teras"), t(`Year-on-year change in the consumer price index, all items and core (the index DOSM publishes separately as core). Latest: headline ${v("cpi.overall.yoy_latest", 2)}%, core ${v("core.yoy_latest", 2)}% (${LM.pd("core.yoy_latest")}).`, `Perubahan tahun ke tahun indeks harga pengguna, semua item dan teras (indeks yang DOSM terbitkan berasingan sebagai teras). Terkini: keseluruhan ${v("cpi.overall.yoy_latest", 2)}%, teras ${v("core.yoy_latest", 2)}% (${LM.pd("core.yoy_latest")}).`),
          LM.line([ser("an_cpi_core_monthly", "date", "headline_yoy_pct", t("Headline", "Keseluruhan"), 0), ser("an_cpi_core_monthly", "date", "core_yoy_pct", t("Core", "Teras"), 1)], { unit: "%", ref: 0, title: t("Headline and core inflation (%)", "Inflasi keseluruhan dan teras (%)") }),
          t(`The widest gap between the two was ${v("core.headline_minus_core_max", 1)} points (${LM.pd("core.headline_minus_core_max")}). DOSM's definition of core is not reproduced here.`, `Jurang terluas antara keduanya ialah ${v("core.headline_minus_core_max", 1)} mata (${LM.pd("core.headline_minus_core_max")}). Inflasi teras mengikut takrif DOSM dan tidak dikira semula di sini.`)),
        card(t("Do the lowest-paid keep up with prices?", "Adakah gaji golongan terendah seiring dengan harga?"), t(`Formal pay growth at the bottom tenth against the low-income price index and its food component, year on year. Latest after prices: ${sgn(LM.val("p10.real_vs_lowincome_cpi.latest"), 2)}% (${LM.pd("p10.real_vs_lowincome_cpi.latest")}); months below zero: ${v("p10.negative_months_vs_lowincome_cpi", 0)}.`, `Pertumbuhan gaji formal desil terbawah berbanding indeks harga berpendapatan rendah dan komponen makanannya, tahun ke tahun. Terkini selepas inflasi: ${sgn(LM.val("p10.real_vs_lowincome_cpi.latest"), 2)}% (${LM.pd("p10.real_vs_lowincome_cpi.latest")}); bulan di bawah sifar: ${v("p10.negative_months_vs_lowincome_cpi", 0)}.`),
          LM.line([ser("an_formal_p10_vs_lowincome_prices", "date", "p10_yoy_pct", t("Pay, bottom tenth", "Gaji, desil terbawah"), 0), ser("an_formal_p10_vs_lowincome_prices", "date", "lowincome_cpi_yoy_pct", t("Low-income prices, all items", "Harga isi rumah berpendapatan rendah, semua item"), 1), ser("an_formal_p10_vs_lowincome_prices", "date", "lowincome_food_yoy_pct", t("Low-income prices, food", "Harga isi rumah berpendapatan rendah, makanan"), 2)], { unit: "%", ref: 0, title: t("Formal pay of the bottom tenth (Malaysian citizens) and low-income prices, % a year", "Gaji formal desil terbawah (warganegara) dan harga berpendapatan rendah, % setahun") }),
          t("Formal-sector pay of Malaysian citizens only (not the whole workforce), and the bottom tenth moves a lot month to month.", "Gaji warganegara dalam sektor formal sahaja (bukan seluruh tenaga kerja), dan angka desil terbawah banyak berubah dari bulan ke bulan.")),
        card(t("Fastest and slowest-rising categories", "Kategori yang naik paling pantas dan paling perlahan"), t("Price index for the two categories that rose fastest and the two that rose slowest since the start year, with all items; start year = 100.", "Indeks harga bagi dua kategori yang naik paling pantas dan dua paling perlahan sejak tahun mula, dengan semua item; tahun mula = 100."),
          LM.line([...ends.map((r, i) => ser("an_coicop_index_path", "year", `idx_${r.division}`, catName(r), i)), ser("an_coicop_index_path", "year", "idx_overall", t("All items", "Semua item"), 5)], { xKind: "y", ref: 100, title: t("Fastest and slowest-rising price categories (start year = 100)", "Kategori yang harganya naik paling pantas dan paling perlahan (tahun mula = 100)") }),
          t("Category names are DOSM's official names.", "Nama kategori ialah nama rasmi DOSM."))),
      group("homes", t("Low-income, urban and rural households", "Isi rumah berpendapatan rendah, bandar dan luar bandar"), t("Whether prices rise faster for some homes than for others.", "Adakah harga naik lebih pantas bagi sesetengah isi rumah?"),
        card(t("Low-income households versus all households", "Isi rumah berpendapatan rendah berbanding semua isi rumah"), t(`Yearly price growth in DOSM's low-income index minus the all-households index, by category (percentage points). Overall: ${v("lowincome.cagr", 2)}% against ${v("cpi.overall.cagr_2015", 2)}% a year. Positive means prices rose faster for low-income households.`, `Pertumbuhan harga tahunan dalam indeks berpendapatan rendah DOSM tolak indeks semua isi rumah, mengikut kategori (mata peratus). Keseluruhan: ${v("lowincome.cagr", 2)}% berbanding ${v("cpi.overall.cagr_2015", 2)}% setahun. Positif bermaksud harga naik lebih pantas bagi isi rumah berpendapatan rendah.`),
          LM.bars([...gapRows].sort((a, b) => b.cagr_gap_pp - a.cagr_gap_pp).map((r) => ({ label: catName(r), value: r.cagr_gap_pp })), { fmt: (x) => n(x, 2), title: t("Low-income minus all-households price growth by category (points a year)", "Pertumbuhan harga berpendapatan rendah tolak semua isi rumah mengikut kategori (mata setahun)") }),
          t("The two indices use DOSM's own definition of low-income households and the same categories; their spending weights are not published, so the overall gap cannot be traced to categories.", "Kedua-dua indeks menggunakan takrif isi rumah berpendapatan rendah DOSM sendiri dan kategori yang sama; pemberat perbelanjaannya tidak diterbitkan, jadi punca jurang keseluruhan tidak dapat dipecahkan mengikut kategori.")),
        card(t("Urban versus rural prices", "Harga bandar berbanding luar bandar"), t(`Yearly price growth in rural minus urban areas, by category (percentage points). Overall: urban ${v("strata.urban.cagr", 2)}%, rural ${v("strata.rural.cagr", 2)}% a year. Price levels are not compared, only growth.`, `Pertumbuhan harga tahunan luar bandar tolak bandar, mengikut kategori (mata peratus). Keseluruhan: bandar ${v("strata.urban.cagr", 2)}%, luar bandar ${v("strata.rural.cagr", 2)}% setahun. Paras harga tidak dibandingkan, hanya pertumbuhan.`),
          LM.bars([...urbanRows].sort((a, b) => b.rural_minus_urban_cagr_pp - a.rural_minus_urban_cagr_pp).map((r) => ({ label: catName(r), value: r.rural_minus_urban_cagr_pp })), { fmt: (x) => n(x, 2), title: t("Rural minus urban price growth by category (points a year)", "Pertumbuhan harga luar bandar tolak bandar mengikut kategori (mata setahun)") }))),
      group("places", t("States and full tables", "Negeri dan jadual penuh"), t("Price growth in every state, and every category in one table.", "Pertumbuhan harga di setiap negeri, dan semua kategori dalam satu jadual."),
        (() => {
          const sd = LM.rows("an_state_division_cagr").filter((r) => r.division !== "overall"), sts = [...new Set(sd.map((r) => r.state))].sort(), ds = [...new Map(sd.map((r) => [r.division, catName(r)])).entries()].sort((a, b) => a[0].localeCompare(b[0]));
          const M = sts.map((s) => ds.map(([d]) => { const r = sd.find((x) => x.state === s && x.division === d); return r ? r.cagr_pct : null; }));
          return card(t("Where prices rose fastest", "Di mana harga naik paling pantas"), t("Average yearly price growth by state and category; darker is faster.", "Purata pertumbuhan harga tahunan mengikut negeri dan kategori; lebih gelap bermaksud lebih pantas."),
            LM.heat(sts.map((s) => s.replace("W.P. ", "")), ds.map(([d, nm2]) => d + " " + nm2.split(/[ ,&]/)[0]), M, { fmt: (x) => n(x, 1), unit: "%", cellH: 26, title: t("Yearly price growth by state and category", "Pertumbuhan harga tahunan mengikut negeri dan kategori") }),
            t("Category numbers are the official COICOP divisions; names are shortened to their first word.", "Nombor kategori ialah bahagian COICOP rasmi; nama dipendekkan kepada perkataan pertama."), true);
        })(),
        card(t("Price growth by state and category", "Pertumbuhan harga mengikut negeri dan kategori"), t(`Average yearly price growth over ${LM.per("state.cpi.overall.spread_pp").replace("..", "-")}, for ${statePivot.length} states and territories. Each state's index has its own base year, so only growth, not the level, is comparable. The spread between states for all items is ${v("state.cpi.overall.spread_pp", 2)} points.`, `Purata pertumbuhan harga tahunan sepanjang ${LM.per("state.cpi.overall.spread_pp").replace("..", "-")}, bagi ${statePivot.length} negeri dan wilayah. Indeks setiap negeri mempunyai tahun asasnya sendiri, jadi hanya pertumbuhan, bukan paras, boleh dibandingkan. Sebaran antara negeri untuk semua item ialah ${v("state.cpi.overall.spread_pp", 2)} mata.`), LM.sortTable([
          { key: "state", label: t("State", "Negeri") }, { key: "overall", label: t("All items %/yr", "Semua item %/thn"), fmt: f(2) }, { key: "d01", label: t("Food %/yr", "Makanan %/thn"), fmt: f(2) }, { key: "d04", label: t("Housing %/yr", "Perumahan %/thn"), fmt: f(2) },
          { key: "d07", label: t("Transport %/yr", "Pengangkutan %/thn"), fmt: f(2) }, { key: "d06", label: t("Health %/yr", "Kesihatan %/thn"), fmt: f(2) }, { key: "d10", label: t("Education %/yr", "Pendidikan %/thn"), fmt: f(2) }], statePivot, { label: t("State price growth", "Pertumbuhan harga negeri"), sort: "overall", dir: -1 }),
          t("Click a column heading to sort. Categories are COICOP divisions: food 01, housing 04, health 06, transport 07, education 10.", "Klik tajuk lajur untuk menyusun jadual. Kategori ialah bahagian COICOP: makanan 01, perumahan 04, kesihatan 06, pengangkutan 07, pendidikan 10."), true),
        card(t("All categories", "Semua kategori"), t("Price growth, change and volatility for every category, with the inflation DOSM published for selected years.", "Pertumbuhan harga, perubahan dan turun naik untuk setiap kategori, dengan inflasi yang DOSM terbitkan bagi tahun terpilih."), LM.sortTable([
          { key: "name", label: t("Category", "Kategori") }, { key: "cagr_pct", label: t("Growth %/yr", "Pertumbuhan %/thn"), fmt: f(2) }, { key: "cum_change_pct", label: t("Cumulative %", "Kumulatif %"), fmt: f(1) }, { key: "yoy_latest_pct", label: t("Latest year-on-year %", "Tahun ke tahun terkini %"), fmt: f(2) },
          { key: "relative_price_vs_overall", label: t("Price vs all items", "Harga berbanding semua item"), fmt: f(2) }, { key: "volatility_sd_yoy_pp", label: t("Volatility, points", "Turun naik, mata"), fmt: f(2) },
          { key: "published_inflation_2020_pct", label: t("Published 2020 %", "Diterbitkan 2020 %"), fmt: f(1) }, { key: "published_inflation_2022_pct", label: t("Published 2022 %", "Diterbitkan 2022 %"), fmt: f(1) }], LM.rows("an_coicop_inflation").map((r) => ({ ...r, name: catName(r) })), { label: t("All price categories", "Semua kategori harga"), sort: "cagr_pct", dir: -1 }),
          t("Price vs all items is the category index divided by the all-items index; above 1 means it became dearer than average. Volatility is the standard deviation of year-on-year changes.", "Harga berbanding semua item ialah indeks kategori dibahagi indeks semua item; di atas 1 bermaksud ia menjadi lebih mahal daripada purata. Turun naik ialah sisihan piawai perubahan tahun ke tahun."), true)),);
  }

  // ------------------------------------------------------------------ states
  function states() {
    const rows = LM.rows("an_state_latest"), f = (d) => (x) => (x == null ? "—" : n(x, d)), short = (s) => s.replace("W.P. ", "");
    const by = (key, dir = 1) => [...rows].filter((r) => r[key] != null).sort((a, b) => dir * (b[key] - a[key]))[0];
    const why = LM.rows("an_why_unemployment_states"), rAll = LM.val("state.corr.pay_vs_output"), rCut = LM.val("state.corr.pay_vs_output.without_one"), odd = short(LM.raw("state.corr.pay_vs_output.without_one").label);
    // The answer comes from every state; the two states named after it are only an example: nearly equal pay, output furthest apart.
    const size = Math.abs(rCut), word = size >= 0.7 ? t("strong", "kuat") : size >= 0.4 ? t("moderate", "sederhana") : size >= 0.2 ? t("weak", "lemah") : t("very weak or absent", "sangat lemah atau tiada");
    const payLink = Math.abs(rAll) - size >= 0.2 || rAll * rCut < 0
      ? t(`Not necessarily: without ${odd}, which stands far apart, the link among the other states is ${word}`, `Tidak semestinya: tanpa ${odd} yang jauh berbeza, kaitan antara negeri lain ${word}`)
      : rAll >= 0.4 ? t("In general, yes, though not in every state", "Secara umumnya ya, tetapi bukan di semua negeri") : t("Not necessarily: the link between the two is weak", "Tidak semestinya: kaitan antara kedua-duanya lemah");
    const paid = rows.filter((r) => r.survey_wage_median && r.output_per_worker_rm), pair = paid.flatMap((x) => paid.map((y) => ({ x, y, times: x.output_per_worker_rm / y.output_per_worker_rm })))
      .filter((p) => Math.abs(p.x.survey_wage_median / p.y.survey_wage_median - 1) <= 0.01).sort((p, q) => q.times - p.times)[0];
    const example = pair && pair.times >= 1.5 ? t(`; for example, median pay in ${short(pair.x.state)} and ${short(pair.y.state)} is about the same (RM ${n(pair.x.survey_wage_median, 0)}), yet output per worker in ${short(pair.x.state)} is ${n(pair.times, 1)} times as high.`, `; contohnya, gaji median di ${short(pair.x.state)} dan ${short(pair.y.state)} hampir sama (RM ${n(pair.x.survey_wage_median, 0)}), tetapi hasil setiap pekerja di ${short(pair.x.state)} ialah ${n(pair.times, 1)} kali ganda ${short(pair.y.state)}.`) : ".";
    const hiU = by("u_rate"), loU = by("u_rate", -1), hiW = by("survey_wage_median"), hiG = by("state_real_median_cagr_robust_pct"), when = LM.dstr(rows[0].date, "q");
    return page({ a: t(`${short(hiU.state)} has the highest unemployment, ${n(hiU.u_rate, 1)}%,`, `${short(hiU.state)} mempunyai pengangguran tertinggi, ${n(hiU.u_rate, 1)}%,`), b: t(` and ${short(loU.state)} the lowest, ${n(loU.u_rate, 1)}%`, ` dan ${short(loU.state)} terendah, ${n(loU.u_rate, 1)}%`) },
      t("Latest quarter by state. Each state's price index starts at 2010 = 100, so only growth, not levels, is comparable between states.", "Suku tahun terkini mengikut negeri. Indeks harga setiap negeri bermula pada 2010 = 100, jadi hanya pertumbuhan, bukan paras, boleh dibandingkan."),
      h("div", { class: "kpis" },
        kpi(t("Highest unemployment", "Pengangguran tertinggi"), `${n(hiU.u_rate, 1)}%`, `${short(hiU.state)}, ${when}`),
        kpi(t("Lowest unemployment", "Pengangguran terendah"), `${n(loU.u_rate, 1)}%`, `${short(loU.state)}, ${when}`),
        kpi(t("Highest median wage", "Gaji median tertinggi"), `RM ${n(hiW.survey_wage_median, 0)}`, short(hiW.state)),
        kpi(t("Fastest real wage growth", "Pertumbuhan gaji benar terpantas"), `${n(hiG.state_real_median_cagr_robust_pct, 1)}${t("%/yr", "%/thn")}`, short(hiG.state))),
      h("div", { class: "grid" },
        card(t("Unemployment rate by state", "Kadar pengangguran mengikut negeri"), t(`Each square is a state or territory, placed roughly where it lies (${when}).`, `Setiap petak ialah negeri atau wilayah, diletakkan menghampiri kedudukannya (${when}).`),
          LM.tilemap(rows.map((r) => ({ state: r.state, value: r.u_rate })), { unit: "%", periods: statePeriods("lfs_qtr_state", "u_rate", "q"), valueLabel: t("Unemployment rate", "Kadar pengangguran"), title: t("Unemployment rate by state, tile map", "Kadar pengangguran mengikut negeri, peta petak") }),
          t("Schematic tile map: not to scale and not a boundary map.", "Peta petak ini hanya gambaran: ia tidak mengikut skala atau sempadan sebenar.")),
        card(t("Unemployment, 2019 and now", "Pengangguran, 2019 dan kini"), t("Change in the unemployment rate since 2019.", "Perubahan kadar pengangguran sejak 2019."),
          LM.dumbbell([...rows].sort((a, b) => b.u_rate - a.u_rate).map((r) => ({ label: short(r.state), a: r.u_rate_2019, b: r.u_rate })), { aLabel: "2019", bLabel: when, unit: "%", title: t("Unemployment rate by state, 2019 and latest", "Kadar pengangguran mengikut negeri, 2019 dan terkini") })),
        card(t("Which states moved the national rate?", "Negeri mana mengubah kadar negara?"), t(`Unemployment went from ${v("why.unemployment.start", 2)}% (${LM.dstr(why[0].date_start, "q")}) to ${v("why.unemployment.end", 2)}% (${LM.dstr(why[0].date_end, "q")}); ${short(LM.raw("why.unemployment.top_state").label)} accounts for ${n(Math.abs(LM.val("why.unemployment.top_state")), 2)} of the ${n(Math.abs(LM.val("why.unemployment.change")), 2)}-point ${LM.val("why.unemployment.change") < 0 ? "fall" : "rise"}.`, `Pengangguran berubah daripada ${v("why.unemployment.start", 2)}% (${LM.dstr(why[0].date_start, "q")}) kepada ${v("why.unemployment.end", 2)}% (${LM.dstr(why[0].date_end, "q")}); ${short(LM.raw("why.unemployment.top_state").label)} menyumbang ${n(Math.abs(LM.val("why.unemployment.top_state")), 2)} daripada ${LM.val("why.unemployment.change") < 0 ? "penurunan" : "kenaikan"} ${n(Math.abs(LM.val("why.unemployment.change")), 2)} mata.`),
          LM.bars(why.map((r) => ({ label: short(r.state), value: r.total_pp })), { fmt: (x) => n(x, 2), unit: t(" points", " mata"), parts: { total: LM.val("why.unemployment.change") }, title: t("Contribution of each state to the change in the national unemployment rate", "Sumbangan setiap negeri kepada perubahan kadar pengangguran negara") }),
          t("A state counts for more when its own rate moved, when it is large, or when its share of the labour force changed. The population base appears to change in 2024, which shifts those shares. This shows where the change sits, not what caused it.", "Sumbangan negeri lebih besar apabila kadarnya sendiri berubah, apabila negeri itu besar, atau apabila bahagian tenaga buruhnya berubah. Asas penduduk kelihatan bertukar pada 2024, yang mengubah bahagian itu. Ini menunjukkan di mana perubahan berlaku, bukan sebabnya.")),
        card(t("Do states that produce more pay more?", "Adakah negeri yang menghasilkan lebih bergaji lebih tinggi?"), payLink + example,
          LM.scatter(rows.map((r) => ({ x: r.output_per_worker_rm / 1000, y: r.survey_wage_median, label: short(r.state) })), { xLabel: t("Output per worker (productivity), RM thousand a year", "Hasil setiap pekerja (produktiviti), RM ribu setahun"), yLabel: t("Median monthly pay, RM", "Gaji bulanan median, RM"), fmtX: (x) => n(x, 0), fmtY: (x) => n(x, 0), trend: true, labelN: rows.length, period: LM.per("state.productivity.highest"),
            read: (p) => t(`${p.label}: output RM ${n(p.x, 0)} thousand, pay RM ${n(p.y, 0)}`, `${p.label}: hasil RM ${n(p.x, 0)} ribu, gaji RM ${n(p.y, 0)}`),
            title: t("Output per worker (productivity) against median monthly pay of Malaysian citizens, by state", "Hasil setiap pekerja (produktiviti) berbanding gaji bulanan median warganegara, mengikut negeri") }),
          t("Output per worker is the value a state's economy produces in a year (GDP at constant base-year prices) divided by the number of people working there. It does not measure how hard people work: industries such as oil, gas and large factories produce a lot with few workers. It is an average for the whole economy, while pay is the median of employees who are Malaysian citizens, so the two are not parts of one total. Both are for the same year. A link between them would not show that one causes the other.", "Hasil setiap pekerja ialah nilai yang dihasilkan ekonomi negeri dalam setahun (KDNK pada harga malar tahun asas) dibahagi dengan bilangan orang yang bekerja di situ. Ia tidak mengukur kerajinan pekerja: industri seperti minyak, gas dan kilang besar menghasilkan nilai tinggi dengan pekerja yang sedikit. Ia purata bagi seluruh ekonomi, manakala gaji ialah median pekerja bergaji warganegara, jadi kedua-duanya bukan sebahagian daripada satu jumlah. Kedua-duanya bagi tahun yang sama. Kaitan antara keduanya tidak membuktikan satu menyebabkan yang lain.")),
        card(t("Real wage growth, 2015-2025", "Pertumbuhan gaji benar, 2015-2025"), t("Annual growth in the CPI-deflated median wage.", "Pertumbuhan tahunan gaji median dilaraskan dengan IHP."),
          LM.bars([...rows].filter((r) => r.state_real_median_cagr_robust_pct != null).sort((a, b) => b.state_real_median_cagr_robust_pct - a.state_real_median_cagr_robust_pct).map((r) => ({ label: short(r.state), value: r.state_real_median_cagr_robust_pct })), { unit: t("%/yr", "%/thn"), title: t("Real wage growth by state", "Pertumbuhan gaji benar mengikut negeri") }),
          t("State medians are rounded survey figures, so the two ends are averaged over three years.", "Median negeri ialah angka survei yang dibundarkan, jadi angka awal dan akhir menggunakan purata tiga tahun.")),
        card(t("State table", "Jadual negeri"), "", LM.sortTable([
          { key: "state", label: t("State", "Negeri") }, { key: "u_rate", label: t("Unemployment %", "Pengangguran %"), fmt: f(1) }, { key: "p_rate", label: t("Participation %", "Penyertaan %"), fmt: f(1) },
          { key: "survey_wage_median", label: t("Median wage RM", "Gaji median RM"), fmt: f(0) }, { key: "output_per_worker_rm", label: t("Output / worker RM", "Produktiviti / pekerja RM"), fmt: f(0) },
          { key: "state_real_median_cagr_robust_pct", label: t("Real wage growth %/yr", "Pertumbuhan gaji benar %/thn"), fmt: f(1) }], rows, { label: t("State table", "Jadual negeri") }), t("Click a column heading to sort.", "Klik tajuk lajur untuk menyusun jadual."), true),
        groceries()));
  }
  // Price levels, not growth: the CPI cannot compare states (each starts at 100), shop prices of the same items can. Kept last so the other cards keep their numbers.
  function groceries() {
    const rows = LM.rows("an_state_groceries"), short = (s) => s.replace("W.P. ", ""), rm = (key) => `RM ${n(LM.val(key), 0)}`, at = (key) => short(LM.raw(key).label);
    const when = LM.dstr(rows[0].date, "m"), year = LM.per("groceries.pay_spread"), items = n(LM.val("groceries.items"), 0), A = t("Groceries", "Barang runcit"), B = t("Pay", "Gaji");
    const pct = (x) => sgn(x, 1) + "%", one = (i) => `${i.label} (${A} ${pct(i.a)}, ${B} ${pct(i.b)})`;
    const title = t(`Cost of the same groceries (${when}) and median monthly pay of Malaysian citizens (${year}), by state, compared with the middle state`, `Kos barang runcit yang sama (${when}) dan gaji bulanan median warganegara (${year}) mengikut negeri, berbanding negeri di tengah`);
    const say = (shown) => { const by = [...shown].sort((a, b) => b.b - a.b), hi = by[0], lo = by[by.length - 1]; return hi === lo ? `${one(hi)}.` : t(`highest pay in ${one(hi)}; lowest in ${one(lo)}.`, `gaji tertinggi di ${one(hi)}; terendah di ${one(lo)}.`); };
    const el = card(t("Do groceries cost less where pay is low?", "Adakah barang runcit lebih murah di negeri bergaji rendah?"),
      t(`Hardly: the same ${items} groceries differ by at most ${v("groceries.cost_spread", 0)}% between states, while median pay differs by up to ${v("groceries.pay_spread", 0)}%.`, `Tidak banyak bezanya: harga ${items} barang runcit yang sama berbeza paling banyak ${v("groceries.cost_spread", 0)}% antara negeri, tetapi gaji median berbeza hingga ${v("groceries.pay_spread", 0)}%.`)
      + " " + t(`The groceries cost ${rm("groceries.cost_low")} in ${at("groceries.cost_low")} and ${rm("groceries.cost_high")} in ${at("groceries.cost_high")}. Median pay runs from ${rm("groceries.pay_low")} in ${at("groceries.pay_low")} to ${rm("groceries.pay_high")} in ${at("groceries.pay_high")}. Zero on the chart is the middle of all the states.`, `Barang itu berharga ${rm("groceries.cost_low")} di ${at("groceries.cost_low")} dan ${rm("groceries.cost_high")} di ${at("groceries.cost_high")}. Gaji median pula antara ${rm("groceries.pay_low")} di ${at("groceries.pay_low")} dengan ${rm("groceries.pay_high")} di ${at("groceries.pay_high")}. Sifar pada carta ialah nilai tengah semua negeri.`),
      LM.dumbbell(rows.map((r) => ({ label: short(r.state), a: r.basket_vs_middle_pct, b: r.pay_vs_middle_pct })), { aLabel: A, bLabel: B, fmt: (x) => sgn(x, 1), unit: "%", say, title }),
      t(`Groceries only: rent, transport and eating out are not included and may differ more. The basket is one each of ${items} common items, such as chicken, onions and sugar, at the middle shop price; it is this site's choice, not a family's real shopping. No rice, because no single rice product is reported widely enough in every state. Counting all ${n(LM.val("groceries.items_all"), 0)} widely sold items equally gives a gap of ${v("groceries.level_spread", 0)}%. Prices: PriceCatcher, Ministry of Domestic Trade and Cost of Living (KPDN). Pay: DOSM survey, Malaysian citizens. The Malaysia Affordability Atlas, an independent project, reached a similar result with household income.`,
        `Barang runcit sahaja: sewa, pengangkutan dan makan di luar tidak termasuk dan mungkin lebih berbeza. Bakul ini mengandungi satu unit setiap satu daripada ${items} barang biasa, seperti ayam, bawang dan gula, pada harga kedai di tengah; ia pilihan laman ini, bukan belanja sebenar sesebuah keluarga. Beras tiada kerana tiada satu produk beras yang dilaporkan secara meluas di semua negeri. Jika semua ${n(LM.val("groceries.items_all"), 0)} barang yang dijual meluas dikira sama rata, bezanya ${v("groceries.level_spread", 0)}%. Harga: PriceCatcher, Kementerian Perdagangan Dalam Negeri dan Kos Sara Hidup (KPDN). Gaji: survei DOSM, warganegara. Malaysia Affordability Atlas, sebuah projek bebas, mendapat hasil yang serupa menggunakan pendapatan isi rumah.`));
    el._credit = "KPDN PriceCatcher (data.gov.my)"; // goes into the citation, the copied text and the downloaded picture
    return el;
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
    const stab = LM.rows("an_area_stability"), cutK = n(Math.min(...stab.filter((s) => s.lf_lo_k > 0).map((s) => s.lf_lo_k)), 0);
    const gs = (k) => v("geo.stability.district." + k, 2), gsp = LM.per("geo.stability.district.small_change").replace("..", t(" to ", " hingga "));
    const poor = pick(hx, (r) => r.kind === "poorest"), low = pick(hx, (r) => r.kind === "lowest_income"), rich = pick(hx, (r) => r.kind === "richest");
    const dHi = pick(gx, (r) => r.level === "district" && r.kind === "highest"), dLo = pick(gx, (r) => r.level === "district" && r.kind === "lowest");
    return page({ a: t(`Poverty reaches ${v("district.poverty.highest")}% in ${LM.raw("district.poverty.highest")?.label},`, `Kemiskinan mencecah ${v("district.poverty.highest")}% di ${LM.raw("district.poverty.highest")?.label},`), b: t(" the highest of any district", " tertinggi antara semua daerah") },
      t(`Household income and poverty for ${v("district.count", 0)} districts (${LM.per("district.count")}), with district unemployment from the labour force survey. Areas with a labour force under ${cutK} thousand are not ranked, as a cautious choice: between consecutive years (${gsp}) the unemployment rate of the smallest districts moved ${gs("small_change")} points on average against ${gs("large_change")} for the largest, a small gap, so the cut-off is a precaution rather than a proven noise limit.`,
        `Pendapatan dan kemiskinan isi rumah bagi ${v("district.count", 0)} daerah (${LM.per("district.count")}), serta pengangguran daerah daripada survei tenaga buruh. Kawasan dengan tenaga buruh di bawah ${cutK} ribu tidak diberi kedudukan: antara tahun berturutan (${gsp}) kadar pengangguran daerah terkecil berubah ${gs("small_change")} mata secara purata berbanding ${gs("large_change")} bagi yang terbesar. Jurangnya kecil, jadi had itu sekadar langkah berjaga-jaga, bukan had ralat yang terbukti.`),
      h("div", { class: "kpis" },
        kpi(t("Highest poverty rate", "Kadar kemiskinan tertinggi"), `${v("district.poverty.highest")}%`, LM.raw("district.poverty.highest")?.label),
        kpi(t("Lowest median income", "Pendapatan median terendah"), `RM ${v("district.income_median.lowest", 0)}`, LM.raw("district.income_median.lowest")?.label),
        kpi(t("Highest median income", "Pendapatan median tertinggi"), `RM ${v("district.income_median.highest", 0)}`, LM.raw("district.income_median.highest")?.label),
        kpi(t("Poverty vs unemployment", "Kemiskinan berbanding pengangguran"), `ρ = ${v("district.corr.poverty_vs_unemployment", 2)}`, t(`Rank correlation; ${CONF}% range ${v("district.corr.poverty_vs_unemployment.low", 2)} to ${v("district.corr.poverty_vs_unemployment.high", 2)}`, `Korelasi kedudukan; julat ${CONF}% ${v("district.corr.poverty_vs_unemployment.low", 2)} hingga ${v("district.corr.poverty_vs_unemployment.high", 2)}`))),
      h("p", { class: "lede" }, t(`Across districts, ${lead("district.corr.poverty_vs_unemployment", "higher", "lower")} poverty goes with ${lead("district.corr.poverty_vs_unemployment", "higher", "lower")} unemployment (ρ = ${v("district.corr.poverty_vs_unemployment", 2)}) and higher median income goes with ${lead("district.corr.income_vs_unemployment", "higher", "lower")} unemployment (ρ = ${v("district.corr.income_vs_unemployment", 2)}). These are rank correlations (Spearman): an association between areas, not proof that one causes the other.`,
        `Merentas daerah, kemiskinan yang ${lead("district.corr.poverty_vs_unemployment", "lebih tinggi", "lebih rendah")} berkait dengan pengangguran yang ${lead("district.corr.poverty_vs_unemployment", "lebih tinggi", "lebih rendah")} (ρ = ${v("district.corr.poverty_vs_unemployment", 2)}) dan pendapatan median yang lebih tinggi berkait dengan pengangguran yang ${lead("district.corr.income_vs_unemployment", "lebih tinggi", "lebih rendah")} (ρ = ${v("district.corr.income_vs_unemployment", 2)}). Ini korelasi kedudukan (Spearman): perkaitan antara kawasan, bukan bukti satu menyebabkan yang lain.`)),
      h("div", { class: "grid" },
        card(t("Poverty and unemployment", "Kemiskinan dan pengangguran"), t("Each dot is one district.", "Setiap titik ialah satu daerah."),
          LM.scatter(hh.filter((r) => r.poverty_pct != null && r.u_rate != null).map((r) => ({ x: r.poverty_pct, y: r.u_rate, label: r.district, group: r.state })), { xLabel: t("Poverty rate, %", "Kadar kemiskinan, %"), yLabel: t("Unemployment rate, %", "Kadar pengangguran, %"), fmtX: (x) => n(x, 1), fmtY: (x) => n(x, 1), trend: true, labelN: 4, title: t("Poverty against unemployment, by district", "Kemiskinan berbanding pengangguran, mengikut daerah") }),
          t("Two different surveys, so the link is loose. Correlation, not cause.", "Angka ini daripada dua survei berbeza, jadi kaitannya longgar. Korelasi, bukan sebab."))),
      group("income", t("Income and poverty now", "Pendapatan dan kemiskinan sekarang"), t("Which districts have the most poverty, and the lowest and highest household income.", "Daerah dengan kemiskinan tertinggi, serta pendapatan isi rumah terendah dan tertinggi."),
        card(t("Income and poverty", "Pendapatan dan kemiskinan"), t("Each dot is one district.", "Setiap titik ialah satu daerah."),
          LM.scatter(hh.filter((r) => r.poverty_pct != null && r.income_median != null).map((r) => ({ x: r.income_median, y: r.poverty_pct, label: r.district, group: r.state })), { xLabel: t("Median household income, RM", "Pendapatan median isi rumah, RM"), yLabel: t("Poverty rate, %", "Kadar kemiskinan, %"), fmtX: (x) => n(x, 0), fmtY: (x) => n(x, 1), trend: true, labelN: 4, title: t("Income against poverty, by district", "Pendapatan berbanding kemiskinan, mengikut daerah") })),
        card(t("Highest poverty rate", "Kadar kemiskinan tertinggi"), t(`The ${nRank(poor)} districts with the highest share of households in poverty.`, `${nRank(poor)} daerah dengan bahagian isi rumah miskin tertinggi.`), bars(poor, "district", "poverty_pct", "%", t("Highest poverty rate by district", "Kadar kemiskinan tertinggi mengikut daerah"))),
        card(t("Lowest median household income", "Pendapatan median isi rumah terendah"), t("Monthly household income, not individual pay.", "Pendapatan bulanan isi rumah, bukan gaji individu."), bars(low, "district", "income_median", "", t("Lowest median household income by district (RM)", "Pendapatan median isi rumah terendah mengikut daerah (RM)"), (x) => n(x, 0))),
        card(t("Highest median household income", "Pendapatan median isi rumah tertinggi"), t("Monthly household income, not individual pay.", "Pendapatan bulanan isi rumah, bukan gaji individu."), bars(rich, "district", "income_median", "", t("Highest median household income by district (RM)", "Pendapatan median isi rumah tertinggi mengikut daerah (RM)"), (x) => n(x, 0)))),
      group("change", t("How income and poverty changed", "Bagaimana pendapatan dan kemiskinan berubah"), t("Where household income rose and fell most, with every district in one table.", "Di mana pendapatan isi rumah paling naik dan paling turun, dengan semua daerah dalam satu jadual."),
        ...incomeTrend("district")),
      group("unemployment", t("Unemployment and the full district table", "Pengangguran dan jadual penuh daerah"), t("The highest and lowest rates, then every district side by side.", "Kadar tertinggi dan terendah, kemudian semua daerah dalam satu jadual."),
        card(t("Highest unemployment, districts", "Pengangguran tertinggi, daerah"), t(`Districts with the highest unemployment rate (${LM.per("geo.district.u_rate_highest")}); only districts with a labour force of at least ${cutK} thousand are ranked (see the note at the bottom).`, `Daerah dengan kadar pengangguran tertinggi (${LM.per("geo.district.u_rate_highest")}); hanya daerah dengan tenaga buruh sekurang-kurangnya ${cutK} ribu diberi kedudukan (lihat nota di bahagian bawah).`), bars(dHi, "area", "u_rate", "%", t("Highest unemployment by district", "Pengangguran tertinggi mengikut daerah"))),
        card(t("Lowest unemployment, districts", "Pengangguran terendah, daerah"), "", bars(dLo, "area", "u_rate", "%", t("Lowest unemployment by district", "Pengangguran terendah mengikut daerah"))),
        card(t("District table", "Jadual daerah"), t(`All ${hh.length} districts. A dash means the value is not published or the district is below the labour-force cut-off.`, `Semua ${hh.length} daerah. Tanda — bermaksud nilai tidak diterbitkan atau tenaga buruh daerah itu di bawah had.`), LM.sortTable([
          { key: "district", label: t("District", "Daerah") }, { key: "state", label: t("State", "Negeri") }, { key: "income_median", label: t("Median income RM", "Pendapatan median RM"), fmt: f(0) },
          { key: "expenditure_mean", label: t("Mean spending RM", "Perbelanjaan purata RM"), fmt: f(0) }, { key: "gini", label: t("Gini", "Gini"), fmt: f(2) }, { key: "poverty_pct", label: t("Poverty %", "Kemiskinan %"), fmt: f(1) },
          { key: "u_rate", label: t("Unemployment %", "Pengangguran %"), fmt: f(1) }, { key: "lf_k", label: t("Labour force, thousands", "Tenaga buruh, ribu"), fmt: f(1) }], hh, { label: t("District table", "Jadual daerah"), sort: "poverty_pct", dir: -1 }),
          t("Click a column heading to sort. Income and poverty come from the household income survey; unemployment and labour force from the labour force survey, so the two surveys use different samples.", "Klik tajuk lajur untuk menyusun jadual. Pendapatan dan kemiskinan daripada survei pendapatan isi rumah; pengangguran dan tenaga buruh daripada survei tenaga buruh, jadi sampelnya berbeza."), true)),
      cav("A40"), cav("A38"), cav("A11"), cav("A36"));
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
    const topName = LM.raw("prod.sector.highest_level")?.label, topKey = Object.keys(SECTORS).find((k) => SECTORS[k][0] === topName), topSector = topKey ? sec(topKey) : topName;
    const split = LM.rows("an_why_state_output").map((r) => ({ ...r, name: r.state.replace("W.P. ", "") })).sort((a, b) => a.gap_pct - b.gap_pct), low = split[0];
    const stateGap = st.map((r) => ({ ...r, gap: r.gdp_minus_employed_pp }));
    return page({ a: t(`Output per worker is RM ${v("prod.output_per_worker.end", 0)},`, `Produktiviti setiap pekerja RM ${v("prod.output_per_worker.end", 0)},`), b: t(` growing ${v("prod.output_per_worker.cagr")}% a year`, ` tumbuh ${v("prod.output_per_worker.cagr")}% setahun`) },
      t(`Output per worker, by sector. Output means real value added (volume, base-year prices), so it is not comparable with pay in current ringgit. Over ${span} output per worker grew ${v("prod.output_per_worker.cagr")}% a year, and ${v("prod.shiftshare.within_pct", 0)}% of the gain came from sectors getting more productive, not from workers moving to higher-output sectors.`,
        `Produktiviti setiap pekerja mengikut sektor. Produktiviti di sini ialah nilai tambah benar (isi padu, harga tahun asas) bagi setiap pekerja, jadi tidak setanding dengan gaji dalam ringgit semasa. Sepanjang ${span} produktiviti setiap pekerja tumbuh ${v("prod.output_per_worker.cagr")}% setahun, dan ${v("prod.shiftshare.within_pct", 0)}% daripada kenaikan datang daripada sektor yang menjadi lebih produktif, bukan daripada pekerja yang berpindah ke sektor yang lebih produktif.`),
      h("div", { class: "kpis" },
        kpi(t("Output per worker", "Produktiviti setiap pekerja"), `RM ${v("prod.output_per_worker.end", 0)}`, LM.per("prod.output_per_worker.end")),
        kpi(t("Growth per year", "Pertumbuhan setahun"), `${v("prod.output_per_worker.cagr")}${t("%/yr", "%/thn")}`, span),
        kpi(t("Gain from within sectors", "Kenaikan dalam sektor"), `${v("prod.shiftshare.within_pct", 0)}%`, t(`${v("prod.shiftshare.between_pct", 0)}% from workers moving between sectors`, `${v("prod.shiftshare.between_pct", 0)}% daripada pekerja yang berpindah antara sektor`)),
        kpi(t("Latest quarter", "Suku tahun terkini"), `${sgn(LM.val("prod.qtr.output_per_worker_yoy"))}%`, t(`output per worker vs a year earlier (${LM.pd("prod.qtr.output_per_worker_yoy", "q")})`, `produktiviti setiap pekerja berbanding setahun lalu (${LM.pd("prod.qtr.output_per_worker_yoy", "q")})`))),
      h("div", { class: "grid" },
        card(t("Output per worker by sector", "Produktiviti setiap pekerja mengikut sektor"), t("Each line is indexed to its own starting year (= 100), so growth can be compared even though the levels differ widely.", "Setiap garisan diindeks kepada tahun mulanya sendiri (= 100), jadi pertumbuhan boleh dibandingkan walaupun parasnya jauh berbeza."),
          LM.line(lines, { xKind: "y", ref: 100, title: t("Output per worker by sector, start year = 100", "Produktiviti setiap pekerja mengikut sektor, tahun mula = 100") }),
          t("Annual series. Index values show growth since the start year, not which sector is more productive.", "Siri tahunan. Nilai indeks menunjukkan pertumbuhan sejak tahun mula, bukan sektor mana lebih produktif."))),
      group("gains", t("Where the growth came from", "Dari mana datangnya pertumbuhan"), t("Output per worker in each sector, gains inside sectors, and gains from people changing sector.", "Produktiviti dalam setiap sektor, kenaikan dalam sektor, dan kenaikan apabila pekerja bertukar sektor."),
        card(t("Level of output per worker", "Paras produktiviti setiap pekerja"), t(`${topSector} has few workers and very high output per worker, which squeezes the other bars; the values are in the data table.`, `${topSector} mempunyai sedikit pekerja dan produktiviti setiap pekerja sangat tinggi, jadi bar lain kelihatan sangat pendek; lihat nilainya dalam jadual data.`),
          LM.bars([...ss].sort((a, b) => b.output_per_worker_end - a.output_per_worker_end).map((r) => ({ label: r.name, value: r.output_per_worker_end })), { fmt: rm0, unit: "", title: t("Output per worker by sector (RM)", "Produktiviti setiap pekerja mengikut sektor (RM)") })),
        card(t("Gain inside each sector", "Kenaikan dalam setiap sektor"), t("How much each sector's own productivity change added to the economy-wide change in output per worker (RM per worker). Weighted by the sector's average share of jobs.", "Sumbangan perubahan produktiviti dalam setiap sektor kepada produktiviti seluruh ekonomi (RM setiap pekerja), dengan pemberat purata bahagian pekerjaan sektor itu."),
          LM.bars([...ss].sort((a, b) => b.within_contrib_rm - a.within_contrib_rm).map((r) => ({ label: r.name, value: r.within_contrib_rm })), { fmt: rm0, title: t("Contribution from within each sector (RM per worker)", "Sumbangan dalam setiap sektor (RM setiap pekerja)") })),
        card(t("Gain from moving between sectors", "Kenaikan daripada perpindahan antara sektor"), t("Positive: a sector with above-average output gained share of jobs, or one with below-average output lost share, which raises the economy-wide average. Negative: the reverse.", "Positif: sektor dengan output melebihi purata menambah bahagian pekerjaan, atau yang di bawah purata kehilangan bahagian, lalu menaikkan purata seluruh ekonomi. Negatif: sebaliknya."),
          LM.bars([...ss].sort((a, b) => b.between_contrib_rm - a.between_contrib_rm).map((r) => ({ label: r.name, value: r.between_contrib_rm })), { fmt: rm0, title: t("Contribution from job shifts between sectors (RM per worker)", "Sumbangan peralihan pekerjaan antara sektor (RM setiap pekerja)") }),
          t("The two contributions add up exactly to the total change (data check A01).", "Jumlah kedua-dua sumbangan sama tepat dengan perubahan keseluruhan (semakan data A01).")),
        card(t("Latest quarter, by sector", "Suku tahun terkini, mengikut sektor"), t(`Output per worker compared with the same quarter a year earlier (${LM.pd("prod.qtr.output_per_worker_yoy", "q")}). One quarter is noisy; use it for direction, not trend.`, `Produktiviti setiap pekerja berbanding suku tahun sama setahun lalu (${LM.pd("prod.qtr.output_per_worker_yoy", "q")}). Angka satu suku tahun mudah turun naik; gunakannya untuk melihat arah, bukan trend.`),
          LM.bars([...qt].sort((a, b) => b.output_per_worker_yoy_pct - a.output_per_worker_yoy_pct).map((r) => ({ label: r.name, value: r.output_per_worker_yoy_pct })), { unit: "%", title: t("Output per worker, change vs a year earlier by sector (%)", "Produktiviti setiap pekerja, perubahan berbanding setahun lalu mengikut sektor (%)") })),
        card(t("Shift-share table", "Jadual analisis peralihan sektor"), t(`Five main sectors, ${span}. Shares of jobs, output per worker at the start and end, and the two contributions. Import duties belong to no sector, so the five sectors fall slightly short of the published total (data check A02).`, `Lima sektor utama, ${span}. Bahagian pekerjaan, produktiviti setiap pekerja pada awal dan akhir, dan dua sumbangan. Duti import tidak tergolong dalam sektor, jadi lima sektor sedikit kurang daripada jumlah diterbitkan (semakan data A02).`), LM.sortTable([
          { key: "name", label: t("Sector", "Sektor") }, { key: "employment_share_start", label: t("Job share, start %", "Bahagian kerja, awal %"), fmt: f(1) }, { key: "employment_share_end", label: t("Job share, end %", "Bahagian kerja, akhir %"), fmt: f(1) },
          { key: "output_per_worker_start", label: t("Output / worker, start RM", "Produktiviti / pekerja, awal RM"), fmt: f(0) }, { key: "output_per_worker_end", label: t("Output / worker, end RM", "Produktiviti / pekerja, akhir RM"), fmt: f(0) },
          { key: "output_per_worker_cagr_pct", label: t("Growth %/yr", "Pertumbuhan %/thn"), fmt: f(2) }, { key: "within_contrib_rm", label: t("Within RM", "Dalam RM"), fmt: f(0) }, { key: "between_contrib_rm", label: t("Between RM", "Antara RM"), fmt: f(0) }], ss, { label: t("Shift-share table", "Jadual analisis peralihan sektor") }),
          t("Click a column heading to sort. Contributions use the average of the start and end values, so they sum exactly.", "Klik tajuk lajur untuk menyusun jadual. Sumbangan dikira dengan purata nilai awal dan akhir, jadi jumlahnya tepat."), true)),
      group("industries", t("Smaller industries", "Industri yang lebih kecil"), t("Tables for manufacturing, services and other selected industries.", "Jadual bagi pembuatan, perkhidmatan dan industri terpilih yang lain."),
        card(t("Manufacturing and services subsectors", "Subsektor pembuatan dan perkhidmatan"), t(`${subs.length} subsectors, latest year. Output per worker and its growth, with the number of workers.`, `${subs.length} subsektor, tahun terkini. Produktiviti setiap pekerja dan pertumbuhannya, dengan bilangan pekerja.`), LM.sortTable([
          { key: "subsector", label: t("Subsector", "Subsektor") }, { key: "employment_k", label: t("Workers, thousands", "Pekerja, ribu"), fmt: f(0) }, { key: "output_per_worker", label: t("Output / worker RM", "Produktiviti / pekerja RM"), fmt: f(0) }, { key: "output_per_worker_cagr_pct", label: t("Growth %/yr", "Pertumbuhan %/thn"), fmt: f(2) }], subs.map((r) => ({ ...r, subsector: industry(r.subsector) })), { label: t("Subsector table", "Jadual subsektor"), sort: "output_per_worker", dir: -1 }),
          t("Subsector names are DOSM's official names.", "Nama subsektor ialah nama rasmi DOSM."), true),
        card(t("Selected industries (DOSM special series)", "Industri terpilih (siri khas DOSM)"), t(`${pri.length} industries that DOSM publishes separately from the main sectors; they overlap with the sectors above, so do not add them up.`, `${pri.length} industri yang DOSM terbitkan berasingan daripada sektor utama; ia bertindih dengan sektor di atas, jadi jangan jumlahkan.`), LM.sortTable([
          { key: "sector", label: t("Industry", "Industri") }, { key: "output_per_worker", label: t("Output / worker RM", "Produktiviti / pekerja RM"), fmt: f(0) }, { key: "output_per_worker_cagr_pct", label: t("Growth %/yr", "Pertumbuhan %/thn"), fmt: f(2) }], pri.map((r) => ({ ...r, sector: industry(r.sector) })), { label: t("Selected industries", "Industri terpilih"), sort: "output_per_worker", dir: -1 }),
          t("Industry names are DOSM's official names.", "Nama industri ialah nama rasmi DOSM."), true)),
      group("places", t("Output per worker by state", "Produktiviti mengikut negeri"), t("Which states produce more per worker, why some are lower, and growth in output against jobs.", "Negeri dengan produktiviti lebih tinggi, sebab sesetengahnya lebih rendah, dan pertumbuhan output berbanding pekerjaan."),
        card(t("GDP per employed person, by state", "KDNK setiap pekerja, mengikut negeri"), t("Real GDP divided by residents who are employed. People who commute across a state line count where they live, so a state many commute into looks higher. States differ in industry mix, so a higher figure is not the same as a better-run economy.", "KDNK benar dibahagi penduduk yang bekerja. Pekerja yang berulang-alik ke negeri lain dikira di negeri tempat tinggal, jadi angka negeri yang menerima ramai pekerja dari luar nampak lebih tinggi. Campuran industri setiap negeri juga berbeza, jadi angka yang lebih tinggi tidak bermaksud ekonominya diurus dengan lebih baik."),
          LM.bars([...st].sort((a, b) => b.gdp_per_employed_2024_rm - a.gdp_per_employed_2024_rm).map((r) => ({ label: r.state, value: r.gdp_per_employed_2024_rm })), { fmt: rm0, title: t("GDP per employed person by state (RM)", "KDNK setiap pekerja mengikut negeri (RM)") })),
        card(t("Why is output per worker lower in some states?", "Kenapa produktiviti lebih rendah di sesetengah negeri?"), t(`${low.name} is ${n(Math.abs(low.gap_pct), 0)}% ${low.gap_pct < 0 ? "below" : "above"} all states together (${low.year}).`, `${low.name} ${n(Math.abs(low.gap_pct), 0)}% ${low.gap_pct < 0 ? "di bawah" : "di atas"} semua negeri bersama (${low.year}).`),
          LM.dumbbell(split.filter((r) => r.sectors_published >= 4).map((r) => ({ label: r.name, a: r.mix_pct, b: r.within_pct, total: r.gap_pct })), { aLabel: t("Its mix of sectors", "Campuran sektornya"), bLabel: t("Output inside the same sectors", "Produktiviti dalam sektor sama"), unit: "%", fmt: (x) => n(x, 0), say: (shown) => { const l = [...shown].sort((a, b) => a.total - b.total)[0]; return t(`${l.label} has the lowest output per worker of those shown, ${sgn(l.total, 0)}% against all states together: ${sgn(l.a, 0)} points from its mix of sectors and ${sgn(l.b, 0)} from output inside the same sectors.`, `${l.label} mempunyai produktiviti terendah antara yang dipaparkan, ${sgn(l.total, 0)}% berbanding semua negeri bersama: ${sgn(l.a, 0)} mata daripada campuran sektornya dan ${sgn(l.b, 0)} daripada produktiviti dalam sektor sama.`); }, title: t("Output per worker against all states together, split in two (%)", "Produktiviti setiap pekerja berbanding semua negeri bersama, dipecah dua (%)") }),
          t(`These figures use DOSM's own output per worker, which implies far more jobs in Kuala Lumpur than it has employed residents, so the ranking differs from GDP per employed resident in the chart before this one. Left of zero lowers a state's figure, right of zero raises it; the two dots add up to the state's gap. Five broad sectors only, so differences inside a sector stay in the second dot. Left out because most sectors are not published: ${split.filter((r) => r.sectors_published < 4).map((r) => r.name).join(", ") || t("none", "tiada")}.`, `Angka ini menggunakan produktiviti setiap pekerja yang diterbitkan DOSM, yang bermaksud jauh lebih banyak pekerjaan di Kuala Lumpur berbanding bilangan penduduknya yang bekerja, jadi kedudukan negeri berbeza daripada KDNK setiap penduduk bekerja dalam carta sebelum ini. Kiri sifar menurunkan angka negeri, kanan sifar menaikkannya; jumlah dua titik itu ialah jurang negeri. Hanya lima sektor luas digunakan, jadi perbezaan di dalam sektor termasuk dalam titik kedua. Dikecualikan kerana kebanyakan sektor tidak diterbitkan: ${split.filter((r) => r.sectors_published < 4).map((r) => r.name).join(", ") || "tiada"}.`)),
        card(t("GDP growth and job growth, by state", "Pertumbuhan KDNK dan pekerjaan, mengikut negeri"), t("Each dot is a state; the higher a dot, the faster its output grew.", "Setiap titik ialah negeri; semakin tinggi titik, semakin pantas outputnya tumbuh."),
          LM.scatter(st.filter((r) => r.gdp_cagr_pct != null && r.employed_cagr_pct != null).map((r) => ({ x: r.employed_cagr_pct, y: r.gdp_growth_same_years_pct, label: r.state.replace("W.P. ", "") })), { xLabel: t("Job growth, %/yr", "Pertumbuhan pekerjaan, %/thn"), yLabel: t("GDP growth, %/yr", "Pertumbuhan KDNK, %/thn"), fmtX: (x) => n(x, 1), fmtY: (x) => n(x, 1), trend: true, labelN: 4, title: t("GDP growth against job growth, by state, 2015-2024 without the step into 2020", "Pertumbuhan KDNK berbanding pekerjaan, mengikut negeri, 2015-2024, tidak termasuk perubahan dari 2019 ke 2020") }),
          t("Average yearly growth, 2015-2024. The step from 2019 to 2020 is left out of both, because state head counts move to a new population base there. Correlation, not cause.", "Purata pertumbuhan tahunan, 2015-2024. Perubahan dari 2019 ke 2020 dikecualikan bagi kedua-duanya, kerana bilangan orang di setiap negeri bertukar kepada asas penduduk baharu. Korelasi, bukan sebab.")),
        card(t("GDP growth versus job growth, by state", "Pertumbuhan KDNK berbanding pekerjaan, mengikut negeri"), t("Average yearly growth of GDP and of employment, 2015-2024 without the step into 2020. The gap shows where output grew faster than jobs.", "Purata pertumbuhan tahunan KDNK dan pekerjaan, 2015-2024, tidak termasuk perubahan dari 2019 ke 2020. Jurang menunjukkan di mana output tumbuh lebih pantas daripada pekerjaan."), LM.sortTable([
          { key: "state", label: t("State", "Negeri") }, { key: "gdp_growth_same_years_pct", label: t("GDP growth %/yr", "Pertumbuhan KDNK %/thn"), fmt: f(2) }, { key: "employed_cagr_pct", label: t("Job growth %/yr", "Pertumbuhan pekerjaan %/thn"), fmt: f(2) },
          { key: "gap", label: t("Gap, points", "Jurang, mata"), fmt: f(2) }, { key: "real_wage_cagr_robust_pct", label: t("Real wage growth %/yr", "Pertumbuhan gaji benar %/thn"), fmt: f(2) }], stateGap, { label: t("State GDP and jobs", "KDNK dan pekerjaan negeri"), sort: "gap", dir: -1 }),
          t("Click a column heading to sort.", "Klik tajuk lajur untuk menyusun jadual."), true)),
      cav("A15"), cav("W03"), cav("A02"), cav("A34"));
  }

  // ------------------------------------------------------------------ economy
  function economy() {
    return page({ a: t(`GDP grew ${v("gdp.yoy.latest")}%,`, `KDNK tumbuh ${v("gdp.yoy.latest")}%,`), b: t(` while employment grew ${v("gdp.employed_yoy.latest")}%`, ` manakala pekerjaan tumbuh ${v("gdp.employed_yoy.latest")}%`) }, t("How growth, trade and industrial activity relate to employment. Correlations are descriptive, not causal.", "Hubungan pertumbuhan, perdagangan dan aktiviti perindustrian dengan pekerjaan. Korelasi hanya menunjukkan kaitan, bukan sebab dan akibat."),
      h("div", { class: "kpis" },
        kpi(t("GDP growth, latest", "Pertumbuhan KDNK, terkini"), `${v("gdp.yoy.latest")}%`, LM.pd("gdp.yoy.latest", "q"), LM.rows("an_gdp_employment_qtr").slice(-24).map((r) => r.gdp_yoy_pct)),
        kpi(t("Employment growth, latest", "Pertumbuhan pekerjaan, terkini"), `${v("gdp.employed_yoy.latest")}%`, LM.pd("gdp.employed_yoy.latest", "q"), LM.rows("an_gdp_employment_qtr").slice(-24).map((r) => r.employed_yoy_pct)),
        kpi(t("Labour share of GDP", "Bahagian buruh dalam KDNK"), `${v("labour_share.latest")}%`, LM.per("labour_share.latest")),
        kpi(t("Exports vs factory jobs", "Eksport dan pekerjaan pembuatan"), `r = ${v("trade.exports_vs_mfg_jobs.corr", 2)}`, t("Correlation, excl. 2020-21", "Korelasi, kecuali 2020-21"))),
      h("div", { class: "grid" },
        card(t("GDP growth and job growth", "Pertumbuhan KDNK dan pekerjaan"), t(`Outside 2020-22 GDP growth explains almost none of the change in unemployment (R² ${v("gdp.okun.r2", 2)}). In the worst quarter (${LM.pd("gdp.covid.worst_yoy", "q")}) GDP fell ${n(Math.abs(LM.val("gdp.covid.worst_yoy")), 1)}% while employment moved ${v("gdp.covid.employed_yoy_at_worst")}%.`, `Di luar 2020-22, pertumbuhan KDNK hampir tiada kaitan dengan perubahan pengangguran (R² ${v("gdp.okun.r2", 2)}). Pada suku terburuk (${LM.pd("gdp.covid.worst_yoy", "q")}) KDNK jatuh ${n(Math.abs(LM.val("gdp.covid.worst_yoy")), 1)}% manakala pekerjaan berubah ${v("gdp.covid.employed_yoy_at_worst")}%.`),
          LM.line([ser("an_gdp_employment_qtr", "date", "gdp_yoy_pct", t("Real GDP", "KDNK benar"), 0), ser("an_gdp_employment_qtr", "date", "employed_yoy_pct", t("Employed", "Bekerja"), 1)], { xKind: "q", unit: "%", ref: 0, title: t("GDP and jobs, year-on-year growth", "KDNK dan pekerjaan, pertumbuhan tahun ke tahun") }), t("Quarterly series, year-on-year.", "Siri suku tahun, tahun ke tahun.")),
        card(t("Factories: output and exports without jobs", "Pembuatan: pengeluaran dan eksport tanpa pekerjaan"), t(`Manufacturing production tracks manufacturing value added (r ${v("ipi.mfg.corr_with_gdp", 2)}), yet barely tracks manufacturing employment (r ${v("ipi.mfg.corr_with_jobs", 2)}, excl. 2020-21).`, `Pengeluaran pembuatan selari dengan nilai tambah pembuatan (r ${v("ipi.mfg.corr_with_gdp", 2)}), tetapi hampir tidak selari dengan pekerjaan pembuatan (r ${v("ipi.mfg.corr_with_jobs", 2)}, kecuali 2020-21).`),
          LM.line([ser("an_ipi_vs_mfg_jobs", "date", "ipi_mfg_yoy_pct", t("Production index", "Indeks pengeluaran"), 0), ser("an_ipi_vs_mfg_jobs", "date", "mfg_employment_yoy_pct", t("Manufacturing employment", "Pekerjaan pembuatan"), 1)], { xKind: "q", unit: "%", ref: 0, title: t("Manufacturing, year-on-year growth", "Pembuatan, pertumbuhan tahun ke tahun") }),
          t("The near-perfect match with value added probably means quarterly value added is built from the production index (hypothesis).", "Padanan hampir sempurna dengan nilai tambah mungkin bermaksud nilai tambah suku tahun dibina daripada indeks pengeluaran (hipotesis).")),
        card(t("Who is in services establishments", "Pekerja di pertubuhan perkhidmatan"), t(`The establishment survey covers about ${v("services.establishment_coverage.latest", 0)}% of services jobs in the labour force survey, and its job growth follows the labour force survey (r ${v("services.employees_vs_lfs.corr", 2)}).`, `Survei pertubuhan meliputi kira-kira ${v("services.establishment_coverage.latest", 0)}% pekerjaan perkhidmatan dalam survei tenaga buruh, dan pertumbuhan pekerjaannya selari dengan survei tenaga buruh (r ${v("services.employees_vs_lfs.corr", 2)}).`),
          LM.line([ser("an_services_establishments", "date", "employees_yoy_pct", t("Establishment survey", "Survei pertubuhan"), 0), ser("an_services_establishments", "date", "lfs_services_employment_yoy_pct", t("Labour force survey", "Survei tenaga buruh"), 1)], { xKind: "q", unit: "%", ref: 0, title: t("Services employment growth, two sources", "Pertumbuhan pekerjaan perkhidmatan, dua sumber") })),
        card(t("Leading indicators", "Penunjuk pelopor"), t(`The leading index rose ${v("mei.leading_yoy.latest")}% over the year to ${LM.pd("mei.leading_yoy.latest")}. It has no useful link to later changes in unemployment (best |r| ${n(Math.abs(LM.val("mei.best_lead_corr")), 2)}, excl. COVID), so treat it as a mood gauge, not a forecast.`, `Indeks utama naik ${v("mei.leading_yoy.latest")}% setahun hingga ${LM.pd("mei.leading_yoy.latest")}. Ia tiada kaitan berguna dengan perubahan pengangguran kemudian (|r| terbaik ${n(Math.abs(LM.val("mei.best_lead_corr")), 2)}, kecuali COVID), jadi anggap ia sebagai ukuran sentimen, bukan ramalan.`), "")));
  }

  // ------------------------------------------------------------------ exports and factory jobs
  function exportsPage() {
    const f = (d) => (x) => (x == null ? "—" : n(x, d));
    const rg = (k) => LM.per(k).replace("..", "-");
    const strength = (x) => { const a = Math.abs(x); return a < 0.2 ? t("negligible", "hampir tiada") : a < 0.4 ? t("weak", "lemah") : a < 0.7 ? t("moderate", "sederhana") : t("strong", "kuat"); };
    const cutYear = LM.per("trade.exports_vs_mfg_jobs.corr_before_latest_year").split("to ")[1];
    const q = LM.rows("an_exports_vs_mfg"), lastQ = q.at(-1);
    const lag = LM.rows("an_exports_lag"), bestLag = LM.val("trade.exports_vs_mfg_jobs.best_lag");
    const pre = LM.val("trade.exports_vs_mfg_jobs.best_lag_corr_pre_covid"), post = LM.val("trade.exports_vs_mfg_jobs.best_lag_corr_post_covid");
    const floor = LM.val("trade.corr.noise_floor");
    const sameSign = Math.sign(pre) === Math.sign(post);
    const ann = LM.rows("an_exports_annual");
    const last12 = LM.dstr(LM.per("trade.exports.latest12_yoy").replace("12 months to ", "") + "-01", "m");
    return page({ a: t(`Exports grew ${v("trade.exports.cagr", 1)}% a year,`, `Eksport tumbuh ${v("trade.exports.cagr", 1)}% setahun,`), b: t(` factory jobs ${v("trade.mfg_jobs.cagr", 1)}%`, ` pekerjaan pembuatan ${v("trade.mfg_jobs.cagr", 1)}%`) },
      t("Do strong exports mean more factory jobs? How export growth relates to factory output and to factory employment. Correlations are descriptive, not causal.", "Adakah eksport kukuh bermakna lebih banyak pekerjaan pembuatan? Hubungan pertumbuhan eksport dengan pengeluaran pembuatan dan pekerjaan pembuatan. Korelasi hanya menunjukkan kaitan, bukan sebab dan akibat."),
      h("div", { class: "kpis" },
        kpi(t("Exports vs factory output", "Eksport dan pengeluaran pembuatan"), `r = ${v("trade.exports_vs_mfg_output.corr", 2)}`, t("Correlation, excl. 2020-21", "Korelasi, kecuali 2020-21")),
        kpi(t("Exports vs factory jobs", "Eksport dan pekerjaan pembuatan"), `r = ${v("trade.exports_vs_mfg_jobs.corr", 2)}`, t(`r = ${v("trade.exports_vs_mfg_jobs.corr_before_latest_year", 2)} up to ${cutYear}`, `r = ${v("trade.exports_vs_mfg_jobs.corr_before_latest_year", 2)} hingga ${cutYear}`)),
        kpi(t("Exports growth", "Pertumbuhan eksport"), `${v("trade.exports.cagr", 1)}%/${t("yr", "thn")}`, t(`${rg("trade.exports.cagr")}, current prices`, `${rg("trade.exports.cagr")}, harga semasa`)),
        kpi(t("Factory jobs growth", "Pertumbuhan pekerjaan pembuatan"), `${v("trade.mfg_jobs.cagr", 1)}%/${t("yr", "thn")}`, t(`Output per worker ${v("trade.mfg_output_per_worker.cagr", 1)}%/yr`, `Produktiviti setiap pekerja ${v("trade.mfg_output_per_worker.cagr", 1)}%/thn`))),
      h("div", { class: "grid" },
        card(t("Exports and factory jobs, quarter by quarter", "Eksport dan pekerjaan pembuatan, suku demi suku"), t("Each dot is one quarter, excluding 2020-21.", "Setiap titik ialah satu suku tahun, kecuali 2020-21."),
          LM.scatter(q.filter((r) => r.exports_yoy_pct != null && r.mfg_employment_yoy_pct != null && !/^202[01]/.test(r.date)).map((r) => ({ x: r.exports_yoy_pct, y: r.mfg_employment_yoy_pct, label: LM.dstr(r.date, "q") })), { xLabel: t("Exports, year-on-year %", "Eksport, tahun ke tahun %"), yLabel: t("Factory jobs, year-on-year %", "Pekerjaan kilang, tahun ke tahun %"), fmtX: (x) => n(x, 0), fmtY: (x) => n(x, 1), trend: true, labelN: 3, title: t("Exports growth against factory job growth, by quarter", "Pertumbuhan eksport berbanding pekerjaan pembuatan, mengikut suku") }),
          t("Correlation, not cause. Exports are in current prices.", "Korelasi, bukan sebab. Eksport dalam harga semasa.")),
        card(t("Exports and factory output", "Eksport dan pengeluaran pembuatan"),
          t(`The link between quarterly export growth and real manufacturing output growth is ${strength(LM.val("trade.exports_vs_mfg_output.corr"))} (r ${v("trade.exports_vs_mfg_output.corr", 2)}, excl. 2020-21). Up to ${cutYear} it is r ${v("trade.exports_vs_mfg_output.corr_before_latest_year", 2)}.`, `Hubungan antara pertumbuhan eksport suku tahun dan pertumbuhan pengeluaran pembuatan benar adalah ${strength(LM.val("trade.exports_vs_mfg_output.corr"))} (r ${v("trade.exports_vs_mfg_output.corr", 2)}, kecuali 2020-21). Hingga ${cutYear} ia r ${v("trade.exports_vs_mfg_output.corr_before_latest_year", 2)}.`),
          LM.line([ser("an_exports_vs_mfg", "date", "exports_yoy_pct", t("Exports", "Eksport"), 0), ser("an_exports_vs_mfg", "date", "mfg_output_yoy_pct", t("Factory output", "Pengeluaran pembuatan"), 1)], { xKind: "q", unit: "%", ref: 0, title: t("Exports and factory output, year-on-year growth", "Eksport dan pengeluaran pembuatan, pertumbuhan tahun ke tahun") }),
          t("Exports are in current prices and output in constant prices, so price changes add noise.", "Eksport dalam harga semasa dan output dalam harga malar, jadi perubahan harga turut mempengaruhi perbandingan ini.")),
        card(t("Exports and factory jobs", "Eksport dan pekerjaan pembuatan"),
          t(`The link between factory job growth and export growth in the same quarter is ${strength(LM.val("trade.exports_vs_mfg_jobs.corr"))} (r ${v("trade.exports_vs_mfg_jobs.corr", 2)}); up to ${cutYear} it is ${strength(LM.val("trade.exports_vs_mfg_jobs.corr_before_latest_year"))} (r ${v("trade.exports_vs_mfg_jobs.corr_before_latest_year", 2)}). In ${LM.dstr(lastQ.date, "q")} exports grew ${n(lastQ.exports_yoy_pct, 1)}% while factory jobs grew ${n(lastQ.mfg_employment_yoy_pct, 1)}%.`, `Hubungan antara pertumbuhan pekerjaan pembuatan dan pertumbuhan eksport suku yang sama adalah ${strength(LM.val("trade.exports_vs_mfg_jobs.corr"))} (r ${v("trade.exports_vs_mfg_jobs.corr", 2)}); hingga ${cutYear} ia ${strength(LM.val("trade.exports_vs_mfg_jobs.corr_before_latest_year"))} (r ${v("trade.exports_vs_mfg_jobs.corr_before_latest_year", 2)}). Pada ${LM.dstr(lastQ.date, "q")} eksport tumbuh ${n(lastQ.exports_yoy_pct, 1)}% manakala pekerjaan pembuatan tumbuh ${n(lastQ.mfg_employment_yoy_pct, 1)}%.`),
          LM.line([ser("an_exports_vs_mfg", "date", "exports_yoy_pct", t("Exports", "Eksport"), 0), ser("an_exports_vs_mfg", "date", "mfg_employment_yoy_pct", t("Factory jobs", "Pekerjaan kilang"), 2)], { xKind: "q", unit: "%", ref: 0, title: t("Exports and factory jobs, year-on-year growth", "Eksport dan pekerjaan kilang, pertumbuhan tahun ke tahun") }),
          t("The two correlations use different sets of years, so compare them before reading either alone.", "Dua korelasi ini menggunakan tahun yang berbeza, jadi baca kedua-duanya bersama.")),
        card(t(`Since ${rg("trade.exports.cagr").split("-")[0]}: exports, output and jobs`, `Sejak ${rg("trade.exports.cagr").split("-")[0]}: eksport, output dan pekerjaan`),
          t(`Between ${rg("trade.exports.cagr")} exports grew ${v("trade.exports.cagr", 1)}% a year (current prices), factory output ${v("trade.mfg_output.cagr", 1)}% and factory jobs ${v("trade.mfg_jobs.cagr", 1)}%, so output per worker grew ${v("trade.mfg_output_per_worker.cagr", 1)}% a year.`, `Antara ${rg("trade.exports.cagr")} eksport tumbuh ${v("trade.exports.cagr", 1)}% setahun (harga semasa), pengeluaran pembuatan ${v("trade.mfg_output.cagr", 1)}% dan pekerjaan pembuatan ${v("trade.mfg_jobs.cagr", 1)}%, jadi produktiviti setiap pekerja tumbuh ${v("trade.mfg_output_per_worker.cagr", 1)}% setahun.`),
          LM.line([ser("an_exports_mfg_path", "year", "exports_index", t("Exports", "Eksport"), 0), ser("an_exports_mfg_path", "year", "mfg_output_index", t("Factory output", "Pengeluaran pembuatan"), 1), ser("an_exports_mfg_path", "year", "output_per_worker_index", t("Output per worker", "Produktiviti setiap pekerja"), 3), ser("an_exports_mfg_path", "year", "mfg_jobs_index", t("Factory jobs", "Pekerjaan kilang"), 2)], { xKind: "y", title: t("Exports, output and jobs in manufacturing (index, first year = 100)", "Eksport, pengeluaran dan pekerjaan pembuatan (indeks, tahun pertama = 100)") }),
          t("Calendar years with complete data in both sources.", "Tahun kalendar dengan data lengkap dalam kedua-dua sumber.")),
        card(t("Do jobs follow exports with a delay?", "Adakah pekerjaan bertambah beberapa suku tahun selepas eksport naik?"),
          t(`Matching export growth with job growth ${bestLag} quarters later gives the strongest link of the delays tried (r ${v("trade.exports_vs_mfg_jobs.best_lag_corr", 2)}). It has the ${sameSign ? "same sign" : "opposite sign"} before COVID (r ${n(pre, 2)}) and after it (r ${n(post, 2)}).`, `Memadankan pertumbuhan eksport dengan pertumbuhan pekerjaan ${bestLag} suku kemudian memberikan hubungan paling kuat antara semua tempoh yang dicuba (r ${v("trade.exports_vs_mfg_jobs.best_lag_corr", 2)}). Ia mempunyai ${sameSign ? "tanda yang sama" : "tanda bertentangan"} sebelum COVID (r ${n(pre, 2)}) dan selepasnya (r ${n(post, 2)}).`),
          LM.bars(lag.map((z) => ({ label: t(`${z.lag_quarters} ${z.lag_quarters === 1 ? "quarter" : "quarters"} later`, `${z.lag_quarters} suku kemudian`), value: z.corr_jobs })), { fmt: (x) => n(x, 2), title: t("Correlation of exports growth with later factory job growth", "Korelasi pertumbuhan eksport dengan pertumbuhan pekerjaan pembuatan kemudian") }),
          t(`The best of ${lag.length} delays was picked after looking, and each half has few quarters. Chance alone could give about |r| ${n(floor, 2)} (a rough, optimistic floor). Treat this as a lead to test, not a finding.`, `Tempoh terbaik daripada ${lag.length} dipilih selepas semua keputusan dilihat, dan setiap separuh tempoh hanya ada sedikit suku tahun. Secara kebetulan sahaja pun, nilainya boleh mencapai kira-kira |r| ${n(floor, 2)} (ambang kasar dan optimistik). Anggap ini petunjuk untuk diuji, bukan dapatan.`)),
        card(t("Made here or passed through", "Dibuat di sini atau dieksport semula"),
          t(`Domestic exports were ${v("trade.domestic_share.first", 0)}% of the total in ${LM.per("trade.domestic_share.first")} and ${v("trade.domestic_share.latest", 0)}% in ${LM.per("trade.domestic_share.latest")}; the rest is re-exports. Domestic exports track factory output (r ${v("trade.domestic_vs_mfg_output.corr", 2)}) and factory jobs (r ${v("trade.domestic_vs_mfg_jobs.corr", 2)}); for total exports they are r ${v("trade.exports_vs_mfg_output.corr", 2)} and r ${v("trade.exports_vs_mfg_jobs.corr", 2)}.`, `Eksport domestik ialah ${v("trade.domestic_share.first", 0)}% daripada jumlah pada ${LM.per("trade.domestic_share.first")} dan ${v("trade.domestic_share.latest", 0)}% pada ${LM.per("trade.domestic_share.latest")}; selebihnya eksport semula. Eksport domestik mengikut pengeluaran pembuatan (r ${v("trade.domestic_vs_mfg_output.corr", 2)}) dan pekerjaan pembuatan (r ${v("trade.domestic_vs_mfg_jobs.corr", 2)}); bagi jumlah eksport ialah r ${v("trade.exports_vs_mfg_output.corr", 2)} dan r ${v("trade.exports_vs_mfg_jobs.corr", 2)}.`),
          LM.line([ser("an_exports_annual", "year", "domestic_bn", t("Domestic exports", "Eksport domestik"), 0), ser("an_exports_annual", "year", "re_exports_bn", t("Re-exports", "Eksport semula"), 1)], { xKind: "y", title: t("Domestic exports and re-exports, RM billion", "Eksport domestik dan eksport semula, RM bilion") }),
          t("Domestic exports are goods made or processed in Malaysia; re-exports are foreign goods sent on (usual trade definitions).", "Eksport domestik ialah barangan yang dibuat atau diproses di Malaysia; eksport semula ialah barangan asing yang dihantar semula (takrifan perdagangan lazim).")),
        card(t("Latest exports", "Eksport terkini"),
          t(`In the 12 months to ${last12} exports were ${v("trade.exports.latest12_yoy", 1)}% above the 12 months before, against ${v("trade.exports.cagr", 1)}% a year on average over ${rg("trade.exports.cagr")}. The monthly figures are within ${v("trade.exports_yoy.max_gap_to_dosm", 2)} points of DOSM's own growth series, so the rise is in the source data; check the next release.`, `Dalam 12 bulan hingga ${last12} eksport ${v("trade.exports.latest12_yoy", 1)}% lebih tinggi daripada 12 bulan sebelumnya, berbanding purata ${v("trade.exports.cagr", 1)}% setahun sepanjang ${rg("trade.exports.cagr")}. Angka bulanan berada dalam ${v("trade.exports_yoy.max_gap_to_dosm", 2)} mata siri pertumbuhan DOSM sendiri, jadi kenaikan ini ada dalam data sumber; semak keluaran seterusnya.`), "", "", true),
        card(t("Exports and imports by year", "Eksport dan import mengikut tahun"), t("Values as published (RM), summed over calendar years.", "Nilai seperti diterbitkan (RM), dijumlahkan mengikut tahun kalendar."),
          LM.sortTable([{ key: "year", label: t("Year", "Tahun") }, { key: "exports_bn", label: t("Exports, RM bn", "Eksport, RM bn"), fmt: f(1) }, { key: "domestic_bn", label: t("Domestic", "Domestik"), fmt: f(1) },
            { key: "re_exports_bn", label: t("Re-exports", "Eksport semula"), fmt: f(1) }, { key: "imports_bn", label: t("Imports", "Import"), fmt: f(1) }, { key: "balance_bn", label: t("Balance", "Imbangan"), fmt: f(1) },
            { key: "domestic_share_pct", label: t("Domestic share %", "Bahagian domestik %"), fmt: f(1) }, { key: "exports_yoy_pct", label: t("Exports growth %", "Pertumbuhan eksport %"), fmt: f(1) }], ann,
            { label: t("Exports and imports by year", "Eksport dan import mengikut tahun"), sort: "year", dir: -1 }),
          t("Click a column heading to sort.", "Klik tajuk lajur untuk menyusun jadual."), true)),
      cav("A20"));
  }

  // ------------------------------------------------------------------ population and the labour force
  function people() {
    const age = LM.rows("an_population_structure"), a0 = age[0], a1 = age.at(-1);
    const rg = (k) => LM.per(k).replace("..", "-");
    const by = LM.rows("an_lf_growth_by_sex"), male = by.find((x) => x.group === "male"), female = by.find((x) => x.group === "female");
    const dep = LM.rows("an_dependants_per_worker"), idx = LM.rows("an_labour_supply_index");
    const d0 = dep[0], d1 = dep.at(-1), i0 = idx[0], i1 = idx.at(-1);
    const dir = (a, b) => (b < a ? t("fell", "turun") : t("rose", "naik"));
    const f1 = (x) => (x == null ? "—" : n(x, 1));
    const joined = dep.map((d) => Object.assign({}, d, { participation_pct: idx.find((i) => i.year === d.year).participation_pct }));
    return page({ a: t(`${v("pop.share_65_plus.latest")}% of Malaysians are 65 or older,`, `${v("pop.share_65_plus.latest")}% rakyat Malaysia berumur 65 tahun ke atas,`), b: t(` up from ${v("pop.share_65_plus.2010")}% in 2010`, ` meningkat daripada ${v("pop.share_65_plus.2010")}% pada 2010`) },
      t("How the population is ageing, why the labour force is growing, and how many people each worker supports. Annual figures.", "Bagaimana penduduk semakin menua, kenapa tenaga buruh bertambah, dan berapa orang yang ditanggung oleh setiap pekerja. Angka tahunan."),
      h("div", { class: "kpis" },
        kpi(t("Aged 65+", "Berumur 65+"), `${v("pop.share_65_plus.latest")}%`, t(`${v("pop.share_65_plus.2010")}% in 2010`, `${v("pop.share_65_plus.2010")}% pada 2010`)),
        kpi(t("Fertility rate", "Kadar kesuburan"), `${v("fertility.tfr.latest")}`, t(`Below ${v("fertility.replacement_level")} since ${LM.val("fertility.below_replacement_since")}`, `Bawah ${v("fertility.replacement_level")} sejak ${LM.val("fertility.below_replacement_since")}`)),
        kpi(t("Labour force growth from population", "Pertumbuhan tenaga buruh daripada penduduk"), `${v("lfgrowth.population_effect_share", 0)}%`, t(`${rg("lfgrowth.population_effect_share")}; the rest is participation`, `${rg("lfgrowth.population_effect_share")}; selebihnya penyertaan`)),
        kpi(t("People supported per hundred workers", "Orang yang ditanggung bagi setiap seratus pekerja"), `${v("dependants.total.latest", 0)}`, t(`${v("dependants.total.first", 0)} in ${LM.per("dependants.total.first")}`, `${v("dependants.total.first", 0)} pada ${LM.per("dependants.total.first")}`))),
      h("div", { class: "grid" },
        card(t("Age structure", "Struktur umur"), t(`Children were ${n(a0.share_0_14_pct, 1)}% of the population in ${a0.year} and are ${n(a1.share_0_14_pct, 1)}% in ${a1.year}; people aged 65 and over went from ${n(a0.share_65_plus_pct, 1)}% to ${n(a1.share_65_plus_pct, 1)}%.`, `Kanak-kanak ialah ${n(a0.share_0_14_pct, 1)}% penduduk pada ${a0.year} dan ${n(a1.share_0_14_pct, 1)}% pada ${a1.year}; warga berumur 65 tahun ke atas berubah daripada ${n(a0.share_65_plus_pct, 1)}% kepada ${n(a1.share_65_plus_pct, 1)}%.`),
          LM.areas([ser("an_population_structure", "year", "share_0_14_pct", "0-14", 2), ser("an_population_structure", "year", "share_15_64_pct", "15-64", 0), ser("an_population_structure", "year", "share_65_plus_pct", "65+", 1)], { unit: "%", max: 100, xKind: "y", title: t("Share of population by age group", "Bahagian penduduk mengikut kumpulan umur") })),
        card(t("Where labour force growth came from", "Dari mana pertumbuhan tenaga buruh datang"),
          t(`Between ${rg("lfgrowth.change.total")} the labour force grew by ${n(LM.val("lfgrowth.change.total") / 1000, 1)} million. ${v("lfgrowth.population_effect_share", 0)}% came from more people of working age. Women supplied ${v("lfgrowth.female_share_of_change", 0)}% of the increase and ${v("lfgrowth.female_share_of_participation_effect", 0)}% of the part that came from higher participation: women's participation went from ${v("lfgrowth.female_participation.from", 0)}% to ${v("lfgrowth.female_participation.to", 0)}%, men's from ${v("lfgrowth.male_participation.from", 0)}% to ${v("lfgrowth.male_participation.to", 0)}%.`, `Antara ${rg("lfgrowth.change.total")} tenaga buruh bertambah ${n(LM.val("lfgrowth.change.total") / 1000, 1)} juta. ${v("lfgrowth.population_effect_share", 0)}% datang daripada lebih ramai penduduk umur bekerja. Wanita menyumbang ${v("lfgrowth.female_share_of_change", 0)}% pertambahan dan ${v("lfgrowth.female_share_of_participation_effect", 0)}% bahagian yang datang daripada penyertaan lebih tinggi: penyertaan wanita naik dari ${v("lfgrowth.female_participation.from", 0)}% kepada ${v("lfgrowth.female_participation.to", 0)}%, lelaki dari ${v("lfgrowth.male_participation.from", 0)}% kepada ${v("lfgrowth.male_participation.to", 0)}%.`),
          LM.bars([{ label: t("Men: more people", "Lelaki: lebih ramai penduduk"), value: male.population_effect_k }, { label: t("Men: higher participation", "Lelaki: penyertaan lebih tinggi"), value: male.participation_effect_k },
            { label: t("Women: more people", "Wanita: lebih ramai penduduk"), value: female.population_effect_k }, { label: t("Women: higher participation", "Wanita: penyertaan lebih tinggi"), value: female.participation_effect_k }],
            { fmt: (x) => n(x, 0), title: t("Increase in the labour force, thousand people", "Pertambahan tenaga buruh, ribu orang") }),
          t(`Midpoint method, so the parts add up exactly. A different method (logs) gives ${v("pop.lf_growth.from_population_pct", 0)}% from population; the split depends on the method. The population base appears to change in 2020, inside this period, so treat the split as approximate.`, `Kaedah titik tengah digunakan, jadi jumlah bahagiannya tepat. Kaedah lain (log) memberi ${v("pop.lf_growth.from_population_pct", 0)}% daripada penduduk; pecahan bergantung pada kaedah. Asas penduduk kelihatan bertukar pada 2020, dalam tempoh ini, jadi anggap pecahan ini sebagai anggaran.`), true),
        card(t("Births and life expectancy", "Kelahiran dan jangka hayat"), t(`Life expectancy at birth is ${v("life_expectancy.both.latest")} years (women ${v("life_expectancy.female_minus_male.latest")} years longer than men).`, `Jangka hayat semasa lahir ${v("life_expectancy.both.latest")} tahun (wanita ${v("life_expectancy.female_minus_male.latest")} tahun lebih panjang daripada lelaki).`),
          LM.line([ser("an_life_expectancy", "year", "both", t("Life expectancy (years)", "Jangka hayat (tahun)"), 0), ser("an_fertility", "year", "tfr", t("Births per woman", "Kelahiran setiap wanita"), 1)], { xKind: "y", title: t("Life expectancy and fertility", "Jangka hayat dan kesuburan") }), t("Two different units on one axis for orientation; read exact values in the data table.", "Dua unit berbeza dilukis pada satu paksi untuk gambaran sahaja; lihat nilai tepat dalam jadual data.")),
        card(t("Labour force, working-age people and jobs", "Tenaga buruh, penduduk umur bekerja dan pekerjaan"),
          t(`The labour force index reached ${n(i1.labour_force_index, 0)} against ${n(i1.working_age_index, 0)} for working-age people, because participation went from ${n(i0.participation_pct, 1)}% to ${n(i1.participation_pct, 1)}%. Employment reached ${n(i1.employed_index, 0)}.`, `Indeks tenaga buruh mencapai ${n(i1.labour_force_index, 0)} berbanding ${n(i1.working_age_index, 0)} bagi penduduk umur bekerja, kerana penyertaan naik dari ${n(i0.participation_pct, 1)}% kepada ${n(i1.participation_pct, 1)}%. Pekerjaan mencapai ${n(i1.employed_index, 0)}.`),
          LM.line([ser("an_labour_supply_index", "year", "labour_force_index", t("Labour force", "Tenaga buruh"), 0), ser("an_labour_supply_index", "year", "working_age_index", t("Working-age population", "Penduduk umur bekerja"), 2), ser("an_labour_supply_index", "year", "employed_index", t("Employed", "Bekerja"), 1)], { xKind: "y", breakNote: censusNote(2020), title: t("Labour supply and jobs (index, first year = 100)", "Bekalan tenaga buruh dan pekerjaan (indeks, tahun pertama = 100)") }),
          t("Annual survey. The population base appears to change in 2020 (see the note at the bottom).", "Survei tahunan. Asas penduduk kelihatan bertukar pada 2020 (lihat nota di bahagian bawah).")),
        card(t("People supported per hundred workers", "Orang yang ditanggung bagi setiap seratus pekerja"),
          t(`Per hundred workers the total ${dir(d0.total_per_100, d1.total_per_100)} from ${n(d0.total_per_100, 0)} to ${n(d1.total_per_100, 0)} between ${d0.year}-${d1.year}. Children ${dir(d0.children_per_100, d1.children_per_100)} from ${n(d0.children_per_100, 0)} to ${n(d1.children_per_100, 0)}, people aged 65+ ${dir(d0.elderly_per_100, d1.elderly_per_100)} from ${n(d0.elderly_per_100, 0)} to ${n(d1.elderly_per_100, 0)}, and working-age people not working ${dir(d0.working_age_not_working_per_100, d1.working_age_not_working_per_100)} from ${n(d0.working_age_not_working_per_100, 0)} to ${n(d1.working_age_not_working_per_100, 0)}.`, `Bagi setiap seratus pekerja jumlah ${dir(d0.total_per_100, d1.total_per_100)} dari ${n(d0.total_per_100, 0)} kepada ${n(d1.total_per_100, 0)} antara ${d0.year}-${d1.year}. Kanak-kanak ${dir(d0.children_per_100, d1.children_per_100)} dari ${n(d0.children_per_100, 0)} kepada ${n(d1.children_per_100, 0)}, warga 65+ ${dir(d0.elderly_per_100, d1.elderly_per_100)} dari ${n(d0.elderly_per_100, 0)} kepada ${n(d1.elderly_per_100, 0)}, dan penduduk umur bekerja yang tidak bekerja ${dir(d0.working_age_not_working_per_100, d1.working_age_not_working_per_100)} dari ${n(d0.working_age_not_working_per_100, 0)} kepada ${n(d1.working_age_not_working_per_100, 0)}.`),
          LM.areas([ser("an_dependants_per_worker", "year", "children_per_100", t("Children (0-14)", "Kanak-kanak (0-14)"), 0), ser("an_dependants_per_worker", "year", "working_age_not_working_per_100", t("Working age, not working", "Umur bekerja, tidak bekerja"), 2), ser("an_dependants_per_worker", "year", "elderly_per_100", t("Aged 65+", "Berumur 65+"), 1)], { xKind: "y", title: t("People not working, per hundred employed people", "Orang tidak bekerja, bagi setiap seratus orang bekerja") }),
          t("Working-age people not working are the unemployed plus people outside the labour force (students, carers, retirees and others). This counts people, not need or income.", "Penduduk umur bekerja yang tidak bekerja ialah penganggur serta mereka di luar tenaga buruh (pelajar, penjaga, pesara dan lain-lain). Ini mengira orang, bukan keperluan atau pendapatan.")),
        card(t("Population estimate against the survey", "Adakah survei sepadan dengan anggaran penduduk?"),
          t(`The annual survey's working-age population matches the population estimate (ratio ${n(LM.val("pop.lfs_wap_over_population.latest"), 3)} in ${LM.per("pop.lfs_wap_over_population.latest")}). The monthly series peaks at ${n(LM.val("pop.monthly_wap_over_population.max"), 3)} in ${LM.per("pop.monthly_wap_over_population.max")}, so its levels run higher: take rates from the monthly series and levels from the annual one.`, `Penduduk umur bekerja dalam survei tahunan sepadan dengan anggaran penduduk (nisbah ${n(LM.val("pop.lfs_wap_over_population.latest"), 3)} pada ${LM.per("pop.lfs_wap_over_population.latest")}). Siri bulanan memuncak pada ${n(LM.val("pop.monthly_wap_over_population.max"), 3)} pada ${LM.per("pop.monthly_wap_over_population.max")}, jadi parasnya lebih tinggi: ambil kadar daripada siri bulanan dan paras daripada siri tahunan.`),
          LM.line([ser("an_wap_reconciliation", "year", "ratio", t("Annual survey", "Survei tahunan"), 0, since(2010)), ser("an_wap_reconciliation", "year", "ratio_quarterly", t("Quarterly survey", "Survei suku tahun"), 2, since(2010)), ser("an_wap_reconciliation", "year", "ratio_monthly", t("Monthly survey", "Survei bulanan"), 1, since(2010))], { xKind: "y", fmt: (y) => n(y, 3), title: t("Survey working-age population / population aged 15-64", "Penduduk umur bekerja survei / penduduk umur 15-64") }),
          t("A ratio of 1 means the same number of people. Never mix frequencies on one chart.", "Nisbah 1 bermakna bilangan orang yang sama. Jangan campurkan siri bulanan, suku tahun dan tahunan dalam satu carta.")),
        card(t("Yearly figures", "Angka tahunan"), t("Employed people in thousands; the other columns are per hundred employed people.", "Orang bekerja dalam ribu; lajur lain ialah setiap seratus orang bekerja."),
          LM.sortTable([{ key: "year", label: t("Year", "Tahun") }, { key: "employed_k", label: t("Employed, thousands", "Bekerja, ribu"), fmt: (x) => n(x, 0) }, { key: "participation_pct", label: t("Participation %", "Penyertaan %"), fmt: f1 },
            { key: "children_per_100", label: t("Children", "Kanak-kanak"), fmt: f1 }, { key: "elderly_per_100", label: t("Aged 65+", "Berumur 65+"), fmt: f1 }, { key: "working_age_not_working_per_100", label: t("Not working", "Tidak bekerja"), fmt: f1 },
            { key: "total_per_100", label: t("Total", "Jumlah"), fmt: f1 }], joined, { label: t("Yearly figures", "Angka tahunan"), sort: "year", dir: -1 }),
          t("Click a column heading to sort.", "Klik tajuk lajur untuk menyusun jadual."), true)),
      cav("A16"), cav("W03"));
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
    return page({ a: t(`Median household income is RM ${v("hh.income_median.latest", 0)},`, `Pendapatan isi rumah median RM ${v("hh.income_median.latest", 0)},`), b: t(` and the top tenth earns ${v("hh.p90_over_p10.latest", 1)} times the bottom tenth`, ` dan desil teratas memperoleh ${v("hh.p90_over_p10.latest", 1)} kali desil terbawah`) },
      t(`Income, inequality and poverty from the household income survey (${LM.per("hh.income_median.latest")}). Income here is per household, not per worker, so it cannot be compared with individual pay. Real changes use the consumer price index.`, `Pendapatan, ketidaksamarataan dan kemiskinan daripada survei pendapatan isi rumah (${LM.per("hh.income_median.latest")}). Pendapatan di sini ialah setiap isi rumah, bukan setiap pekerja, jadi tidak boleh dibandingkan dengan gaji individu. Perubahan benar dikira dengan indeks harga pengguna.`),
      h("div", { class: "kpis" },
        kpi(t("Median household income", "Pendapatan isi rumah median"), `RM ${v("hh.income_median.latest", 0)}`, t(`${sgn(LM.val("hh.income_median.real_change_2019_latest"))}% after prices since ${LM.per("poverty.absolute.2019")}`, `${sgn(LM.val("hh.income_median.real_change_2019_latest"))}% selepas inflasi sejak ${LM.per("poverty.absolute.2019")}`)),
        kpi(t("Gini coefficient", "Pekali Gini"), v("hh.gini.latest", 3), t(`${sgn(LM.val("hh.gini.change_2019_latest"), 3)} since ${LM.per("poverty.absolute.2019")}`, `${sgn(LM.val("hh.gini.change_2019_latest"), 3)} sejak ${LM.per("poverty.absolute.2019")}`)),
        kpi(t("Top / bottom tenth", "Desil teratas / bawah"), `${v("hh.p90_over_p10.latest", 1)}x`, t(`${v("hh.p90_over_p10.2019", 1)}x in ${LM.per("hh.p90_over_p10.2019")}`, `${v("hh.p90_over_p10.2019", 1)}x pada ${LM.per("hh.p90_over_p10.2019")}`)),
        kpi(t("Absolute poverty", "Kemiskinan mutlak"), `${v("poverty.absolute.latest", 1)}%`, t(`${v("poverty.absolute.2019", 1)}% in ${LM.per("poverty.absolute.2019")}`, `${v("poverty.absolute.2019", 1)}% pada ${LM.per("poverty.absolute.2019")}`))),
      h("div", { class: "grid" },
        card(t("Income change by income level", "Perubahan pendapatan mengikut tahap pendapatan"), t(`Change in household income after prices, ${span}, at selected points of the income distribution. Largest gain: ${pl("hh.pct.best_real_change")} (${sgn(LM.val("hh.pct.best_real_change"))}%); smallest: ${pl("hh.pct.worst_real_change")} (${sgn(LM.val("hh.pct.worst_real_change"))}%), among percentiles 5 to 95.`, `Perubahan pendapatan isi rumah selepas inflasi, ${span}, pada titik terpilih taburan pendapatan. Kenaikan terbesar: ${pl("hh.pct.best_real_change")} (${sgn(LM.val("hh.pct.best_real_change"))}%); terkecil: ${pl("hh.pct.worst_real_change")} (${sgn(LM.val("hh.pct.worst_real_change"))}%), antara persentil 5 hingga 95.`),
          LM.bars(pcts.map((r) => ({ label: r.label, value: r.real_change_pct })), { unit: "%", fmt: (x) => n(x, 1), title: t("Change in household income after prices by percentile (%)", "Perubahan pendapatan isi rumah selepas inflasi mengikut persentil (%)") }),
          t("Deflated with the national consumer price index, not with each household's own prices (spending weights are not published).", "Dilaraskan dengan indeks harga pengguna kebangsaan, bukan harga setiap isi rumah (pemberat perbelanjaan tidak diterbitkan)."))),
      group("income", t("Income and inequality", "Pendapatan dan ketidaksamarataan"), t("Income from the poorest to the richest households, and how the gap has changed.", "Pendapatan daripada isi rumah termiskin hingga terkaya, dan bagaimana jurangnya berubah."),
        card(t("Household income by income level", "Pendapatan isi rumah mengikut tahap pendapatan"), t(`Monthly household income at selected percentiles (${LM.per("hh.income_median.latest")}). A household at the 90th percentile has ${v("hh.p90_over_p10.latest", 1)} times the income of one at the 10th.`, `Pendapatan bulanan isi rumah pada persentil terpilih (${LM.per("hh.income_median.latest")}). Isi rumah pada persentil ke-90 mempunyai ${v("hh.p90_over_p10.latest", 1)} kali ganda pendapatan isi rumah pada persentil ke-10.`),
          LM.cols(pcts.map((r) => ({ label: "P" + r.percentile, value: r.income_latest })), { fmt: rm0, unit: "", title: t("Monthly household income by percentile (RM)", "Pendapatan bulanan isi rumah mengikut persentil (RM)") })),
        card(t("Inequality over time", "Ketidaksamarataan dari semasa ke semasa"), t(`Gini coefficient of household income; it peaked at ${v("hh.gini.peak", 3)} in ${LM.per("hh.gini.peak")}. Lower means more equal.`, `Pekali Gini pendapatan isi rumah; ia memuncak pada ${v("hh.gini.peak", 3)} pada ${LM.per("hh.gini.peak")}. Lebih rendah bermaksud lebih sama rata.`),
          LM.line([ser("an_household_income_national", "year", "gini", t("Gini coefficient", "Pekali Gini"), 0)], { xKind: "y", fmt: (y) => n(y, 2), title: t("Gini coefficient of household income", "Pekali Gini pendapatan isi rumah") }),
          t("Survey years are unevenly spaced, so points are joined across gaps.", "Jarak antara tahun survei tidak sama, jadi garisan disambung terus dari satu survei ke survei berikutnya.")),
        card(t("Household income over time", "Pendapatan isi rumah dari semasa ke semasa"), t("Median household income in 2010 ringgit, so price rises are taken out.", "Pendapatan isi rumah median dalam ringgit 2010, jadi kesan kenaikan harga sudah diambil kira."),
          LM.line([ser("an_household_income_national", "year", "income_median_real_2010rm", t("Real median household income (2010 RM)", "Pendapatan isi rumah median benar (RM 2010)"), 0)], { xKind: "y", fmt: (y) => n(y, 0), title: t("Real median household income", "Pendapatan isi rumah median benar") }))),
      group("poverty", t("Poverty over time", "Kemiskinan dari semasa ke semasa"), t("The long run, and the years since the poverty line was raised.", "Trend jangka panjang, dan keadaan sejak garis kemiskinan dinaikkan."),
        card(t("Poverty over the long run", "Kemiskinan jangka panjang"), t(`DOSM raised the poverty line in ${LM.per("poverty.absolute.2019")}. On the new line, ${LM.per("poverty.absolute.2016_new_line")} was ${v("poverty.absolute.2016_new_line")}%, so the jump is not a rise in poverty.`, `DOSM menaikkan garis kemiskinan pada ${LM.per("poverty.absolute.2019")}. Dengan garis baharu, kadar ${LM.per("poverty.absolute.2016_new_line")} ialah ${v("poverty.absolute.2016_new_line")}%, jadi lonjakan itu bukan kenaikan kemiskinan.`),
          LM.line([ser("an_poverty_national", "year", "absolute", t("Absolute", "Mutlak"), 0), ser("an_poverty_national", "year", "hardcore", t("Hardcore", "Tegar"), 1)], { unit: "%", xKind: "y", title: t("Poverty rate", "Kadar kemiskinan"), breakYear: Number(LM.per("poverty.absolute.2019")) })),
        card(t("Poverty since the series break", "Kemiskinan sejak garis baharu"), t("Absolute, hardcore and relative poverty from the first year after the break in the series. Absolute and hardcore use a poverty line; relative poverty is DOSM's own measure and is not reproduced here.", "Kemiskinan mutlak, tegar dan relatif dari tahun pertama selepas garis kemiskinan ditukar. Mutlak dan tegar menggunakan garis kemiskinan; kemiskinan relatif ialah ukuran DOSM sendiri dan tidak dikira semula di sini."),
          LM.line([ser("an_poverty_national", "year", "absolute", t("Absolute", "Mutlak"), 0, since19), ser("an_poverty_national", "year", "hardcore", t("Hardcore", "Tegar"), 1, since19), ser("an_poverty_national", "year", "relative", t("Relative", "Relatif"), 2, since19)], { xKind: "y", unit: "%", title: t("Poverty rates since the series break (%)", "Kadar kemiskinan sejak garis kemiskinan baharu (%)") }),
          t("Earlier years are on a different basis and are left out of this chart (see the note at the bottom).", "Tahun-tahun sebelumnya menggunakan ukuran berbeza dan dikecualikan daripada carta ini (lihat nota di bahagian bawah)."))),
      group("places", t("Income and poverty by state", "Pendapatan dan kemiskinan mengikut negeri"), t("Poverty, median income and inequality in each state.", "Kemiskinan, pendapatan median dan ketidaksamarataan di setiap negeri."),
        card(t("Poverty rate by state", "Kadar kemiskinan mengikut negeri"), t(`Share of households below the poverty line, ${LM.per("state.hh.poverty.highest")}.`, `Bahagian isi rumah di bawah garis kemiskinan, ${LM.per("state.hh.poverty.highest")}.`),
          LM.tilemap(st.map((r) => ({ state: r.state, value: r.poverty_pct })), { unit: "%", periods: statePeriods("hh_poverty_state", "poverty_absolute", "y", since19), valueLabel: t("Poverty rate", "Kadar kemiskinan"), title: t("Poverty rate by state, tile map (%)", "Kadar kemiskinan mengikut negeri, peta petak (%)") }), t("Schematic tile map: not to scale and not a boundary map.", "Peta petak ini hanya gambaran: ia tidak mengikut skala atau sempadan sebenar.")),
        card(t("Median household income by state", "Pendapatan isi rumah median mengikut negeri"), t(`Monthly, ${LM.per("state.hh.income_median.highest")}. Highest ${LM.raw("state.hh.income_median.highest")?.label}; lowest ${LM.raw("state.hh.income_median.lowest")?.label}.`, `Bulanan, ${LM.per("state.hh.income_median.highest")}. Tertinggi ${LM.raw("state.hh.income_median.highest")?.label}; terendah ${LM.raw("state.hh.income_median.lowest")?.label}.`),
          LM.bars([...st].sort((a, b) => b.income_median - a.income_median).map((r) => ({ label: r.state, value: r.income_median })), { periods: statePeriods("hh_income_state", "income_median", "y"), fmt: rm0, title: t("Median household income by state (RM)", "Pendapatan isi rumah median mengikut negeri (RM)") })),
        card(t("Inequality by state", "Ketidaksamarataan mengikut negeri"), t(`Gini coefficient of household income, ${LM.per("state.hh.gini.highest")}. Highest ${LM.raw("state.hh.gini.highest")?.label}; lowest ${LM.raw("state.hh.gini.lowest")?.label}.`, `Pekali Gini pendapatan isi rumah, ${LM.per("state.hh.gini.highest")}. Tertinggi ${LM.raw("state.hh.gini.highest")?.label}; terendah ${LM.raw("state.hh.gini.lowest")?.label}.`),
          LM.tilemap(st.map((r) => ({ state: r.state, value: r.gini })), { periods: statePeriods("hh_inequality_state", "gini", "y"), fmt: (x) => n(x, 2), valueLabel: "Gini", title: t("Gini coefficient by state, tile map", "Pekali Gini mengikut negeri, peta petak") }), t("Schematic tile map: not to scale and not a boundary map.", "Peta petak ini hanya gambaran: ia tidak mengikut skala atau sempadan sebenar.")),
        card(t("Income and poverty by state", "Pendapatan dan kemiskinan mengikut negeri"), t("Each dot is one state or territory.", "Setiap titik ialah negeri atau wilayah."),
          LM.scatter(st.map((r) => ({ x: r.income_median, y: r.poverty_pct, label: r.state.replace("W.P. ", "") })), { xLabel: t("Median household income, RM", "Pendapatan median isi rumah, RM"), yLabel: t("Poverty rate, %", "Kadar kemiskinan, %"), fmtX: rm0, fmtY: (x) => n(x, 1), trend: true, labelN: 4, title: t("Income against poverty, by state", "Pendapatan berbanding kemiskinan, mengikut negeri") }), t("Correlation, not cause.", "Korelasi, bukan sebab."))),
      group("more", t("Pay comparison and full state table", "Perbandingan gaji dan jadual penuh negeri"), t("Household income beside individual pay, every state in one table, and what goes with poverty.", "Pendapatan isi rumah berbanding gaji individu, semua negeri dalam satu jadual, dan apa yang berkait dengan kemiskinan."),
        card(t("Household income against individual pay", "Pendapatan isi rumah berbanding gaji individu"), t(`Median household income divided by median individual wage. It was ${v("hh.household_over_wage.latest", 2)} in ${LM.per("hh.household_over_wage.latest")}. The two come from different surveys and measure different units, so the ratio is descriptive only.`, `Pendapatan isi rumah median dibahagi gaji individu median. Ia ${v("hh.household_over_wage.latest", 2)} pada ${LM.per("hh.household_over_wage.latest")}. Kedua-duanya daripada survei berbeza dan mengukur unit berbeza, jadi nisbah ini sekadar gambaran.`),
          LM.line([ser("an_household_vs_wage", "year", "ratio_household_over_wage", t("Household income / individual wage", "Pendapatan isi rumah / gaji individu"), 0)], { xKind: "y", fmt: (y) => n(y, 2), title: t("Household median income divided by median wage", "Pendapatan isi rumah median dibahagi gaji median") })),
        card(t("State table", "Jadual negeri"), t("Income, spending, inequality and poverty for every state. Monthly surplus is mean income minus mean spending; it is not a measure of savings.", "Pendapatan, perbelanjaan, ketidaksamarataan dan kemiskinan bagi setiap negeri. Lebihan bulanan ialah purata pendapatan tolak purata perbelanjaan; ia bukan ukuran simpanan."), LM.sortTable([
          { key: "state", label: t("State", "Negeri") }, { key: "income_median", label: t("Median income RM", "Pendapatan median RM"), fmt: f(0) }, { key: "income_mean", label: t("Mean income RM", "Pendapatan purata RM"), fmt: f(0) }, { key: "expenditure_mean", label: t("Mean spending RM", "Perbelanjaan purata RM"), fmt: f(0) },
          { key: "spend_share_of_mean_income_pct", label: t("Spending share %", "Bahagian perbelanjaan %"), fmt: f(1) }, { key: "monthly_surplus_rm", label: t("Monthly surplus RM", "Lebihan bulanan RM"), fmt: f(0) }, { key: "gini", label: t("Gini", "Gini"), fmt: f(3) }, { key: "poverty_pct", label: t("Poverty %", "Kemiskinan %"), fmt: f(1) },
          { key: "income_median_real_change_2022_latest_pct", label: t("Real income change %", "Perubahan pendapatan benar %"), fmt: f(1) }], st, { label: t("State household table", "Jadual isi rumah negeri"), sort: "poverty_pct", dir: -1 }),
          t(`Click a column heading to sort. The real income change is over ${LM.per("state.hh.real_income_change.highest").replace("..", "-")}.`, `Klik tajuk lajur untuk menyusun jadual. Perubahan pendapatan benar sepanjang ${LM.per("state.hh.real_income_change.highest").replace("..", "-")}.`), true),
        card(t("What goes with poverty across states", "Apa yang berkait dengan kemiskinan merentas negeri"), t(`Correlations between state indicators (${cors[0].n} states). Pearson measures straight-line association; Spearman uses ranks and is less affected by one extreme state. Association between states, not cause.`, `Korelasi antara penunjuk negeri (${cors[0].n} negeri). Pearson mengukur kaitan garis lurus; Spearman menggunakan kedudukan dan kurang dipengaruhi oleh satu negeri yang jauh berbeza. Kaitan antara negeri, bukan sebab.`), LM.sortTable([
          { key: "a", label: t("Indicator A", "Penunjuk A") }, { key: "b", label: t("Indicator B", "Penunjuk B") }, { key: "pearson", label: "Pearson", fmt: f(2) }, { key: "range_low", label: t(`${CONF}% range, low`, `Julat ${CONF}%, bawah`), fmt: f(2) }, { key: "range_high", label: t(`${CONF}% range, high`, `Julat ${CONF}%, atas`), fmt: f(2) }, { key: "pearson_without_one", label: t("Without one state", "Tanpa satu negeri"), fmt: (x, r) => `${n(x, 2)} (${r.left_out.replace("W.P. ", "")})` }, { key: "spearman", label: "Spearman", fmt: f(2) }], cors, { label: t("State correlations", "Korelasi negeri"), sort: "spearman", dir: 1 }),
          t("The range and the column without one state belong to Pearson. A range that includes zero shows no clear link. The column takes out the state that supports the link most: if the figure falls a lot, the link rests on that state.", "Julat dan lajur tanpa satu negeri adalah bagi Pearson. Julat yang merangkumi sifar menunjukkan tiada kaitan jelas. Lajur itu mengeluarkan negeri yang paling menyokong kaitan: jika angkanya jatuh banyak, kaitan itu bergantung pada negeri tersebut."), true)),
      cav("W06"));
  }

  // ------------------------------------------------------------------ about and method
  // Where a visitor can report a mistake. Leave empty until a public channel exists; the contact line is then left out rather than shown broken.
  const CONTACT_URL = "";
  const CCBY = ["CC", "BY", "4" + ".0"].join(" "); // licence name, not data
  function about() {
    const checks = window.CHECKS || [], meta = window.DATA.meta, nOf = (s) => checks.filter((c) => c.status === s).length;
    const tables = Object.keys(meta).filter((k) => !k.startsWith("_")).length, latest = LM.dstr(meta._latest_monthly, "m"), cpiTo = LM.dstr(meta.cpi_2d.to, "m");
    const li = (...parts) => h("li", {}, ...parts);
    const ext = (href, text) => h("a", { href, target: "_blank", rel: "noopener" }, text);
    return page(t("About and method", "Tentang dan kaedah"), t("Who made this, where the numbers come from, how they are produced and how to check them.", "Siapa membuatnya, dari mana angka datang, bagaimana ia dihasilkan dan bagaimana menyemaknya."),
      h("div", { class: "kpis" },
        kpi(t("Source", "Sumber"), "DOSM", t("Department of Statistics Malaysia, via OpenDOSM", "Jabatan Perangkaan Malaysia, melalui OpenDOSM")),
        kpi(t("Latest labour data", "Data buruh terkini"), latest, t(`Prices to ${cpiTo}`, `Harga hingga ${cpiTo}`)),
        kpi(t("Automated checks", "Semakan automatik"), `${nOf("pass")}`, t(`passed; ${nOf("warn")} warnings, ${nOf("fail")} failures`, `lulus; ${nOf("warn")} amaran, ${nOf("fail")} gagal`)),
        kpi(t("Official tables used", "Jadual rasmi digunakan"), `${tables}`, t(`Open data, ${CCBY}`, `Data terbuka, ${CCBY}`))),
      h("div", { class: "grid" },
        card(t("What this site is for", "Kegunaan laman ini"), "", h("ul", {},
          li(t("See how Malaysia's labour market is doing: jobs, pay and prices.", "Lihat keadaan pasaran buruh Malaysia: pekerjaan, gaji dan harga.")),
          li(t("Compare your own pay or household income with other Malaysians.", "Bandingkan gaji atau pendapatan isi rumah anda dengan rakyat Malaysia lain.")),
          li(t("Check every number and where it comes from.", "Semak setiap angka dan dari mana ia datang.")))),
        card(t("How the numbers are made", "Bagaimana angka dihasilkan"), "", h("ol", {},
          li(t(`Download the official open tables (${tables} tables): all from OpenDOSM except one, shop prices from KPDN PriceCatcher.`, `Muat turun jadual terbuka rasmi (${tables} jadual): semuanya daripada OpenDOSM kecuali satu, iaitu harga kedai daripada PriceCatcher KPDN.`)),
          li(t(`Run ${checks.length} automated checks. A failure stops publishing; a warning is shown, never silently fixed.`, `Jalankan ${checks.length} semakan automatik. Kegagalan menghentikan penerbitan; amaran dipaparkan, bukan dibetulkan secara senyap.`)),
          li(t("Compute rates, shares, real (after-price) values and comparisons from those tables only.", "Kira kadar, bahagian, nilai benar (selepas inflasi) dan perbandingan daripada jadual itu sahaja.")),
          li(t("Rebuild and publish automatically; the site looks for new DOSM data every day.", "Bina semula dan terbitkan laman secara automatik; laman ini mencari data DOSM baharu setiap hari.")))),
        card(t("Found a mistake?", "Jumpa kesilapan?"), "", h("div", {},
          h("p", {}, t("A short form asks which page, which number and what you expected to see. To have the page filled in for you, use Report a problem at the bottom of that page.", "Borang ringkas akan bertanya halaman, angka yang silap, dan angka yang anda jangkakan. Supaya halaman diisi secara automatik, guna Laporkan masalah di bahagian bawah halaman itu.")),
          h("p", {}, ext(LM.reportUrl(), t("Report a problem on GitHub", "Laporkan masalah di GitHub"))),
          h("p", { class: "note" }, t("Reports are public and need a free GitHub account. Do not include your pay or other personal details.", "Laporan boleh dibaca umum dan memerlukan akaun GitHub percuma. Jangan masukkan gaji atau butiran peribadi anda.")))),
        card(t("How current is it", "Data terkini setakat ini"), "", h("ul", {},
          li(t(`Labour force survey: ${latest}.`, `Survei tenaga buruh: ${latest}.`)),
          li(t(`Consumer prices: ${cpiTo}.`, `Harga pengguna: ${cpiTo}.`)),
          li(t("Pay, household and population tables are yearly, so they run to the latest year DOSM has published.", "Jadual gaji, isi rumah dan penduduk adalah tahunan, jadi angkanya setakat tahun terakhir yang diterbitkan DOSM.")),
          li(t("Each page and chart names its period.", "Setiap halaman dan carta menyatakan tempohnya.")))),
        card(t("Install it on your phone", "Pasang di telefon anda"), t("Open it like an app, with its own icon and no browser bar. It is the same site, not a separate download.", "Buka seperti aplikasi, dengan ikon sendiri dan tanpa bar pelayar. Ia laman yang sama, bukan muat turun berasingan."), h("div", { id: "install" },
          h("ul", {},
            li(h("strong", {}, "Android (Chrome): "), t("open the browser menu, then choose Install app or Add to Home screen.", "buka menu pelayar, kemudian pilih Install app atau Add to Home screen.")),
            li(h("strong", {}, "iPhone (Safari): "), t("tap the Share button, then Add to Home Screen.", "ketik butang Share, kemudian Add to Home Screen.")),
            li(h("strong", {}, t("Computer (Chrome or Edge): ", "Komputer (Chrome atau Edge): "), ), t("use the install icon at the end of the address bar.", "guna ikon pasang di hujung bar alamat."))),
          LM.installEvent ? h("button", { type: "button", class: "tool story-next", onclick: () => { const ev = LM.installEvent; LM.installEvent = null; ev.prompt(); } }, t("Install now", "Pasang sekarang")) : ""),
          t("The figures always load from the internet; offline, the app opens but shows a message instead of numbers.", "Angka sentiasa dimuatkan dari internet; luar talian, aplikasi terbuka tetapi memaparkan mesej, bukan angka.")),
        card(t("What to be careful about", "Perkara yang perlu diberi perhatian"), "", h("ul", {},
          li(t("This is an independent analysis, not an official DOSM product, and it has not been independently audited.", "Ini analisis bebas, bukan produk rasmi DOSM, dan belum diaudit secara bebas.")),
          li(t("Some figures are estimates. They are labelled, and the reason is in the Notes.", "Sesetengah angka ialah anggaran. Angka itu dilabel, dan sebabnya diterangkan dalam Nota.")),
          li(t("Comparisons show association, not cause.", "Perbandingan menunjukkan kaitan, bukan sebab.")),
          li(t("Small areas rest on small samples; read them as a rough guide.", "Kawasan kecil berasaskan sampel kecil; baca sebagai panduan kasar.")),
          li(t("The full list of checks and quirks is on the Data quality page.", "Senarai penuh semakan dan keanehan ada di halaman Kualiti data.")))),
        card(t("Who is behind it", "Siapa di sebalik laman ini"), "", h("div", {},
          h("p", {}, t(`Made by BRODYN | Business Intelligence & Analytics, a brand of Brodyn Enterprise, a business registered in Malaysia (SSM no. ${LM.SSM}). The project is independent of DOSM and of any employer or client.`, `Dibuat oleh BRODYN | Business Intelligence & Analytics, jenama Brodyn Enterprise, perniagaan yang berdaftar di Malaysia (No. SSM ${LM.SSM}). Projek ini bebas dan tidak mewakili DOSM atau mana-mana majikan atau klien.`)),
          CONTACT_URL ? h("p", {}, t("Found a mistake or have a question? ", "Jumpa kesilapan atau ada soalan? "), ext(CONTACT_URL, t("Tell us here", "Beritahu di sini"))) : "")),
        card(t("Licences and credit", "Lesen dan kredit"), "", h("ul", {},
          li(t(`Data: DOSM via OpenDOSM, and KPDN PriceCatcher via data.gov.my, ${CCBY}. The data was changed here: filtered, aggregated, combined and deflated.`, `Data: DOSM melalui OpenDOSM, dan PriceCatcher KPDN melalui data.gov.my, ${CCBY}. Data diubah di sini: ditapis, dikumpul, digabung dan dilaraskan mengikut harga.`)),
          li(t(`Text and charts: ${CCBY}. Code: MIT.`, `Teks dan carta: ${CCBY}. Kod: MIT.`)),
          li(t("Source of the data: the OpenDOSM portal, open.dosm.gov.my; shop prices from data.gov.my", "Sumber data: portal OpenDOSM, open.dosm.gov.my; harga kedai daripada data.gov.my"))))));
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
    return page(t("Data quality and sources", "Kualiti data dan sumber"), t("Every build re-checks the data. Failures stop the build; warnings are quirks in the official data that are reported, not silently corrected.", "Setiap kali laman dikemas kini, data disemak semula. Kegagalan menghentikan penerbitan; amaran ialah keanehan data rasmi yang dilaporkan, bukan dibetulkan secara senyap."),
      h("div", { class: "grid" },
        card(t("Checks", "Semakan"), t(`${checks.length} checks: ${checks.filter((c) => c.status === "pass").length} pass, ${checks.filter((c) => c.status === "warn").length} warnings, ${checks.filter((c) => c.status === "fail").length} failures.`, `${checks.length} semakan: ${checks.filter((c) => c.status === "pass").length} lulus, ${checks.filter((c) => c.status === "warn").length} amaran, ${checks.filter((c) => c.status === "fail").length} gagal.`),
          h("div", {}, h("div", { class: "filters" }, btn("all", t("All", "Semua")), btn("warn", t("Warnings", "Amaran")), btn("pass", t("Passing", "Lulus")), btn("fail", t("Failures", "Gagal"))), body), t("Check text is in English.", "Teks semakan dalam bahasa Inggeris."), true),
        card(t("Sources", "Sumber"), t(`${srcs.length} official tables: OpenDOSM, and one from KPDN PriceCatcher.`, `${srcs.length} jadual rasmi: OpenDOSM, dan satu daripada PriceCatcher KPDN.`), LM.sortTable([
          { key: "name", label: t("Table", "Jadual") }, { key: "rows", label: t("Rows", "Baris"), fmt: (x) => n(x, 0) }, { key: "from", label: t("From", "Dari"), fmt: (x) => (x ? String(x).slice(0, 7) : "—") }, { key: "to", label: t("To", "Hingga"), fmt: (x) => (x ? String(x).slice(0, 7) : "—") },
        ], srcs.map(([name, m]) => ({ name, rows: m.rows, from: m.from, to: m.to })), { label: t("Sources", "Sumber") }), t("Some tables are lighter on the site than in the repository (filtered to headline series).", "Sesetengah jadual di laman ini lebih ringkas berbanding dalam repositori (ditapis kepada siri utama)."), true)));
  }

  // ------------------------------------------------------------------ for researchers: how to cite, what the measures mean, where they stop, and the tables to take away
  // Source tables with no page of their own on the OpenDOSM catalogue (checked 22 December 2026): listed without a link rather than with a broken one.
  const NO_CATALOGUE = ["cpi_2d", "cpi_2d_annual", "cpi_2d_annual_inflation", "cpi_2d_core", "cpi_2d_lowincome", "cpi_2d_state", "cpi_2d_strata", "mei", "pricecatcher_state", "productivity_annual_p14"];
  // The full list needs a file that other pages never load. Until it arrives the tables already here are listed; if it fails, say so and offer another try.
  function downloads(draw) {
    const box = h("div", {}), note = h("p", { class: "note", role: "status" });
    const get = async () => {
      box.replaceChildren(draw());
      if (window.DATA_MORE) return;
      note.textContent = t("Loading the source tables…", "Memuatkan jadual sumber…");
      if (await LM.loadMore()) { note.textContent = ""; box.replaceChildren(draw()); }
      else note.replaceChildren(t("The source tables could not be loaded. ", "Jadual sumber tidak dapat dimuatkan. "), h("button", { type: "button", class: "linkish", onclick: get }, t("Try again", "Cuba lagi")));
    };
    get();
    return h("div", {}, note, box);
  }
  function research() {
    const meta = window.DATA.meta, latest = LM.dstr(meta._latest_monthly, "m");
    const info = { title: "Malaysia Labour Market Intelligence", period: "", url: new URL(LM.href("overview"), location.href).href };
    const status = h("p", { class: "note", role: "status" });
    const cite = (label, text) => h("div", {}, h("p", {}, h("strong", {}, label)), h("pre", { class: "cite", tabindex: "0" }, text),
      h("button", { type: "button", class: "tool", onclick: async () => {
        try { await navigator.clipboard.writeText(text); status.textContent = t("Copied.", "Disalin."); }
        catch (e) { status.textContent = t("Copying is blocked here. Select the text and copy it.", "Penyalinan disekat di sini. Pilih teks dan salin."); }
      } }, t(`Copy ${label}`, `Salin ${label}`)));
    const li = (name, text) => h("li", {}, h("strong", {}, name + ": "), text);
    const catalogue = document.querySelector('meta[name="catalogue-url"]').content;
    const sources = Object.keys(meta).filter((k) => !k.startsWith("_")).sort();
    const setsNow = () => [...Object.entries(window.DATA.derived).map(([name, d]) => ({ name, d, kind: t("Calculated here", "Dikira di sini") })),
      ...Object.entries({ ...window.DATA.tables, ...((window.DATA_MORE || {}).tables || {}) }).sort(([a], [b]) => (a < b ? -1 : 1)).map(([name, d]) => ({ name, d, kind: t("Source, as used here", "Sumber, seperti digunakan di sini") }))];
    const dl = (s) => h("button", { type: "button", class: "linkish", "aria-label": t(`Download ${s.name} as CSV`, `Muat turun ${s.name} sebagai CSV`), onclick: () => LM.downloadCsv([[s.d.cols, ...s.d.rows]], s.name + ".csv") }, "CSV");
    return page(t("For researchers", "Untuk penyelidik"), t("How to cite this site, what the measures mean, where they stop, and the tables to download.", "Cara memetik laman ini, maksud setiap ukuran, hadnya, dan jadual untuk dimuat turun."),
      h("div", { class: "grid" },
        h("section", { class: "card wide" }, h("h2", {}, t("How to cite", "Cara memetik")),
          h("p", {}, t("For a figure DOSM publishes, cite DOSM (Data source: Department of Statistics Malaysia). Cite this site for what it calculated, such as real wages or comparisons. Each chart also has its own citation under \"Cite or share\".", "Bagi angka yang diterbitkan DOSM, petik DOSM (Sumber data: Jabatan Perangkaan Malaysia). Petik laman ini bagi kiraannya sendiri, seperti gaji benar atau perbandingan. Setiap carta juga ada petikannya di bawah \"Petik atau kongsi\".")),
          cite("APA", LM.citeApa(info)), cite("BibTeX", LM.citeBibtex(info)), status,
          h("p", { class: "note" }, t(`Figures are rebuilt when DOSM publishes new data (monthly labour data to ${latest}), so give the date you took them. This site is independent and has not been independently audited.`, `Angka dibina semula apabila DOSM menerbitkan data baharu (data buruh bulanan hingga ${latest}), jadi nyatakan tarikh anda mengambilnya. Laman ini bebas dan belum diaudit secara bebas.`))),
        card(t("What the measures mean", "Maksud ukuran"), "", h("ul", {},
          li(t("Unemployment rate", "Kadar pengangguran"), t("unemployed people as a share of the labour force.", "peratusan penganggur dalam tenaga buruh.")),
          li(t("Participation rate", "Kadar penyertaan"), t("the labour force as a share of the working-age population.", "peratusan penduduk umur bekerja yang berada dalam tenaga buruh.")),
          li(t("Employment to population ratio", "Nisbah pekerjaan kepada penduduk"), t("employed people as a share of the working-age population.", "peratusan penduduk umur bekerja yang sedang bekerja.")),
          li(t("Real wage", "Gaji benar"), t("pay adjusted by this site with the consumer price index (2010 = 100). It is not DOSM's own real wage series.", "gaji yang dilaraskan oleh laman ini dengan indeks harga pengguna (2010 = 100). Ia bukan siri gaji benar DOSM.")),
          li(t("Skill-related underemployment", "Guna tenaga tidak penuh berkaitan kemahiran"), t("people with a tertiary education working in semi-skilled or low-skilled jobs.", "orang berpendidikan tinggi yang bekerja dalam pekerjaan separuh mahir atau berkemahiran rendah.")),
          li(t("Median", "Median"), t("the middle value: half are below it and half above.", "nilai tengah: separuh di bawahnya dan separuh di atasnya.")))),
        card(t("Read before you compare", "Baca sebelum membandingkan"), "", h("div", {}, cav("A16"), cav("W03"), cav("A24"), cav("A05"),
          h("p", {}, h("a", { href: "#/quality" }, t("All automated checks and warnings", "Semua semakan automatik dan amaran"))))),
        card(t("Reuse", "Guna semula"), "", h("ul", {},
          h("li", {}, t(`Calculated tables, charts and text: ${CCBY}, credit BRODYN.`, `Jadual kiraan, carta dan teks: ${CCBY}, kreditkan BRODYN.`)),
          h("li", {}, t(`Source data: Department of Statistics Malaysia, via OpenDOSM, ${CCBY} (one table unconfirmed). Shop prices (pricecatcher_state): KPDN PriceCatcher, via data.gov.my, ${CCBY}, summarised here by state.`, `Data sumber: Jabatan Perangkaan Malaysia, melalui OpenDOSM, ${CCBY} (satu jadual belum disahkan). Harga kedai (pricecatcher_state): PriceCatcher KPDN, melalui data.gov.my, ${CCBY}, diringkaskan di sini mengikut negeri.`)),
          h("li", {}, t("Do not suggest that DOSM endorses your work.", "Jangan beri gambaran bahawa DOSM menyokong kerja anda.")))),
        card(t("Download the tables", "Muat turun jadual"), t("The tables behind this site, as CSV. Table names match the project's files.", "Jadual yang digunakan oleh laman ini, dalam CSV. Nama jadual sepadan dengan fail projek."),
          downloads(() => LM.sortTable([{ key: "name", label: t("Table", "Jadual") }, { key: "get", label: t("Download", "Muat turun"), fmt: (_, r) => dl(r) }, { key: "rows", label: t("Rows", "Baris"), fmt: (x) => n(x, 0) }, { key: "kind", label: t("Kind", "Jenis") }],
            setsNow().map((s) => ({ name: s.name, kind: s.kind, rows: s.d.rows.length, get: s.name, d: s.d })), { label: t("Download the tables", "Muat turun jadual"), cls: "dl-table" })),
          t("Some source tables are filtered to what the charts need. For the full official table, use the links below.", "Sesetengah jadual sumber ditapis kepada keperluan carta. Untuk jadual rasmi penuh, guna pautan di bawah."), true),
        card(t("Official source tables", "Jadual sumber rasmi"), t("Each name opens its page on the OpenDOSM catalogue. A name without a link has no page of its own there.", "Setiap nama membuka halamannya dalam katalog OpenDOSM. Nama tanpa pautan tiada halaman sendiri di sana."),
          h("ul", { class: "src-list" }, sources.map((name) => h("li", {}, NO_CATALOGUE.includes(name) ? name : h("a", { href: `${catalogue}/${name}`, target: "_blank", rel: "noopener" }, name)))), "", true)));
  }

  LM.routes.push(
    { id: "overview", g: "start", en: "Overview", ms: "Ringkasan", title: ["Malaysia labour market: unemployment, pay and prices", "Pasaran buruh Malaysia: pengangguran, gaji dan harga"], render: overview },
    { id: "me", g: "start", en: "Where do I stand?", ms: "Di mana kedudukan saya?", title: ["Compare your salary with other Malaysians", "Bandingkan gaji anda dengan rakyat Malaysia lain"], render: meView },
    { id: "jobs", g: "work", en: "Jobs", ms: "Pekerjaan", title: ["Malaysia unemployment rate, overall and youth", "Kadar pengangguran Malaysia, keseluruhan dan belia"], render: jobs },
    { id: "pay", g: "work", en: "Pay", ms: "Gaji", title: ["Median salary in Malaysia, before and after inflation", "Gaji median Malaysia sebelum dan selepas inflasi"], render: pay },
    { id: "wages", g: "work", en: "Pay by group", ms: "Gaji mengikut kumpulan", title: ["Malaysia salary by occupation, age and industry", "Gaji Malaysia mengikut pekerjaan, umur dan industri"], render: wages },
    { id: "meanmedian", g: "work", en: "Mean vs median pay", ms: "Gaji purata lawan median", title: ["Mean vs median salary in Malaysia", "Beza gaji purata dan gaji median Malaysia"], render: meanMedian },
    { id: "prices", g: "living", en: "Prices", ms: "Harga", title: ["Malaysia inflation and food prices", "Inflasi dan harga makanan di Malaysia"], render: prices },
    { id: "states", g: "places", en: "States", ms: "Negeri", title: ["Unemployment and salary by state in Malaysia", "Kadar pengangguran dan gaji mengikut negeri"], render: states },
    { id: "districts", g: "places", en: "Districts", ms: "Daerah", title: ["Poverty and household income by district, Malaysia", "Kemiskinan dan pendapatan isi rumah mengikut daerah"], render: districts },
    { id: "constituencies", g: "places", en: "Parliament and DUN", ms: "Parlimen dan DUN", title: ["Unemployment by parliament and DUN seat, Malaysia", "Kadar pengangguran mengikut parlimen dan DUN"], render: constituencies },
    { id: "economy", g: "economy", en: "Economy", ms: "Ekonomi", title: ["Malaysia GDP growth and jobs", "Pertumbuhan KDNK dan pekerjaan di Malaysia"], render: economy },
    { id: "sectors", g: "economy", en: "Sector productivity", ms: "Produktiviti sektor", title: ["Labour productivity by sector in Malaysia", "Produktiviti buruh Malaysia mengikut sektor"], render: sectors },
    { id: "exports", g: "economy", en: "Exports and jobs", ms: "Eksport dan pekerjaan", title: ["Malaysia exports and manufacturing jobs", "Eksport Malaysia dan pekerjaan pembuatan"], render: exportsPage },
    { id: "people", g: "economy", en: "Population and labour force", ms: "Penduduk dan tenaga buruh", title: ["Malaysia ageing population and labour force", "Penduduk menua dan tenaga buruh Malaysia"], render: people },
    { id: "households", g: "living", en: "Households and poverty", ms: "Isi rumah dan kemiskinan", title: ["Household income and poverty rate in Malaysia", "Pendapatan isi rumah dan kadar kemiskinan Malaysia"], render: households },
    { id: "research", g: "data", en: "For researchers", ms: "Untuk penyelidik", title: ["Malaysia labour data: citation, definitions, CSV", "Data buruh Malaysia: petikan, definisi dan CSV"], render: research },
    { id: "about", g: "data", en: "About and method", ms: "Tentang dan kaedah", title: ["About this site and its method", "Tentang laman ini dan kaedahnya"], render: about },
    { id: "quality", g: "data", en: "Data quality", ms: "Kualiti data", title: ["Data quality and automated checks", "Kualiti data dan semakan automatik"], render: quality });
  LM.start();
})();
