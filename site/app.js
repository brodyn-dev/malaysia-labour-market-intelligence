"use strict";
/* Core: language, theme, router, data access and hand-written SVG charts. No libraries. */
(function () {
  const SVG = "http://www.w3.org/2000/svg";
  const LM = (window.LM = { routes: [], missing: new Set() });
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
  };

  // ---------- language and theme
  LM.lang = store.get("lm.lang") || ((navigator.language || "").toLowerCase().startsWith("ms") ? "ms" : "en");
  LM.t = (en, ms) => (LM.lang === "ms" && ms ? ms : en);
  const locale = () => (LM.lang === "ms" ? "ms-MY" : "en-GB");
  // Printed pages carry an identifying footer through @page margin boxes. The sheet is built from script
  // (constructed stylesheets are not blocked by the CSP) so the text follows the language.
  const printSheet = new CSSStyleSheet();
  const setPrintFooter = () => {
    const q = (x) => '"' + x.replace(/["\\]/g, "") + '"';
    const id = LM.t("Malaysia Labour Market Intelligence. Independent analysis, not an official DOSM product. Automated checks only, not yet audited. Contains DOSM data via OpenDOSM, CC BY 4.0, changed by this project.", "Perisikan Pasaran Buruh Malaysia. Analisis bebas, bukan produk rasmi DOSM. Semakan automatik sahaja, belum diaudit. Mengandungi data DOSM melalui OpenDOSM, CC BY 4.0, diubah oleh projek ini.");
    const when = new Date().toLocaleDateString(locale(), { year: "numeric", month: "short", day: "numeric" });
    printSheet.replaceSync("@page { @bottom-left { content: " + q(id) + "; font: 7.5pt system-ui, sans-serif; color: #444; vertical-align: top; padding-top: 3mm; width: 80%; } @bottom-right { content: " + q(when + " | " + LM.t("Page ", "Halaman ")) + " counter(page) " + q(" / ") + " counter(pages); font: 7.5pt system-ui, sans-serif; color: #444; vertical-align: top; padding-top: 3mm; } }");
    if (!document.adoptedStyleSheets.includes(printSheet)) document.adoptedStyleSheets = [...document.adoptedStyleSheets, printSheet];
  };
  LM.n = (x, d = 1) => (x == null || Number.isNaN(x) ? "—" : new Intl.NumberFormat(locale(), { minimumFractionDigits: d, maximumFractionDigits: d }).format(x));
  LM.date = (ms, kind) => {
    const dt = new Date(ms);
    if (kind === "y") return String(dt.getUTCFullYear());
    if (kind === "q") return `${dt.getUTCFullYear()} Q${Math.floor(dt.getUTCMonth() / 3) + 1}`;
    return new Intl.DateTimeFormat(locale(), { month: "short", year: "numeric", timeZone: "UTC" }).format(dt);
  };
  LM.ms = (s) => (typeof s === "number" ? Date.UTC(s, 0, 1) : Date.parse(s));
  LM.dstr = (s, kind) => LM.date(LM.ms(s), kind || (String(s).length === 4 ? "y" : "m"));

  function applyTheme(th) {
    document.documentElement.setAttribute("data-theme", th);
    const b = document.getElementById("btn-theme");
    if (b) {
      b.textContent = th === "dark" ? LM.t("Light", "Cerah") : LM.t("Dark", "Gelap");
      b.setAttribute("aria-label", th === "dark" ? LM.t("Switch to light theme", "Tukar ke tema cerah") : LM.t("Switch to dark theme", "Tukar ke tema gelap"));
    }
  }
  LM.theme = store.get("lm.theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

  // ---------- DOM helpers (text nodes only, so no HTML is ever parsed)
  LM.h = function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === "class") e.className = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c)));
    return e;
  };
  const sv = (tag, attrs, ...kids) => {
    const e = document.createElementNS(SVG, tag);
    for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, v);
    for (const c of kids.flat()) if (c != null) e.append(c.nodeType ? c : document.createTextNode(String(c)));
    return e;
  };
  const h = LM.h;

  // ---------- data access
  LM.D = () => window.DATA;
  LM.table = (name) => {
    const t = (window.DATA.derived[name] || window.DATA.tables[name]);
    if (!t) { LM.missing.add("table:" + name); return { cols: [], rows: [], objs: [] }; }
    if (!t.objs) t.objs = t.rows.map((r) => Object.fromEntries(t.cols.map((c, i) => [c, r[i]])));
    return t;
  };
  LM.rows = (name) => LM.table(name).objs;
  LM.ins = null;
  LM.raw = (key) => {
    if (!LM.ins) LM.ins = new Map(LM.rows("insights").map((r) => [r.key, r]));
    const r = LM.ins.get(key);
    if (!r) LM.missing.add(key);
    return r || null;
  };
  LM.val = (key) => { const r = LM.raw(key); return r ? r.value : null; };
  LM.v = (key, d = 1) => { const r = LM.raw(key); return r ? LM.n(Number(r.value), d) : "—"; };
  LM.per = (key) => { const r = LM.raw(key); return r ? String(r.period).replace(/-01$/, "") : "—"; };
  LM.pd = (key, kind) => { const r = LM.raw(key); return r ? LM.dstr(String(r.period).slice(0, 10), kind) : "—"; };

  // ---------- charts
  const niceTicks = (lo, hi, n = 5) => {
    if (lo === hi) { lo -= 1; hi += 1; }
    const raw = (hi - lo) / n, mag = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw);
    const a = Math.floor(lo / step) * step, out = [];
    // Run on to the first tick at or above the maximum, so the plot always contains all the data.
    for (let v = a; out.length < 60; v += step) { out.push(Math.round(v / step) * step); if (v >= hi - step * 1e-9) break; }
    return out;
  };

  /** series: [{label, cls (0-5), pts:[[ms,y]], dash}] ; opts: {xKind 'm'|'q'|'y', fmt(y), unit, zero, ref, height, title} */
  LM.line = function (series, opts = {}) {
    series = series.map((s) => ({ ...s, pts: s.pts.filter((p) => p[1] != null && !Number.isNaN(p[1])) })).filter((s) => s.pts.length);
    const wrap = h("div", { class: "chart" });
    const fmt = opts.fmt || ((y) => LM.n(y, 1));
    const readout = h("div", { class: "readout", "aria-hidden": "true" });
    const legend = h("ul", { class: "legend" }, series.map((s, i) => h("li", {}, h("span", { class: `sw s${s.cls ?? i} d${i % 4}`, "aria-hidden": "true" }), s.label)));
    const holder = h("div", {});
    wrap.append(series.length > 1 || opts.legend ? legend : "", readout, holder, altTable(series, opts));
    const xs = [...new Set(series.flatMap((s) => s.pts.map((p) => p[0])))].sort((a, b) => a - b);
    const draw = () => {
      const W = Math.max(240, holder.clientWidth || wrap.clientWidth || 320), H = opts.height || (W < 480 ? 240 : 300);
      // Direct labels at the end of each line (no legend to look up) when there is room; otherwise the legend stays.
      const longest = Math.max(...series.map((s) => s.label.length)), need = longest * 8.5 + 26;
      const direct = opts.direct !== false && series.length > 1 && series.length <= 4 && need <= W * 0.3;
      legend.hidden = direct;
      const m = { l: 46, r: direct ? need : 18, t: 14, b: 26 }, ph = H - m.t - m.b;
      let pw = W - m.l - m.r;
      const ys = series.flatMap((s) => s.pts.map((p) => p[1]));
      let lo = Math.min(...ys), hi = Math.max(...ys);
      if (opts.zero) lo = Math.min(0, lo);
      if (opts.ref != null) { lo = Math.min(lo, opts.ref); hi = Math.max(hi, opts.ref); }
      const ticks = niceTicks(lo, hi, W < 480 ? 4 : 5);
      lo = ticks[0]; hi = ticks[ticks.length - 1];
      // Margin follows the longest axis label (about 8px a character) so wide fonts never clip it.
      m.l = Math.max(46, Math.max(...ticks.map((tk) => fmt(tk).length)) * 8 + 14);
      pw = W - m.l - m.r;
      const x0 = xs[0], x1 = xs[xs.length - 1];
      const X = (x) => m.l + (x1 === x0 ? pw / 2 : ((x - x0) / (x1 - x0)) * pw), Y = (y) => m.t + ph - ((y - lo) / (hi - lo)) * ph;
      const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": (opts.title || series.map((s) => s.label).join(", ")) + ". " + LM.t("The data table below has the values.", "Jadual data di bawah mengandungi nilai.") });
      ticks.forEach((t) => svg.append(sv("line", { class: "grid-l", x1: m.l, x2: W - m.r, y1: Y(t), y2: Y(t) }), sv("text", { x: m.l - 6, y: Y(t) + 4, "text-anchor": "end" }, fmt(t))));
      const yrs0 = new Date(x0).getUTCFullYear(), yrs1 = new Date(x1).getUTCFullYear();
      const maxLab = Math.max(2, Math.floor(pw / 64)), step = [1, 2, 5, 10, 20].find((s) => (yrs1 - yrs0) / s <= maxLab) || 20;
      const first = Math.ceil(yrs0 / step) * step;
      for (let y = first; y <= yrs1; y += step) {
        const x = Date.UTC(y, 0, 1);
        if (x < x0 - 3 * 864e5 * 30 || x > x1) continue;
        svg.append(sv("line", { class: "axis", x1: X(x), x2: X(x), y1: m.t + ph, y2: m.t + ph + 4 }), sv("text", { x: X(x), y: H - 6, "text-anchor": "middle" }, y));
      }
      svg.append(sv("line", { class: "axis", x1: m.l, x2: W - m.r, y1: m.t + ph, y2: m.t + ph }));
      if (opts.ref != null) svg.append(sv("line", { class: "ref", x1: m.l, x2: W - m.r, y1: Y(opts.ref), y2: Y(opts.ref) }));
      series.forEach((s, i) => {
        const d = s.pts.map((p, j) => (j ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1)).join("");
        svg.append(sv("path", { class: `ln s${s.cls ?? i} d${series.length > 1 ? i % 4 : 0}${s.dash ? " dash" : ""}`, d }));
      });
      if (direct) {
        // Label each line at its last point; push labels apart so they never touch.
        const ends = series.map((s, i) => ({ s, i, y: Y(s.pts[s.pts.length - 1][1]) })).sort((a, b) => a.y - b.y);
        const ly = ends.map((e) => e.y);
        for (let k = 1; k < ly.length; k++) ly[k] = Math.max(ly[k], ly[k - 1] + 16);
        const over = ly[ly.length - 1] - (m.t + ph); if (over > 0) for (let k = 0; k < ly.length; k++) ly[k] -= over;
        ends.forEach((e, k) => {
          const lastP = e.s.pts[e.s.pts.length - 1];
          svg.append(sv("circle", { class: `dot s${e.s.cls ?? e.i}`, r: 4, cx: X(lastP[0]), cy: e.y }),
            sv("text", { class: "dlab", x: X(lastP[0]) + 10, y: ly[k] + 4 }, e.s.label));
        });
      }
      if (series.length === 1 && opts.endValue) {
        const lastP = series[0].pts[series[0].pts.length - 1];
        svg.append(sv("circle", { class: `dot s${series[0].cls ?? 0}`, r: 4, cx: X(lastP[0]), cy: Y(lastP[1]) }),
          sv("text", { class: "dlab", x: X(lastP[0]) - 8, y: Y(lastP[1]) - 10, "text-anchor": "end" }, fmt(lastP[1]) + (opts.unit || "")));
      }
      (opts.notes || []).forEach((nt) => {
        const nx = X(nt.x), ny = nt.y != null ? Y(nt.y) : m.t + 8, right = nx + 10 + nt.text.length * 6.6 <= W - m.r;
        if (nt.y != null) svg.append(sv("circle", { class: "note-dot", r: 4.5, cx: nx, cy: ny }));
        svg.append(sv("text", { class: "note-t", x: right ? nx + 10 : nx - 10, y: Math.max(m.t + 8, ny - 6), "text-anchor": right ? "start" : "end" }, nt.text));
      });
      const cross = sv("line", { class: "cross", y1: m.t, y2: m.t + ph, visibility: "hidden" });
      const dots = series.map((s, i) => sv("circle", { class: `dot s${s.cls ?? i}`, r: 4, visibility: "hidden" }));
      svg.append(cross, ...dots);
      const show = (clientX) => {
        const r = svg.getBoundingClientRect(), px = ((clientX - r.left) / r.width) * W;
        const xv = x0 + ((px - m.l) / pw) * (x1 - x0);
        let near = xs[0]; for (const x of xs) if (Math.abs(x - xv) < Math.abs(near - xv)) near = x;
        cross.setAttribute("x1", X(near)); cross.setAttribute("x2", X(near)); cross.setAttribute("visibility", "visible");
        const parts = [];
        series.forEach((s, i) => {
          const p = s.pts.find((q) => q[0] === near);
          if (p) { dots[i].setAttribute("cx", X(near)); dots[i].setAttribute("cy", Y(p[1])); dots[i].setAttribute("visibility", "visible"); parts.push(`${s.label}: ${fmt(p[1])}${opts.unit || ""}`); }
          else dots[i].setAttribute("visibility", "hidden");
        });
        readout.textContent = `${LM.date(near, opts.xKind || "m")} · ${parts.join(" · ")}`;
      };
      svg.addEventListener("pointermove", (e) => show(e.clientX));
      svg.addEventListener("pointerdown", (e) => show(e.clientX));
      svg.addEventListener("pointerleave", () => { cross.setAttribute("visibility", "hidden"); dots.forEach((d) => d.setAttribute("visibility", "hidden")); });
      holder.replaceChildren(svg);
      svg.append(sv("title", {}, LM.t("Hover or tap the chart for values.", "Halakan kursor atau sentuh carta untuk nilai.")));
    };
    LM.afterMount(wrap, draw);
    return wrap;
  };

  /** items: [{label, value, sub}] ; opts {fmt, unit, max, title} */
  LM.bars = function (items, opts = {}) {
    const wrap = h("div", { class: "chart" });
    const holder = h("div", {});
    const fmt = opts.fmt || ((v) => LM.n(v, 1));
    wrap.append(holder, altTable([{ label: opts.valueLabel || LM.t("Value", "Nilai"), pts: items.map((it, i) => [i, it.value]), cats: items.map((i) => i.label) }], { cat: true, fmt }));
    const draw = () => {
      const W = Math.max(240, holder.clientWidth || 320), rowH = 44, H = items.length * rowH + 6, bx = 4;
      const vals = items.map((i) => i.value);
      // Value labels use the mono face (about 8px a character on wide fallback fonts), so room is reserved by the longest one.
      const room = Math.max(64, Math.max(...items.map((i) => (fmt(i.value) + (opts.unit || "")).length)) * 8.5 + 12), bw = W - 8 - room;
      const lo = Math.min(0, ...vals), hi = Math.max(0, ...vals, opts.max ?? -Infinity);
      const X = (v) => bx + ((v - lo) / (hi - lo || 1)) * bw, z = X(0);
      const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": (opts.title || "") + ". " + LM.t("The data table below has the values.", "Jadual data di bawah mengandungi nilai.") });
      items.forEach((it, i) => {
        const y = i * rowH + 3, x = Math.min(z, X(it.value)), w = Math.abs(X(it.value) - z);
        const lab = it.label.length > Math.floor(W / 7) ? it.label.slice(0, Math.floor(W / 7) - 1) + "…" : it.label;
        svg.append(sv("text", { class: "bar-l", x: bx, y: y + 14 }, lab),
          sv("rect", { class: "bar" + (it.value < 0 ? " neg" : ""), x, y: y + 20, width: Math.max(w, 1), height: 14, rx: 3 }),
          sv("text", { class: "bar-v", x: Math.max(X(it.value), z) + 6, y: y + 32 }, fmt(it.value) + (opts.unit || "")),
          // The zero line is drawn only beside each bar, so it never strikes through a label.
          sv("line", { class: "axis", x1: z, x2: z, y1: y + 19, y2: y + 35 }));
      });
      holder.replaceChildren(svg);
    };
    LM.afterMount(wrap, draw);
    return wrap;
  };

  function altTable(series, opts) {
    const fmt = opts.fmt || ((y) => LM.n(y, 2));
    const xs = [...new Set(series.flatMap((s) => s.pts.map((p) => p[0])))].sort((a, b) => a - b);
    const maps = series.map((s) => new Map(s.pts));
    const head = h("tr", {}, h("th", { scope: "col" }, opts.cat ? LM.t("Item", "Perkara") : LM.t("Period", "Tempoh")), series.map((s) => h("th", { scope: "col" }, s.label)));
    const body = xs.map((x) => h("tr", {}, h("th", { scope: "row" }, opts.cat ? series[0].cats[x] : LM.date(x, opts.xKind || "m")), maps.map((m) => h("td", {}, m.has(x) ? fmt(m.get(x)) : "—"))));
    return h("details", { class: "alt" }, h("summary", {}, LM.t("Data table", "Jadual data")), h("div", { class: "tablewrap", tabindex: "0", role: "region", "aria-label": LM.t("Data table", "Jadual data") }, h("table", {}, h("thead", {}, head), h("tbody", {}, body))));
  }

  // draw after attach and on resize
  const pending = new Set();
  const ro = new ResizeObserver(() => { requestAnimationFrame(() => pending.forEach((f) => f())); });
  LM.afterMount = (el, draw) => {
    pending.add(draw);
    (LM.mounted ||= []).push(() => { draw(); ro.observe(el); });
  };
  LM.flushMount = () => { const m = LM.mounted || []; LM.mounted = []; m.forEach((f) => f()); };
  LM.clearPending = () => { pending.clear(); ro.disconnect(); };

  // ---------- table (sortable)
  LM.sortTable = function (cols, rows, opts = {}) {
    let key = opts.sort ?? cols[0].key, dir = opts.dir ?? 1;
    const body = h("tbody", {});
    const head = h("tr", {});
    const render = () => {
      const sorted = [...rows].sort((a, b) => (a[key] > b[key] ? 1 : a[key] < b[key] ? -1 : 0) * dir);
      body.replaceChildren(...sorted.map((r) => h("tr", {}, cols.map((c, i) => (i === 0 ? h("th", { scope: "row", class: "t" }, c.fmt ? c.fmt(r[c.key]) : r[c.key]) : h("td", {}, c.fmt ? c.fmt(r[c.key], r) : r[c.key] ?? "—"))))));
      head.querySelectorAll("th").forEach((th, i) => th.setAttribute("aria-sort", cols[i].key === key ? (dir > 0 ? "ascending" : "descending") : "none"));
    };
    cols.forEach((c) => head.append(h("th", { scope: "col", "aria-sort": "none", class: c === cols[0] ? "t" : "" }, h("button", { type: "button", onclick: () => { dir = key === c.key ? -dir : 1; key = c.key; render(); } }, c.label))));
    render();
    return h("div", { class: "tablewrap", tabindex: "0", role: "region", "aria-label": opts.label || "" }, h("table", {}, h("thead", {}, head), body));
  };

  // ---------- shell: nav, footer, router
  LM.groups = [
    { id: "start", en: "Start", ms: "Mula" },
    { id: "work", en: "Work and pay", ms: "Kerja dan gaji" },
    { id: "living", en: "Cost of living", ms: "Kos sara hidup" },
    { id: "places", en: "Places", ms: "Tempat" },
    { id: "economy", en: "Economy and people", ms: "Ekonomi dan penduduk" },
    { id: "data", en: "Data", ms: "Data" },
  ];
  function shell() {
    document.documentElement.lang = LM.lang === "ms" ? "ms" : "en";
    document.getElementById("brand-sub").textContent = LM.t("Labour market intelligence", "Perisikan pasaran buruh");
    document.getElementById("btn-menu").textContent = LM.t("Menu", "Menu");
    document.getElementById("btn-lang").textContent = LM.lang === "ms" ? "EN" : "BM";
    document.getElementById("btn-lang").setAttribute("aria-label", LM.lang === "ms" ? "Switch to English" : "Tukar ke Bahasa Melayu");
    applyTheme(LM.theme);
    const skip = document.querySelector(".skip");
    if (skip) skip.textContent = LM.t("Skip to content", "Langkau ke kandungan");
    const cur = LM.current();
    const link = (r) => h("a", { href: "#/" + r.id, "aria-current": r.id === cur.id ? "page" : null }, LM.t(r.en, r.ms));
    document.getElementById("nav").replaceChildren(...LM.routes.map(link));
    // The wide-screen sidebar groups the same pages under short headings.
    const side = [];
    LM.groups.forEach((g) => {
      const rs = LM.routes.filter((r) => r.g === g.id);
      if (rs.length) side.push(h("div", { class: "side-h" }, LM.t(g.en, g.ms)), ...rs.map(link));
    });
    document.getElementById("side").replaceChildren(...side);
    setPrintFooter();
    const checks = window.CHECKS || [], n = (s) => checks.filter((c) => c.status === s).length;
    const foot = document.getElementById("foot");
    foot.replaceChildren(
      h("p", {}, LM.t("Contains data from the Department of Statistics Malaysia (DOSM) via OpenDOSM, licensed CC BY 4.0. The data was changed: filtered, aggregated, combined and deflated. Latest monthly labour data: ", "Mengandungi data Jabatan Perangkaan Malaysia (DOSM) melalui OpenDOSM, dilesenkan CC BY 4.0. Data telah diubah: ditapis, diagregat, digabung dan dinyahflasi. Data buruh bulanan terkini: "), LM.date(LM.ms(window.DATA.meta._latest_monthly), "m"), "."),
      h("p", {}, LM.t(`Automated checks: ${n("pass")} pass, ${n("warn")} warnings, ${n("fail")} failures. Not yet independently audited.`, `Semakan automatik: ${n("pass")} lulus, ${n("warn")} amaran, ${n("fail")} gagal. Belum diaudit secara bebas.`)),
      h("p", {}, LM.t("This is an independent analysis, not an official DOSM product. Figures are computed from the published tables; estimates and unverified interpretations are labelled.", "Ini analisis bebas, bukan produk rasmi DOSM. Angka dikira daripada jadual terbitan; anggaran dan tafsiran yang belum disahkan ditandakan.")),
      h("p", {}, "BRODYN | Business Intelligence & Analytics"));
  }
  LM.say = (msg) => { const a = document.getElementById("announce"); if (a) { a.textContent = ""; setTimeout(() => { a.textContent = msg; }, 50); } };
  LM.current = () => LM.routes.find((r) => "#/" + r.id === location.hash) || LM.routes[0];
  LM.render = function () {
    LM.clearPending();
    shell();
    const r = LM.current(), main = document.getElementById("main");
    document.title = `${LM.t(r.en, r.ms)} · ${LM.t("Malaysia Labour Market Intelligence", "Perisikan Pasaran Buruh Malaysia")}`;
    try { main.replaceChildren(r.render()); } catch (e) { console.error(e); main.replaceChildren(h("p", { class: "err", role: "alert" }, LM.t("This section failed to render: ", "Bahagian ini gagal dipaparkan: ") + e.message)); }
    const h1 = main.querySelector("h1");
    if (h1) h1.setAttribute("tabindex", "-1");
    LM.flushMount();
  };
  LM.start = function () {
    // Page menu: a disclosure button. Escape and a click outside close it; picking a page closes it and the page heading takes focus.
    const top = document.querySelector(".top"), mbtn = document.getElementById("btn-menu"), navEl = document.getElementById("nav");
    const setMenu = (open, refocus) => { top.classList.toggle("menu-open", open); mbtn.setAttribute("aria-expanded", String(open)); if (!open && refocus) mbtn.focus(); };
    mbtn.addEventListener("click", () => setMenu(!top.classList.contains("menu-open")));
    navEl.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false, true); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && top.classList.contains("menu-open")) setMenu(false, true); });
    document.addEventListener("click", (e) => { if (top.classList.contains("menu-open") && !top.contains(e.target)) setMenu(false); });
    document.getElementById("btn-lang").addEventListener("click", () => { setMenu(false); LM.lang = LM.lang === "ms" ? "en" : "ms"; store.set("lm.lang", LM.lang); LM.render(); LM.say(LM.lang === "ms" ? "Bahasa Melayu" : "English"); });
    document.getElementById("btn-theme").addEventListener("click", () => { setMenu(false); LM.theme = LM.theme === "dark" ? "light" : "dark"; store.set("lm.theme", LM.theme); applyTheme(LM.theme); LM.render(); LM.say(LM.theme === "dark" ? LM.t("Dark theme", "Tema gelap") : LM.t("Light theme", "Tema cerah")); });
    window.addEventListener("hashchange", () => { LM.render(); const h1 = document.querySelector("main h1"); (h1 || document.getElementById("main")).focus(); window.scrollTo(0, 0); });
    if (!window.DATA) { document.getElementById("main").replaceChildren(h("p", { class: "err", role: "alert" }, "data.js failed to load.")); return; }
    LM.render();
  };
})();
