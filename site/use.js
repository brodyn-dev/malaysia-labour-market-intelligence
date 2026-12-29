"use strict";
/* "Use this chart": download, copy, cite and link, for every chart or table card. Everything is built in the browser from what is on screen. */
(function () {
  const LM = window.LM, h = LM.h;
  const t = (...a) => LM.t(...a);
  const meta = (name) => document.querySelector(`meta[name="${name}"]`).content;
  const SITE_NAME = "Malaysia Labour Market Intelligence", AUTHOR = "BRODYN", LICENCE = ["CC", "BY", "4" + ".0"].join(" ");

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
  const today = () => new Date().toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" });
  const periodOf = (tables) => {
    const rows = tables[0];
    if (!rows || rows.length < 3) return "";
    const a = String(rows[1][0]), b = String(rows[rows.length - 1][0]);
    return /^(19|20)\d\d/.test(a) && /^(19|20)\d\d/.test(b) ? `${a} to ${b}` : "";
  };
  const apa = (info) => `${AUTHOR}. (${new Date().getFullYear()}). ${info.title}${info.period ? `, ${info.period}` : ""} [Chart]. ${SITE_NAME}. Data source: ${sourceOf(info)}. Retrieved ${today()}, from ${info.url}`;
  const bibtex = (info) => ["@misc{" + `brodyn_${slug(info.title).replace(/-/g, "_")}_${new Date().getFullYear()},`,
    `  author = {{${AUTHOR}}},`, `  title = {${info.title.replace(/[{}]/g, "")}},`, `  year = {${new Date().getFullYear()}},`,
    `  howpublished = {${SITE_NAME}},`, `  url = {${info.url}},`, `  note = {Data source: ${sourceOf(info)}${info.period ? `, ${info.period}` : ""}. Accessed ${today()}}`, "}"].join("\n");

  LM.citeApa = (info) => apa(info).replace("[Chart]", info.period || info.title !== SITE_NAME ? "[Chart]" : "[Website]").replace(`${info.title} [Website]. ${SITE_NAME}.`, `${SITE_NAME} [Website].`);
  LM.citeBibtex = bibtex;

  // ---------- picture
  const PROPS = ["fill", "stroke", "stroke-width", "stroke-dasharray", "stroke-linecap", "stroke-linejoin", "fill-opacity", "stroke-opacity", "opacity", "font-family", "font-size", "font-weight", "font-variant-numeric"];
  const image = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("image")); i.src = src; });
  async function svgImage(svg) {
    const box = svg.getBoundingClientRect(), copy = svg.cloneNode(true);
    const from = [svg, ...svg.querySelectorAll("*")], to = [copy, ...copy.querySelectorAll("*")];
    from.forEach((el, i) => { const cs = getComputedStyle(el); PROPS.forEach((p) => { const v = cs.getPropertyValue(p); if (v) to[i].setAttribute(p, v); }); });
    copy.setAttribute("width", box.width); copy.setAttribute("height", box.height);
    return { img: await image("data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(copy))), w: box.width, h: box.height };
  }
  const chartsOf = (card) => [...card.querySelectorAll(".chart svg")].filter((s) => !s.classList.contains("spark") && s.getBoundingClientRect().width > 0);
  async function picture(card, info) {
    const parts = await Promise.all(chartsOf(card).map(svgImage));
    const keys = [...card.querySelectorAll(".legend:not([hidden]) li")].map((li) => {
      const sw = li.querySelector(".sw, .sq"), cs = sw && getComputedStyle(sw);
      const text = [...li.childNodes].map((c) => c.textContent.trim()).filter(Boolean).join(" ");
      return { text, colour: cs ? cs.getPropertyValue("--swc").trim() || cs.backgroundColor : null, ring: !!sw && sw.classList.contains("ring") };
    });
    const pad = 32, inner = Math.max(640, ...parts.map((p) => p.w)), W = inner + pad * 2;
    const face = getComputedStyle(document.body).fontFamily, ink = getComputedStyle(document.body).color;
    let paper = getComputedStyle(card).backgroundColor;
    if (/rgba\(.*, 0\)|transparent/.test(paper)) paper = getComputedStyle(document.body).backgroundColor;
    const cv = document.createElement("canvas"), g = cv.getContext("2d"), font = (size, weight) => { g.font = `${weight || 400} ${size}px ${face}`; };
    const wrap = (text, size, weight) => {
      font(size, weight);
      const out = [""];
      for (const w of text.split(" ")) { const next = (out[out.length - 1] + " " + w).trim(); if (g.measureText(next).width > inner && out[out.length - 1]) out.push(w); else out[out.length - 1] = next; }
      return out.map((line) => ({ line, size, weight }));
    };
    const head = [...wrap(info.title, 26, 700), ...(info.sub ? wrap(info.sub, 16) : [])];
    const foot = [...wrap(`Data source: ${sourceOf(info)}, ${LICENCE}.`, 13), ...wrap(`Chart: ${AUTHOR}, ${SITE_NAME}. Retrieved ${today()}.`, 13), ...wrap(info.url, 13)];
    const textH = (lines) => lines.reduce((a, l) => a + Math.round(l.size * 1.4), 0);
    const H = pad * 2 + textH(head) + 12 + keys.length * 22 + parts.reduce((a, p) => a + p.h + 16, 0) + 12 + textH(foot);
    const scale = 2;
    cv.width = W * scale; cv.height = H * scale; g.scale(scale, scale);
    g.fillStyle = paper; g.fillRect(0, 0, W, H); g.textBaseline = "top";
    let y = pad;
    const write = (lines) => lines.forEach((l) => { font(l.size, l.weight); g.fillStyle = ink; g.fillText(l.line, pad, y); y += Math.round(l.size * 1.4); });
    write(head); y += 12;
    keys.forEach((k) => { font(14); if (k.ring) { g.strokeStyle = k.colour; g.lineWidth = 3; g.beginPath(); g.arc(pad + 6, y + 9, 5, 0, Math.PI * 2); g.stroke(); } else if (k.colour) { g.fillStyle = k.colour; g.fillRect(pad, y + 3, 12, 12); } g.fillStyle = ink; g.fillText(k.text, pad + 20, y + 1); y += 22; });
    parts.forEach((p) => { g.drawImage(p.img, pad + (inner - p.w) / 2, y, p.w, p.h); y += p.h + 16; });
    y += 12; write(foot);
    return new Promise((ok) => cv.toBlob(ok, "image/png"));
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
  function bar(card, info) {
    const status = h("p", { class: "note use-status", role: "status" });
    const say = (text) => { status.textContent = text; };
    const copy = async (text, done) => {
      try { await navigator.clipboard.writeText(text); say(done); }
      catch (e) { say(t("Copying is blocked here. Select the text below and copy it.", "Penyalinan disekat di sini. Pilih teks di bawah dan salin.")); status.after(h("textarea", { class: "use-text", readonly: true, rows: "4" }, text)); }
    };
    // The description under each chart follows its filter, so the picture and the copied text say what is actually shown.
    const described = () => [...card.querySelectorAll(".cap")].map((c) => c._text).filter(Boolean).join(" ");
    const full = () => ({ ...info, sub: described() || info.sub, period: periodOf(tablesOf(card)) });
    const btn = (text, run) => h("button", { type: "button", class: "tool", onclick: run }, text);
    // The icon carries the word "download" for the eye; the full name is there for screen readers and on hover.
    const get = (icon, text, name, run) => h("button", { type: "button", class: "tool get", "aria-label": name, title: name, onclick: run }, LM.icon(icon), h("span", {}, text));
    const hasTable = !!card.querySelector("table"), hasChart = !!card.querySelector(".chart svg");
    const more = h("details", { class: "use-more" }, h("summary", {}, t("Cite or share", "Petik atau kongsi")),
      h("div", { class: "use-btns" },
        hasChart ? btn(t("Copy description", "Salin penerangan"), () => copy(`${described() || info.title} ${t(`Data: ${sourceOf(info)}. Chart and calculation: ${AUTHOR}, ${info.url}`, `Data: Jabatan Perangkaan Malaysia (OpenDOSM)${info.credit ? `; ${info.credit}` : ""}. Carta dan kiraan: ${AUTHOR}, ${info.url}`)}`, t("Description copied, with its source.", "Penerangan disalin, berserta sumber."))) : "",
        hasTable ? btn(t("Copy data", "Salin data"), () => copy(joined(tablesOf(card), tsvCell, "\t"), t("Data copied. Paste it into a spreadsheet.", "Data disalin. Tampal dalam hamparan."))) : "",
        btn(t("Copy citation", "Salin petikan"), () => copy(apa(full()), t("Citation copied (APA style).", "Petikan disalin (gaya APA)."))),
        btn("BibTeX", () => copy(bibtex(full()), t("BibTeX entry copied.", "Entri BibTeX disalin."))),
        btn(t("Copy link", "Salin pautan"), () => copy(info.url, t("Link copied.", "Pautan disalin.")))),
      h("p", { class: "note" }, h("a", { href: meta("catalogue-url"), target: "_blank", rel: "noopener" }, t("Original tables: OpenDOSM data catalogue", "Jadual asal: katalog data OpenDOSM")),
        t(". For a figure published by DOSM, cite DOSM; cite this site for what it calculated.", ". Bagi angka terbitan DOSM, petik DOSM; petik laman ini bagi kiraannya sendiri.")));
    return h("div", { class: "use" },
      h("div", { class: "use-btns" },
        toggle(card, "table", t("Table", "Jadual"), () => [...card.querySelectorAll("details.alt")]),
        toggle(card, "notes", t("Notes", "Nota"), () => [...card.querySelectorAll(":scope > details.more")]),
        toggle(card, "quote", t("Cite or share", "Petik atau kongsi"), () => (more ? [more] : [])),
        h("span", { class: "use-gap" }),
        hasChart ? get("picture", t("Picture", "Gambar"), t("Download picture", "Muat turun gambar"), async () => { try { save(await picture(card, full()), slug(info.title) + ".png"); say(t("Picture saved (PNG).", "Gambar disimpan (PNG).")); } catch (e) { say(t("The picture could not be made in this browser.", "Gambar tidak dapat dibuat dalam pelayar ini.")); } }) : "",
        hasTable ? get("file", hasChart ? t("Data", "Data") : t("Download table", "Muat turun jadual"), hasChart ? t("Download data", "Muat turun data") : t("Download table", "Muat turun jadual"), () => { LM.downloadCsv(tablesOf(card), slug(info.title) + ".csv"); say(t("Data saved (CSV), as shown on the page.", "Data disimpan (CSV), seperti yang dipaparkan.")); }) : ""),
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
      const label = svg ? t(`Chart ${i + 1}`, `Carta ${i + 1}`) : t(`Table ${i + 1}`, `Jadual ${i + 1}`), xp = card.querySelectorAll(".xp"), filter = xp.length === 1 && xp[0].querySelector(":scope > .xf-b");
      if (heading && heading.parentElement === card) { const top = h("div", { class: "card-head" }); heading.before(top); top.append(h("div", {}, h("div", { class: "card-n" }, label), heading), filter || ""); }
      card.querySelectorAll(".cap-h").forEach((p) => { p.textContent = t(`${label} in words`, `${label} dalam ayat`); });
      card.classList.add("barred");
      const lead = card.querySelector(".note.lead");
      card.append(bar(card, { title, sub: lead ? lead.textContent.trim() : "", credit: card._credit || "", url: `${new URL(LM.href(route.id), location.href).href.split("#")[0]}#${card.id}` }));
    });
    const wanted = location.hash.slice(1), target = wanted && (cards.find((c) => c.id === wanted) || [...main.querySelectorAll(".grp")].find((g) => g.id === wanted));
    if (target && LM.toCard) setTimeout(() => target.scrollIntoView({ block: "start" }), 0);
    LM.toCard = false;
  };
})();
