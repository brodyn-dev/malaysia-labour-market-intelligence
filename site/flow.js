"use strict";
/* Finding your way: the question list on the front page, "On this page" links on long pages, and where to read next at the end of a page.
 * Loaded after use.js, which gives every chart and table card its address (#c1, #c2, ...). */
(function () {
  const LM = window.LM, h = LM.h;
  const say = (pair) => LM.t(pair[0], pair[1]);

  // The question each page answers, in a visitor's words.
  const ASKS = {
    jobs: ["Who is out of work, and for how long?", "Siapa yang menganggur, dan berapa lama?"],
    pay: ["Is pay keeping up with prices?", "Adakah gaji naik secepat harga?"],
    wages: ["How does pay differ by job, age and industry?", "Berapa beza gaji mengikut pekerjaan, umur dan industri?"],
    meanmedian: ["Why is average pay above typical pay?", "Kenapa gaji purata melebihi gaji orang di tengah?"],
    prices: ["What has become more expensive, and what pushed food prices up?", "Apa yang semakin mahal, dan apa yang menaikkan harga makanan?"],
    households: ["What do households earn, and how many are poor?", "Berapa pendapatan isi rumah, dan berapa banyak yang miskin?"],
    states: ["How does my state compare?", "Bagaimana kedudukan negeri saya?"],
    districts: ["Which districts have the highest poverty rate?", "Daerah mana paling tinggi kadar kemiskinannya?"],
    constituencies: ["What about my parliamentary seat?", "Bagaimana dengan kawasan parlimen saya?"],
    sectors: ["Which sectors produce the most per worker?", "Sektor mana menghasilkan paling banyak bagi setiap pekerja?"],
    economy: ["Do more jobs come with growth?", "Adakah pekerjaan bertambah bersama ekonomi?"],
    exports: ["Do factory jobs rise with exports?", "Adakah pekerjaan kilang naik bersama eksport?"],
    people: ["Is Malaysia ageing, and why is the labour force growing?", "Adakah Malaysia menua, dan kenapa tenaga buruh bertambah?"],
    me: ["Where do I stand?", "Di mana kedudukan saya?"],
    research: ["How do I cite or download the data?", "Bagaimana memetik atau memuat turun data?"],
    about: ["How are the numbers made?", "Bagaimana angka ini dihasilkan?"],
    quality: ["Can I trust these figures?", "Bolehkah angka ini dipercayai?"],
  };
  // Where a page leads, and how the two sets of figures connect.
  const NEXT = {
    jobs: [["pay", "What those in work are paid", "Berapa gaji mereka yang bekerja"], ["states", "The unemployment rate, state by state", "Kadar pengangguran mengikut negeri"], ["people", "The people behind the rate", "Siapa di sebalik kadar ini"]],
    pay: [["wages", "The same pay, split by group", "Gaji mengikut kumpulan pekerja"], ["prices", "The prices used to work out real pay", "Harga yang digunakan untuk mengira gaji benar"], ["sectors", "Output per worker, by sector", "Hasil setiap pekerja mengikut sektor"]],
    wages: [["me", "Put your own pay beside these figures", "Bandingkan gaji anda dengan angka ini"], ["meanmedian", "Why the median is used here", "Kenapa median digunakan di sini"], ["households", "Income per household, not per worker", "Pendapatan setiap isi rumah, bukan setiap pekerja"]],
    meanmedian: [["wages", "Median pay for each group", "Gaji median bagi setiap kumpulan"], ["households", "Inequality between households", "Ketidaksamarataan antara isi rumah"], ["states", "Pay and jobs, state by state", "Gaji dan pekerjaan mengikut negeri"]],
    prices: [["pay", "What is left of pay after prices", "Gaji selepas inflasi"], ["households", "Household income after prices", "Pendapatan isi rumah selepas inflasi"], ["states", "Real pay growth, state by state", "Pertumbuhan gaji benar mengikut negeri"]],
    households: [["districts", "Income and poverty, district by district", "Pendapatan dan kemiskinan mengikut daerah"], ["prices", "The prices households face", "Harga yang dibayar isi rumah"], ["pay", "Pay per person, not per household", "Gaji setiap orang, bukan setiap isi rumah"]],
    states: [["districts", "One step closer: districts", "Lebih terperinci: daerah"], ["constituencies", "Unemployment, income and poverty in each seat", "Pengangguran, pendapatan dan kemiskinan di setiap kawasan"], ["households", "Income and poverty by state", "Pendapatan dan kemiskinan mengikut negeri"]],
    districts: [["constituencies", "Unemployment, income and poverty in each seat", "Pengangguran, pendapatan dan kemiskinan di setiap kawasan"], ["households", "How poverty is measured, and the national picture", "Cara kemiskinan diukur, dan gambaran negara"], ["states", "Back out to the states", "Kembali ke peringkat negeri"]],
    constituencies: [["districts", "Income and poverty nearby", "Pendapatan dan kemiskinan setempat"], ["states", "The state rate each seat is set against", "Kadar negeri yang dibandingkan dengan setiap kawasan"], ["jobs", "The national unemployment picture", "Gambaran pengangguran negara"]],
    sectors: [["pay", "Whether pay follows output", "Adakah gaji naik bersama produktiviti?"], ["economy", "Growth in output and in jobs", "Pertumbuhan pengeluaran dan pekerjaan"], ["wages", "Pay in each industry", "Gaji dalam setiap industri"]],
    economy: [["exports", "One part of growth: exports", "Eksport sebagai satu punca pertumbuhan"], ["sectors", "Output per worker, by sector", "Hasil setiap pekerja mengikut sektor"], ["jobs", "What it means for people looking for work", "Kesannya kepada pencari kerja"]],
    exports: [["economy", "The whole economy, not only factories", "Seluruh ekonomi, bukan kilang sahaja"], ["sectors", "Factories beside the other sectors", "Pembuatan berbanding sektor lain"], ["wages", "Pay in each industry", "Gaji dalam setiap industri"]],
    people: [["economy", "Whether the economy is adding jobs", "Adakah ekonomi menambah pekerjaan?"], ["households", "Income and poverty in detail", "Pendapatan dan kemiskinan secara terperinci"], ["jobs", "Who is in work now", "Siapa yang bekerja sekarang"]],
    research: [["quality", "Every automated check", "Setiap semakan automatik"], ["about", "The method in plain words", "Kaedah dalam bahasa mudah"]],
    about: [["quality", "Every automated check", "Setiap semakan automatik"], ["research", "Citation, definitions and tables", "Petikan, definisi dan jadual"]],
    quality: [["about", "The method in plain words", "Kaedah dalam bahasa mudah"], ["research", "Citation, definitions and tables", "Petikan, definisi dan jadual"]],
  };
  const go = (id, big, small) => h("a", { class: "go", href: LM.href(id), "data-route": id }, LM.icon(id), h("span", { class: "go-t" }, h("strong", {}, big), h("span", {}, small)));

  // Groups the visitor opened stay open when the page is redrawn (language, theme) or visited again.
  const opened = new Set(), shut = new Set(); // topics on the front page start open on a phone, so the answers can be read without a tap
  const phone = matchMedia("(max-width: 40rem)");
  let asks = null;
  /** Front page: every topic page as the question it answers, with a short answer, under the same headings as the menu. On a phone each heading folds. */
  LM.askList = (answers) => {
    const topics = LM.groups.filter((g) => g.id !== "start" && g.id !== "data"), grid = h("div", { class: "asks-g" });
    const draw = () => grid.replaceChildren(...topics.map((g) => {
      const links = LM.routes.filter((r) => r.g === g.id && ASKS[r.id]).map((r) => go(r.id, say(ASKS[r.id]), answers[r.id] || LM.t(r.en, r.ms))), name = h("h3", {}, LM.t(g.en, g.ms));
      if (!phone.matches) return h("div", { class: "asks-c" }, name, links);
      const box = h("details", { class: "asks-c" }, h("summary", {}, name, h("span", {}, LM.t(`${links.length} questions`, `${links.length} soalan`))), links), key = "asks#" + g.id;
      box.open = !shut.has(key);
      box.addEventListener("toggle", () => { if (box.open) shut.delete(key); else shut.add(key); });
      return box;
    }));
    draw();
    asks = draw;
    return h("section", { class: "asks" }, h("h2", {}, LM.t("What do you want to know?", "Apa yang anda ingin tahu?")), grid);
  };
  phone.addEventListener("change", () => { if (asks) asks(); });

  /** Fold a long page into its groups. The charts are drawn first, so numbering, links and printing work the same as on other pages. */
  function fold(main, route) {
    const groups = [...main.querySelectorAll("details.grp")];
    if (!groups.length) return;
    const wanted = location.hash.slice(1), all = h("button", { type: "button", class: "tool" });
    const label = () => { all.textContent = groups.every((g) => g.open) ? LM.t("Close all sections", "Tutup semua bahagian") : LM.t("Open all sections", "Buka semua bahagian"); };
    groups.forEach((g) => {
      const key = route.id + "#" + g.id;
      g.open = opened.has(key) || (wanted !== "" && (g.id === wanted || [...g.querySelectorAll("section.card")].some((c) => c.id === wanted)));
      g.addEventListener("toggle", () => { if (g.open) opened.add(key); else opened.delete(key); label(); if (g.open) LM.evenOut(g); });
    });
    all.addEventListener("click", () => { const open = !groups.every((g) => g.open); groups.forEach((g) => { g.open = open; }); label(); });
    label();
    if (groups.length > 1) groups[0].before(h("div", { class: "grp-bar" }, all));
  }
  let watch = null;
  // The list closes on a click elsewhere and on Escape, like any menu.
  const openList = () => document.querySelector(".toc-d[open]");
  document.addEventListener("click", (e) => { const d = openList(); if (d && !e.composedPath().includes(d)) d.open = false; });
  document.addEventListener("keydown", (e) => { const d = openList(); if (d && e.key === "Escape") { d.open = false; d.querySelector("summary").focus(); } });
  function onThisPage(main) {
    const cards = [...main.querySelectorAll("section.card, .hero-chart, .grp")].filter((c) => c.querySelector("h2") && !c.parentElement.closest(".grp"));
    const few = 5, start = main.querySelector(".hero, .grid");
    if (cards.length < few || !start) return;
    cards.forEach((c, i) => { if (!c.id) c.id = "s" + (i + 1); });
    // One button that names where the reader is; the questions open below it as a list, each in full.
    const here = h("span", { class: "toc-now" }), title = LM.t("On this page", "Dalam halaman ini");
    const links = cards.map((c) => h("a", { href: "#" + c.id, onclick: () => { list.open = false; if (c.matches(".grp")) c.open = true; } }, c.querySelector("h2").textContent));
    const list = h("details", { class: "toc-d" }, h("summary", {}, h("span", { class: "toc-h" }, title), here), h("div", { class: "toc-r" }, links));
    start.before(h("nav", { class: "toc", "aria-label": title }, list));
    const mark = (card) => links.forEach((a, i) => {
      if (cards[i] !== card) { a.removeAttribute("aria-current"); return; }
      a.setAttribute("aria-current", "true");
      here.textContent = a.textContent;
    });
    // Keep the full set of cards in the reading band, not only the ones that just moved: when a card leaves, the one still there must take over.
    const inBand = new Set();
    watch = new IntersectionObserver((seen) => {
      seen.forEach((e) => { if (e.isIntersecting) inBand.add(e.target); else inBand.delete(e.target); });
      const tops = new Map([...inBand].map((c) => [c, c.getBoundingClientRect().top])), low = Math.max(...tops.values()), row = 8; // cards this close in height sit side by side
      const hit = cards.find((c) => tops.has(c) && low - tops.get(c) <= row);
      if (hit) mark(hit);
    }, { rootMargin: "-20% 0px -65% 0px" });
    cards.forEach((c) => watch.observe(c));
  }
  function readNext(main, route) {
    const list = NEXT[route.id];
    if (!list || !main.firstElementChild) return;
    const box = h("section", { class: "next" }, h("h2", {}, LM.t("Where to go next", "Ke mana selepas ini")), h("div", { class: "next-g" }, list.map(([id, en, ms]) => go(id, say(ASKS[id]), LM.t(en, ms)))));
    const status = main.querySelector(".page > .status");
    if (status) status.before(box); else main.firstElementChild.append(box);
  }
  LM.flow = function (main, route) {
    if (watch) { watch.disconnect(); watch = null; }
    fold(main, route);
    if (route.id !== "overview" && route.id !== "me") onThisPage(main);
    readNext(main, route);
  };
})();
