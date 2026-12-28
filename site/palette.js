/* Command palette: Ctrl+K, Cmd+K or "/" opens a search box that jumps to a page or runs a setting.
 * Plain DOM, textContent only. Combobox and listbox pattern: focus stays in the input, the arrows move the active option.
 * Nothing typed here is stored or put in the address. */
(function () {
  "use strict";
  const LM = window.LM, t = LM.t;
  let overlay = null, input = null, list = null, live = null, items = [], shown = [], active = 0, returnTo = null;

  // Extra words each page answers to, so "salary" finds Pay and "cpi" finds Prices. They are search hints only, never shown as claims.
  const WORDS = {
    overview: "home summary start ringkasan", me: "me my pay income stand compare graduate self-employed jobless looking for work personal",
    jobs: "unemployment jobless youth underemployment duration", pay: "salary wage income earnings", wages: "salary wage pay industry occupation",
    meanmedian: "average median mean pay gap", prices: "inflation cpi cost of living price food makanan harga eating out", households: "household income poverty gini inequality",
    states: "state negeri region", districts: "district daerah", constituencies: "parliament dun constituency seat",
    sectors: "sector productivity industry", economy: "gdp growth", exports: "export trade jobs", people: "population births fertility life expectancy labour force age ageing dependants workforce",
    quality: "data quality checks method sources", research: "research cite citation download csv licence source definitions",
  };

  const norm = (x) => String(x).toLowerCase();
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const click = (id) => { const b = document.getElementById(id); if (b) b.click(); };

  function buildItems() {
    const out = [], pages = t("Pages", "Halaman"), acts = t("Actions", "Tindakan");
    LM.groups.forEach((g) => LM.routes.filter((r) => r.g === g.id).forEach((r) => {
      out.push({ kind: pages, icon: r.id, label: t(r.en, r.ms), hint: t(g.en, g.ms), words: WORDS[r.id] || "", run: () => { location.hash = "#/" + r.id; } });
    }));
    const dark = LM.theme === "dark";
    out.push({ kind: acts, icon: dark ? "sun" : "moon", label: dark ? t("Switch to light theme", "Tukar ke tema cerah") : t("Switch to dark theme", "Tukar ke tema gelap"), words: "theme dark light mode tema gelap cerah", run: () => click("btn-theme") });
    out.push({ kind: acts, icon: "language", label: LM.lang === "ms" ? "Switch to English" : "Tukar ke Bahasa Melayu", words: "language bahasa english melayu BM EN", run: () => click("btn-lang") });
    out.push({ kind: acts, icon: "print", label: t("Print this page", "Cetak halaman ini"), words: "print cetak pdf", run: () => window.print() });
    return out;
  }

  function match(query) {
    const q = norm(query).trim();
    if (!q) return items;
    const toks = q.split(/\s+/), scored = [];
    items.forEach((x) => {
      const l = norm(x.label), hay = l + " " + norm(x.hint || "") + " " + norm(x.words || "") + " " + norm(x.kind);
      if (!toks.every((k) => hay.indexOf(k) >= 0)) return;
      scored.push({ x, s: l.indexOf(q) === 0 ? 0 : l.indexOf(q) > 0 ? 1 : toks.every((k) => l.indexOf(k) >= 0) ? 2 : 3 });
    });
    scored.sort((a, b) => a.s - b.s);
    return scored.slice(0, 30).map((r) => r.x);
  }

  function render() {
    list.textContent = "";
    let last = null, idx = 0;
    shown.forEach((x) => {
      if (x.kind !== last) { const gh = el("li", "pal-h", x.kind); gh.setAttribute("role", "presentation"); list.appendChild(gh); last = x.kind; }
      const li = el("li", "pal-opt"); li.id = "pal-opt-" + idx; li.setAttribute("role", "option"); li.dataset.i = String(idx);
      li.appendChild(LM.icon(x.icon));
      li.appendChild(el("span", "pal-l", x.label));
      if (x.hint) li.appendChild(el("span", "pal-k", x.hint));
      idx++;
      list.appendChild(li);
    });
    if (!shown.length) { const e = el("li", "pal-empty", t("Nothing matches. Try a page name such as pay or prices, or a setting such as theme.", "Tiada padanan. Cuba nama halaman seperti gaji atau harga, atau tetapan seperti tema.")); e.setAttribute("role", "presentation"); list.appendChild(e); }
    setActive(Math.min(active, Math.max(shown.length - 1, 0)));
    live.textContent = shown.length ? shown.length + t(" results", " keputusan") : t("No results", "Tiada keputusan");
  }

  function setActive(i) {
    active = i;
    list.querySelectorAll(".pal-opt").forEach((o) => o.setAttribute("aria-selected", String(Number(o.dataset.i) === i)));
    const cur = document.getElementById("pal-opt-" + i);
    if (cur) { input.setAttribute("aria-activedescendant", cur.id); cur.scrollIntoView({ block: "nearest" }); } else input.removeAttribute("aria-activedescendant");
  }

  function choose(i) { const x = shown[i]; if (!x) return; close(true); x.run(); }

  function build() {
    overlay = el("div", "pal-scrim"); overlay.hidden = true;
    const box = el("div", "pal"); box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true");
    input = el("input", "pal-input"); input.type = "text"; input.autocomplete = "off"; input.spellcheck = false;
    input.setAttribute("role", "combobox"); input.setAttribute("aria-expanded", "true"); input.setAttribute("aria-controls", "pal-list"); input.setAttribute("aria-autocomplete", "list");
    list = el("ul", "pal-list"); list.id = "pal-list"; list.setAttribute("role", "listbox");
    live = el("div", "sr"); live.setAttribute("aria-live", "polite");
    const foot = el("div", "pal-foot");
    foot.append(el("span", null, "\u2191\u2193 " + t("move", "pilih")), el("span", null, "Enter " + t("open", "buka")), el("span", null, "Esc " + t("close", "tutup")));
    box.append(input, list, live, foot); overlay.appendChild(box);
    document.body.appendChild(overlay);
    input.addEventListener("input", () => { shown = match(input.value); active = 0; render(); });
    list.addEventListener("click", (e) => { const o = e.target.closest ? e.target.closest(".pal-opt") : null; if (o) choose(Number(o.dataset.i)); });
    list.addEventListener("pointermove", (e) => { const o = e.target.closest ? e.target.closest(".pal-opt") : null; if (o && Number(o.dataset.i) !== active) setActive(Number(o.dataset.i)); });
    overlay.addEventListener("mousedown", (e) => { if (e.target === overlay) close(true); });
    box.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); if (shown.length) setActive((active + 1) % shown.length); }
      else if (e.key === "ArrowUp") { e.preventDefault(); if (shown.length) setActive((active - 1 + shown.length) % shown.length); }
      else if (e.key === "Home") { e.preventDefault(); setActive(0); }
      else if (e.key === "End") { e.preventDefault(); setActive(Math.max(shown.length - 1, 0)); }
      else if (e.key === "Enter") { e.preventDefault(); choose(active); }
      else if (e.key === "Escape") { e.preventDefault(); close(true); }
      else if (e.key === "Tab") { e.preventDefault(); }
    });
  }

  function open() {
    if (!overlay) build();
    if (!overlay.hidden) return;
    returnTo = document.activeElement;
    items = buildItems();
    overlay.firstChild.setAttribute("aria-label", t("Command palette", "Palet arahan"));
    input.setAttribute("aria-label", t("Search pages and settings", "Cari halaman dan tetapan"));
    input.placeholder = t("Search pages and settings\u2026", "Cari halaman dan tetapan\u2026");
    input.value = ""; shown = match(""); active = 0;
    overlay.hidden = false; render(); input.focus();
  }
  function close(restore) {
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    if (restore && returnTo && returnTo.focus && document.contains(returnTo)) returnTo.focus();
  }

  document.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === "k") { e.preventDefault(); if (overlay && !overlay.hidden) close(true); else open(); return; }
    const tag = (e.target && e.target.tagName) || "";
    if (k === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && tag !== "INPUT" && tag !== "SELECT" && tag !== "TEXTAREA" && !(e.target && e.target.isContentEditable)) { e.preventDefault(); open(); }
  });
  const btn = document.getElementById("btn-search");
  if (btn) {
    btn.querySelector(".ico-host").appendChild(LM.icon("search"));
    btn.addEventListener("click", open);
    if (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "")) btn.querySelector("kbd").textContent = "\u2318 K";
  }
  LM.palette = { open, close };
})();
