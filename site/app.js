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
  // Every page has two addresses: /prices in English and /ms/prices in Malay. A Malay address always opens in Malay;
  // an English one opens in the language the visitor last chose, English until then.
  const BASE = new URL(".", document.currentScript.src).pathname; // the site's own folder, whichever page was opened
  const place = () => location.pathname.slice(BASE.length).replace(/\.html$/, "");
  const MALAY = /^ms(\/|$)/;
  LM.lang = MALAY.test(place()) || store.get("lm.lang") === "ms" ? "ms" : "en";
  LM.t = (en, ms) => (LM.lang === "ms" && ms ? ms : en);
  const locale = () => (LM.lang === "ms" ? "ms-MY" : "en-GB");
  // Printed pages carry an identifying footer through @page margin boxes. The sheet is built from script
  // (constructed stylesheets are not blocked by the CSP) so the text follows the language.
  const printSheet = new CSSStyleSheet();
  const setPrintFooter = () => {
    const q = (x) => '"' + x.replace(/["\\]/g, "") + '"';
    const id = LM.t("Malaysia Labour Market Intelligence. Independent analysis, not an official DOSM product. Checked automatically; not audited by an outside party. Contains DOSM data via OpenDOSM and KPDN PriceCatcher data, CC BY 4.0, changed by this project.", "Analisis Pasaran Buruh Malaysia. Analisis bebas, bukan produk rasmi DOSM. Disemak secara automatik; belum diaudit oleh pihak luar. Mengandungi data DOSM melalui OpenDOSM dan data PriceCatcher KPDN, CC BY 4.0, diubah oleh projek ini.");
    const when = new Date().toLocaleDateString(locale(), { year: "numeric", month: "short", day: "numeric" });
    const page = new URL(document.querySelector('link[rel="canonical"]').href).origin + LM.href(LM.current().id); // where this paper came from
    printSheet.replaceSync("@page { @bottom-left { content: " + q(page.replace(/^https?:\/\//, "") + ". " + id) + "; font: 7.5pt system-ui, sans-serif; color: #444; vertical-align: top; padding-top: 3mm; width: 72%; } @bottom-right { content: " + q((when + " | " + LM.t("Page ", "Halaman ")).replace(/ /g, "\u00a0")) + " counter(page) " + q("\u00a0/\u00a0") + " counter(pages); font: 7.5pt system-ui, sans-serif; color: #444; vertical-align: top; padding-top: 3mm; } }");
    if (!document.adoptedStyleSheets.includes(printSheet)) document.adoptedStyleSheets = [...document.adoptedStyleSheets, printSheet];
  };
  // Paper shows everything: notes and short data tables are opened for printing and closed again afterwards.
  // Long series tables (many rows) stay closed so the page count stays reasonable.
  // Charts are drawn again at the width of the paper: one drawn for a phone would print with giant letters, one drawn for a wide screen with tiny ones.
  let openedForPrint = [], hiddenForPrint = [], wordsForPrint = [], movedForPrint = [], themeBeforePrint = null;
  const PAPER = 640, SCREEN_ONLY = /(Click a column heading to sort|Klik tajuk lajur untuk menyusun jadual)\.\s*/;
  LM.paper = 0;
  LM.room = (el) => LM.paper || Math.max(240, el.clientWidth || 320);
  LM.tall = (px) => (LM.paper ? Math.min(px, 138) : px);
  /** A table of years lies down on paper: the years run across, at most sixteen to a row when the numbers are short and twelve when they are long, so a chart and its numbers share one sheet. */
  const across = (tb) => {
    const rows = [...tb.tBodies[0].rows].map((r) => [...r.cells].map((c) => c.textContent)), heads = [...tb.tHead.rows[0].cells].map((c) => c.textContent);
    if (rows.length > 24) return null;
    const longest = Math.max(...rows.flatMap((r) => r.slice(1).map((x) => x.length))), wide = longest <= 6 ? 16 : 12, per = rows.length > wide ? Math.ceil(rows.length / 2) : rows.length, el = (tag, text, scope) => { const e = document.createElement(tag); e.textContent = text; if (scope) e.scope = scope; return e; };
    const box = document.createElement("div"); box.className = "print-cut lying" + (per > 12 ? " many" : "");
    for (let i = 0; i < rows.length; i += per) {
      const part = rows.slice(i, i + per), table = document.createElement("table"), top = document.createElement("tr"), body = document.createElement("tbody"), head = document.createElement("thead");
      top.append(el("th", heads[0], "col"), ...part.map((r) => el("th", r[0], "col"))); head.append(top);
      heads.slice(1).forEach((name, k) => { const tr = document.createElement("tr"); tr.append(el("th", name, "row"), ...part.map((r) => el("td", r[k + 1]))); body.append(tr); });
      for (let gap = part.length; gap < per; gap++) [top, ...body.rows].forEach((tr) => tr.append(el("td", ""))); // both rows of years keep the same column widths
      table.append(head, body); box.append(table);
    }
    return box;
  };
  window.addEventListener("beforeprint", () => {
    // Paper is always light, whatever the screen theme is.
    themeBeforePrint = document.documentElement.getAttribute("data-theme");
    document.documentElement.setAttribute("data-theme", "light");
    openedForPrint = [...document.querySelectorAll("main details")].filter((d) => !d.open && !d.classList.contains("years") && !d.classList.contains("how") && (!d.classList.contains("alt") || d.querySelectorAll("tbody tr").length <= 24));
    openedForPrint.forEach((d) => { d.open = true; });
    LM.paper = PAPER; redraw();
    document.querySelectorAll("main details.years").forEach((d) => { const t = across(d.querySelector("table")); if (t) { d.after(t); hiddenForPrint.push(t); } });
    document.querySelectorAll("main .note").forEach((p) => p.childNodes.forEach((x) => { if (x.nodeType === 3 && SCREEN_ONLY.test(x.data)) { wordsForPrint.push([x, x.data]); x.data = x.data.replace(SCREEN_ONLY, ""); } }));
    // A very long table would run to dozens of pages: paper gets the first rows (in the order on screen) and a pointer to the website.
    document.querySelectorAll("main .tablewrap table").forEach((tb) => {
      const rows = [...tb.tBodies[0].rows], cap = 100;
      if (rows.length <= 200) return;
      rows.slice(cap).forEach((r) => { r.hidden = true; hiddenForPrint.push(r); });
      const note = document.createElement("p");
      note.className = "note print-cut";
      note.textContent = LM.t(`Showing the first ${cap} of ${rows.length} rows, in the order shown on screen. The full table is on the website.`, `Menunjukkan ${cap} baris pertama daripada ${rows.length}, mengikut susunan di skrin. Jadual penuh ada di laman web.`);
      tb.closest(".tablewrap").after(note); hiddenForPrint.push(note);
    });
    // Short cells keep to one line on paper, long names may wrap, so a wide table fits the sheet with even rows.
    document.querySelectorAll("main .tablewrap tbody :is(td, th)").forEach((c) => c.classList.toggle("keep", c.textContent.length <= 28));
    // Notes under a table of several sheets go above it; left below, they can end up alone on a last sheet.
    document.querySelectorAll("main .card > .tablewrap").forEach((box) => {
      if (box.querySelectorAll("tbody tr").length <= 24) return;
      while (box.nextElementSibling) { const x = box.nextElementSibling; movedForPrint.push([x, box]); box.before(x); }
    });
  });
  window.addEventListener("afterprint", () => {
    if (themeBeforePrint) document.documentElement.setAttribute("data-theme", themeBeforePrint); else document.documentElement.removeAttribute("data-theme");
    openedForPrint.forEach((d) => { d.open = false; }); openedForPrint = [];
    LM.paper = 0; redraw();
    movedForPrint.reverse().forEach(([x, box]) => box.after(x)); movedForPrint = [];
    wordsForPrint.forEach(([x, was]) => { x.data = was; }); wordsForPrint = [];
    hiddenForPrint.forEach((x) => { if (x.classList.contains("print-cut")) x.remove(); else x.hidden = false; }); hiddenForPrint = [];
  });
  // Making a formatter is slow and a page writes thousands of figures, so each kind is made once per language.
  const made = new Map(), keep = (key, make) => { const k = locale() + key; if (!made.has(k)) made.set(k, make()); return made.get(k); };
  const figures = (d) => keep("n" + d, () => new Intl.NumberFormat(locale(), { minimumFractionDigits: d, maximumFractionDigits: d }));
  LM.dates = (opts) => keep(JSON.stringify(opts), () => new Intl.DateTimeFormat(locale(), { ...opts, timeZone: "UTC" }));
  LM.n = (x, d = 1) => (x == null || Number.isNaN(x) ? "—" : figures(d).format(Math.abs(x) < 0.5 * 10 ** -d ? 0 : x)); // no "-0.00"
  LM.date = (ms, kind) => {
    const dt = new Date(ms);
    if (kind === "y") return String(dt.getUTCFullYear());
    if (kind === "d") return LM.dates({ day: "numeric", month: "short", year: "numeric" }).format(dt);
    if (kind === "q") return `${dt.getUTCFullYear()} Q${Math.floor(dt.getUTCMonth() / 3) + 1}`;
    return LM.dates({ month: "short", year: "numeric" }).format(dt);
  };
  LM.ms = (s) => (typeof s === "number" ? Date.UTC(s, 0, 1) : Date.parse(s));
  LM.dstr = (s, kind) => LM.date(LM.ms(s), kind || (String(s).length === 4 ? "y" : "m"));

  // A two-way switch that shows both choices, with the current one filled in.
  function showChoice(button, choices, current) {
    button.classList.add("switch");
    button.replaceChildren(...choices.map(([key, content]) => {
      const el = document.createElement("span");
      el.className = key === current ? "opt on" : "opt";
      el.append(content);
      return el;
    }));
  }
  function applyTheme(th) {
    document.documentElement.setAttribute("data-theme", th);
    const b = document.getElementById("btn-theme");
    if (b) {
      showChoice(b, [["light", LM.icon("sun")], ["dark", LM.icon("moon")]], th);
      b.setAttribute("aria-label", th === "dark" ? LM.t("Switch to light theme", "Tukar ke tema cerah") : LM.t("Switch to dark theme", "Tukar ke tema gelap"));
    }
  }
  LM.theme = store.get("lm.theme") === "dark" ? "dark" : "light"; // light until the visitor chooses otherwise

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
  LM.sv = sv;
  /** Keep "RM" on the same line as its amount. Tables and charts are left alone: their text is also copied as data. */
  LM.keepRM = (root) => {
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) { const x = walk.currentNode; if (/RM \d/.test(x.data) && !x.parentElement.closest("table, svg, textarea, pre, code, .cite")) x.data = x.data.replace(/RM (?=\d)/g, "RM\u00a0"); }
  };

  // ---------- data access
  LM.D = () => window.DATA;
  LM.table = (name) => {
    const t = (window.DATA.derived[name] || window.DATA.tables[name]);
    if (!t) { LM.missing.add("table:" + name); return { cols: [], rows: [], objs: [] }; }
    if (!t.objs) t.objs = t.rows.map((r) => Object.fromEntries(t.cols.map((c, i) => [c, r[i]])));
    return t;
  };
  LM.rows = (name) => LM.table(name).objs;
  // Source tables that no chart uses are fetched once, when the download list is opened. Resolves to true when they are ready.
  const loading = {};
  const loadOnce = (file, ready) => (loading[file] = loading[file] || new Promise((done) => {
    const s = document.createElement("script"), core = document.querySelector('script[src*="data.js"]');
    s.src = BASE + file + "?" + (core.getAttribute("src").split("?")[1] || ""); // the page address may have changed since loading
    s.onload = () => done(Boolean(ready()));
    s.onerror = () => { s.remove(); delete loading[file]; done(false); };
    document.head.append(s);
  }));
  LM.loadMore = () => loadOnce("data_more.js", () => window.DATA_MORE);
  LM.loadTables = () => loadOnce("tables.js", () => LM.TABLES); // one plain line about each table
  LM.loadMethods = () => loadOnce("methods.js", () => LM.METHODS && LM.CHARTS); // how each chart was worked out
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
    const legend = h("ul", { class: "legend" }, series.map((s, i) => h("li", {}, h("span", { class: `sw s${s.cls ?? i} d${(s.di ?? i) % 4}`, "aria-hidden": "true" }), s.label)));
    const holder = h("div", {});
    wrap.append(series.length > 1 || opts.legend ? legend : "", readout, holder, altTable(series, opts));
    const xs = [...new Set(series.flatMap((s) => s.pts.map((p) => p[0])))].sort((a, b) => a - b);
    const draw = () => {
      const W = LM.room(holder), H = LM.tall(opts.height || (W < 480 ? 240 : 300));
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
        svg.append(sv("path", { class: `ln s${s.cls ?? i} d${series.length > 1 || s.di ? (s.di ?? i) % 4 : 0}${s.dash ? " dash" : ""}`, d }));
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
        svg.append(sv("text", { class: "note-t", x: right ? nx + 10 : nx - 10, y: nt.under != null ? Y(nt.under) + 18 : Math.max(m.t + 8, ny - 6), "text-anchor": right ? "start" : "end" }, nt.text));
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
      svg.append(sv("title", {}, LM.t("Hover or tap the chart for values.", "Halakan kursor atau sentuh carta untuk lihat nilai.")));
    };
    LM.afterMount(wrap, draw);
    return wrap;
  };

  /** items: [{label, value, sub}] ; opts {fmt, unit, max, title} */
  LM.bars = function (items, opts = {}) {
    const wrap = h("div", { class: "chart" });
    const holder = h("div", {});
    wrap.classList.add("said"); // every value is written on the chart, so paper leaves the data table out
    const fmt = opts.fmt || ((v) => LM.n(v, 1));
    // A bar carries its own value, so ringgit is written beside it: the unit in the title is not shown on the card.
    const ringgit = /\(RM\)/.test(opts.title || "") && !opts.unit, said = (v) => (ringgit ? `${v < 0 ? "-" : ""}RM ${fmt(Math.abs(v))}` : fmt(v) + (opts.unit || ""));
    wrap.append(holder, altTable([{ label: opts.valueLabel || LM.t("Value", "Nilai"), pts: items.map((it, i) => [i, it.value]), cats: items.map((i) => i.label) }], { cat: true, fmt }));
    const draw = () => {
      const W = LM.room(holder);
      // On a wide chart the label sits left of its bar (one tight row); on a narrow one it sits above.
      const inline = W >= 440, leftW = inline ? Math.min(W * 0.42, Math.max(...items.map((i) => i.label.length)) * 7 + 10) : 0, rowH = LM.paper ? 18 : inline ? 30 : 44, up = LM.paper ? 6 : 0, bx = leftW + 4;
      // On a narrow chart, and on paper, a long name takes a second line instead of being cut.
      const maxc = inline ? Math.floor((leftW - 6) / 6.8) : Math.floor(W / 7), cut = (x) => (x.length > maxc ? x.slice(0, maxc - 1) + "…" : x);
      const names = items.map(({ label }) => { const at = (!inline || LM.paper) && label.length > maxc ? label.lastIndexOf(" ", maxc) : -1; return at > 0 ? [label.slice(0, at), cut(label.slice(at + 1))] : [cut(label)]; });
      const tops = [], lineH = LM.paper ? 13 : 16; let H = 3; names.forEach((l) => { tops.push(H); H += rowH + (l.length - 1) * lineH; }); H += 3;
      const vals = items.map((i) => i.value);
      // Value labels use the mono face (about 8px a character on wide fallback fonts), so room is reserved by the longest one.
      const room = Math.max(64, Math.max(...items.map((i) => said(i.value).length)) * 8.5 + 12), bw = W - bx - 4 - room;
      const lo = Math.min(0, ...vals), hi = Math.max(0, ...vals, opts.max ?? -Infinity);
      const X = (v) => bx + ((v - lo) / (hi - lo || 1)) * bw, z = X(0);
      const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": (opts.title || "") + ". " + LM.t("The data table below has the values.", "Jadual data di bawah mengandungi nilai.") });
      items.forEach((it, i) => {
        const y = tops[i], x = Math.min(z, X(it.value)), w = Math.abs(X(it.value) - z);
        const by = inline ? y + 7 - up + (names[i].length - 1) * (lineH / 2) : y + 20 + (names[i].length - 1) * 16;
        svg.append(...names[i].map((line, k) => sv("text", { class: "bar-l", x: inline ? 0 : bx, y: inline ? y + 19 - up + k * lineH : y + 14 + k * 16 }, line)),
          sv("rect", { class: "bar" + (it.value < 0 ? " neg" : ""), x, y: by, width: Math.max(w, 1), height: 14, rx: 3 }),
          sv("text", { class: "bar-v", x: Math.max(X(it.value), z) + 6, y: by + 12 }, said(it.value)),
          // The zero line is drawn only beside each bar, so it never strikes through a label.
          sv("line", { class: "axis", x1: z, x2: z, y1: by - 1, y2: by + 15 }));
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
    // Unformatted copy for downloads: ISO dates and plain numbers.
    const iso = (x) => new Date(x).toISOString().slice(0, opts.xKind === "y" ? 4 : 10);
    const raw = [[opts.cat ? "item" : "date", ...series.map((s) => s.label)], ...xs.map((x) => [opts.cat ? series[0].cats[x] : iso(x), ...maps.map((m) => (m.has(x) ? m.get(x) : ""))])];
    const out = h("details", { class: opts.cat ? "alt" : "alt years" }, h("summary", {}, LM.t("Data table", "Jadual data")), h("div", { class: "tablewrap", tabindex: "0", role: "region", "aria-label": LM.t("Data table", "Jadual data") }, h("table", {}, h("thead", {}, head), h("tbody", {}, body))));
    out.querySelector("table")._raw = raw;
    return out;
  }

  LM.niceTicks = niceTicks; LM.altTable = altTable;

  // draw after attach and on resize
  const pending = new Set();
  // A chart replaced by a filter is dropped here instead of being redrawn off the page.
  const ro = new ResizeObserver(() => { requestAnimationFrame(() => { pending.forEach((f) => { if (!f.el.isConnected) pending.delete(f); }); redraw(); }); });
  // A chart is drawn again only when its room has changed. All widths are read before anything is drawn, so the browser lays the page out once.
  const roomOf = (f) => (LM.paper ? "paper" : f.el.clientWidth), drawAt = (f, room) => { f.at = room; f(); };
  function redraw() { [...pending].filter((f) => f.el.isConnected).map((f) => [f, roomOf(f)]).forEach(([f, room]) => { if (room && room !== f.at) drawAt(f, room); }); }
  LM.afterMount = (el, draw) => {
    draw.el = el;
    pending.add(draw);
    (LM.mounted ||= []).push(draw);
  };
  LM.flushMount = () => { const m = LM.mounted || []; LM.mounted = []; m.map((f) => [f, roomOf(f)]).forEach(([f, room]) => { drawAt(f, room); ro.observe(f.el); }); };
  LM.clearPending = () => { pending.clear(); ro.disconnect(); };

  /** Cards that share a row: close in height, they end level; far apart, each takes a full row. Heights are set once, so opening a note in one card leaves the other alone. */
  LM.evenOut = (root) => {
    const cards = [...(root || document).querySelectorAll(".wide-grid > .card:not(.wide)")];
    cards.forEach((c) => { c.classList.remove("solo", "level"); c.style.minHeight = ""; });
    redraw();
    const box = cards.map((c) => c.getBoundingClientRect()), jobs = [];
    for (let i = 0; i + 1 < cards.length; i++) {
      if (!box[i].height || cards[i].parentElement !== cards[i + 1].parentElement || Math.abs(box[i].top - box[i + 1].top) > 2) continue;
      const pair = [cards[i], cards[i + 1]], tall = Math.max(box[i].height, box[i + 1].height), gap = box[i].height - box[i + 1].height;
      if (Math.abs(gap) > 120) jobs.push(() => pair.forEach((c) => c.classList.add("solo")));
      else if (gap) jobs.push(() => { const low = pair[gap > 0 ? 1 : 0]; low.classList.add("level"); low.style.minHeight = `${tall}px`; });
      i++;
    }
    jobs.forEach((f) => f());
    redraw();
  };
  let lastWide = window.innerWidth, evenTimer = 0;
  window.addEventListener("resize", () => { if (window.innerWidth === lastWide || LM.paper) return; lastWide = window.innerWidth; clearTimeout(evenTimer); evenTimer = setTimeout(() => LM.evenOut(), 150); });

  // ---------- table (sortable)
  LM.sortTable = function (cols, rows, opts = {}) {
    let key = opts.sort ?? cols[0].key, dir = opts.dir ?? 1;
    const body = h("tbody", {});
    const head = h("tr", {});
    // Columns of words read from the left, columns of numbers and dates from the right.
    const words = (c) => { const xs = rows.map((r) => r[c.key]).filter((x) => x != null && x !== ""); return xs.length > 0 && xs.every((x) => typeof x === "string" && !/^\d{4}-\d\d-\d\d/.test(x)) && xs.some((x) => /^\p{L}/u.test(x)); };
    const cls = cols.map((c, i) => (i === 0 ? "t" : words(c) ? "tx" : ""));
    const render = () => {
      const sorted = [...rows].sort((a, b) => (a[key] > b[key] ? 1 : a[key] < b[key] ? -1 : 0) * dir);
      body.replaceChildren(...sorted.map((r) => h("tr", {}, cols.map((c, i) => (i === 0 ? h("th", { scope: "row", class: "t" }, c.fmt ? c.fmt(r[c.key]) : r[c.key]) : h("td", { class: cls[i] || null }, c.fmt ? c.fmt(r[c.key], r) : r[c.key] ?? "—"))))));
      head.querySelectorAll("th").forEach((th, i) => th.setAttribute("aria-sort", cols[i].key === key ? (dir > 0 ? "ascending" : "descending") : "none"));
    };
    cols.forEach((c, i) => head.append(h("th", { scope: "col", "aria-sort": "none", class: cls[i] }, h("button", { type: "button", onclick: () => { dir = key === c.key ? -dir : 1; key = c.key; render(); } }, c.label))));
    render();
    const LONG = 60; // rows: such a table always fills its scroll box, so the browser may lay it out when it comes near (style.css)
    return h("div", { class: "tablewrap" + (rows.length > LONG ? " long" : "") + (opts.cls ? " " + opts.cls : ""), tabindex: "0", role: "region", "aria-label": opts.label || "" }, h("table", {}, h("thead", {}, head), body));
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
  // Icons are drawn here on a 24px grid, stroke only: no icon font, no library, no image request.
  const ICON = {
    overview: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    about: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 11v5M12 7.5h.01",
    me: "M12 11a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6",
    more: "M4 12h2M11 12h2M18 12h2",
    close: "M6 6l12 12M18 6L6 18",
    print: "M7 9V3h10v6M7 17H5a2 2 0 01-2-2v-4a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2h-2M7 14h10v7H7z",
    jobs: "M4 8h16v11H4zM9 8V5h6v3M4 13h16",
    pay: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v10M15 9.5c-.6-.9-1.7-1.3-3-1.3-1.7 0-3 .8-3 2.1s1.3 1.9 3 2.2 3 .8 3 2.2-1.3 2.1-3 2.1c-1.3 0-2.4-.4-3-1.3",
    wages: "M5 3h14v18H5zM9 8h6M9 12h6M9 16h3",
    meanmedian: "M5 20v-8M12 20V5M19 20v-5",
    prices: "M3 12V3h9l9 9-9 9zM7.5 7.5h.01",
    households: "M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6",
    states: "M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z",
    districts: "M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14",
    constituencies: "M5 21V4M5 4h11l-2 4 2 4H5",
    sectors: "M3 21V10l6 4v-4l6 4V6h3v15zM3 21h18",
    economy: "M3 17l6-6 4 4 8-8M15 7h6v6",
    exports: "M4 8h14l-3-3M20 16H6l3 3",
    people: "M9 11a3 3 0 100-6 3 3 0 000 6zM3 20c0-3 3-5 6-5s6 2 6 5M17 10a2.5 2.5 0 100-5M21 19c0-2-1.5-3.5-4-4",
    research: "M3 8l9-4 9 4-9 4zM7 10v6c3 2 7 2 10 0v-6M21 8v6",
    quality: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5L16 9.5",
    table: "M4 5h16v14H4zM4 10h16M4 14.5h16M10 10v9",
    notes: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 11v5M12 7.5h.01",
    method: "M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01",
    share: "M12 15V4M8 7.5 12 3.5l4 4M6 11H5v9h14v-9h-1",
    quote: "M4 16V11c0-3 1.5-4.5 4-5M4 11h5v5H4zM14 16V11c0-3 1.5-4.5 4-5M14 11h5v5h-5z",
    picture: "M20 11V5H4v14h8M4 16l5-5 4 4M15.5 8.5h.01M18 14v7M15 18l3 3 3-3",
    file: "M12 21H5V3h9l5 5v3M14 3v5h5M18 14v7M15 18l3 3 3-3",
    search: "M11 18a7 7 0 100-14 7 7 0 000 14zM21 21l-5-5",
    sun: "M12 16a4 4 0 100-8 4 4 0 000 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
    moon: "M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z",
    language: "M3 5h12M9 3v2M5 5c1 5 4 8 8 9M13 5c-1 5-4 8-8 9M14 21l4-9 4 9M15.5 18h5",
  };
  LM.SSM = "202603258174"; // business registration number of Brodyn Enterprise; also in make_pages.py
  LM.icon = (name) => sv("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true", class: "ico" }, sv("path", { d: ICON[name] || ICON.overview }));
  const headLink = (rel, file) => { const l = document.querySelector(`link[rel="${rel}"]`); if (l && l.getAttribute("href") !== BASE + file) l.setAttribute("href", BASE + file); };
  function shell() {
    document.documentElement.lang = LM.lang === "ms" ? "ms" : "en";
    document.querySelector(".brand").setAttribute("href", LM.href("overview"));
    headLink("manifest", LM.lang === "ms" ? "manifest-ms.webmanifest" : "manifest.webmanifest"); // an installed app opens in the language it was installed in
    headLink("icon", "icon-192.png");
    headLink("apple-touch-icon", "apple-touch-icon.png");
    const sb = document.getElementById("btn-search");
    if (sb) { sb.querySelector(".lbl").textContent = LM.t("Search", "Cari"); sb.setAttribute("aria-label", LM.t("Search charts and pages", "Cari carta dan halaman")); }
    document.getElementById("brand-title").textContent = LM.t("Malaysia Labour Market", "Pasaran Buruh Malaysia");
    document.getElementById("brand-sub").textContent = LM.t("Labour market intelligence", "Analisis pasaran buruh");
    const mb = document.getElementById("btn-menu");
    drawMenuButton(mb.getAttribute("aria-expanded") === "true");
    const pb = document.getElementById("btn-print");
    pb.replaceChildren(LM.icon("print"));
    pb.setAttribute("aria-label", LM.t("Save this page as a PDF or print it", "Simpan halaman ini sebagai PDF atau cetak"));
    pb.title = LM.t("Save as PDF or print", "Simpan sebagai PDF atau cetak");
    pb.onclick = () => window.print();
    showChoice(document.getElementById("btn-lang"), [["en", "EN"], ["ms", "BM"]], LM.lang);
    document.getElementById("btn-lang").setAttribute("aria-label", LM.lang === "ms" ? "EN BM: switch to English" : "EN BM: tukar ke Bahasa Melayu");
    applyTheme(LM.theme);
    const skip = document.querySelector(".skip");
    if (skip) skip.textContent = LM.t("Skip to content", "Langkau ke kandungan");
    const cur = LM.current();
    // Phones have no sidebar, so the header names the page on screen and stays in view while scrolling.
    document.getElementById("here").replaceChildren(LM.icon(cur.id), h("span", {}, LM.t(cur.en, cur.ms)));
    const TABS = ["overview", "me", "jobs", "pay"];
    mb.classList.toggle("on", !TABS.includes(cur.id)); // the page on screen is one of those behind "More"
    const link = (r) => h("a", { href: LM.href(r.id), "data-route": r.id, class: r.id === "me" ? "feat" : null, "aria-current": r.id === cur.id ? "page" : null }, LM.t(r.en, r.ms));
    // The phone sheet groups pages under the same headings as the wide-screen sidebar.
    const navKids = [];
    LM.groups.forEach((g) => { const rs = LM.routes.filter((r) => r.g === g.id); if (rs.length) navKids.push(h("div", { class: "nav-h" }, LM.t(g.en, g.ms)), ...rs.map(link)); });
    document.getElementById("nav").replaceChildren(...navKids);
    // Phone tab bar: the four pages most visitors want, then the rest behind "More" (a labelled button, not a bare icon).
    const tab = (id, en, ms) => h("a", { href: LM.href(id), "data-route": id, "aria-current": id === cur.id ? "page" : null }, LM.icon(id), h("span", {}, LM.t(en, ms)));
    document.getElementById("tabs").replaceChildren(tab("overview", "Overview", "Ringkasan"), tab("me", "Compare", "Banding"), tab("jobs", "Jobs", "Kerja"), tab("pay", "Pay", "Gaji"));
    // The wide-screen sidebar groups the same pages under short headings.
    const side = [];
    LM.groups.forEach((g) => {
      const rs = LM.routes.filter((r) => r.g === g.id);
      if (rs.length) side.push(h("div", { class: "side-h" }, LM.t(g.en, g.ms)), ...rs.map((r) => { const a = link(r); a.replaceChildren(LM.icon(r.id), h("span", {}, LM.t(r.en, r.ms))); return a; }));
    });
    document.getElementById("side").replaceChildren(...side);
    setPrintFooter();
    const checks = window.CHECKS || [], n = (s) => checks.filter((c) => c.status === s).length;
    const foot = document.getElementById("foot");
    const lic = ["CC", "BY", "4" + ".0"].join(" "), latest = LM.date(LM.ms(window.DATA.meta._latest_monthly), "m");
    const nav = (id, en, ms) => h("li", {}, h("a", { href: LM.href(id), "data-route": id }, LM.t(en, ms)));
    foot.replaceChildren(h("div", { class: "foot-in" },
      h("div", { class: "foot-grid" },
        h("div", { class: "foot-col foot-brand" },
          h("div", { class: "foot-name" }, "Malaysia Labour Market Intelligence"),
          h("p", {}, LM.t("An independent look at jobs, pay and prices, built on official open data.", "Analisis bebas tentang pekerjaan, gaji dan harga, berasaskan data terbuka rasmi.")),
          h("p", { class: "foot-by" }, LM.t("Built by ", "Dibangunkan oleh "), h("a", { class: "maker", href: LM.makerUrl(), target: "_blank", rel: "noopener" }, "BRODYN | Business Intelligence & Analytics")),
          h("p", { class: "foot-by" }, `Brodyn Enterprise (${LM.SSM}), Malaysia`)),
        h("div", { class: "foot-col" },
          h("div", { class: "foot-h" }, LM.t("Explore", "Terokai")),
          h("ul", {}, nav("me", "Where do I stand?", "Di mana kedudukan saya?"), nav("about", "About and method", "Tentang dan kaedah"), nav("research", "For researchers", "Untuk penyelidik"), nav("quality", "Data quality", "Kualiti data"), nav("about", "Install as an app", "Pasang sebagai aplikasi"),
            h("li", {}, h("a", { href: LM.reportUrl(), target: "_blank", rel: "noopener" }, LM.t("Report a problem", "Laporkan masalah"))),
            h("li", {}, h("a", { href: LM.repo(), target: "_blank", rel: "noopener" }, LM.t("Source code on GitHub", "Kod sumber di GitHub"))))),
        h("div", { class: "foot-col" },
          h("div", { class: "foot-h" }, LM.t("Data", "Data")),
          h("p", {}, LM.t(`Department of Statistics Malaysia (DOSM) via OpenDOSM, and KPDN PriceCatcher, ${lic}. Filtered, aggregated, combined and deflated here.`, `Jabatan Perangkaan Malaysia (DOSM) melalui OpenDOSM, dan PriceCatcher KPDN, ${lic}. Ditapis, diagregat, digabung dan dilaraskan mengikut harga di sini.`)),
          h("p", {}, LM.t(`Latest labour data: ${latest}. Automated checks: ${n("pass")} pass, ${n("warn")} warnings, ${n("fail")} failures.`, `Data buruh terkini: ${latest}. Semakan automatik: ${n("pass")} lulus, ${n("warn")} amaran, ${n("fail")} gagal.`)))),
      h("p", { class: "foot-bar" }, LM.t("Independent analysis, not an official DOSM product, and not yet independently audited. Estimates are labelled.", "Analisis bebas, bukan produk rasmi DOSM, dan belum diaudit secara bebas. Anggaran dilabel."))));
  }
  // Keep the browser's install prompt so the About page can offer it (Chromium browsers only; others get written steps).
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); LM.installEvent = e; });
  window.addEventListener("appinstalled", () => { LM.installEvent = null; });
  LM.say = (msg) => { const a = document.getElementById("announce"); if (a) { a.textContent = ""; setTimeout(() => { a.textContent = msg; }, 50); } };
  /** The report form on GitHub in the reader's language, with the current page filled in. Only the page address is passed on, never anything typed. */
  LM.reportUrl = () => {
    const url = new URL(document.querySelector('meta[name="report-url"]').content), id = LM.current().id;
    url.searchParams.set("template", LM.lang === "ms" ? "laporkan-kesilapan.yml" : "report-mistake.yml");
    if (id !== "about") url.searchParams.set("page", new URL(LM.href(id), location.origin).href); // the About page only explains how to report
    return url.href;
  };
  // Each page has its own address (/pay, /jobs). Addresses of the older "#/pay" form are still read and rewritten.
  LM.href = (id) => { const page = id === "overview" ? "" : id; return BASE + (LM.lang === "ms" ? "ms" + (page && "/" + page) : page); };
  const MOVED = { workforce: "people" }; // pages that were merged into another; the host redirects these addresses too (vercel.json)
  const asked = () => (location.hash.startsWith("#/") ? location.hash.split("/")[1] : place().replace(MALAY, "").replace(/^index$/, ""));
  const routeId = () => MOVED[asked()] || asked();
  LM.current = () => LM.routes.find((r) => r.id === routeId()) || LM.routes[0];
  /** Make the address match the page and the language on screen, so copying it always shares what the visitor sees. */
  const tidy = () => {
    const old = location.hash.startsWith("#/"), card = old && location.hash.split("/")[2];
    const want = LM.href(LM.current().id) + (old ? (card ? "#" + card : "") : location.search + location.hash);
    if (want !== location.pathname + location.search + location.hash) history.replaceState(null, "", want);
  };
  // A menu or search box that covers the page takes one step in the history, so the phone's Back button closes it instead of leaving the page.
  let closer = null;
  const layered = () => !!(history.state && history.state.layer);
  LM.layer = {
    open(close) { if (closer && closer !== close) closer(); closer = close; if (!layered()) history.pushState({ layer: true }, ""); },
    // Closed some other way: give the step back, unless a page was opened in its place meanwhile.
    closed() { closer = null; setTimeout(() => { if (!closer && layered()) history.back(); }, 0); },
  };
  LM.go = (url) => { closer = null; history[layered() ? "replaceState" : "pushState"](null, "", url); arrive(); };
  const drawMenuButton = (open) => {
    const mb = document.getElementById("btn-menu");
    mb.replaceChildren(LM.icon(open ? "close" : "more"), h("span", {}, open ? LM.t("Close", "Tutup") : LM.t("More", "Lagi")));
    mb.setAttribute("aria-label", open ? LM.t("Close the page list", "Tutup senarai halaman") : LM.t("More pages", "Lagi halaman"));
  };
  let shown = "", freshTimer = 0;
  // Only a change of page fades in; the first page is drawn at once.
  const fresh = () => { const m = document.getElementById("main"); m.classList.add("arriving"); clearTimeout(freshTimer); freshTimer = setTimeout(() => m.classList.remove("arriving"), 400); };
  const arrive = () => { LM.toCard = true; LM.render(); fresh(); const h1 = document.querySelector("main h1"); (h1 || document.getElementById("main")).focus(); window.scrollTo(0, 0); };
  LM.render = function () {
    LM.clearPending();
    shell();
    const r = LM.current(), main = document.getElementById("main");
    shown = r.id;
    document.title = LM.t(...r.title) + (r.id === "overview" ? "" : ` · ${LM.t("Malaysia Labour Market", "Pasaran Buruh Malaysia")}`); // the same words as in the page file (make_pages.py)
    try { main.replaceChildren(r.render()); } catch (e) { console.error(e); main.replaceChildren(h("p", { class: "err", role: "alert" }, LM.t("This section failed to render: ", "Bahagian ini gagal dipaparkan: ") + e.message)); }
    const h1 = main.querySelector("h1");
    if (h1) h1.setAttribute("tabindex", "-1");
    LM.flushMount();
    if (LM.useBars) LM.useBars(main, r);
    LM.evenOut();
    if (LM.flow) LM.flow(main, r);
    LM.keepRM(main);
  };
  LM.start = function () {
    // Page menu: a disclosure button. Escape and a click outside close it; picking a page closes it and the page heading takes focus.
    const top = document.querySelector(".top"), mbtn = document.getElementById("btn-menu"), navEl = document.getElementById("nav");
    const showMenu = (open) => { top.classList.toggle("menu-open", open); mbtn.setAttribute("aria-expanded", String(open)); drawMenuButton(open); };
    const foldMenu = () => showMenu(false);
    const setMenu = (open, refocus) => {
      if (open === top.classList.contains("menu-open")) return;
      showMenu(open);
      if (open) { LM.layer.open(foldMenu); const on = navEl.querySelector("[aria-current]"); if (on) navEl.scrollTop = Math.max(0, on.offsetTop - navEl.clientHeight / 2); } else { LM.layer.closed(); if (refocus) mbtn.focus(); }
    };
    mbtn.addEventListener("click", () => setMenu(!top.classList.contains("menu-open")));
    navEl.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false, true); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && top.classList.contains("menu-open")) setMenu(false, true); });
    document.addEventListener("click", (e) => { if (top.classList.contains("menu-open") && !e.composedPath().some((x) => x === top || x.id === "tabbar")) setMenu(false); }); // the path, not the target: opening redraws the button, so the tapped icon is already gone
    document.getElementById("tabs").addEventListener("click", () => setMenu(false));
    document.getElementById("btn-lang").addEventListener("click", (e) => { if (e.target.closest(".opt.on")) return; setMenu(false); LM.lang = LM.lang === "ms" ? "en" : "ms"; store.set("lm.lang", LM.lang); tidy(); LM.render(); LM.say(LM.lang === "ms" ? "Bahasa Melayu" : "English"); });
    document.getElementById("btn-theme").addEventListener("click", (e) => { if (e.target.closest(".opt.on")) return; setMenu(false); LM.theme = LM.theme === "dark" ? "light" : "dark"; store.set("lm.theme", LM.theme); applyTheme(LM.theme); LM.render(); LM.say(LM.theme === "dark" ? LM.t("Dark theme", "Tema gelap") : LM.t("Light theme", "Tema cerah")); });
    window.addEventListener("hashchange", () => { if (location.hash.startsWith("#/")) { tidy(); arrive(); } });
    window.addEventListener("popstate", () => {
      if (closer) { const close = closer; closer = null; close(); }
      if (layered()) history.replaceState(null, ""); // reached with Forward: nothing is open here any more
      if (location.hash.startsWith("#/")) return; tidy(); if (LM.current().id !== shown) arrive();
    });
    // Page links are real addresses (so they can be opened in a new tab and followed by search engines); a plain click stays in the app.
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[data-route]");
      if (!a || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      LM.go(a.getAttribute("href"));
    });
    if (!window.DATA) { document.getElementById("main").replaceChildren(h("p", { class: "err", role: "alert" }, LM.t("The figures could not be loaded. Check your connection and reload; the data is never kept offline.", "Angka tidak dapat dimuatkan. Semak sambungan anda dan muat semula; data tidak disimpan luar talian."))); return; }
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) navigator.serviceWorker.register(BASE + "sw.js").catch(() => {});
    if (layered()) history.replaceState(null, ""); // reloaded while a menu was open
    tidy();
    LM.toCard = true;
    LM.render();
  };
})();
