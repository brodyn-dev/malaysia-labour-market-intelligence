"use strict";
/* "Use this chart": download, copy, cite and link, for every chart or table card. Everything is built in the browser from what is on screen. */
(function () {
  const LM = window.LM, h = LM.h;
  const t = (...a) => LM.t(...a);
  const meta = (name) => document.querySelector(`meta[name="${name}"]`).content;
  const SITE_NAME = "Malaysia Labour Market Intelligence", AUTHOR = "BRODYN", PERSON = "Hafizz Dzulkifli", LICENCE = ["CC", "BY", "4" + ".0"].join(" ");

  // ---------- the figures behind a card: raw values where a chart kept them, otherwise what the table shows
  const plain = (s) => (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s) ? s.replace(/,/g, "") : s);
  const tableData = (el) => el._raw || [...el.querySelectorAll("tr")].map((tr) => [...tr.children].map((c) => plain(c.textContent.trim())));
  const tablesOf = (card) => [...card.querySelectorAll("table")].map(tableData);
  const safe = (v) => (typeof v === "string" && /^[=+@]/.test(v) ? "'" + v : v);
  const csvCell = (v) => { const s = String(safe(v ?? "")); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const joined = (tables, cell, sep) => tables.map((rows) => rows.map((r) => r.map(cell).join(sep)).join("\r\n")).join("\r\n\r\n");
  const tsvCell = (v) => String(safe(v ?? "")).replace(/[\t\r\n]+/g, " ");

  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "chart";
  const save = (blob, name) => {
    const url = URL.createObjectURL(blob), a = h("a", { href: url, download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  // Shared with the researcher page.
  LM.downloadCsv = (tables, name) => save(new Blob(["\ufeff" + joined(tables, csvCell, ",")], { type: "text/csv" }), name);

  // ---------- citation. A card that also draws on another source names it in _credit.
  const sourceOf = (info) => "Department of Statistics Malaysia (OpenDOSM)" + (info.credit ? `; ${info.credit}` : "");
  const sourceHere = (info) => t("Department of Statistics Malaysia (OpenDOSM)", "Jabatan Perangkaan Malaysia (OpenDOSM)") + (info.credit ? `; ${info.credit}` : "");
  const today = () => new Date().toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" });
  const todayHere = () => new Date().toLocaleDateString(LM.lang === "ms" ? "ms-MY" : "en-GB", { year: "numeric", month: "long", day: "numeric" });
  const periodOf = (tables) => {
    const rows = tables[0];
    if (!rows || rows.length < 3) return "";
    const a = String(rows[1][0]), b = String(rows[rows.length - 1][0]);
    return /^(19|20)\d\d/.test(a) && /^(19|20)\d\d/.test(b) ? `${a} to ${b}` : "";
  };
  const named = (info) => info.formal || info.title; // a reference names the measure, not the question on the card
  /** The measure with its unit, unless the name already gives the unit. */
  const measured = (info, dated) => named(info) + (dated && info.period ? `, ${info.period}` : "") + (info.unit && !/\([^)]*(RM|%|points|mata peratus|index|indeks)|percentage points|mata peratus/.test(named(info)) ? ` (${info.unit})` : "");
  const apa = (info) => `${PERSON}, & ${AUTHOR}. (${LM.versionYear()}). ${named(info)}${info.period ? `, ${info.period}` : ""} [${info.kind || "Chart"}]. ${SITE_NAME} (data version ${LM.version()}). Data source: ${sourceOf(info)}. Retrieved ${today()}, from ${info.url}`;
  const bibtex = (info) => ["@misc{" + `brodyn_${slug(named(info)).replace(/-/g, "_")}_${LM.versionYear()},`,
    `  author = {{${PERSON}} and {${AUTHOR}}},`, `  title = {${named(info).replace(/[{}]/g, "").replace(/([%&#$_])/g, "\\$1")}},`, `  year = {${LM.versionYear()}},`,
    `  howpublished = {${info.title === SITE_NAME ? "Website" : SITE_NAME}},`, `  version = {${LM.version()}},`, info.url.includes("doi.org/") ? `  doi = {${info.url.split("doi.org/")[1]}},` : "", `  url = {${info.url}},`, `  note = {Data source: ${sourceOf(info)}${info.period ? `, ${info.period}` : ""}. Accessed ${today()}}`, "}"].filter(Boolean).join("\n");
  /** The text that goes under the figure in a paper: what it shows, the figures in words, the limits, the source and its licence. */
  const legend = (info) => `${t(`${info.kind === "Table" ? "Table" : "Figure"} X.`, `${info.kind === "Table" ? "Jadual" : "Rajah"} X.`)} ${measured(info, true)}. ${info.words ? info.words + " " : ""}${info.notes ? `${t("Note:", "Nota:")} ${info.notes} ` : ""}`
    + t(`Source: ${AUTHOR} (${LM.versionYear()}), ${SITE_NAME}, data version ${LM.version()}, calculated from ${sourceHere(info)} data, ${LICENCE} (${meta("licence-url")}). Not an official DOSM figure. ${info.url}, accessed ${todayHere()}.`,
      `Sumber: ${AUTHOR} (${LM.versionYear()}), ${SITE_NAME}, versi data ${LM.version()}, dikira daripada data ${sourceHere(info)}, ${LICENCE} (${meta("licence-url")}). Bukan angka rasmi DOSM. ${info.url}, dicapai pada ${todayHere()}.`);
  /** A post: the question, the answer, what was measured, the source and the way back. */
  const post = (info) => [info.title, info.answer || info.words, "", named(info) === info.title ? null : `${measured(info)}.`, `${t("Data", "Data")}: ${sourceHere(info)}. ${t("Chart and calculation", "Carta dan kiraan")}: ${AUTHOR}.`, info.url].filter((x) => x != null).join("\n");

  /** The set of figures on screen. The repository keeps a copy of each one under this name. */
  LM.person = PERSON; // a Malay name has no family name, so references keep it whole
  LM.version = () => window.DATA.meta._version;
  LM.personUrl = () => meta("author-url");
  LM.makerUrl = () => meta("maker-url");
  LM.doiUrl = () => meta("doi-url"); // leads to the newest permanent copy
  /** The permanent copy of exactly these figures, when its DOI is known: "data version, DOI address, date published" in index.html. */
  const kept = () => { const [version, url, date] = meta("doi-version").split(" "); return version === LM.version() ? { url, date } : null; };
  LM.versionDoiUrl = () => (kept() || {}).url || null;
  /** The year these figures came out, not the year someone reads them. */
  LM.versionYear = () => ((kept() || {}).date || LM.version()).slice(0, 4);
  LM.repo = () => meta("report-url").replace(/\/issues\/new$/, "");
  LM.versionUrl = () => `${LM.repo()}/releases/tag/data-${LM.version()}`;
  LM.citeApa = (info) => apa(info).replace("[Chart]", info.period || info.title !== SITE_NAME ? "[Chart]" : "[Website]").replace(`${info.title} [Website]. ${SITE_NAME} (`, `${SITE_NAME} [Website] (`);
  LM.citeBibtex = bibtex;

  // ---------- pictures. The chart is drawn again out of sight, in the light colours and at one width, so every device gives the same picture.
  const PROPS = ["fill", "stroke", "stroke-width", "stroke-dasharray", "stroke-linecap", "stroke-linejoin", "fill-opacity", "stroke-opacity", "opacity", "font-size", "font-weight", "font-variant-numeric"];
  const FACE = "Arial, Helvetica, sans-serif", NS = "http://www.w3.org/2000/svg", INK = "#16202d", PAPER = "#ffffff";
  const image = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("image")); i.src = src; });
  const svgText = (svg) => new XMLSerializer().serializeToString(svg);
  const svgUrl = (svg) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgText(svg));
  function still(svg) {
    const box = svg.getBoundingClientRect(), copy = svg.cloneNode(true), from = [svg, ...svg.querySelectorAll("*")], to = [copy, ...copy.querySelectorAll("*")];
    from.forEach((el, i) => {
      const cs = getComputedStyle(el);
      PROPS.forEach((p) => { const v = cs.getPropertyValue(p); if (v) to[i].setAttribute(p, v); });
      ["class", "tabindex", "style"].forEach((a) => to[i].removeAttribute(a));
      if (cs.display === "none" || cs.visibility === "hidden") to[i].setAttribute("display", "none");
    });
    copy.setAttribute("font-family", FACE); copy.setAttribute("width", box.width); copy.setAttribute("height", box.height);
    return { svg: copy, w: box.width, h: box.height };
  }
  const DASH = { d1: "7 4", d2: "2 4", d3: "9 3 2 3" }; // as in style.css: a line keeps its dashes in the key, so the figure still works in black and white
  /** The card's charts and colour keys, copied out as plain SVG with every style written in. */
  function copyOf(card, paper) {
    const root = document.documentElement, theme = root.getAttribute("data-theme"), host = h("div", { class: "fig-host" + (paper ? " paper" : ""), "aria-hidden": "true" });
    const made = [...card.querySelectorAll(".xp")].map((x) => x._draw && x._draw()).filter(Boolean);
    host.append(...(made.length ? made : [...card.querySelectorAll(".chart")].map((c) => c.cloneNode(true))));
    document.body.append(host); LM.flushMount();
    root.setAttribute("data-theme", "light");
    try {
      const parts = [...host.querySelectorAll("svg")].filter((s) => !s.closest("ul, li, button, details") && s.getBoundingClientRect().width > 0).map(still);
      const keys = [...host.querySelectorAll(".legend:not([hidden]) li")].map((li) => {
        const sw = li.querySelector(".sw, .sq"), cs = sw && getComputedStyle(sw);
        return { text: [...li.childNodes].map((c) => c.textContent.trim()).filter(Boolean).join(" "), colour: cs ? cs.getPropertyValue("--swc").trim() || cs.backgroundColor : null, ring: !!sw && sw.classList.contains("ring"), dash: sw && sw.classList.contains("sw") ? DASH[["d1", "d2", "d3"].find((d) => sw.classList.contains(d))] || "none" : "" };
      });
      return { parts, keys, room: host.getBoundingClientRect().width };
    } finally {
      if (theme) root.setAttribute("data-theme", theme); else root.removeAttribute("data-theme");
      host.remove();
    }
  }
  const ruler = document.createElement("canvas").getContext("2d");
  const wide = (text, size, weight) => { ruler.font = `${weight || 400} ${size}px ${FACE}`; return ruler.measureText(text).width; };
  function wrap(text, size, width, weight) {
    const out = [""];
    for (const w of text.split(" ")) { const last = out[out.length - 1], next = (last + " " + w).trim(); if (last && wide(next, size, weight) > width) out.push(w); else out[out.length - 1] = next; }
    return out;
  }
  /** One SVG page: lines of text, the colour keys side by side, then the charts. blocks: before and after the charts, [{ text, size, weight, gap }] */
  function sheet({ parts, keys, room }, before, after, pad) {
    const inner = Math.max(room, ...parts.map((p) => p.w)), W = inner + pad * 2, // a small ring or grid keeps its size in the middle
      el = (name, at, text) => { const e = document.createElementNS(NS, name); Object.entries(at).forEach(([k, v]) => e.setAttribute(k, v)); if (text != null) e.textContent = text; return e; };
    const root = el("svg", { "font-family": FACE });
    let y = pad;
    const write = (blocks) => blocks.filter((b) => b.text).forEach((b) => { y += b.gap || 0; wrap(b.text, b.size, inner, b.weight).forEach((line) => { root.append(el("text", { x: pad, y: y + b.size, "font-size": b.size, "font-weight": b.weight || 400, fill: INK }, line)); y += Math.round(b.size * 1.35); }); });
    write(before);
    if (keys.length) {
      y += before.length ? 14 : 0;
      let x = pad;
      keys.forEach((k) => {
        const mark = k.dash ? 30 : 18, w = mark + wide(k.text, 13) + 20;
        if (x > pad && x + w - 20 > pad + inner) { x = pad; y += 21; }
        if (k.ring) root.append(el("circle", { cx: x + 6, cy: y + 8, r: 5, fill: "none", stroke: k.colour, "stroke-width": 3 })); else if (k.dash) root.append(el("line", { x1: x, x2: x + 24, y1: y + 8, y2: y + 8, stroke: k.colour, "stroke-width": 3, "stroke-dasharray": k.dash })); else if (k.colour) root.append(el("rect", { x, y: y + 2, width: 12, height: 12, fill: k.colour }));
        root.append(el("text", { x: x + mark, y: y + 13, "font-size": 13, fill: INK }, k.text)); x += w;
      });
      y += 21;
    }
    y += before.length || keys.length ? 8 : 0;
    parts.forEach((p) => { p.svg.setAttribute("x", pad + (inner - p.w) / 2); p.svg.setAttribute("y", y); root.append(p.svg); y += p.h + 10; });
    write(after); y += pad - (after.length ? 4 : 10);
    [["viewBox", `0 0 ${W} ${y}`], ["width", W], ["height", y]].forEach(([k, v]) => root.setAttribute(k, v));
    root.prepend(el("rect", { width: W, height: y, fill: PAPER }));
    return { svg: root, W, H: y };
  }
  async function toPng({ svg, W, H }, width) {
    const k = width / W, copy = svg.cloneNode(true), cv = document.createElement("canvas");
    copy.setAttribute("width", width); copy.setAttribute("height", Math.round(H * k));
    cv.width = width; cv.height = Math.round(H * k);
    const g = cv.getContext("2d", { alpha: false }); g.fillStyle = PAPER; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(await image(svgUrl(copy)), 0, 0, cv.width, cv.height);
    return new Promise((ok, no) => cv.toBlob((b) => (b ? ok(b) : no(new Error("png"))), "image/png"));
  }
  /** Whole sentences up to a length; a mark says when there is more on the page. */
  function shortened(text, most) {
    if (text.length <= most) return text;
    let out = "";
    for (const s of text.split(/(?<=(?<!W\.P)[.!?])\s+/)) { if ((out + " " + s).length > most) break; out = (out + " " + s).trim(); }
    return (out + " " + t("More notes at the link below.", "Nota lanjut di pautan di bawah.")).trim();
  }
  /** The picture people post: it must make sense with no page around it, so it carries the question, the answer, what was measured, the limits and the source. */
  const poster = (card, info) => toPng(sheet(copyOf(card), [{ text: info.title, size: 26, weight: 700 }, { text: info.answer, size: 17, gap: 8 }],
    [{ text: info.words && info.words.length + info.formal.length < 460 ? `${measured(info)}. ${info.words}` : `${measured(info)}.`, size: 13, gap: 8 }, { text: info.notes && shortened(info.notes, 300), size: 12, gap: 8 },
      { text: `${t("Data", "Data")}: ${sourceHere(info)}, ${LICENCE}. ${t("Chart and calculation", "Carta dan kiraan")}: ${AUTHOR}, ${todayHere()}. ${t("Not an official DOSM figure.", "Bukan angka rasmi DOSM.")}`, size: 12, weight: 700, gap: 8 }, { text: info.url, size: 12 }], 32), 1400);
  // Journals want the figure alone: the number, title and source go in the paper's own caption.
  const PRINT_W = 2250, DPI = 300;
  const forPaper = (card) => sheet(copyOf(card, true), [], [], 12);
  /** Write the resolution into a PNG (its pHYs chunk), so layout programs place it at its printed size. */
  async function withDpi(blob, dpi) {
    const src = new Uint8Array(await blob.arrayBuffer()), chunk = new Uint8Array(21), view = new DataView(chunk.buffer), perMetre = Math.round(dpi / 0.0254);
    view.setUint32(0, 9); chunk.set([112, 72, 89, 115], 4); view.setUint32(8, perMetre); view.setUint32(12, perMetre); chunk[16] = 1;
    let crc = -1;
    for (const b of chunk.subarray(4, 17)) { crc ^= b; for (let k = 0; k < 8; k++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1; }
    view.setUint32(17, (crc ^ -1) >>> 0);
    return new Blob([src.subarray(0, 33), chunk, src.subarray(33)], { type: "image/png" }); // 33 = signature + IHDR
  }

  // ---------- the bar
  /** Buttons that open the card's own folded parts (data table, notes), so every action sits in one row. */
  function toggle(card, icon, text, find) {
    const b = h("button", { type: "button", class: "tool look", "aria-expanded": "false", onclick: () => {
      const parts = find(), open = !parts.some((d) => d.open);
      parts.forEach((d) => { d.open = open; });
      b.setAttribute("aria-expanded", String(open));
      if (open && parts[0]) parts[0].scrollIntoView({ block: "nearest" });
    } }, LM.icon(icon), h("span", {}, text));
    return find().length ? b : "";
  }
  // ---------- how it was worked out. The words sit in methods.js, fetched the first time somebody asks.
  /** One method in full: what was done, the calculation, a worked example, why, and where it stops. */
  LM.methodText = function (id) {
    const m = LM.METHODS[id], of = (pair) => t(pair[0], pair[1]), part = (label, text, cls) => h("p", cls ? { class: cls } : {}, h("strong", {}, label + ": "), text);
    let example = "";
    try { example = m.ex ? of(m.ex()) : ""; } catch (e) { /* a figure is missing: the method still reads without its example, and the audit reports it */ }
    return [h("p", {}, of(m.how)), m.f ? part(t("Calculation", "Kiraan"), of(m.f), "formula") : "", example ? part(t("Example", "Contoh"), example) : "",
      part(t("Why this way", "Mengapa begini"), of(m.why)), part(t("Limits", "Had"), of(m.but)),
      m.fn ? h("p", {}, h("strong", {}, t("In the code", "Dalam kod") + ": "), h("a", { href: `${LM.repo()}/blob/main/analysis/analyses.py`, target: "_blank", rel: "noopener" }, "analyses.py"), ", ", h("code", {}, m.fn)) : ""];
  };
  /** Fill a box once methods.js is here; say so, with another try, when it cannot be fetched. */
  LM.withMethods = function (box, draw) {
    const get = async () => {
      if (!LM.METHODS) box.replaceChildren(h("p", { class: "note", role: "status" }, t("Loading the method…", "Memuatkan kaedah…")));
      if (LM.METHODS || await LM.loadMethods()) box.replaceChildren(...[draw()].flat().filter(Boolean));
      else box.replaceChildren(h("p", { role: "status" }, t("The method could not be loaded. ", "Kaedah tidak dapat dimuatkan. "), h("button", { type: "button", class: "linkish", onclick: get }, t("Try again", "Cuba lagi"))));
    };
    get();
  };
  function methodPanel(card, route) {
    const box = h("div", {}), panel = h("details", { class: "use-more how" }, h("summary", {}, t("How this was worked out", "Cara ini dikira")), box);
    const names = (text) => text.split(" ").filter(Boolean), listed = (nodes) => nodes.flatMap((x, i) => (i ? [", ", x] : [x]));
    const draw = () => {
      const entry = (LM.CHARTS[route] || [])[Number(card.id.slice(1)) - 1];
      if (!entry) return h("p", {}, t("The method of this chart has not been written down yet.", "Kaedah carta ini belum ditulis."));
      const [, , ids, sources, tables] = entry;
      return [...names(ids).flatMap((id) => [h("h3", {}, t(LM.METHODS[id].n[0], LM.METHODS[id].n[1])), ...LM.methodText(id)]),
        h("h3", {}, t("Where the figures come from", "Dari mana angka ini datang")),
        sources ? h("p", {}, h("strong", {}, t("Official tables", "Jadual rasmi") + ": "), ...listed(names(sources).map(LM.sourceLink))) : "",
        tables ? h("p", {}, h("strong", {}, t("Calculated table", "Jadual kiraan") + ": "), ...listed(names(tables).map((x) => h("code", {}, x)))) : "",
        h("p", {}, h("a", { href: "#/research" }, t("Every method and table, for researchers", "Semua kaedah dan jadual, untuk penyelidik")))];
    };
    let drawn = false;
    panel.addEventListener("toggle", () => { if (panel.open && !drawn) { drawn = true; LM.withMethods(box, draw); } });
    return panel;
  }
  function bar(card, info) {
    const status = h("p", { class: "note use-status", role: "status" });
    const say = (text) => { status.textContent = text; };
    const copy = async (text, done) => {
      try { await navigator.clipboard.writeText(text); say(done); }
      catch (e) { say(t("Copying is blocked here. Select the text below and copy it.", "Penyalinan disekat di sini. Pilih teks di bawah dan salin.")); status.after(h("textarea", { class: "use-text", readonly: true, rows: "4" }, text)); }
    };
    // Everything below follows the chart's filter, so a picture, a copy or a citation says what is actually shown.
    const full = () => {
      const caps = [...card.querySelectorAll(".cap")].filter((c) => c._text), heads = [...new Set(caps.map((c) => c._head).filter(Boolean))], drawn = card.querySelector(".chart svg[aria-label]"), formal = heads.join("; ") || (drawn ? drawn.getAttribute("aria-label").split(". ")[0] : info.title);
      const words = caps.map((c) => (c._text.startsWith(c._head + ": ") ? c._text.slice(c._head.length + 2) : c._text)).map((x) => x.charAt(0).toUpperCase() + x.slice(1)).join(" ");
      // The answer on the card is about the whole chart; with a filter on, the figures in words take its place.
      return { ...info, formal, words, unit: [...new Set(caps.map((c) => c._unit).filter(Boolean))].join(", "), answer: caps.some((c) => c._active) ? "" : info.lead, period: /(19|20)\d\d/.test(formal) ? "" : periodOf(tablesOf(card)) };
    };
    const name = (ext) => slug(full().formal) + ext;
    const aboutData = () => { const f = full(); return [measured(f), "", f.lead, f.words, f.notes && `${t("Notes", "Nota")}: ${f.notes}`, "", `${t("Source", "Sumber")}: ${sourceHere(f)}`,
      `${t("Licence", "Lesen")}: ${LICENCE}, ${meta("licence-url")}`, t(`Changes: selected, combined or calculated by ${AUTHOR}. Not an official DOSM file.`, `Perubahan: dipilih, digabung atau dikira oleh ${AUTHOR}. Bukan fail rasmi DOSM.`), `${t("Page", "Halaman")}: ${f.url}`, `${t("Retrieved", "Dicapai")}: ${todayHere()}`,
      ...tablesOf(card).map((rows) => `${t("Columns", "Lajur")}: ${rows[0].join(" | ")}`), "", apa(f)].filter((x) => x !== undefined && x !== null).join("\r\n"); };
    const failed = () => say(t("The picture could not be made in this browser.", "Gambar tidak dapat dibuat dalam pelayar ini."));
    const picture = async () => { try { save(await poster(card, full()), name(".png")); say(t("Picture saved (PNG), with its answer, notes and source.", "Gambar disimpan (PNG), berserta jawapan, nota dan sumber.")); } catch (e) { failed(); } };
    // Phones and most desktop browsers can hand a picture straight to an app. Where they cannot, save it and copy the words.
    const share = async () => {
      const f = full(), text = post(f);
      try {
        const file = hasChart && new File([await poster(card, f)], name(".png"), { type: "image/png" });
        const pack = file ? { files: [file], title: f.title, text } : { title: f.title, text };
        if (navigator.share && (!file || (navigator.canShare && navigator.canShare(pack)))) {
          try { await navigator.share(pack); say(""); return; } catch (e) { if (e.name === "AbortError") return; }
        }
        if (file) save(file, file.name);
        await copy(text, file ? t("Picture saved and text copied. Attach the picture to your post and paste the text.", "Gambar disimpan dan teks disalin. Lampirkan gambar pada hantaran anda dan tampal teksnya.") : t("Text copied. Paste it into your post.", "Teks disalin. Tampal dalam hantaran anda."));
      } catch (e) { failed(); }
    };
    const btn = (text, run) => h("button", { type: "button", class: "tool", onclick: run }, text);
    // The icon carries the word "download" for the eye; the full name is there for screen readers and on hover.
    const get = (icon, text, name, run) => h("button", { type: "button", class: "tool get", "aria-label": name, title: name, onclick: run }, LM.icon(icon), h("span", {}, text));
    const hasTable = !!card.querySelector("table"), hasChart = !!card.querySelector(".chart svg");
    const more = h("details", { class: "use-more" }, h("summary", {}, t("Cite or reuse", "Petik atau guna semula")),
      h("h3", {}, t("For a paper or report", "Untuk kertas kajian atau laporan")),
      h("div", { class: "use-btns" },
        hasChart ? btn(t("Figure, PNG 300 dpi", "Rajah, PNG 300 dpi"), async () => { try { save(await withDpi(await toPng(forPaper(card), PRINT_W), DPI), name("-figure.png")); say(t("Figure saved. It has no title or source inside; copy the figure caption too.", "Rajah disimpan. Tiada tajuk atau sumber di dalamnya; salin juga kapsyen rajah.")); } catch (e) { failed(); } }) : "",
        hasChart ? btn(t("Figure, SVG", "Rajah, SVG"), () => { try { save(new Blob([svgText(forPaper(card).svg)], { type: "image/svg+xml" }), name("-figure.svg")); say(t("Figure saved as SVG. It stays sharp at any size and can be edited; copy the figure caption too.", "Rajah disimpan sebagai SVG. Ia kekal tajam pada sebarang saiz dan boleh disunting; salin juga kapsyen rajah.")); } catch (e) { failed(); } }) : "",
        btn(hasChart ? t("Copy figure caption", "Salin kapsyen rajah") : t("Copy table caption", "Salin kapsyen jadual"), () => copy(legend(full()), t("Caption copied, with notes, source and licence.", "Kapsyen disalin, berserta nota, sumber dan lesen."))),
        btn(t("Copy citation", "Salin petikan"), () => copy(apa(full()), t("Citation copied (APA style).", "Petikan disalin (gaya APA)."))),
        btn("BibTeX", () => copy(bibtex(full()), t("BibTeX entry copied.", "Entri BibTeX disalin."))),
        hasTable ? btn(t("Data notes", "Nota data"), () => { save(new Blob(["\ufeff" + aboutData()], { type: "text/plain" }), name("-notes.txt")); say(t("Data notes saved: measure, columns, source and licence.", "Nota data disimpan: ukuran, lajur, sumber dan lesen.")); }) : ""),
      h("p", { class: "note" }, t(`You may reuse this under ${LICENCE} if you name the source and say what you changed. Journals differ on file type and size, so check yours.`, `Anda boleh guna semula di bawah ${LICENCE} jika menyebut sumber dan menyatakan perubahan. Syarat fail dan saiz berbeza antara jurnal, jadi semak jurnal anda.`)),
      h("h3", {}, t("Copy", "Salin")),
      h("div", { class: "use-btns" },
        hasChart ? btn(t("Copy description", "Salin penerangan"), () => { const f = full(); copy(`${f.formal}: ${f.words} ${t("Data", "Data")}: ${sourceHere(f)}. ${t("Chart and calculation", "Carta dan kiraan")}: ${AUTHOR}, ${f.url}`, t("Description copied, with its source.", "Penerangan disalin, berserta sumber.")); }) : "",
        hasTable ? btn(t("Copy data", "Salin data"), () => copy(joined(tablesOf(card), tsvCell, "\t"), t("Data copied. Paste it into a spreadsheet.", "Data disalin. Tampal dalam hamparan."))) : "",
        btn(t("Copy link", "Salin pautan"), () => copy(info.url, t("Link copied.", "Pautan disalin.")))),
      h("p", { class: "note" }, h("a", { href: meta("catalogue-url"), target: "_blank", rel: "noopener" }, t("Original tables: OpenDOSM data catalogue", "Jadual asal: katalog data OpenDOSM")),
        t(". For a figure published by DOSM, cite DOSM; cite this site for what it calculated.", ". Bagi angka terbitan DOSM, petik DOSM; petik laman ini bagi kiraannya sendiri.")));
    const how = methodPanel(card, info.route);
    // Three buttons stay in view; the rest wait behind "More", so a page of charts is not a page of buttons.
    const rest = h("div", { class: "use-btns use-rest", hidden: true },
        toggle(card, "notes", t("Notes", "Nota"), () => [...card.querySelectorAll(":scope > details.more")]),
        toggle(card, "method", t("Method", "Kaedah"), () => [how]),
        toggle(card, "quote", t("Cite", "Petik"), () => (more ? [more] : [])),
        hasChart ? get("picture", t("Picture", "Gambar"), t("Download picture", "Muat turun gambar"), picture) : "",
        hasTable ? get("file", hasChart ? t("Data", "Data") : t("Download table", "Muat turun jadual"), hasChart ? t("Download data", "Muat turun data") : t("Download table", "Muat turun jadual"), () => { LM.downloadCsv(tablesOf(card), name(".csv")); say(t("Data saved (CSV), as shown on the page. Its source and column notes are under More, then Cite.", "Data disimpan (CSV), seperti yang dipaparkan. Sumber dan nota lajurnya ada di bawah Lagi, kemudian Petik.")); }) : "");
    const open = h("button", { type: "button", class: "tool get", "aria-expanded": "false", "aria-label": hasChart ? t("More for this chart", "Lagi untuk carta ini") : t("More for this table", "Lagi untuk jadual ini"), onclick: () => {
      rest.hidden = !rest.hidden; open.setAttribute("aria-expanded", String(!rest.hidden));
      // Closing it also closes what its buttons opened: their own buttons are out of sight now.
      if (rest.hidden) rest.querySelectorAll('[aria-expanded="true"]').forEach((b) => b.click());
    } }, LM.icon("more"), h("span", {}, t("More", "Lagi")));
    return h("div", { class: "use" },
      h("div", { class: "use-btns" },
        toggle(card, "table", t("Table", "Jadual"), () => [...card.querySelectorAll("details.alt")]),
        h("span", { class: "use-gap" }),
        get("share", t("Share", "Kongsi"), hasChart ? t("Share this chart", "Kongsi carta ini") : t("Share this table", "Kongsi jadual ini"), share),
        open),
      rest,
      how,
      more,
      status);
  }

  /** Give every chart or table card on the page its bar, and go to the card named in the address (/page#c3). */
  LM.useBars = function (main, route) {
    if (route.id === "me" || route.id === "research") return; // the personal page holds what the visitor typed; the researcher page has its own downloads
    const cards = [...main.querySelectorAll("section.card, .hero-chart")].filter((c) => c.querySelector("table, .chart svg"));
    cards.forEach((card, i) => {
      card.id = "c" + (i + 1);
      const heading = card.querySelector("h2"), svg = card.querySelector(".chart svg[aria-label]");
      const title = heading ? heading.textContent.trim() : svg ? svg.getAttribute("aria-label").split(". ")[0] : LM.t(route.en, route.ms);
      // One head per card: its number, its title and its filter. The caption below the chart carries the same number.
      const label = svg ? t(`Chart ${i + 1}`, `Carta ${i + 1}`) : t(`Table ${i + 1}`, `Jadual ${i + 1}`), filterOf = () => { const xp = card.querySelectorAll(".xp"); return xp.length === 1 && xp[0].querySelector(":scope > .xf-b"); };
      if (heading && heading.parentElement === card) { const top = h("div", { class: "card-head" }); heading.before(top); top.append(h("div", {}, h("div", { class: "card-n" }, label), heading), filterOf() || ""); }
      const number = () => card.querySelectorAll(".cap-h").forEach((p) => { p.textContent = t(`${label} in words`, `${label} dalam ayat`); });
      number();
      // A card that draws its chart anew (another age group) calls this, so the new chart gets its number and its filter button takes the old one's place.
      card._redrawn = () => { const fresh = filterOf(); card.querySelector(":scope > .card-head > .xf-b")?.remove(); if (fresh) card.querySelector(":scope > .card-head")?.append(fresh); number(); };
      card.classList.add("barred");
      const lead = card.querySelector(":scope > .note.lead");
      // Notes travel with the figure, without the parts that only make sense on the page.
      const notes = [...card.querySelectorAll(":scope > .note:not(.lead), :scope > details.more .note")].map((p) => p.textContent.trim()).join(" ")
        .replace(/\s*\((see|lihat) [^)]*\)/g, "").replace(/(Click a column heading to sort|Klik tajuk lajur untuk menyusun jadual)\.\s*/g, "").trim();
      card.append(bar(card, { route: route.id, title, kind: svg ? "Chart" : "Table", lead: lead ? lead.textContent.trim() : "", notes, credit: card._credit || "", url: `${new URL(LM.href(route.id), location.href).href.split("#")[0]}#${card.id}` }));
    });
    const wanted = location.hash.slice(1), target = wanted && (cards.find((c) => c.id === wanted) || [...main.querySelectorAll(".grp")].find((g) => g.id === wanted));
    if (target && LM.toCard) setTimeout(() => target.scrollIntoView({ block: "start" }), 0);
    LM.toCard = false;
  };
})();
