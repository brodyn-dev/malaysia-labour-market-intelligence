"use strict";
/* Explore layer: wraps every chart with a filter panel that suits its type and a plain description worked out from the figures on show.
 * The description, the data table, the CSV and the picture always follow the filter. Loaded after charts.js and before views.js. */
(function () {
  const LM = window.LM, h = LM.h;
  const t = (...a) => LM.t(...a), n = (...a) => LM.n(...a);
  const yearOf = (x) => new Date(x).getUTCFullYear();
  const ok = (v) => v != null && !Number.isNaN(v);
  const YEAR_MS = 365.25 * 864e5;

  // ---------- wording
  const tidy = (s) => (s || "").replace(/,? (tile map|peta petak)\b/i, "").replace(/\s*\((RM|%)\)\s*$/, "").trim();
  /** A description is a list of blocks { head, items: [{ label, cls, rest }], text }, so the page can show one line per series and still copy it as prose. */
  const flat = (blocks) => blocks.map((b) => (b.head ? b.head + ": " : "") + (b.items ? join(b.items.map((i) => i.label + i.rest)) : "") + (b.text || "")).join(" ");
  const blocksOf = (said) => { if (typeof said !== "string") return said || []; const at = said.indexOf(": "); return !said ? [] : at < 0 ? [{ text: said }] : [{ head: said.slice(0, at), text: said.slice(at + 2) }]; };
  const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const paint = (blocks) => blocks.flatMap((b) => (b.items && b.items.length > 1
    ? [h("p", { class: "say" }, h("strong", {}, b.head)), h("ul", { class: "say-l" }, b.items.map((i) => h("li", {}, h("span", { class: `sq s${i.cls % 6}`, "aria-hidden": "true" }), h("span", {}, h("strong", {}, i.label), i.rest)))), b.text ? h("p", { class: "say" }, b.text.trim()) : ""]
    : [h("p", { class: "say" }, b.head ? h("strong", {}, b.head + ". ") : "", capital((b.items ? join(b.items.map((i) => i.label + i.rest)) : "") + (b.text || "")))])).filter(Boolean);
  const join = (parts) => parts.join("; ") + ".";
  /** How to write a value in a sentence: percent, ringgit or a plain number, read from the chart's own unit and title. */
  function unitOf(opts, labels) {
    const text = [opts.title, opts.valueLabel, ...(labels || [])].join(" "), fmt = opts.fmt || ((v) => n(v, 1));
    const pct = /^%/.test(opts.unit || ""), money = !pct && (opts.unit === "RM" || /\bRM\b/.test(text)), bn = /RM (billion|bilion)/.test(text);
    const write = (v, d) => (money ? `${v < 0 ? "-" : ""}RM ${fmt(Math.abs(v)).replace(/^RM\s*/, "")}${bn ? t(" billion", " bilion") : ""}` : (d ? n(v, d) : fmt(v)) + (opts.unit || ""));
    return { pct: (pct && opts.unit === "%") || /^ (points|mata)$/.test(opts.unit || ""), money, write, grows: money || /index|indeks|= 100/i.test(text) };
  }
  const signed = (v, d = 1) => (v > 0 ? "+" : "") + n(v, d);

  /** One clause for one series: where it started, where it ended and by how much it moved. */
  function moved(s, u, kind, whole) {
    const a = s.pts[0], b = s.pts[s.pts.length - 1], gap = Math.abs(b[1] - a[1]), tenths = (x) => Math.abs(x * 10 - Math.round(x * 10)) < 1e-6;
    // A small move is given to two decimals, and so are its two ends: otherwise "3.5% to 3.0% (down 0.56)" looks like a sum gone wrong.
    const fine = u.pct && gap > 0 && gap < 1 && !(tenths(a[1]) && tenths(b[1])) ? 2 : 0, from = u.write(a[1], fine), to = u.write(b[1], fine), when = (x) => LM.date(x, kind);
    if (s.pts.length === 1) return `${s.label}: ${to} (${when(b[0])})`;
    const own = a[0] !== whole[0] || b[0] !== whole[1] ? t(` (${when(a[0])} to ${when(b[0])})`, ` (${when(a[0])} hingga ${when(b[0])})`) : "";
    if (from === to) return t(`${s.label}${own} was the same at both ends, ${to}`, `${s.label}${own} sama di awal dan akhir tempoh, ${to}`);
    const up = b[1] > a[1], diff = Math.abs(b[1] - a[1]), years = (b[0] - a[0]) / YEAR_MS;
    let by = "";
    if (u.pct) by = t(`${up ? "up" : "down"} ${n(diff, fine || 1)} percentage points`, `${up ? "naik" : "turun"} ${n(diff, fine || 1)} mata peratus`);
    else if (a[1] > 0 && b[1] > 0) {
      by = `${signed((b[1] / a[1] - 1) * 100)}%`;
      // A compound yearly rate only makes sense for amounts and indices, not for ratios.
      if (u.grows && years >= 3) { const g = signed(((b[1] / a[1]) ** (1 / years) - 1) * 100); by += t(`, or ${g}% a year compounded`, `, atau ${g}% setahun secara kompaun`); }
    } else by = t(`a change of ${u.write(b[1] - a[1])}`, `perubahan ${u.write(b[1] - a[1])}`);
    return t(`${s.label}${own} ${up ? "rose" : "fell"} from ${from} to ${to} (${by})`, `${s.label}${own} ${up ? "meningkat" : "menurun"} daripada ${from} kepada ${to} (${by})`);
  }
  /** A series that is itself a growth rate: its average says more than its two ends. */
  function averaged(s, u, kind) {
    const v = s.pts.map((p) => p[1]), b = s.pts[s.pts.length - 1], mean = v.reduce((a, x) => a + x, 0) / v.length;
    return t(`${s.label} averaged ${u.write(mean)} (range ${u.write(Math.min(...v))} to ${u.write(Math.max(...v))}) and was ${u.write(b[1])} in ${LM.date(b[0], kind)}`,
      `${s.label} berpurata ${u.write(mean)} (julat ${u.write(Math.min(...v))} hingga ${u.write(Math.max(...v))}) dan mencatat ${u.write(b[1])} pada ${LM.date(b[0], kind)}`);
  }
  // opts.breakYear: the first year on a new measurement basis. The two sides are described apart, never compared.
  // opts.breakNote: { year, text }: a caution added whenever the period shown crosses that year.
  function sayTime(series, opts) {
    const all = series.flatMap((s) => s.pts.map((p) => yearOf(p[0]))), y0 = Math.min(...all), y1 = Math.max(...all), at = opts.breakYear, bn = opts.breakNote;
    if (at && y0 < at && y1 >= at) {
      const side = (test) => sayTime(series.map((s) => ({ ...s, pts: s.pts.filter((p) => test(yearOf(p[0]))) })).filter((s) => s.pts.length), { ...opts, breakYear: null });
      return [...side((y) => y < at), { text: t(`The measurement basis changed by ${at}, so later figures are described separately.`, `Asas pengukuran berubah menjelang ${at}, jadi angka selepasnya dihuraikan berasingan.`) }, ...side((y) => y >= at)];
    }
    return [...describe(series, opts), ...(bn && y0 < bn.year && y1 >= bn.year ? [{ text: bn.text }] : [])];
  }
  function describe(series, opts) {
    const u = unitOf(opts, series.map((s) => s.label)), kind = opts.xKind || "m", xs = series.flatMap((s) => s.pts.map((p) => p[0])), whole = [Math.min(...xs), Math.max(...xs)];
    const span = t(`${LM.date(whole[0], kind)} to ${LM.date(whole[1], kind)}`, `${LM.date(whole[0], kind)} hingga ${LM.date(whole[1], kind)}`);
    // opts.sameMonth: the series has a yearly rhythm, so its change is told from the first point in the same month as the last one.
    const month = (x) => new Date(x).getUTCMonth(), told = opts.sameMonth ? series.map((s) => ({ ...s, pts: s.pts.slice(Math.max(0, s.pts.findIndex((p) => month(p[0]) === month(s.pts.at(-1)[0])))) })) : series;
    const items = told.map((s) => ({ label: s.label, cls: s.swatch ?? s.cls, rest: (opts.ref === 0 && u.pct && s.pts.length > 2 ? averaged(s, u, kind) : moved(s, u, kind, whole)).slice(s.label.length) }));
    let text = "";
    if (series.length === 1 && series[0].pts.length > 3 && opts.ref !== 0) {
      const by = [...series[0].pts].sort((a, b) => a[1] - b[1]), lo = by[0], hi = by[by.length - 1];
      text = t(` Highest ${u.write(hi[1])} in ${LM.date(hi[0], kind)}; lowest ${u.write(lo[1])} in ${LM.date(lo[0], kind)}.`, ` Tertinggi ${u.write(hi[1])} pada ${LM.date(hi[0], kind)}; terendah ${u.write(lo[1])} pada ${LM.date(lo[0], kind)}.`);
    }
    return [{ head: `${tidy(opts.title)}, ${span}`, items, text }];
  }
  const head = (opts) => tidy(opts.title) + (opts.period ? `, ${opts.period}` : "");
  // An item marked `whole` is not one of the group (the country beside its states, or a remainder): it is drawn with them, but never ranked or counted among them.
  const parted = (items) => { const own = items.filter((i) => !i.whole); return own.length ? [own, items.filter((i) => i.whole)] : [items, []]; };
  function sayItems(items, opts) {
    const [own, whole] = parted(items), u = unitOf(opts), beside = whole.map((i) => ` ${i.label}: ${u.write(i.value)}.`).join("");
    const list = own.filter((i) => ok(i.value)).sort((a, b) => b.value - a.value);
    if (!list.length) return "";
    const hi = list[0], lo = list[list.length - 1];
    if (list.length === 1) return `${head(opts)}: ${hi.label}, ${u.write(hi.value)}.${beside}`;
    const times = u.money && lo.value > 0 ? t(` The first is ${n(hi.value / lo.value, 1)} times the second.`, ` Nilai pertama ialah ${n(hi.value / lo.value, 1)} kali nilai kedua.`) : "";
    return t(`${head(opts)}: from ${u.write(hi.value)} for ${hi.label} down to ${u.write(lo.value)} for ${lo.label}, across the ${list.length} shown.`,
      `${head(opts)}: daripada ${u.write(hi.value)} bagi ${hi.label} hingga ${u.write(lo.value)} bagi ${lo.label}, antara ${list.length} yang dipaparkan.`) + times + beside;
  }
  /** Parts that add up to a total: each part with its sign, then the total. opts.parts: { total } */
  function sayParts(items, opts) {
    const u = unitOf(opts), sign = (v) => (v > 0 ? "+" : v < 0 ? "-" : "") + u.write(Math.abs(v));
    return `${head(opts)}: ${items.map((i) => `${i.label} ${sign(i.value)}`).join("; ")}. ${t("Together", "Jumlah")}: ${sign(opts.parts.total)}.`;
  }
  function sayGaps(items, opts) {
    const [own, whole] = parted(items), list = own.filter((i) => ok(i.a) && ok(i.b)).sort((x, y) => Math.abs(y.b - y.a) - Math.abs(x.b - x.a)), u = unitOf(opts), A = opts.aShort || opts.aLabel || "A", B = opts.bShort || opts.bLabel || "B";
    if (!list.length) return "";
    const one = (i) => `${i.label} (${A} ${u.write(i.a)}, ${B} ${u.write(i.b)})`, more = list.filter((i) => i.b > i.a).length, beside = whole.map((i) => ` ${one(i)}.`).join("");
    if (list.length === 1) return `${head(opts)}: ${one(list[0])}.${beside}`;
    return t(`${head(opts)}: the ${B} figure is above the ${A} figure in ${more} of the ${list.length} shown. Widest gap: ${one(list[0])}. Narrowest: ${one(list[list.length - 1])}.`,
      `${head(opts)}: angka ${B} melebihi angka ${A} bagi ${more} daripada ${list.length} yang dipaparkan. Jurang terbesar: ${one(list[0])}. Terkecil: ${one(list[list.length - 1])}.`) + beside;
  }
  function pearson(pts) {
    const mean = (k) => pts.reduce((a, p) => a + p[k], 0) / pts.length, mx = mean("x"), my = mean("y");
    let xy = 0, xx = 0, yy = 0;
    pts.forEach((p) => { xy += (p.x - mx) * (p.y - my); xx += (p.x - mx) ** 2; yy += (p.y - my) ** 2; });
    return xx && yy ? xy / Math.sqrt(xx * yy) : null;
  }
  /** How far to trust a correlation: its approximate 95% range (Fisher z) and what is left when the point that supports it most is taken out. */
  function trust(pts) {
    const few = 5, r = pts.length >= few ? pearson(pts) : null;
    if (r == null || Math.abs(r) >= 1) return { r };
    const z = Math.atanh(r), w = 1.96 / Math.sqrt(pts.length - 3), side = r < 0 ? -1 : 1;
    let left = null;
    // r without each point in turn, worked out from the sums so that hundreds of points stay quick.
    const size = pts.length, mean = (k) => pts.reduce((a, p) => a + p[k], 0) / size, mx = mean("x"), my = mean("y"), share = size / (size - 1);
    let xy = 0, xx = 0, yy = 0;
    pts.forEach((p) => { xy += (p.x - mx) * (p.y - my); xx += (p.x - mx) ** 2; yy += (p.y - my) ** 2; });
    const without = ({ x, y }) => { const dx = x - mx, dy = y - my, a = xx - share * dx * dx, b = yy - share * dy * dy, none = 1e-9; return a > none * xx && b > none * yy ? (xy - share * dx * dy) / Math.sqrt(a * b) : null; };
    pts.forEach((p) => { const q = without(p); if (q != null && (!left || side * q < side * left.r)) left = { r: q, label: p.label }; });
    // A link leans on one point when leaving that point out takes away a fifth of the scale or turns the link around.
    return { r, lo: Math.tanh(z - w), hi: Math.tanh(z + w), left, leans: !!left && !!left.label && Math.abs(r) >= 0.2 && side * (r - left.r) >= 0.2 };
  }
  LM.trust = trust; // the pages word their answers from the same test
  function sayPoints(pts, opts, mark) {
    const { r, lo, hi, left, leans } = trust(pts), fx = opts.fmtX || ((v) => n(v, 1)), fy = opts.fmtY || ((v) => n(v, 1)), a = Math.abs(r ?? 0);
    const word = a >= 0.7 ? t("strong", "kuat") : a >= 0.4 ? t("moderate", "sederhana") : a >= 0.2 ? t("weak", "lemah") : t("little or no", "sangat lemah atau tiada");
    const dir = a < 0.2 ? "" : r > 0 ? t(" positive", " positif") : t(" negative", " negatif"), hit = mark && pts.find((p) => p.label === mark);
    const range = lo == null ? "" : t(`, 95% range ${n(lo, 2)} to ${n(hi, 2)}`, `, julat 95% ${n(lo, 2)} hingga ${n(hi, 2)}`), none = lo != null && lo < 0 && hi > 0;
    const main = r == null ? t(`${pts.length} points, too few for a correlation.`, `${pts.length} titik, terlalu sedikit untuk mengira korelasi.`)
      : leans ? t(`the link depends heavily on one point. With all ${pts.length} points, Pearson r = ${n(r, 2)}${range}; without ${left.label} it is ${n(left.r, 2)}, so do not read it as a general pattern.`, `kaitan ini banyak bergantung pada satu titik. Dengan semua ${pts.length} titik, Pearson r = ${n(r, 2)}${range}; tanpa ${left.label} ia ${n(left.r, 2)}, jadi jangan anggap ia sebagai corak umum.`)
      : t(`${word}${dir} linear association (Pearson r = ${n(r, 2)}, n = ${pts.length}${range}).`, `kaitan linear${dir} yang ${word} (Pearson r = ${n(r, 2)}, n = ${pts.length}${range}).`);
    return `${head(opts)}${opts.groupName ? `, ${opts.groupName}` : ""}: ` + main
      + (r == null ? "" : (none ? t(" The range includes zero, so these figures do not show a clear link.", " Julat itu merangkumi sifar, jadi angka ini tidak menunjukkan kaitan yang jelas.") : "")
        + t(" An association does not show that one causes the other.", " Kaitan tidak membuktikan satu menyebabkan yang lain."))
      + (hit ? ` ${hit.label}: ${opts.xLabel} = ${fx(hit.x)}; ${opts.yLabel} = ${fy(hit.y)}.` : "");
  }
  function sayGrid(rows, cols, M, opts) {
    const u = unitOf(opts), cells = rows.flatMap((r, ri) => cols.map((c, ci) => ({ label: `${r}, ${c}`, value: M[ri][ci] }))).filter((c) => ok(c.value)).sort((a, b) => b.value - a.value);
    if (!cells.length) return "";
    const hi = cells[0], lo = cells[cells.length - 1];
    return t(`${head(opts)}: highest for ${hi.label} (${u.write(hi.value)}) and lowest for ${lo.label} (${u.write(lo.value)}).`, `${head(opts)}: tertinggi bagi ${hi.label} (${u.write(hi.value)}) dan terendah bagi ${lo.label} (${u.write(lo.value)}).`);
  }

  // ---------- controls
  const field = (label, control) => h("label", { class: "xf-f" }, h("span", {}, label), control);
  const select = (options, value, onchange) => h("select", { onchange: (e) => onchange(e.target.value) }, options.map(([v, text]) => h("option", { value: String(v), selected: String(v) === String(value) ? "selected" : null }, text)));
  /** Tick boxes drawn as chips. Nothing ticked means everything is shown, so picking three states takes three taps. */
  const picker = (legend, labels, chosen, change) => h("fieldset", { class: "xf-set" }, h("legend", {}, legend),
    labels.map((l) => h("label", { class: "chip" }, h("input", { type: "checkbox", value: l, onchange: (e) => { if (e.target.checked) chosen.add(l); else chosen.delete(l); change(); } }), h("span", {}, l))));

  /** build(state, change) returns the controls; view(state) returns { chart, say, active }. */
  function explorer(opts, fresh, build, view) {
    let state = fresh();
    const unit = (/\((RM|%)\)\s*$/.exec(opts.title || "") || [])[1] || (opts.unit || "").trim();
    const slot = h("div", {}), cap = h("details", { class: "cap" }), said = h("div", {}), body = h("div", { class: "xf-body", hidden: true }), note = h("span", { class: "xf-on" });
    // The card's answer and notes are written for the whole chart, so say so while a filter is on.
    const whole = h("p", { class: "note xf-whole", hidden: true }, t("The answer and notes describe the full chart.", "Jawapan dan nota merujuk carta penuh."));
    // use.js moves the button beside the card's title, and numbers the caption to match the card.
    const button = h("button", { type: "button", class: "xf-b", "aria-expanded": "false", onclick: () => { body.hidden = !body.hidden; button.setAttribute("aria-expanded", String(!body.hidden)); } }, t("Filter", "Tapis"), note);
    cap.append(h("summary", { class: "cap-h" }, t("In words", "Dalam ayat")), said);
    const reset = h("button", { type: "button", class: "tool", onclick: () => { state = fresh(); fill(); draw(true); body.querySelector("select, input")?.focus(); } }, t("Reset", "Set semula"));
    const draw = (live) => {
      const v = view(state), blocks = blocksOf(v.say), text = flat(blocks), wasOpen = !!slot.querySelector("details.alt[open]");
      if (wasOpen && v.chart) v.chart.querySelector("details.alt").open = true;
      said.replaceChildren(...paint(blocks)); LM.keepRM(said);
      // The card already gives the answer, so the words stay folded until a filter makes them the only text that fits the chart.
      if (live && !!v.active !== !!cap._active) cap.open = !!v.active;
      cap._text = text; cap.hidden = !text;
      // What a citation, a paper or a shared picture calls this figure: measure, group and period, whatever the card's plain title says.
      Object.assign(cap, { _head: blocks[0]?.head || tidy(opts.title), _unit: unit, _active: !!v.active });
      slot.replaceChildren(v.chart || h("p", { class: "note" }, t("No figures for this choice. Widen the period or press Reset.", "Tiada angka untuk pilihan ini. Luaskan tempoh atau tekan Set semula.")));
      note.textContent = v.active ? t("on", "aktif") : "";
      reset.disabled = !v.active; whole.hidden = !v.active;
      if (live) { LM.flushMount(); LM.say(text || slot.textContent); }
    };
    const change = () => draw(true);
    const fill = () => { const c = build(state, change).filter(Boolean); body.replaceChildren(...c, reset); return c.length; };
    const any = fill();
    draw(false);
    const root = h("div", { class: "xp" }, any ? button : "", any ? body : "", whole, slot, cap);
    root._draw = () => view(state).chart; // a fresh copy of what is on show, for pictures
    return root;
  }
  const personal = () => LM.current().id === "me"; // that page has its own form
  const keep = (list, chosen, key = (i) => i.label) => (chosen.size ? list.filter((i) => chosen.has(key(i))) : list);
  const base = { line: LM.line, areas: LM.areas, bars: LM.bars, cols: LM.cols, dumbbell: LM.dumbbell, scatter: LM.scatter, heat: LM.heat, tilemap: LM.tilemap, donut: LM.donut };

  // ---------- over time
  function overTime(draw, canPick) {
    return (series, opts = {}) => {
      if (personal()) return draw(series, opts);
      const all = series.map((s, i) => ({ ...s, cls: s.cls ?? i, swatch: canPick || opts.ownColors ? s.cls ?? i : i, di: i, pts: s.pts.filter((p) => ok(p[1])).sort((a, b) => a[0] - b[0]) })).filter((s) => s.pts.length);
      const years = [...new Set(all.flatMap((s) => s.pts.map((p) => yearOf(p[0]))))].sort((a, b) => a - b), y0 = years[0], y1 = years[years.length - 1];
      const fresh = () => ({ from: y0, to: y1, pick: new Set() });
      const build = (st, change) => {
        const opt = years.map((y) => [y, String(y)]);
        const from = select(opt, st.from, (v) => { st.from = Number(v); if (st.from > st.to) { st.to = st.from; to.value = v; } change(); });
        const to = select(opt, st.to, (v) => { st.to = Number(v); if (st.to < st.from) { st.from = st.to; from.value = v; } change(); });
        const last = (k) => h("button", { type: "button", class: "tool", onclick: () => { st.to = y1; st.from = years.find((y) => y >= y1 - k); from.value = String(st.from); to.value = String(y1); change(); } }, t(`Last ${k} years`, `${k} tahun terakhir`));
        return [years.length > 2 && h("div", { class: "xf-row" }, field(t("From", "Dari"), from), field(t("To", "Hingga"), to), [5, 10].filter((k) => y1 - y0 > k).map(last)),
          canPick && all.length > 1 && picker(t("Show only", "Papar hanya"), all.map((s) => s.label), st.pick, change)];
      };
      return explorer(opts, fresh, build, (st) => {
        const cut = keep(all, st.pick).map((s) => ({ ...s, pts: s.pts.filter((p) => yearOf(p[0]) >= st.from && yearOf(p[0]) <= st.to) })).filter((s) => s.pts.length), active = st.from !== y0 || st.to !== y1 || st.pick.size > 0;
        if (!cut.length) return { active };
        const xs = cut.flatMap((s) => s.pts.map((p) => p[0])), lo = Math.min(...xs), hi = Math.max(...xs);
        const o = { ...opts, legend: opts.legend || (all.length > 1 && cut.length === 1), notes: (opts.notes || []).filter((k) => k.x >= lo && k.x <= hi) };
        return { chart: draw(cut, o), say: sayTime(cut, opts), active };
      });
    };
  }
  LM.line = overTime(base.line, true);
  LM.areas = overTime(base.areas, false); // parts of a whole: hiding one would misstate the rest

  // ---------- categories. opts.periods: [{ label, items() }], newest first, gives the chart a period picker
  const orders = (more) => [["", t("As first shown", "Turutan asal")], ["hi", t("Highest first", "Tertinggi dahulu")], ["lo", t("Lowest first", "Terendah dahulu")], ...(more || []), ["az", t("A to Z", "A hingga Z")]];
  const sorted = (items, by, val) => (!by ? items : [...items].sort((a, b) => (by === "az" ? a.label.localeCompare(b.label) : by === "gap" ? Math.abs(b.b - b.a) - Math.abs(a.b - a.a) : by === "lo" ? val(a) - val(b) : val(b) - val(a))));
  const periodField = (opts, st, change) => opts.periods && opts.periods.length > 1 && field(t("Period", "Tempoh"), select(opts.periods.map((p, i) => [i, p.label]), st.p, (v) => { st.p = Number(v); change(); }));
  const periodOpts = (opts, st) => { const p = opts.periods && opts.periods[st.p]; return p ? { ...opts, period: p.label, valueLabel: `${opts.valueLabel || t("Value", "Nilai")}, ${p.label}` } : opts; };
  function byCategory(draw, say, val, more) {
    return (items, opts = {}) => {
      if (personal()) return draw(items, opts);
      const names = items.map((i) => i.label);
      const build = (st, change) => {
        const small = opts.parts && items.length <= 4; // two to four parts of one total: hiding or reordering them would only confuse
        if (small) return [];
        const row = [periodField(opts, st, change), items.length > 2 && field(t("Order", "Turutan"), select(orders(more ? more() : null), st.by, (v) => { st.by = v; change(); }))].filter(Boolean);
        return [row.length && h("div", { class: "xf-row" }, row), items.length > 3 && picker(t("Show only", "Papar hanya"), names, st.pick, change)];
      };
      return explorer(opts, () => ({ p: 0, by: "", pick: new Set() }), build, (st) => {
        const now = opts.periods && st.p ? opts.periods[st.p].items() : items, shown = sorted(keep(now, st.pick), st.by, val), o = periodOpts(opts, st), active = st.p > 0 || !!st.by || st.pick.size > 0;
        return shown.length ? { chart: draw(shown, o), say: opts.say ? `${head(o)}: ${opts.say(shown)}` : opts.parts && !st.pick.size ? (shown.length <= 4 ? sayParts(shown, o) : `${say(shown, o)} ${t("Added together", "Dijumlahkan")}: ${unitOf(o).write(o.parts.total)}.`) : say(shown, o), active } : { active };
      });
    };
  }
  LM.bars = byCategory(base.bars, sayItems, (i) => i.value);
  LM.cols = byCategory(base.cols, sayItems, (i) => i.value);
  LM.dumbbell = byCategory(base.dumbbell, sayGaps, (i) => i.b, () => [["gap", t("Widest gap first", "Jurang terbesar dahulu")]]);

  LM.tilemap = (items, opts = {}) => {
    if (personal()) return base.tilemap(items, opts);
    const build = (st, change) => [h("div", { class: "xf-row" }, periodField(opts, st, change), field(t("View", "Paparan"), select([["map", t("Map", "Peta")], ["bars", t("Ranked bars", "Bar mengikut turutan")]], st.view, (v) => { st.view = v; change(); })))];
    return explorer(opts, () => ({ p: 0, view: "map" }), build, (st) => {
      const now = (opts.periods && st.p ? opts.periods[st.p].items() : items).filter((i) => ok(i.value)), o = periodOpts(opts, st), list = now.map((i) => ({ label: i.state, value: i.value })), active = st.p > 0 || st.view !== "map";
      if (!now.length) return { active };
      return { chart: st.view === "map" ? base.tilemap(now, o) : base.bars(sorted(list, "hi", (i) => i.value), { ...o, title: tidy(o.title) }), say: sayItems(list, o), active };
    });
  };

  // ---------- two measures. A point may carry a group (its state), which gives the chart a group picker
  LM.scatter = (pts, opts = {}) => {
    if (personal()) return base.scatter(pts, opts);
    const all = pts.filter((p) => ok(p.x) && ok(p.y)), groups = [...new Set(all.map((p) => p.group).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    const names = (st) => [...new Set(all.filter((p) => !st.group || p.group === st.group).map((p) => p.label).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    const build = (st, change) => {
      const none = ["", t("None", "Tiada")], find = select([none, ...names(st).map((l) => [l, l])], st.mark, (v) => { st.mark = v; change(); });
      const refill = () => find.replaceChildren(...[none, ...names(st).map((l) => [l, l])].map(([v, text]) => h("option", { value: v }, text)));
      return [h("div", { class: "xf-row" }, groups.length > 1 && field(t("State", "Negeri"), select([["", t("All states", "Semua negeri")], ...groups.map((g) => [g, g])], st.group, (v) => { st.group = v; st.mark = ""; refill(); change(); })), names(st).length > 1 && field(t("Highlight", "Serlahkan"), find))];
    };
    return explorer(opts, () => ({ group: "", mark: "" }), build, (st) => {
      const shown = all.filter((p) => !st.group || p.group === st.group), o = { ...opts, mark: st.mark, groupName: st.group, trend: opts.trend && shown.length >= 5 && !trust(shown).leans }; // no trend line when one point makes the trend
      return { chart: base.scatter(shown, o), say: sayPoints(shown, o, st.mark), active: !!(st.group || st.mark) };
    });
  };

  LM.heat = (rows, cols, M, opts = {}) => {
    if (personal()) return base.heat(rows, cols, M, opts);
    return explorer(opts, () => ({ r: new Set(), c: new Set() }), (st, change) => [picker(t("Show only these rows", "Papar baris ini sahaja"), rows, st.r, change), picker(t("Show only these columns", "Papar lajur ini sahaja"), cols, st.c, change)], (st) => {
      const ri = rows.map((_, i) => i).filter((i) => !st.r.size || st.r.has(rows[i])), ci = cols.map((_, i) => i).filter((i) => !st.c.size || st.c.has(cols[i])), R = ri.map((i) => rows[i]), C = ci.map((i) => cols[i]), X = ri.map((i) => ci.map((j) => M[i][j]));
      return { chart: base.heat(R, C, X, opts), say: sayGrid(R, C, X, opts), active: st.r.size + st.c.size > 0 };
    });
  };

  // A share of a whole has nothing sensible to filter, so it only gets its description.
  LM.donut = (items, opts = {}) => (personal() ? base.donut(items, opts) : explorer(opts, () => ({}), () => [], () => {
    const u = unitOf(opts);
    return { chart: base.donut(items, opts), say: `${head(opts)}: ${join([...items].sort((a, b) => b.value - a.value).map((i) => `${i.label} ${u.write(i.value)}`))}` };
  }));
})();
