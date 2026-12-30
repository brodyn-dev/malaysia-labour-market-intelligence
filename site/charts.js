"use strict";
/* Extra chart types. Each draws its own SVG, comes with a data table, and takes every label and number from the data it is given. */
(function () {
  const LM = window.LM, h = LM.h, sv = LM.sv;
  const t = (...a) => LM.t(...a), n = (...a) => LM.n(...a);
  const lbl = (title) => (title || "") + ". " + t("The data table below has the values.", "Jadual data di bawah mengandungi nilai.");
  const mk = () => ({ wrap: h("div", { class: "chart" }), holder: h("div", {}) });
  const sq = (i) => h("span", { class: `sq s${i % 6}`, "aria-hidden": "true" });
  const legendOf = (labels, slots) => h("ul", { class: "legend" }, labels.map((l, i) => h("li", {}, sq(slots ? slots[i] : i), l)));
  const catTable = (series, cats, fmt) => LM.altTable(series.map((s) => ({ label: s.label, pts: s.vals.map((v, i) => [i, v]), cats })), { cat: true, fmt });
  const cut = (s, max) => (s.length > max ? s.slice(0, Math.max(1, max - 1)) + "…" : s);
  const yearTicks = (svg, x0, x1, X, pw, base, H) => {
    const y0 = new Date(x0).getUTCFullYear(), y1 = new Date(x1).getUTCFullYear();
    const maxLab = Math.max(2, Math.floor(pw / 64)), step = [1, 2, 5, 10, 20].find((s) => (y1 - y0) / s <= maxLab) || 20;
    for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) {
      const x = Date.UTC(y, 0, 1);
      if (x < x0 - 9e7 * 30 || x > x1) continue;
      svg.append(sv("line", { class: "axis", x1: X(x), x2: X(x), y1: base, y2: base + 4 }), sv("text", { x: X(x), y: H - 6, "text-anchor": "middle" }, y));
    }
  };

  /** Vertical columns. items: [{label, value}] ; opts {fmt, unit, height, title, highlightLast, valueLabel} */
  LM.cols = function (items, opts = {}) {
    const { wrap, holder } = mk(), fmt = opts.fmt || ((v) => n(v, 1));
    const readout = h("div", { class: "readout", "aria-hidden": "true" });
    wrap.append(readout, holder, catTable([{ label: opts.valueLabel || t("Value", "Nilai"), vals: items.map((i) => i.value) }], items.map((i) => i.label), fmt));
    const draw = () => {
      const W = LM.room(holder), H = LM.tall(opts.height || (W < 480 ? 220 : 260));
      const vals = items.map((i) => i.value), ticks = LM.niceTicks(Math.min(0, ...vals), Math.max(0, ...vals), 4), lo = ticks[0], hi = ticks[ticks.length - 1];
      const m = { l: Math.max(40, Math.max(...ticks.map((k) => fmt(k).length)) * 8 + 14), r: 8, t: 12, b: 26 }, pw = W - m.l - m.r, ph = H - m.t - m.b;
      const Y = (v) => m.t + ph - ((v - lo) / (hi - lo || 1)) * ph, step = pw / items.length, bw = Math.max(1.5, step * 0.7);
      const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": lbl(opts.title) });
      ticks.forEach((k) => svg.append(sv("line", { class: "grid-l", x1: m.l, x2: W - m.r, y1: Y(k), y2: Y(k) }), sv("text", { x: m.l - 6, y: Y(k) + 4, "text-anchor": "end" }, fmt(k))));
      items.forEach((it, i) => {
        const y0 = Y(0), y1 = Y(it.value);
        svg.append(sv("rect", { class: "col" + (it.value < 0 ? " neg" : "") + (opts.highlightLast && i === items.length - 1 ? " hi" : ""), x: m.l + step * i + (step - bw) / 2, y: Math.min(y0, y1), width: bw, height: Math.max(1, Math.abs(y1 - y0)), rx: bw > 6 ? 2 : 0 }));
      });
      svg.append(sv("line", { class: "axis", x1: m.l, x2: W - m.r, y1: Y(0), y2: Y(0) }));
      const k = Math.max(1, Math.ceil((Math.max(...items.map((i) => i.label.length)) * 6.6 + 12) / step));
      items.forEach((it, i) => {
        const cx = m.l + step * i + step / 2, w = it.label.length * 6.6;
        if (i % k === 0 && cx + w / 2 <= W && cx - w / 2 >= 0) svg.append(sv("text", { x: cx, y: H - 6, "text-anchor": "middle" }, it.label));
      });
      const show = (cx) => { const r = svg.getBoundingClientRect(), i = Math.floor((((cx - r.left) / r.width) * W - m.l) / step); if (items[i]) readout.textContent = `${items[i].label}: ${fmt(items[i].value)}${opts.unit || ""}`; };
      svg.addEventListener("pointermove", (e) => show(e.clientX)); svg.addEventListener("pointerdown", (e) => show(e.clientX));
      holder.replaceChildren(svg);
    };
    LM.afterMount(wrap, draw);
    return wrap;
  };

  /** Part-to-whole ring with a value list beside it. items: [{label, value}] (at most six) ; opts {fmt, unit, center:{value,label}, title} */
  LM.donut = function (items, opts = {}) {
    const { wrap } = mk(), fmt = opts.fmt || ((v) => n(v, 1)), total = items.reduce((a, i) => a + i.value, 0) || 1;
    const R = 92, r = 60, C = 100, pt = (a, rad) => `${(C + rad * Math.cos(a)).toFixed(2)} ${(C + rad * Math.sin(a)).toFixed(2)}`;
    const svg = sv("svg", { viewBox: "0 0 200 200", class: "donut", role: "img", "aria-label": lbl(opts.title) });
    let a0 = -Math.PI / 2;
    items.forEach((it, i) => {
      const f = it.value / total, a1 = a0 + Math.min(f, 0.9999) * 2 * Math.PI, big = f > 0.5 ? 1 : 0;
      svg.append(sv("path", { class: `slice s${i % 6}`, d: `M${pt(a0, R)} A${R} ${R} 0 ${big} 1 ${pt(a1, R)} L${pt(a1, r)} A${r} ${r} 0 ${big} 0 ${pt(a0, r)} Z` }));
      a0 += f * 2 * Math.PI;
    });
    wrap.classList.add("said");
    if (opts.center) svg.append(sv("text", { class: "c-v", x: C, y: C + 4, "text-anchor": "middle" }, opts.center.value), sv("text", { class: "c-l", x: C, y: C + 24, "text-anchor": "middle" }, cut(opts.center.label || "", 16)));
    const list = h("ul", { class: "legend vert" }, items.map((it, i) => h("li", {}, sq(i), h("span", { class: "lt" }, it.label), h("strong", {}, fmt(it.value) + (opts.unit || "")))));
    wrap.append(h("div", { class: "dn" }, svg, list), catTable([{ label: opts.valueLabel || t("Value", "Nilai"), vals: items.map((i) => i.value) }], items.map((i) => i.label), fmt));
    return wrap;
  };

  /** Horizontal stacked bars, one per row, scaled to 100 %. rows: [{label, vals:[...]}] aligned with keys (labels) ; opts {fmt, unit, rowH, title} */
  LM.stack = function (rows, keys, opts = {}) {
    const { wrap, holder } = mk(), fmt = opts.fmt || ((v) => n(v, 0));
    wrap.append(legendOf(keys), holder, catTable(keys.map((k, ki) => ({ label: k, vals: rows.map((r) => r.vals[ki]) })), rows.map((r) => r.label), (v) => n(v, 1) + (opts.unit || "")));
    const draw = () => {
      const W = LM.room(holder), rowH = opts.rowH || 48, H = rows.length * rowH + 4, bw = W - 4;
      const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": lbl(opts.title) });
      rows.forEach((r, ri) => {
        const y = ri * rowH + 2, tot = r.vals.reduce((a, v) => a + (v || 0), 0) || 1;
        svg.append(sv("text", { class: "bar-l", x: 2, y: y + 14 }, cut(r.label, Math.floor(W / 7))));
        let x = 2;
        r.vals.forEach((v, ki) => {
          const w = ((v || 0) / tot) * bw;
          if (w <= 0) return;
          svg.append(sv("rect", { class: `seg s${ki % 6}`, x, y: y + 22, width: Math.max(w - 1, 0.5), height: 22 }));
          const s = fmt(v) + (opts.unit || "");
          if (w >= s.length * 7 + 10) svg.append(sv("text", { class: "seg-t", x: x + w / 2, y: y + 37, "text-anchor": "middle" }, s));
          x += w;
        });
      });
      holder.replaceChildren(svg);
    };
    LM.afterMount(wrap, draw);
    return wrap;
  };

  /** Two numbers per point. pts: [{x, y, label}] ; opts {xLabel, yLabel, fmtX, fmtY, labelN, trend, title, height, read(p) for the hover line} */
  LM.scatter = function (pts, opts = {}) {
    const { wrap, holder } = mk(), fx = opts.fmtX || ((v) => n(v, 1)), fy = opts.fmtY || ((v) => n(v, 1));
    const readout = h("div", { class: "readout", "aria-hidden": "true" });
    pts = pts.filter((p) => p.x != null && p.y != null && !Number.isNaN(p.x) && !Number.isNaN(p.y));
    wrap.append(readout, holder, catTable([{ label: opts.xLabel || "x", vals: pts.map((p) => p.x) }, { label: opts.yLabel || "y", vals: pts.map((p) => p.y) }], pts.map((p) => p.label || ""), (v) => n(v, 2)));
    const mean = (a) => a.reduce((s, v) => s + v, 0) / (a.length || 1), sd = (a) => Math.sqrt(mean(a.map((v) => (v - mean(a)) ** 2))) || 1;
    const mx = mean(pts.map((p) => p.x)), my = mean(pts.map((p) => p.y)), sx = sd(pts.map((p) => p.x)), sy = sd(pts.map((p) => p.y));
    const marked = (p) => (opts.mark && p.label === opts.mark ? 1 : 0); // a point the visitor asked to highlight is always labelled
    const order = [...pts].sort((a, b) => marked(b) - marked(a) || Math.hypot((b.x - mx) / sx, (b.y - my) / sy) - Math.hypot((a.x - mx) / sx, (a.y - my) / sy));
    const draw = () => {
      const W = LM.room(holder), H = LM.paper ? 250 : opts.height || (W < 480 ? 260 : 320);
      const xt = LM.niceTicks(Math.min(...pts.map((p) => p.x)), Math.max(...pts.map((p) => p.x)), W < 480 ? 4 : 6), yt = LM.niceTicks(Math.min(...pts.map((p) => p.y)), Math.max(...pts.map((p) => p.y)), 5);
      const xl = opts.xLabel || "", at = xl.lastIndexOf(", "), two = at > 0 && xl.length * 7 > W - 40; // a long axis name goes on two lines: the measure, then its unit
      const m = { l: Math.max(46, Math.max(...yt.map((k) => fy(k).length)) * 8 + 14), r: 30, t: 24, b: two ? 60 : 44 }, pw = W - m.l - m.r, ph = H - m.t - m.b;
      const x0 = xt[0], x1 = xt[xt.length - 1], y0 = yt[0], y1 = yt[yt.length - 1];
      const X = (v) => m.l + ((v - x0) / (x1 - x0 || 1)) * pw, Y = (v) => m.t + ph - ((v - y0) / (y1 - y0 || 1)) * ph;
      const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": lbl(opts.title) });
      yt.forEach((k) => svg.append(sv("line", { class: "grid-l", x1: m.l, x2: W - m.r, y1: Y(k), y2: Y(k) }), sv("text", { x: m.l - 6, y: Y(k) + 4, "text-anchor": "end" }, fy(k))));
      const stepX = Math.max(1, Math.ceil((Math.max(...xt.map((k) => fx(k).length)) * 7 + 14) / (pw / (xt.length - 1 || 1))));
      xt.forEach((k, i) => { if (i % stepX === 0) svg.append(sv("line", { class: "axis", x1: X(k), x2: X(k), y1: m.t + ph, y2: m.t + ph + 4 }), sv("text", { x: X(k), y: m.t + ph + 18, "text-anchor": "middle" }, fx(k))); });
      svg.append(sv("line", { class: "axis", x1: m.l, x2: W - m.r, y1: m.t + ph, y2: m.t + ph }));
      svg.append(sv("text", { class: "ax-t", x: m.l, y: 12 }, opts.yLabel || ""));
      (two ? [xl.slice(0, at), xl.slice(at + 2)] : [xl]).forEach((line, i, all) => svg.append(sv("text", { class: "ax-t", x: W - m.r, y: H - 4 - 16 * (all.length - 1 - i), "text-anchor": "end" }, line)));
      if (opts.trend && pts.length > 2) {
        const b = pts.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / (pts.reduce((s, p) => s + (p.x - mx) ** 2, 0) || 1), a = my - b * mx;
        const xa = Math.min(...pts.map((p) => p.x)), xb = Math.max(...pts.map((p) => p.x)), ya = a + b * xa, yb = a + b * xb;
        if (ya >= y0 && ya <= y1 && yb >= y0 && yb <= y1) svg.append(sv("line", { class: "ref", x1: X(xa), x2: X(xb), y1: Y(ya), y2: Y(yb) }));
      }
      [...pts].sort((a, b) => marked(a) - marked(b)).forEach((p) => svg.append(sv("circle", { class: "pt" + (marked(p) ? " mark" : ""), r: marked(p) ? 7 : 5, cx: X(p.x), cy: Y(p.y) })));
      const placed = [];
      order.slice(0, opts.labelN ?? 4).forEach((p) => {
        if (!p.label) return;
        // Beside the point, else above or below it; never over another name or another point. A name with no free place is left to the hover line and the table.
        const w = p.label.length * 6.6, cx = X(p.x), cy = Y(p.y), meets = (b, q) => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1];
        const spot = [[cx + 9, cy + 4, "start", cx + 9], [cx - 9, cy + 4, "end", cx - 9 - w], [cx, cy - 10, "middle", cx - w / 2], [cx, cy + 19, "middle", cx - w / 2]]
          .map(([x, y, anchor, left]) => ({ x, y, anchor, box: [left, y - 11, left + w, y + 3] }))
          .find(({ box }) => box[0] >= m.l && box[2] <= W - 2 && box[1] >= 14 && box[3] <= m.t + ph && !placed.some((q) => meets(box, q))
            && !pts.some((q) => q !== p && meets(box, [X(q.x) - 5, Y(q.y) - 5, X(q.x) + 5, Y(q.y) + 5])));
        if (!spot) return;
        placed.push(spot.box);
        svg.append(sv("text", { class: "dlab", x: spot.x, y: spot.y, "text-anchor": spot.anchor }, p.label));
      });
      const show = (cx, cy) => {
        const r = svg.getBoundingClientRect(), px = ((cx - r.left) / r.width) * W, py = ((cy - r.top) / r.height) * H;
        let best = null, d = 22; pts.forEach((p) => { const e = Math.hypot(X(p.x) - px, Y(p.y) - py); if (e < d) { d = e; best = p; } });
        if (best) readout.textContent = opts.read ? opts.read(best) : `${best.label ? best.label + ": " : ""}${fx(best.x)}${opts.unitX || ""} · ${fy(best.y)}${opts.unitY || ""}`;
      };
      svg.addEventListener("pointermove", (e) => show(e.clientX, e.clientY)); svg.addEventListener("pointerdown", (e) => show(e.clientX, e.clientY));
      holder.replaceChildren(svg);
    };
    LM.afterMount(wrap, draw);
    return wrap;
  };

  // Fill strength for a cell: a clear light-to-strong ramp. The strongest cells jump to a solid fill so their text can flip to the contrasting colour (never mid-tone, where neither text colour reads well).
  const heatFill = (norm) => { const x = Math.min(1, Math.max(0, norm)); return x < 0.6 ? { o: 0.1 + 0.85 * x * 0.9, hi: false } : { o: 0.77 + 0.23 * ((x - 0.6) / 0.4), hi: true }; };
  const rampEl = (lo, hi, fmt, unit) => h("div", { class: "ramp", "aria-hidden": "true" }, h("span", {}, fmt(lo) + (unit || "")), [1, 2, 3, 4, 5].map((i) => h("span", { class: "sq r" + i })), h("span", {}, fmt(hi) + (unit || "")));

  /** Colour grid. rows, cols: label arrays ; M[row][col] number or null ; opts {fmt, unit, cellH, diverge, title} */
  LM.heat = function (rows, cols, M, opts = {}) {
    const { wrap, holder } = mk(), fmt = opts.fmt || ((v) => n(v, 1));
    const readout = h("div", { class: "readout", "aria-hidden": "true" });
    const flat = M.flat().filter((v) => v != null && !Number.isNaN(v)), lo = Math.min(...flat), hi = Math.max(...flat), amax = Math.max(Math.abs(lo), Math.abs(hi)) || 1;
    const ramp = rampEl(opts.diverge ? -amax : lo, opts.diverge ? amax : hi, fmt, opts.unit);
    wrap.append(ramp, readout, holder, catTable(cols.map((c, ci) => ({ label: c, vals: rows.map((_, ri) => M[ri][ci]) })), rows, (v) => fmt(v) + (opts.unit || "")));
    const draw = () => {
      const W = LM.room(holder), cellH = opts.cellH || 26;
      const leftW = Math.min(W * 0.36, Math.max(...rows.map((r) => r.length)) * 6.8 + 12), cw = (W - leftW - 2) / cols.length;
      // Every column is named: a saved picture has no hover to tell the reader what an unnamed one is. Names that do not fit side by side stand upright.
      const longest = Math.max(...cols.map((c) => c.length)) * 6.6, upright = longest + 6 > cw, top = upright ? longest + 12 : 22, H = top + rows.length * cellH + 2;
      const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": lbl(opts.title) });
      cols.forEach((c, ci) => { const cx = leftW + cw * ci + cw / 2 - 1; svg.append(upright ? sv("text", { x: cx + 4, y: top - 6, transform: `rotate(-90 ${cx + 4} ${top - 6})` }, c) : sv("text", { x: cx, y: 14, "text-anchor": "middle" }, c)); });
      let written = true;
      rows.forEach((r, ri) => {
        const y = top + ri * cellH;
        svg.append(sv("text", { class: "bar-l", x: 0, y: y + cellH / 2 + 4 }, cut(r, Math.floor(leftW / 6.8))));
        cols.forEach((_, ci) => {
          const v = M[ri][ci], x = leftW + cw * ci;
          if (v == null || Number.isNaN(v)) { svg.append(sv("rect", { class: "cell none", x, y, width: Math.max(cw - 2, 1), height: cellH - 2, rx: 3 })); return; }
          const norm = opts.diverge ? Math.abs(v) / amax : (v - lo) / (hi - lo || 1);
          svg.append(sv("rect", { class: "cell" + (opts.diverge && v < 0 ? " neg" : ""), "fill-opacity": heatFill(norm).o.toFixed(3), x, y, width: Math.max(cw - 2, 1), height: cellH - 2, rx: 3 }));
          const s = fmt(v);
          const fits = cw - 6 >= s.replace(/[^\d]/g, "").length * 6.4 + s.replace(/\d/g, "").length * 4;
          if (!fits) written = false;
          if (fits) svg.append(sv("text", { class: "cell-t" + (heatFill(norm).hi ? " hi" : ""), x: x + (cw - 2) / 2, y: y + cellH / 2 + 3, "text-anchor": "middle" }, s));
        });
      });
      wrap.classList.toggle("said", written);
      const show = (cx, cy) => {
        const r = svg.getBoundingClientRect(), px = ((cx - r.left) / r.width) * W, py = ((cy - r.top) / r.height) * H, ci = Math.floor((px - leftW) / cw), ri = Math.floor((py - top) / cellH);
        if (rows[ri] != null && cols[ci] != null && M[ri][ci] != null) readout.textContent = `${rows[ri]} · ${cols[ci]}: ${fmt(M[ri][ci])}${opts.unit || ""}`;
      };
      svg.addEventListener("pointermove", (e) => show(e.clientX, e.clientY)); svg.addEventListener("pointerdown", (e) => show(e.clientX, e.clientY));
      holder.replaceChildren(svg);
    };
    LM.afterMount(wrap, draw);
    return wrap;
  };

  // A schematic tile map of Malaysia: one square per state or territory, placed roughly where it lies (not to scale, not a boundary map).
  const TILES = {
    "Perlis": [0, 0, "PLS"], "Kedah": [1, 0, "KDH"], "Kelantan": [2, 0, "KTN"], "Pulau Pinang": [0, 1, "PNG"], "Perak": [1, 1, "PRK"], "Pahang": [2, 1, "PHG"], "Terengganu": [3, 1, "TRG"],
    "W.P. Kuala Lumpur": [0, 2, "KUL"], "Selangor": [1, 2, "SGR"], "Negeri Sembilan": [2, 2, "NSN"], "W.P. Putrajaya": [0, 3, "PJY"], "Melaka": [1, 3, "MLK"], "Johor": [2, 3, "JHR"],
    "W.P. Labuan": [4, 1, "LBN"], "Sabah": [5, 1, "SBH"], "Sarawak": [4, 2, "SWK"],
  };
  /** items: [{state, value}] using the states' names as in the data ; opts {fmt, unit, title, valueLabel} */
  LM.tilemap = function (items, opts = {}) {
    const { wrap, holder } = mk(), fmt = opts.fmt || ((v) => n(v, 1)), readout = h("div", { class: "readout", "aria-hidden": "true" }), key = h("p", { class: "note tile-key", "aria-hidden": "true" });
    wrap.classList.add("said");
    const rows = items.filter((i) => TILES[i.state] && i.value != null), vals = rows.map((i) => i.value), lo = Math.min(...vals), hi = Math.max(...vals);
    wrap.append(rampEl(lo, hi, fmt, opts.unit), readout, holder, key, catTable([{ label: opts.valueLabel || t("Value", "Nilai"), vals: items.map((i) => i.value) }], items.map((i) => i.state), (v) => fmt(v) + (opts.unit || "")));
    const draw = () => {
      const W = LM.room(holder), s = Math.min(Math.floor(W / 6), LM.paper ? 82 : opts.max || 112), ox = Math.floor((W - 6 * s) / 2), H = 4 * s;
      key.textContent = s >= 80 ? "" : rows.map((i) => `${TILES[i.state][2]} ${i.state.replace("W.P. ", "").replace(/ /g, "\u00a0")}`).join(", ") + "."; // small tiles carry codes, so say what they stand for
      const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": lbl(opts.title) });
      rows.forEach((it) => {
        const [c, r, ab] = TILES[it.state], x = ox + c * s, y = r * s, norm = (it.value - lo) / (hi - lo || 1);
        const words = s >= 80 ? it.state.replace("W.P. ", "").split(" ") : [ab]; // the full name where it fits, so a saved picture needs no key
        svg.append(sv("rect", { class: "cell", "fill-opacity": heatFill(norm).o.toFixed(3), x: x + 2, y: y + 2, width: s - 4, height: s - 4, rx: 8 }),
          ...words.map((w, i) => sv("text", { class: "cell-t tile-a" + (heatFill(norm).hi ? " hi" : ""), x: x + s / 2, y: y + s / 2 - 1 - (words.length - 1 - i) * 13, "text-anchor": "middle" }, w)), sv("text", { class: "cell-t" + (heatFill(norm).hi ? " hi" : ""), x: x + s / 2, y: y + s / 2 + 14, "text-anchor": "middle" }, fmt(it.value)));
      });
      const show = (cx, cy) => {
        const r = svg.getBoundingClientRect(), px = ((cx - r.left) / r.width) * W, py = ((cy - r.top) / r.height) * H, c = Math.floor((px - ox) / s), rr = Math.floor(py / s);
        const hit = rows.find((i) => TILES[i.state][0] === c && TILES[i.state][1] === rr);
        if (hit) readout.textContent = `${hit.state}: ${fmt(hit.value)}${opts.unit || ""}`;
      };
      svg.addEventListener("pointermove", (e) => show(e.clientX, e.clientY)); svg.addEventListener("pointerdown", (e) => show(e.clientX, e.clientY));
      holder.replaceChildren(svg);
    };
    LM.afterMount(wrap, draw);
    return wrap;
  };

  /** Change between two points for each item: a hollow ring for the first, a full dot for the second, so shape tells them apart as well as colour. items: [{label, a, b}] ; opts {aLabel, bLabel, fmt, unit, title} */
  LM.dumbbell = function (items, opts = {}) {
    const { wrap, holder } = mk(), fmt = opts.fmt || ((v) => n(v, 1)), u = opts.unit || "";
    wrap.classList.add("said");
    wrap.append(h("ul", { class: "legend" }, h("li", {}, h("span", { class: "sq ring s1", "aria-hidden": "true" }), opts.aLabel || "A"), h("li", {}, h("span", { class: "sq disc s0", "aria-hidden": "true" }), opts.bLabel || "B")), holder,
      catTable([{ label: opts.aLabel || "A", vals: items.map((i) => i.a) }, { label: opts.bLabel || "B", vals: items.map((i) => i.b) }], items.map((i) => i.label), (v) => fmt(v) + u));
    const draw = () => {
      const W = LM.room(holder), inline = W >= 440, rowH = LM.paper ? 22 : inline ? 30 : 44, H = items.length * rowH + 6;
      const leftW = inline ? Math.min(W * (LM.paper ? 0.4 : 0.3), Math.max(...items.map((i) => i.label.length)) * 7 + 10) : 0;
      const all = items.flatMap((i) => [i.a, i.b]), lo = Math.min(...all), hi = Math.max(...all), room = Math.max(...all.map((v) => (fmt(v) + u).length)) * 8 + 16;
      const X = (v) => leftW + room + ((v - lo) / (hi - lo || 1)) * (W - leftW - 2 * room);
      const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": lbl(opts.title) });
      if (lo < 0 && hi > 0) svg.append(sv("line", { class: "axis", x1: X(0), x2: X(0), y1: 0, y2: H }));
      items.forEach((it, i) => {
        const y = i * rowH + 3, cy = inline ? y + (LM.paper ? 10 : 14) : y + 28, xa = X(it.a), xb = X(it.b), aLow = it.a <= it.b;
        svg.append(sv("text", { class: "bar-l", x: 2, y: inline ? cy + 4 : y + 14 }, cut(it.label, inline ? Math.floor((leftW - 6) / 6.8) : Math.floor(W / 7))), sv("line", { class: "dumb", x1: xa, x2: xb, y1: cy, y2: cy }),
          sv("circle", { class: "ring s1", r: 6.5, cx: xa, cy }), sv("circle", { class: "dot s0", r: 6, cx: xb, cy }),
          sv("text", { class: "bar-v", x: aLow ? xa - 11 : xa + 11, y: cy + 4, "text-anchor": aLow ? "end" : "start" }, fmt(it.a) + u),
          sv("text", { class: "bar-v", x: aLow ? xb + 11 : xb - 11, y: cy + 4, "text-anchor": aLow ? "start" : "end" }, fmt(it.b) + u));
      });
      holder.replaceChildren(svg);
    };
    LM.afterMount(wrap, draw);
    return wrap;
  };

  /** Stacked areas over time. series: [{label, pts:[[ms, y]]}], bottom first ; opts {fmt, unit, max, xKind, height, title, ownColors}; ownColors: use each series' own colour, so that a group keeps the colour it has in another chart */
  LM.areas = function (series, opts = {}) {
    const { wrap, holder } = mk(), fmt = opts.fmt || ((v) => n(v, 0)), readout = h("div", { class: "readout", "aria-hidden": "true" }), slots = series.map((s, i) => (opts.ownColors ? s.cls : i));
    const xs = [...new Set(series.flatMap((s) => s.pts.map((p) => p[0])))].sort((a, b) => a - b), maps = series.map((s) => new Map(s.pts));
    wrap.append(legendOf(series.map((s) => s.label), slots), readout, holder, LM.altTable(series, { xKind: opts.xKind, fmt: (v) => fmt(v) + (opts.unit || "") }));
    const draw = () => {
      const W = LM.room(holder), H = LM.tall(opts.height || (W < 480 ? 220 : 280));
      const tops = xs.map((x) => maps.reduce((a, m) => a + (m.get(x) || 0), 0)), ticks = LM.niceTicks(0, opts.max ?? Math.max(...tops), 4), lo = ticks[0], hi = ticks[ticks.length - 1];
      const m = { l: Math.max(40, Math.max(...ticks.map((k) => (fmt(k) + (opts.unit || "")).length)) * 8 + 14), r: 18, t: 12, b: 26 }, pw = W - m.l - m.r, ph = H - m.t - m.b;
      const x0 = xs[0], x1 = xs[xs.length - 1], X = (x) => m.l + (x1 === x0 ? pw / 2 : ((x - x0) / (x1 - x0)) * pw), Y = (v) => m.t + ph - ((v - lo) / (hi - lo || 1)) * ph;
      const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": lbl(opts.title) });
      ticks.forEach((k) => svg.append(sv("line", { class: "grid-l", x1: m.l, x2: W - m.r, y1: Y(k), y2: Y(k) }), sv("text", { x: m.l - 6, y: Y(k) + 4, "text-anchor": "end" }, fmt(k) + (opts.unit || ""))));
      const base = xs.map(() => 0);
      series.forEach((s, si) => {
        const upper = xs.map((x, i) => base[i] + (maps[si].get(x) || 0));
        svg.append(sv("path", { class: `area s${slots[si] % 6}`, d: "M" + xs.map((x, i) => `${X(x).toFixed(1)} ${Y(upper[i]).toFixed(1)}`).join("L") + "L" + xs.map((x, i) => `${X(x).toFixed(1)} ${Y(base[i]).toFixed(1)}`).reverse().join("L") + "Z" }));
        upper.forEach((v, i) => { base[i] = v; });
      });
      svg.append(sv("line", { class: "axis", x1: m.l, x2: W - m.r, y1: m.t + ph, y2: m.t + ph }));
      yearTicks(svg, x0, x1, X, pw, m.t + ph, H);
      const cross = sv("line", { class: "cross", y1: m.t, y2: m.t + ph, visibility: "hidden" });
      svg.append(cross);
      const show = (cx) => {
        const r = svg.getBoundingClientRect(), px = ((cx - r.left) / r.width) * W, xv = x0 + ((px - m.l) / pw) * (x1 - x0);
        let near = xs[0]; for (const x of xs) if (Math.abs(x - xv) < Math.abs(near - xv)) near = x;
        cross.setAttribute("x1", X(near)); cross.setAttribute("x2", X(near)); cross.setAttribute("visibility", "visible");
        readout.textContent = `${LM.date(near, opts.xKind || "m")} · ${series.map((s, i) => `${s.label}: ${fmt(maps[i].get(near) ?? 0)}${opts.unit || ""}`).join(" · ")}`;
      };
      svg.addEventListener("pointermove", (e) => show(e.clientX)); svg.addEventListener("pointerdown", (e) => show(e.clientX));
      svg.addEventListener("pointerleave", () => cross.setAttribute("visibility", "hidden"));
      holder.replaceChildren(svg);
    };
    LM.afterMount(wrap, draw);
    return wrap;
  };

  /** A tiny trend line for a stat tile. Decorative: the tile's own text carries the number. pts: array of numbers */
  LM.spark = function (pts) {
    const v = pts.filter((x) => x != null && !Number.isNaN(x));
    if (v.length < 2) return "";
    const lo = Math.min(...v), hi = Math.max(...v), W = 120, H = 32;
    const d = v.map((y, i) => `${i ? "L" : "M"}${((i / (v.length - 1)) * (W - 4) + 2).toFixed(1)} ${(H - 3 - ((y - lo) / (hi - lo || 1)) * (H - 6)).toFixed(1)}`).join("");
    return sv("svg", { class: "spark", viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "none", "aria-hidden": "true", focusable: "false" }, sv("path", { d }));
  };

  /** One hundred squares for one percentage. */
  /** Two values side by side as thick bars. a, b: {label, value}. opts {fmt, title}. */
  LM.versus = function (a, b, opts = {}) {
    const { wrap, holder } = mk(), fmt = opts.fmt || ((x) => n(x, 0));
    wrap.classList.add("said");
    wrap.append(holder, LM.altTable([{ label: opts.title || "", pts: [[0, a.value], [1, b.value]], cats: [a.label, b.label] }], { cat: true, fmt }));
    const draw = () => {
      const W = LM.room(holder), room = Math.max(fmt(a.value).length, fmt(b.value).length) * 12 + 16, H = 128, max = Math.max(a.value, b.value, 1e-9);
      const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": lbl(opts.title) });
      [a, b].forEach((it, i) => {
        const y = 4 + i * 62, w = Math.max(6, (W - room) * (it.value / max));
        svg.append(sv("text", { class: "bar-l", x: 0, y: y + 12 }, cut(it.label, Math.floor(W / 7))), sv("rect", { class: "vs-bar " + (i === 0 ? "vs-a" : "vs-b"), x: 0, y: y + 20, width: w, height: 30, rx: 6 }),
          sv("text", { class: "vs-v", x: w + 8, y: y + 42 }, fmt(it.value)));
      });
      holder.replaceChildren(svg);
    };
    LM.afterMount(wrap, draw);
    return wrap;
  };

  LM.waffle = function (pct, opts = {}) {
    const { wrap } = mk(), on = Math.max(0, Math.min(100, Math.round(pct)));
    wrap.classList.add("said");
    const svg = sv("svg", { viewBox: "0 0 120 120", class: "waffle", role: "img", "aria-label": lbl(opts.title || opts.label) });
    for (let i = 0; i < 100; i++) svg.append(sv("rect", { class: "wf" + (i < on ? " on" : ""), x: (i % 10) * 12, y: (9 - Math.floor(i / 10)) * 12, width: 10, height: 10, rx: 2 }));
    wrap.append(svg, LM.altTable([{ label: opts.label || t("Share", "Bahagian"), pts: [[0, pct]], cats: [opts.label || t("Share", "Bahagian")] }], { cat: true, fmt: (x) => n(x, 1) + "%" }));
    return wrap;
  };
})();
