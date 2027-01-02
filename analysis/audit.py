#!/usr/bin/env python
"""Pre-push audit for a static data-report website. One command, no extra packages.
Copy to <project>/analysis/audit.py, edit CONFIG below, run from the project root:

    python analysis/audit.py            # everything
    python analysis/audit.py --static   # skip the browser part (about 2 s)
    python analysis/audit.py --quick    # browser part at two widths instead of four
    python analysis/audit.py --design   # also print a design inventory: roles (p, li, td, button...) with more than one style

Prints one line per area and, only when something fails, a short list of what and where.
Exit code 0 = clean, 1 = failures. Warnings never fail the run.

Static part: data rebuild is reproducible, data checks, hard-coded figures, unsafe patterns,
cache versions in step, EN/BM pairs, secrets, repository visibility.
Browser part (headless Edge or Chrome): for every view, language and width it looks for text
that overflows its box, sideways page scroll, overlapping or clipped chart labels, unnamed
controls, 'undefined' or 'NaN' in the text, script errors; and WCAG text contrast in both themes.
It is a smoke test, not a replacement for looking at the pages or for a real phone.
"""
from __future__ import annotations

import csv
import hashlib
import http.server
import json
import math
import os
import re
import shutil
import socketserver
import subprocess
import sys
import tempfile
import threading
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

# ----------------------------------------------------------------------------- CONFIG: edit per project
CONFIG = {
    "site_dir": "site",                       # folder with index.html, *.js, style.css
    "entry": "index.html",
    "build_script": "analysis/build_data.py", # None = skip the reproducibility check
    "build_args": ["--offline"],              # rebuild from data/raw so the check needs no network
    "generated_files": ["site/data.js", "site/data_geo.js", "site/data_more.js", "site/checks.js", "data/checks.csv", "data/derived/insights.csv"],
    "insights_csv": "data/derived/insights.csv",
    "max_data_age_days": 120,                 # warn if the latest monthly data is older
    "data_file": "site/data.js",              # generated file with the real figures (never cached offline)
    "checks_csv": "data/checks.csv",          # None = skip; columns: id,area,severity,status,title,detail
    "reconciliation_prefix": "R",             # check ids starting with this must all be 'pass'
    "known_open_checks": [],                  # ids that may stay 'fail' (open client questions), reported as warnings
    "code_files": ["views.js", "app.js", "use.js", "explore.js", "flow.js"],   # scanned for typed-in figures
    "allowed_figures": [2010],                    # RM amounts that are rules, not client data (statutory limits, units)
    "currency_regex": r"RM ?(\d(?:[\d,]*\d)?)(?:\.\d+)?",
    "forbidden_words": r"",                   # regex for words that must not appear in site files, e.g. a banned phrase
    # Read from the router so a new page can never be left out of the audit.
    "views": __import__("re").findall(r'\{ id: "([a-z]+)", g: "[a-z]+", en:', open(__import__("os").path.join(__import__("os").path.dirname(__import__("os").path.abspath(__file__)), "..", "site", "views.js"), encoding="utf-8").read()),
    "widths": [320, 390, 768, 1280],
    "contrast_width": 390,
    "lang_selector": "#btn-lang",             # one toggle button: clicked only when the page is not already in {lang}
    "langs": ["en", "ms"],
    "menu_button": "#btn-menu",               # disclosure button that opens the page menu
    "menu_nav": "#nav",                       # the page menu
    "max_header_pct": 20,                      # the closed header may take at most this share of the viewport height
    "theme_button": "#btn-theme",             # None = skip dark-theme contrast
    "nginx_conf": None,                       # path to check security headers, or None
    "nginx_needs": ["no-store", "noindex", "nosniff", "X-Frame-Options", "Referrer-Policy", "autoindex off"],
    "must_stay_private_repo": False,           # check `gh repo view` visibility
}
# -----------------------------------------------------------------------------
ROOT = Path.cwd()
SITE = ROOT / CONFIG["site_dir"]
FAILS: list[str] = []
WARNS: list[str] = []
LINES: list[str] = []


def area(name: str, fails: list[str], warns: list[str] | None = None, note: str = "") -> None:
    status = "FAIL" if fails else ("warn" if warns else "ok")
    LINES.append(f"{status:4}  {name}" + (f"  ({note})" if note else ""))
    FAILS.extend(f"{name}: {f}" for f in fails)
    WARNS.extend(f"{name}: {w}" for w in (warns or []))


def read(p: Path) -> str:
    return p.read_text(encoding="utf-8")


def tracked_text_files() -> list[Path]:
    out = subprocess.run(["git", "ls-files"], cwd=ROOT, capture_output=True, text=True).stdout.split("\n")
    skip = (".xlsx", ".pbix", ".png", ".ico")
    return [ROOT / f for f in out if f and not f.endswith(skip)]


# --------------------------------------------------------------------------- static checks
def skip(name: str, why: str) -> None:
    LINES.append(f"skip  {name}  ({why})")


def check_rebuild() -> None:
    bs, df = CONFIG["build_script"], CONFIG["data_file"]
    if not bs or not (ROOT / bs).exists():
        return skip("rebuild reproducible", "no build script")
    files = CONFIG.get("generated_files") or [df]

    def digest():
        return {f: hashlib.sha256((ROOT / f).read_bytes()).hexdigest() if (ROOT / f).exists() else "" for f in files}

    before = digest()
    r = subprocess.run([sys.executable, "-I", str(ROOT / bs), *CONFIG.get("build_args", [])], cwd=ROOT, capture_output=True, text=True)
    if r.returncode != 0:
        return area("rebuild", ["build script failed: " + ((r.stderr.strip() or r.stdout.strip()).split("\n") or [""])[-1][:120]])
    after = digest()
    area("rebuild reproducible", [f"{f} changed after rebuild: commit it or find the cause" for f in files if before[f] != after[f]], note=f"{len(files)} generated files")


def check_data_checks() -> None:
    import csv
    p = CONFIG["checks_csv"]
    if not p or not (ROOT / p).exists():
        return skip("data checks", "no checks csv")
    rows = list(csv.DictReader(open(ROOT / p, encoding="utf-8")))
    known = set(CONFIG["known_open_checks"])
    fails = [f"{r['id']} {r['title'][:60]}" for r in rows if r["status"] == "fail" and r["id"] not in known]
    pre = CONFIG["reconciliation_prefix"]
    fails += [f"{r['id']} reconciliation not passing" for r in rows if pre and r["id"].startswith(pre) and r["status"] != "pass"]
    warns = [f"{r['id']} still failing (known open question)" for r in rows if r["id"] in known and r["status"] == "fail"]
    area("data checks", fails, warns, f"{len(rows)} checks, {sum(1 for r in rows if r['status'] == 'warn')} data warnings")


def check_hardcoded_numbers() -> None:
    """Typed-in amounts that equal a real figure in the data file (they go stale or wrong). Rules and units are allowed."""
    df = ROOT / CONFIG["data_file"]
    if not df.exists():
        return skip("no typed-in data figures", "no data file")
    more = df.with_name("data_more.js")  # source tables the pages load on demand
    data = {abs(round(float(x))) for x in re.findall(r"-?\d+\.?\d*", read(df) + (read(more) if more.exists() else "")) if abs(float(x)) >= 100}
    allowed = set(CONFIG["allowed_figures"])
    fails, seen = [], set()
    for f in CONFIG["code_files"]:
        if not (SITE / f).exists():
            continue
        for i, line in enumerate(read(SITE / f).split("\n"), 1):
            for m in re.finditer(CONFIG["currency_regex"], line):
                n = int(m.group(1).replace(",", ""))
                if n in data and n not in allowed and (f, n) not in seen and n >= 100:
                    seen.add((f, n))
                    fails.append(f"{f}:{i} {m.group(0)} equals a figure in the data file")
    area("no typed-in data figures", fails[:8])


def check_unsafe_patterns() -> None:
    fails = []
    for f in SITE.glob("*.js"):
        if f.name == Path(CONFIG["data_file"]).name:
            continue
        txt = read(f)
        for pat, why in ((r"\binnerHTML\b|\bouterHTML\b|insertAdjacentHTML|document\.write", "HTML injection sink"),
                         (r"\beval\(|new Function\(", "eval"),
                         (r"setAttribute\(\s*[\"']style", "inline style (blocked by a strict CSP)"),
                         (r"https?://(?!www\.w3\.org)", "external URL")):
            if re.search(pat, txt):
                fails.append(f"{f.name}: {why}")
    ep = SITE / CONFIG["entry"]
    if ep.exists():
        html = read(ep)
        if re.search(r"\sstyle\s*=", html):
            fails.append("entry page: inline style attribute")
        if "Content-Security-Policy" not in html:
            fails.append("entry page: CSP missing")
    area("unsafe patterns", fails)


def check_citation() -> None:
    """A reference must give the year the figures came out and the DOI of those figures, or say that it does not know that DOI."""
    use, cff = SITE / "use.js", ROOT / "CITATION.cff"
    if not use.exists() or not cff.exists():
        return skip("citations", "no CITATION.cff")
    fails, text, page = [], read(cff), read(SITE / CONFIG["entry"])
    if "getFullYear" in read(use):
        fails.append("use.js takes the year of a citation from the reader's clock")
    field = lambda k: (re.search(rf'^{k}: "(.+)"$', text, re.M) or [0, ""])[1]
    kept = re.search(r'name="doi-version" content="(\d{4}-\d\d-\d\d-[0-9a-f]{7}) https://doi\.org/(10\.5281/zenodo\.\d+) (\d{4}-\d\d-\d\d)"', page)
    if not kept:
        fails.append("index.html: doi-version is not 'data version, DOI address, date'")
    elif field("version") == kept[1] and (field("doi"), field("date-released")) != (kept[2], kept[3]):
        fails.append("CITATION.cff does not give the DOI and date of its data version")
    elif field("version") != kept[1] and field("doi") == kept[2]:
        fails.append("CITATION.cff gives the DOI of another data version")
    area("citations", fails, note="DOI of this data version" if kept and field("version") == kept[1] else "DOI of all versions")


def check_versions() -> None:
    swp, ep = SITE / "sw.js", SITE / CONFIG["entry"]
    if not swp.exists() or not ep.exists():
        return skip("cache versions", "no service worker")
    html, sw = read(ep), read(swp)
    v = re.search(r'VERSION = "(\d+)"', sw)
    found = set(re.findall(r"\?v=(\d+)", html))
    fails = []
    if not v:
        fails.append("sw.js VERSION not found")
    elif found != {v.group(1)}:
        fails.append(f"entry ?v= {sorted(found)} vs sw.js VERSION {v.group(1)}")
    name = re.escape(Path(CONFIG["data_file"]).name)
    if re.search(name + r"\?v=\" \+ VERSION", sw):
        fails.append("sw.js caches the data file (real figures must stay off the device)")
    area("cache versions", fails, note=f"v{v.group(1)}" if v else "")


def check_series_colours() -> None:
    """Any two chart colours can meet in one chart, so every pair must be easy to tell apart. Distance is OKLab x 100: at least 15 for full colour
    vision and 8 for red-blind and green-blind readers (Machado et al. 2009, full severity). Every colour also needs 3:1 against the card."""
    path = SITE / "tokens.css"
    if not path.exists():
        return skip("chart colours", "no tokens.css")
    blind = (((.152286, 1.052583, -.204868), (.114503, .786281, .099216), (-.003882, -.048116, 1.051998)),
             ((.367322, .860646, -.227968), (.280085, .672501, .047413), (-.011820, .042940, .968881)))

    def light(h: str) -> list[float]:
        return [c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))]

    def lab(c: list[float]) -> tuple[float, float, float]:
        x, y, z = (max(a * c[0] + b * c[1] + d * c[2], 0) ** (1 / 3) for a, b, d in (
            (.4122214708, .5363325363, .0514459929), (.2119034982, .6806995451, .1073969566), (.0883024619, .2817188376, .6299787005)))
        return (.2104542553 * x + .7936177850 * y - .0040720468 * z, 1.9779984951 * x - 2.4285922050 * y + .4505937099 * z, .0259040371 * x + .7827717662 * y - .8086757660 * z)

    def seen(c: list[float], m: tuple) -> list[float]:
        return [min(1.0, max(0.0, sum(k * v for k, v in zip(row, c)))) for row in m]

    fails, worst = [], [999.0, 999.0]
    blocks = [b for b in re.findall(r"\{([^{}]*)\}", read(path)) if "--series-1" in b]
    if len(blocks) != 3:
        fails.append(f"expected light, dark and print colours, found {len(blocks)} sets")
    for mode, b in zip(("light", "dark", "print"), blocks):
        cols = [light(h) for h in re.findall(r"--series-\d: (#[0-9a-f]{6});", b)]
        sheet = re.search(r"--color-sheet: (#[0-9a-f]{6});", b)
        if len(cols) != 6 or not sheet:
            fails.append(f"{mode}: six series colours and a card colour are needed")
            continue
        lum = lambda c: .2126 * c[0] + .7152 * c[1] + .0722 * c[2] + .05
        for i, c in enumerate(cols):
            ls, lc = lum(light(sheet.group(1))), lum(c)
            if max(ls, lc) / min(ls, lc) < 3:
                fails.append(f"{mode}: series {i + 1} is too faint on the card")
            for j, d in enumerate(cols[:i]):
                near = 100 * math.dist(lab(c), lab(d)), min(100 * math.dist(lab(seen(c, m)), lab(seen(d, m))) for m in blind)
                worst = [min(a, b) for a, b in zip(worst, near)]
                if near[0] < 15 or near[1] < 8:
                    fails.append(f"{mode}: series {j + 1} and {i + 1} look alike ({near[0]:.1f}, colour-blind {near[1]:.1f})")
    area("chart colours", fails, note=f"closest pair {worst[0]:.1f}, colour-blind {worst[1]:.1f}")


def check_i18n() -> None:
    fs = [SITE / f for f in CONFIG["code_files"] if (SITE / f).exists()]
    txt = "\n".join(read(f) for f in fs)
    if not re.search(r"\bt\(\s*\"", txt):
        return skip("EN/BM pairs", "no t(en, ms) helper in use")
    fails = []
    for m in re.finditer(r'\bt\(\s*("(?:[^"\\]|\\.)*")\s*,\s*("(?:[^"\\]|\\.)*")\s*\)', txt):
        if m.group(1) == m.group(2) and len(m.group(1)) > 14:
            fails.append("same text in both languages: " + m.group(1)[:40])
    one = len(re.findall(r'\bt\(\s*"(?:[^"\\]|\\.)*"\s*\)', txt))
    if one:
        fails.append(f"{one} t() calls with one language only")
    area("EN/BM pairs", fails[:6])


def check_titles() -> None:
    """A card title is often read alone (search results, shared pictures, screenshots), so it must name what it measures."""
    f = SITE / "views.js"
    if not f.exists():
        return skip("titles that stand alone", "no views.js")
    src = read(f)
    vague = re.compile(r"\b(the|this|that) (gap|rate|national rate|difference|two sources|change)\b(?! (between|in|of))|\bkadar negara\b|\bjurang (itu|ini|dalaman)\b|\bkedua-dua sumber\b|\bdoes each \w+ compare\b|\bkedudukan (setiap|semua) \w+", re.I)
    fails = []
    for m in re.finditer(r"\bcard\(\s*(?:[\w.]+ [<>] [\w.]+ \? )?t\(([\"`])(.*?)\1, ([\"`])(.*?)\3\)", src):
        fails += [f"line {src.count(chr(10), 0, m.start()) + 1}: '{x}' does not say what is measured" for x in (m[2], m[4]) if vague.search(x)]
    area("titles that stand alone", fails[:6])


def check_privacy() -> None:
    fails, warns = [], []
    tracked = subprocess.run(["git", "ls-files"], cwd=ROOT, capture_output=True, text=True).stdout.split("\n")
    textf = [ROOT / f for f in tracked if f and f.endswith((".md", ".yml", ".conf", ".example", ".py", ".js", ".json", ".html", ".css"))]
    fw = CONFIG["forbidden_words"]
    for p in textf:
        try:
            t = read(p)
        except Exception:
            continue
        if fw and p.parent == SITE and p.name != Path(CONFIG["data_file"]).name and re.search(fw, t, re.I):
            fails.append(f"{p.name}: contains a forbidden word")
        if re.search(r"eyJ[A-Za-z0-9_-]{60,}", t):
            fails.append(f"{p.name}: looks like a token")
    for f in tracked:
        if f.endswith(".env"):
            fails.append(f"{f}: an .env file is tracked")
    vis = ""
    if CONFIG["must_stay_private_repo"]:
        r = subprocess.run(["gh", "repo", "view", "--json", "visibility", "-q", ".visibility"], cwd=ROOT, capture_output=True, text=True)
        vis = r.stdout.strip()
        if vis and vis != "PRIVATE":
            fails.append(f"GitHub repo is {vis}; it must stay PRIVATE")
        elif not vis:
            warns.append("could not read repo visibility (gh not logged in?)")
    area("privacy and secrets", fails, warns, f"repo {vis or 'not checked'}")


def check_deploy_config() -> None:
    p = CONFIG["nginx_conf"]
    if not p or not (ROOT / p).exists():
        return skip("nginx headers", "no nginx conf")
    conf = read(ROOT / p)
    area("nginx headers", [f"missing {n}" for n in CONFIG["nginx_needs"] if n not in conf])


def check_data_references() -> None:
    """Every insight key and table name used by the views must exist in the data."""
    import csv
    ip, df = CONFIG.get("insights_csv"), ROOT / CONFIG["data_file"]
    if not ip or not (ROOT / ip).exists() or not df.exists():
        return skip("data references", "no insights csv")
    keys = {r["key"] for r in csv.DictReader(open(ROOT / ip, encoding="utf-8"))}
    blob = json.loads(read(df)[len("window.DATA="):].rstrip().rstrip(";"))
    tables = set(blob["derived"]) | set(blob["tables"])
    fails, nk, nt = [], 0, 0
    for f in CONFIG["code_files"]:
        if not (SITE / f).exists():
            continue
        txt = read(SITE / f)
        for m in re.finditer(r"\b(?:v|val|per|pd|raw)\(\s*\"([a-z0-9_]+(?:\.[a-z0-9_]+)+)\"", txt):
            nk += 1
            if m.group(1) not in keys:
                fails.append(f"{f}: unknown insight key {m.group(1)}")
        for m in re.finditer(r"\b(?:rows|table|ser)\(\s*\"([a-z0-9_]+)\"", txt):
            nt += 1
            if m.group(1) not in tables:
                fails.append(f"{f}: unknown table {m.group(1)}")
    area("data references", sorted(set(fails))[:8], note=f"{nk} insight keys, {nt} tables")


def check_typed_numbers() -> None:
    """Decimal numbers or percentages typed into view text (outside ${...}) go stale; every figure must come from data."""
    fails = []
    p = SITE / "views.js"
    if not p.exists():
        return skip("no typed-in numbers in text", "no views.js")
    for i, line in enumerate(read(p).split("\n"), 1):
        bare = re.sub(r"\$\{[^}]*\}", "", line)
        bare = re.sub(r"(?:\b(?:\d{4}(?:-\d{4})?|\d{2}-\d{2}|\d{2}-\d{1,2}|65\+)|\\u00a0|= 100|\b[a-z]+_\w*\d\w*)", "", bare)  # years, index base, age groups, spaces
        for lit in re.findall(r"`[^`]*`|\"[^\"]*\"", bare):
            if re.search(r"\d+\.\d+|\d+ ?%|\d{3,}", lit) and not re.search(r"^\"(?:#|\.|[a-z-]+\")", lit):
                fails.append(f"views.js:{i} {lit[:50]}")
    area("no typed-in numbers in text", fails[:8])


def check_freshness() -> None:
    import datetime
    df = ROOT / CONFIG["data_file"]
    if not df.exists():
        return
    m = re.search(r'"_latest_monthly":"(\d{4}-\d{2}-\d{2})"', read(df))
    if not m:
        return skip("data freshness", "no latest month in data file")
    age = (datetime.date.today() - datetime.date.fromisoformat(m.group(1))).days
    lim = CONFIG["max_data_age_days"]
    area("data freshness", [], [f"latest monthly data {m.group(1)} is {age} days old"] if age > lim else [], f"latest month {m.group(1)[:7]}")


# --------------------------------------------------------------------------- browser part
HARNESS = r"""<!doctype html><meta charset="utf-8"><title>audit</title>
<body style="margin:0"><iframe id="f" style="border:0;width:390px;height:844px"></iframe><pre id="out">running</pre>
<script>
var CFG = __CFG__;
var VIEWS = CFG.views;
var res = {fail: {}, n: 0, errors: []};
function add(kind, msg) { var k = kind + "|" + msg; res.fail[k] = (res.fail[k] || 0) + 1; }
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function load(w) {
  var f = document.getElementById("f"); f.style.width = w + "px";
  return new Promise(function (ok) { f.onload = function () { try { f.contentDocument.startViewTransition = undefined; var sh = new f.contentWindow.CSSStyleSheet(); sh.replaceSync("*,*::before,*::after{transition:none!important;animation:none!important}"); f.contentDocument.adoptedStyleSheets = [sh]; f.contentWindow.addEventListener("error", function (e) { res.errors.push(String(e.message).slice(0, 80)); }); f.contentWindow.addEventListener("unhandledrejection", function (e) { res.errors.push(String(e.reason).slice(0, 80)); }); } catch (e) {} ok(); }; f.src = "/" + CFG.site + "/" + CFG.entry + "?r=" + Math.random() + "#/" + CFG.views[0]; });
}
function lum(c) { var a = c.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; }
function parse(s) { var m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; var p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; }
function bgOf(win, el) { var layers = [], e = el; while (e) { var c = parse(win.getComputedStyle(e).backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; } e = e.parentElement; } var b = { r: 255, g: 255, b: 255 }; for (var i = layers.length - 1; i >= 0; i--) { var l = layers[i]; b = { r: b.r * (1 - l.a) + l.r * l.a, g: b.g * (1 - l.a) + l.g * l.a, b: b.b * (1 - l.a) + l.b * l.a }; } return b; }
function label(e) { return e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.split(" ")[0] : ""); }
function layoutChecks(doc, win, tag) {
  var de = doc.documentElement;
  if (de.scrollWidth > de.clientWidth + 20) add("sideways scroll", tag + " " + de.scrollWidth + ">" + de.clientWidth);
  doc.querySelectorAll("main details").forEach(function (d) { d.open = true; });
  doc.querySelectorAll("main *, .top *, .topbar *, .bottom-nav *").forEach(function (e) {
    if (e.closest("svg") || e.closest(".tablewrap") || e.closest("table")) return;
    var cs = win.getComputedStyle(e); if (cs.display === "none" || cs.display === "inline") return;
    if (e.scrollWidth > e.clientWidth + 2 && !/(auto|scroll|hidden)/.test(cs.overflowX) && e.children.length < 6 && e.textContent.trim()) add("text overflows its box", tag + " " + label(e) + " '" + e.textContent.trim().slice(0, 24) + "' " + e.scrollWidth + ">" + e.clientWidth + " in ." + (e.parentElement.className || e.parentElement.tagName));
  });
  [["h2", "main h2"], ["h3", "main h3"], ["list item", "main li"], ["table header", "main th"], ["label", "main .kpi .l"], ["kpi value", "main .kpi .v"], ["note", "main .note"], ["tag", "main .tag"]].forEach(function (r) {
    var sz = {}; doc.querySelectorAll(r[1]).forEach(function (e) { if (e.getBoundingClientRect().width && !e.closest("table.ledger")) sz[win.getComputedStyle(e).fontSize] = 1; });
    if (Object.keys(sz).length > 1) add("same role, different sizes: " + r[0], tag + " " + Object.keys(sz).join(" / "));
  });
  var rsz = {}; doc.querySelectorAll("main p, main li").forEach(function (e) { if (e.closest("svg, table, .note, .legend, .kpi, summary, .status") || !e.getBoundingClientRect().width) return; var f = win.getComputedStyle(e).fontSize; rsz[f] = (rsz[f] || 0) + 1; }); if (Object.keys(rsz).length > 1) add("reading text (p, li) uses more than one size", tag + " " + JSON.stringify(rsz));
  var tsz = {}; doc.querySelectorAll("main table:not(.ledger)").forEach(function (t) { var c = t.querySelector("td,th"); if (c && t.getBoundingClientRect().width) tsz[win.getComputedStyle(c).fontSize] = 1; }); if (Object.keys(tsz).length > 1) add("tables use different font sizes on one page", tag + " " + Object.keys(tsz).join(" / "));
  doc.querySelectorAll("main .tablewrap table").forEach(function (t) { var w = t.closest(".tablewrap"); if (w.getBoundingClientRect().width > 0 && t.getBoundingClientRect().width < w.clientWidth * 0.95) add("table does not fill its box", tag + " " + Math.round(t.getBoundingClientRect().width) + "/" + w.clientWidth + " '" + (t.querySelector("caption") ? t.querySelector("caption").textContent.slice(0, 24) : "") + "'"); });
  doc.querySelectorAll("main svg").forEach(function (svg) {
    if (svg.getAttribute("aria-hidden") === "true") return; // decorative (a sparkline inside a stat tile): the tile text carries the number
    if (!svg.closest(".chart") || !svg.closest(".chart").querySelector("details.alt")) add("chart without a data table", tag);
    if (!svg.getAttribute("aria-label") && svg.getAttribute("role") === "img") add("chart without a text label", tag);
    var sr = svg.getBoundingClientRect(); if (!sr.width) return;
    var ts = [].slice.call(svg.querySelectorAll("text")).filter(function (t) { var cs = win.getComputedStyle(t); return cs.display !== "none" && cs.visibility !== "hidden" && t.textContent.trim() && !/rotate/.test(t.getAttribute("transform") || "") && !t.closest("[transform*='rotate']"); }).map(function (t) { return { t: t, r: t.getBoundingClientRect() }; });
    ts.forEach(function (a) { if (a.r.left < sr.left - 1 || a.r.right > sr.right + 1) add("chart label clipped", tag + " '" + a.t.textContent.trim().slice(0, 20) + "'"); });
    var gl = [].slice.call(svg.querySelectorAll(".grid-l")).map(function (l) { return +l.getAttribute("y1"); });
    if (gl.length) { var gtop = Math.min.apply(null, gl), gbot = Math.max.apply(null, gl); svg.querySelectorAll("path.ln").forEach(function (p) { var bb = p.getBBox(); if (bb.y < gtop - 1 || bb.y + bb.height > gbot + 1) add("chart data outside the plot area", tag + " " + (svg.getAttribute("aria-label") || "").slice(0, 40)); }); }
    if (/NaN|undefined|Infinity/.test(svg.outerHTML)) add("chart has an invalid number in its drawing", tag + " " + (svg.getAttribute("aria-label") || "").slice(0, 40));
    var bzBars = [].slice.call(svg.querySelectorAll("rect.bar"));
    if (bzBars.length) {
      var bzVb = svg.viewBox.baseVal, bzName = (svg.getAttribute("aria-label") || "").slice(0, 40);
      bzBars.forEach(function (b) { var bb = b.getBBox(); if (bb.x < -0.5 || bb.x + bb.width > bzVb.width + 0.5) add("bar outside the chart", tag + " " + bzName); });
      var bzRows = [].slice.call(((svg.closest(".chart") || doc).querySelectorAll("details.alt tbody tr")));
      var bzVals = bzRows.map(function (tr) { var c = tr.querySelector("td"); return c ? parseFloat(c.textContent.replace(/,/g, "").replace(/\u2212/g, "-")) : NaN; });
      if (bzVals.length !== bzBars.length) add("bars and data table rows differ", tag + " " + bzName + " " + bzBars.length + "/" + bzVals.length);
      else {
        // Scale (px per unit) from the longest bar; every other bar must agree within the rounding of the value shown in the table.
        var bzTop = 0; bzVals.forEach(function (v, i) { if (!isNaN(v) && Math.abs(v) > Math.abs(bzVals[bzTop])) bzTop = i; });
        var bzK = Math.abs(bzVals[bzTop]) > 0 ? +bzBars[bzTop].getAttribute("width") / Math.abs(bzVals[bzTop]) : 0;
        bzBars.forEach(function (b, i) {
          var v = bzVals[i], w = +b.getAttribute("width");
          if (isNaN(v)) { add("bar value is not a number in the data table", tag + " " + bzName); return; }
          if (v !== 0 && (v < 0) !== b.classList.contains("neg")) add("bar sign differs from its value", tag + " " + bzName + " row " + (i + 1));
          var dm = /\.(\d+)/.exec(bzRows[i].querySelector("td").textContent), half = 0.5 * Math.pow(10, -(dm ? dm[1].length : 0));
          if (bzK > 0 && w > 1.5 && Math.abs(w / bzK - Math.abs(v)) > 2 * half + 0.03 * Math.abs(v)) add("bar length not proportional to its value", tag + " " + bzName + " row " + (i + 1));
        });
      }
      svg.querySelectorAll("line.axis").forEach(function (ax) {
        if (ax.getAttribute("x1") !== ax.getAttribute("x2")) return;
        var ax1 = +ax.getAttribute("x1"), ay1 = Math.min(+ax.getAttribute("y1"), +ax.getAttribute("y2")), ay2 = Math.max(+ax.getAttribute("y1"), +ax.getAttribute("y2"));
        svg.querySelectorAll("text.bar-l").forEach(function (t) { var tb = t.getBBox(); if (ax1 > tb.x + 1 && ax1 < tb.x + tb.width - 1 && tb.y < ay2 && tb.y + tb.height > ay1) add("bar axis line runs through a label", tag + " " + bzName); });
      });
    }
    for (var i = 0; i < ts.length; i++) for (var j = i + 1; j < ts.length; j++) { var a = ts[i].r, b = ts[j].r; var ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (ox > 2 && oy > 3) add("chart labels overlap", tag + " '" + ts[i].t.textContent.trim().slice(0, 14) + "' x '" + ts[j].t.textContent.trim().slice(0, 14) + "' " + (ts[i].t.getAttribute("class") || "") + " " + Math.round(ox) + "x" + Math.round(oy) + " in " + (svg.closest(".panel") && svg.closest(".panel").querySelector("h2") ? svg.closest(".panel").querySelector("h2").textContent.slice(0, 30) : "?")); }
  });
  doc.querySelectorAll("button, a[href], input, select, summary").forEach(function (e) { var br = e.getBoundingClientRect(); if (br.width && (br.height < 24 || br.width < 24) && !e.closest("p")) add("touch target under 24px", tag + " " + label(e) + " " + Math.round(br.width) + "x" + Math.round(br.height)); });
  doc.querySelectorAll("button, a[href], input, select").forEach(function (e) { if (!e.getBoundingClientRect().width) return; var n = (e.getAttribute("aria-label") || e.textContent || e.getAttribute("title") || "").trim() || (e.labels && e.labels[0] && e.labels[0].textContent.trim()); if (!n) add("control without a name", tag + " " + label(e) + "#" + e.id); });
  if (/undefined|NaN|\[object/.test(doc.querySelector("main").innerText)) add("undefined/NaN in text", tag);
}
// Every chart carries the explanation written for it, not its neighbour's.
function methodChecks(doc, win, view, lang) {
  var LM = win.LM, cards = [].slice.call(doc.querySelectorAll("main .card, main .hero-chart")).filter(function (c) { return /^c\d+$/.test(c.id); }), told = LM.CHARTS[view] || [], tag = view + "/" + lang;
  if (cards.length !== told.length) add("charts and written methods differ in number", tag + " " + cards.length + "/" + told.length);
  cards.forEach(function (c, i) {
    var h2 = c.querySelector("h2"), say = told[i] && told[i][lang === "en" ? 0 : 1], ends = say ? say.split("\u2026") : [], head = h2 ? h2.textContent.trim() : "", body = c.querySelector("details.how");
    if (h2 && say && (ends.length < 2 ? head !== say : head.indexOf(ends[0].trim()) !== 0 || !head.endsWith(ends[1].trim()))) add("method written for another chart", tag + " #" + c.id + " '" + h2.textContent.trim().slice(0, 40) + "'");
    if (!body || body.querySelectorAll("p").length < 4) add("chart without its method", tag + " #" + c.id);
    else if (/\u2014|null|NaN|undefined/.test(body.textContent)) add("method with a missing figure", tag + " #" + c.id);
    var want = told[i] ? told[i][2].split(" ").filter(function (id) { return LM.METHODS[id].ex; }).length : 0, got = body ? [].filter.call(body.querySelectorAll("p > strong:first-child"), function (s) { return /^(Example|Contoh): $/.test(s.textContent); }).length : 0;
    if (want !== got) add("method without its worked example", tag + " #" + c.id);
  });
}
// Folded parts must still be reachable: the list of questions on a long page, and the buttons behind "More" on a card.
function foldChecks(doc, win, tag) {
  var seen = function (e) { return !!e && e.getBoundingClientRect().height > 0; }, list = doc.querySelector("main .toc-d");
  if (list) {
    var head = list.querySelector("summary"), links = list.querySelectorAll("a");
    if (!seen(head)) add("on this page: the button is not visible", tag);
    list.open = true;
    links.forEach(function (a) { if (!seen(a)) add("on this page: a question is not visible in the open list", tag); });
    doc.querySelector("main h1").click();
    if (list.open) add("on this page: a click elsewhere leaves the list open", tag);
  }
  var use = doc.querySelector("main .use"), rest = use && use.querySelector(".use-rest"), more = use && use.querySelector(".use-gap ~ [aria-expanded]");
  if (!use) return;
  if (!rest || !more) { add("card buttons: no More button", tag); return; }
  if (seen(rest)) add("card buttons: the folded buttons show before More is pressed", tag);
  more.click(); if (!seen(rest.querySelector("button"))) add("card buttons: More opens nothing", tag);
  var inner = rest.querySelector("[aria-expanded]"); if (inner) inner.click();
  more.click(); if (seen(rest) || (inner && inner.getAttribute("aria-expanded") === "true")) add("card buttons: closing More leaves a part open", tag);
}
// A filter changes the chart and its caption, not the card's answer or notes, so the card must say so while it is on.
function filterChecks(doc, win, tag) {
  doc.querySelectorAll("main .xp").forEach(function (x) {
    var card = x.closest(".card, .hero-chart"), body = x.querySelector(":scope > .xf-body"), mark = x.querySelector(":scope > .xf-whole"), at = tag + " #" + (card && card.id);
    if (!body) return;
    if (!mark || !mark.hidden) { add("filter: note about the full chart shown without a filter", at); return; }
    var box = body.querySelector("input[type=checkbox]"), sel = body.querySelector("select"), cap = x.querySelector(".cap").textContent;
    if (box) box.click(); else { sel.selectedIndex = sel.selectedIndex === 1 ? 0 : 1; fire(win, sel, "change"); }
    if (mark.hidden) add("filter: nothing says the answer describes the full chart", at);
    // A caption may name only the lowest or highest item; when that is the one picked, the words rightly stay the same, so try the last one too.
    if (box && x.querySelector(".cap").textContent === cap) { var all = body.querySelectorAll("input[type=checkbox]"); box.click(); all[all.length - 1].click(); }
    if (x.querySelector(".cap").textContent === cap) add("filter: caption did not follow the filter", at);
    body.querySelector(":scope > button.tool").click();
    if (!mark.hidden) add("filter: note stays after Reset", at);
  });
  var age = doc.getElementById("sector-age"), own = age && age.closest(".card, .hero-chart");
  if (!own) return;
  var before = own.querySelector(".cap-h").textContent, first = age.selectedIndex;
  age.selectedIndex = first ? 0 : 1; fire(win, age, "change");
  if (own.querySelector(".cap-h").textContent !== before) add("age picker: caption lost its chart number", tag);
  if (own.querySelectorAll(".xf-b").length !== 1 || !own.querySelector(".card-head > .xf-b")) add("age picker: filter button doubled or misplaced", tag);
  own.querySelector(".xf-b").click();
  if (own.querySelector(".xf-body").hidden) add("age picker: filter button does not open the filter", tag);
  own.querySelector(".xf-b").click(); age.selectedIndex = first; fire(win, age, "change");
}
// Every card answers in plain words first; the statistic, its range and its method wait in the caption and the notes.
function wordingChecks(doc, tag) {
  doc.querySelectorAll("main section.card, main .hero-chart").forEach(function (c) {
    if (!/^c\d+$/.test(c.id)) return;
    var lead = c.querySelector(":scope > .note.lead"), h2 = c.querySelector("h2"), at = tag + " #" + c.id;
    if (!h2 || !lead || !lead.textContent.trim()) { add("card without a title or an answer", at); return; }
    if (/(^|[\s(])(r|\u03c1) ?=? ?-?\d|R\u00b2|Pearson|Spearman|percentile|persentil|deflated|dilaraskan IHP|p-value/.test(h2.textContent + " " + lead.textContent)) add("statistical term in a card's title or answer", at);
    c.querySelectorAll(".cap").forEach(function (cap) { if (!/(19|20)\d\d/.test(cap._head || "")) add("chart caption without a period", at); });
  });
}
function menuChecks(doc, win, tag) {
  var top = doc.querySelector(".top"), btn = doc.querySelector(CFG.menuSel), nav = doc.querySelector(CFG.navSel);
  if (!top || !btn || !nav) { add("page menu missing", tag); return; }
  var side = doc.querySelector("#side");
  if (win.getComputedStyle(btn).display === "none") {
    // Wide screens: the grouped sidebar replaces the menu button.
    if (!side || win.getComputedStyle(side).display === "none") { add("wide screen has neither menu button nor sidebar", tag); return; }
    var sl = side.querySelectorAll("a");
    if (sl.length !== VIEWS.length) add("sidebar links differ from pages", tag + " " + sl.length + " vs " + VIEWS.length);
    sl.forEach(function (a) { var b = a.getBoundingClientRect(); if (b.height < 36) add("sidebar link under 36px tall", tag + " " + Math.round(b.height)); });
    if (side.querySelectorAll("a[aria-current=page]").length !== 1) add("sidebar does not mark exactly one current page", tag);
    return;
  }
  var hp = top.getBoundingClientRect().height / win.innerHeight * 100;
  if (hp > CFG.maxHeaderPct) add("header takes too much of the screen (menu closed)", tag + " " + Math.round(hp) + "% > " + CFG.maxHeaderPct + "%");
  if (btn.getAttribute("aria-expanded") !== "false") add("menu button not collapsed at start", tag);
  var links = nav.querySelectorAll("a"); if (win.getComputedStyle(nav).display !== "none") add("menu visible while closed", tag);
  btn.click();
  if (btn.getAttribute("aria-expanded") !== "true") add("menu button does not report open", tag);
  var r = nav.getBoundingClientRect(), cs = win.getComputedStyle(nav);
  if (cs.display === "none" || !r.width) add("menu does not open", tag);
  else {
    if (r.left < -1 || r.right > win.innerWidth + 1) add("open menu leaves the screen sideways", tag + " " + Math.round(r.left) + ".." + Math.round(r.right));
    if (links.length !== VIEWS.length) add("menu links differ from pages", tag + " " + links.length + " vs " + VIEWS.length);
    links.forEach(function (a) { var b = a.getBoundingClientRect(); if (!b.width || b.height < 44) add("menu link under 44px tall", tag + " '" + a.textContent.trim().slice(0, 20) + "' " + Math.round(b.height)); });
    if (nav.querySelectorAll("a[aria-current=page]").length !== 1) add("menu does not mark exactly one current page", tag);
    var sh = nav.scrollHeight > nav.clientHeight + 1 ? "scrolls" : "fits"; if (r.bottom > win.innerHeight + 1 && sh === "fits") add("open menu runs below the screen", tag);
  }
  win.dispatchEvent(new win.PopStateEvent("popstate"));
  if (btn.getAttribute("aria-expanded") !== "false") add("Back does not close the menu", tag);
  var here = doc.getElementById("here"), on = nav.querySelector("a[aria-current=page]");
  if (!here || !here.getBoundingClientRect().height || !on || here.textContent.trim() !== on.textContent.trim()) add("phone header does not name the page", tag);
  btn.lastElementChild.dispatchEvent(new win.MouseEvent("click", { bubbles: true, composed: true }));
  if (btn.getAttribute("aria-expanded") !== "true") add("tapping the menu label does not leave the menu open", tag);
  if (btn.getAttribute("aria-expanded") !== "true") btn.click();
  var bg = function (el) { return win.getComputedStyle(el).backgroundColor; };
  var tabOn = doc.querySelector("#tabs a[aria-current=page]") || btn;
  if (bg(top) !== bg(tabOn) || bg(top) === bg(doc.body)) add("page bar and current tab are not one solid colour", tag);
  doc.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  if (btn.getAttribute("aria-expanded") !== "false") add("Escape does not close the menu", tag);
  if (doc.activeElement !== btn) add("focus not returned to the menu button after Escape", tag);
}
function contrastChecks(doc, win, tag) {
  doc.querySelectorAll("main *, .top *, .foot *, .topbar *, .sidebar *, .bottom-nav *").forEach(function (e) {
    if (![].some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); })) return;
    var cs = win.getComputedStyle(e); if (cs.display === "none" || cs.visibility === "hidden" || !e.getBoundingClientRect().width) return;
    var fg = parse(cs.color); if (!fg) return; var bg = bgOf(win, e);
    var f = [fg.r * fg.a + bg.r * (1 - fg.a), fg.g * fg.a + bg.g * (1 - fg.a), fg.b * fg.a + bg.b * (1 - fg.a)];
    var L1 = lum(f), L2 = lum([bg.r, bg.g, bg.b]), cr = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    var fs = parseFloat(cs.fontSize), need = (fs >= 24 || (fs >= 18.66 && parseInt(cs.fontWeight) >= 700)) ? 3 : 4.5;
    if (cr < need) add("low contrast", tag + " " + label(e) + " " + cr.toFixed(1) + " '" + e.textContent.trim().slice(0, 18) + "'");
  });
}
// The personal page ("Where do I stand?") is empty until someone types, so drive it: fill pay and household, check the answer
// grows, bad input is refused, nothing typed reaches the address or storage, then run the layout and contrast checks on the answered state.
function fire(win, el, type) { el.dispatchEvent(new win.Event(type, {bubbles: true})); }
function setField(doc, win, id, val, type) { var el = doc.getElementById(id); if (!el) { add("personal page: field missing", id); return null; } el.value = val; fire(win, el, type || "change"); return el; }
function firstOption(doc, id) { var el = doc.getElementById(id); return el && el.options.length > 1 ? el.options[1].value : ""; }
// The command palette: Ctrl+K opens it, typing filters, Enter opens the page, Escape closes it and returns focus. It is checked at every width.
async function paletteScenario(doc, win, lang, w) {
  var tag = lang + "/" + w, btn = doc.getElementById("btn-search"), search0 = win.location.search;
  if (!btn) { add("palette: search button missing", tag); return; }
  if (btn.getBoundingClientRect().height < 36) add("palette: search button under 36px tall", tag);
  btn.focus();
  doc.dispatchEvent(new win.KeyboardEvent("keydown", {key: "k", ctrlKey: true, bubbles: true})); await wait(200);
  var scrim = doc.querySelector(".pal-scrim"), inp = doc.querySelector(".pal-input");
  if (!scrim || scrim.hidden || !inp) { add("palette: Ctrl+K did not open it", tag); return; }
  if (doc.activeElement !== inp) add("palette: focus not in the search box", tag);
  layoutChecks(doc, win, "palette/" + tag);
  var opts = doc.querySelectorAll(".pal-opt").length;
  if (opts < 15) add("palette: too few options when empty", tag + " " + opts);
  inp.value = "zzzzqq"; fire(win, inp, "input"); await wait(100);
  if (!doc.querySelector(".pal-empty")) add("palette: no empty message for no match", tag);
  inp.value = lang === "ms" ? "harga" : "price"; fire(win, inp, "input"); await wait(100);
  var first = doc.querySelector(".pal-opt .pal-l");
  if (!first) { add("palette: no result for a page name", tag); return; }
  inp.dispatchEvent(new win.KeyboardEvent("keydown", {key: "Enter", bubbles: true})); await wait(400);
  if (!scrim.hidden) add("palette: still open after Enter", tag);
  if (!/\/prices$/.test(win.location.pathname)) add("palette: Enter did not open the page", tag + " " + win.location.pathname);
  if (win.location.search !== search0 || win.location.href.indexOf("zzzz") >= 0 || win.location.href.indexOf("price") !== win.location.href.indexOf("/price") + 1) add("palette: typed text reached the address", tag);
  var before = doc.activeElement;
  doc.dispatchEvent(new win.KeyboardEvent("keydown", {key: "k", ctrlKey: true, bubbles: true})); await wait(150);
  doc.querySelector(".pal").dispatchEvent(new win.KeyboardEvent("keydown", {key: "Escape", bubbles: true})); await wait(150);
  if (!doc.querySelector(".pal-scrim").hidden) add("palette: Escape did not close it", tag);
  if (doc.activeElement !== before) add("palette: focus not returned after Escape", tag + " " + (doc.activeElement && doc.activeElement.tagName) + "#" + (doc.activeElement && doc.activeElement.id));
  // A word that is only in chart titles finds the chart in either language, and Enter goes to that card.
  for (var word of ["wanita", "women"]) {
    doc.dispatchEvent(new win.KeyboardEvent("keydown", {key: "k", ctrlKey: true, bubbles: true})); await wait(300);
    inp.value = word; fire(win, inp, "input"); await wait(100);
    var hit = doc.querySelector(".pal-opt .pal-l"), name = hit && hit.textContent;
    if (!hit) { add("palette: no chart found by a word in its title", tag + " " + word); continue; }
    layoutChecks(doc, win, "palette-" + word + "/" + tag);
    inp.dispatchEvent(new win.KeyboardEvent("keydown", {key: "Enter", bubbles: true})); await wait(600);
    var card = doc.getElementById(win.location.hash.slice(1)), ch = card && card.querySelector("h2"), cr = card && card.getBoundingClientRect();
    if (!ch || ch.textContent.trim() !== name) add("palette: Enter opened another chart", tag + " '" + name + "'");
    else if (!cr.height || cr.top < 0 || cr.top > win.innerHeight / 2) add("palette: the chosen chart is not in view", tag + " " + Math.round(cr.top));
  }
  // Every state, district, parliamentary seat and state seat is found by its name, and picking one shows its own figures.
  var ask = async function (q) { if (doc.querySelector(".pal-scrim").hidden) { doc.dispatchEvent(new win.KeyboardEvent("keydown", {key: "k", ctrlKey: true, bubbles: true})); await wait(200); } inp.value = q; fire(win, inp, "input"); return [].map.call(doc.querySelectorAll(".pal-opt"), function (o) { return [o.querySelector(".pal-l"), o.querySelector(".pal-k")].map(function (x) { return x ? x.textContent : ""; }).join("|"); }); };
  var inView = function (el) { var r = el && el.getBoundingClientRect(); return r && r.height && r.top >= 0 && r.bottom <= win.innerHeight; };
  if (w === CFG.widths[0]) {
    var short = function (s) { return s.replace("W.P. ", ""); }, lost = [];
    for (var s of win.LM.rows("an_state_latest")) if (!(await ask(short(s.state))).includes(short(s.state) + "|" + win.LM.t("State", "Negeri"))) lost.push(s.state);
    for (var d of win.LM.rows("an_household_district")) if (!(await ask(d.district + " " + short(d.state))).includes(d.district + "|" + short(d.state)) || !(await ask(d.district)).includes(d.district + "|" + short(d.state))) lost.push(d.district);
    for (var sets of [["an_con_parlimen", win.LM.t("Parliament, ", "Parlimen, ")], ["an_con_dun", "DUN, "]]) for (var c of win.LM.rows(sets[0])) if (!(await ask(c.area.replace(/^[PN]\.\d+\s*/, ""))).includes(c.area + "|" + sets[1] + short(c.state))) lost.push(c.area);
    if (lost.length) add("palette: places not found", tag + " " + lost.slice(0, 5));
  }
  for (var place of [["penang", "Pulau Pinang"], ["kota bharu", "Kota Bharu"], ["p108", "Shah Alam"], ["buloh kasap", "N.01 Buloh Kasap"]]) {
    win.location.hash = "#/overview"; await wait(CFG.settle); // so that the layout check sees the box, not the last answer behind it
    await ask(place[0]); layoutChecks(doc, win, "palette-" + place[0] + "/" + tag);
    inp.dispatchEvent(new win.KeyboardEvent("keydown", {key: "Enter", bubbles: true})); await wait(600);
    var got = /penang|kasap/.test(place[0]) ? doc.querySelector("tr.found th") : doc.querySelector(".finder-out thead th:nth-child(2)");
    if (!got || got.textContent !== place[1]) add("palette: picking a place did not show its figures", tag + " " + place[0]);
    else if (!inView(got)) add("palette: the chosen place is not in view", tag + " " + place[0]);
    if (/penang|bharu|p108|shah|kasap/i.test(win.location.href)) add("palette: the chosen place reached the address", tag);
  }
  win.location.hash = "#/overview"; await wait(CFG.settle);
}
async function meScenario(doc, win, lang, w) {
  var tag = lang + "/" + w, hash0 = win.location.hash, search0 = win.location.search;
  var pay = doc.querySelector('input[name="me-mode"][value="pay"]'), house = doc.querySelector('input[name="me-mode"][value="house"]');
  if (!pay || !house) { add("personal page: mode choice missing", tag); return; }
  pay.click();
  if (!doc.querySelector(".me-out .example")) add("personal page: empty form shows no example", tag);
  doc.querySelectorAll(".me-form details").forEach(function (d) { d.open = true; });
  setField(doc, win, "me-pay", "3000", "input"); await wait(500);
  ["me-state", "me-age", "me-job", "me-cert", "me-industry"].forEach(function (id) { setField(doc, win, id, firstOption(doc, id)); }); await wait(300);
  if (doc.getElementById("me-sector").disabled) add("personal page: the sector list stays closed after an age is chosen", tag);
  setField(doc, win, "me-sector", firstOption(doc, "me-sector")); setField(doc, win, "me-then-pay", "2500", "input"); setField(doc, win, "me-then-year", "2019"); await wait(400);
  var goal = doc.querySelector(".me-out .goal select");
  if (!goal) add("personal page: no pay target choice", tag);
  else { goal.value = "90"; goal.dispatchEvent(new win.Event("change", {bubbles: true})); doc.querySelectorAll(".me-out .goal").forEach(function (g) { if (g.querySelector("select").value !== "90" || !/RM/.test(g.querySelector("strong").textContent)) add("personal page: pay target does not update everywhere", tag); }); }
  var cards = doc.querySelectorAll(".me-out section.card").length;
  if (cards < 5) add("personal page: pay answer has too few cards", tag + " " + cards);
  if (!doc.querySelector(".me-out svg .marker")) add("personal page: no position marker", tag);
  if (doc.querySelectorAll(".me-out .glance button.gl-row").length < 12) add("personal page: the at-a-glance slide is missing comparisons", tag);
  // The share panel: at most three comparisons on the picture, and the grocery basket (which would give the pay away) is never offered.
  var toShare = doc.querySelector(".me-out .gl-acts button");
  if (!toShare) add("personal page: no way to share from the result", tag);
  else {
    toShare.click(); await wait(500);
    var picks = [].slice.call(doc.querySelectorAll(".pick input")), on = picks.filter(function (b) { return b.checked; });
    if (on.length !== 3 || picks.some(function (b) { return !b.checked && !b.disabled; })) add("personal page: the picture takes more than three comparisons", tag);
    if (/KPDN|grocer|runcit/i.test(doc.querySelector(".pick").textContent)) add("personal page: the grocery basket is offered for the picture", tag);
    var img = doc.querySelector(".share-img"), before = img.src;
    if (!/^data:image/.test(before) || /3,?000/.test(img.alt)) add("personal page: share picture missing or it carries the pay", tag);
    [].slice.call(doc.querySelectorAll(".share-go button")).forEach(function (b) {
      var words = doc.createRange(); words.selectNodeContents(b); var wr = words.getBoundingClientRect(), br = b.getBoundingClientRect();
      if (wr.left < br.left + 4 || wr.right > br.right - 4) add("personal page: the words of a share button spill out of it", tag + " " + b.textContent); });
    var pdf = doc.querySelector("button.share-pdf"), realPrint = win.print, asked = 0;
    if (!pdf) add("personal page: no way to save the result as a PDF beside the picture", tag);
    else { win.print = function () { asked++; }; pdf.click(); win.print = realPrint; if (asked !== 1) add("personal page: the PDF button does not open the print window", tag); }
    on[0].click(); await wait(300);
    if (img.src === before || picks.some(function (b) { return b.disabled; })) add("personal page: the picture does not follow the choice", tag);
    layoutChecks(doc, win, "me-share/" + tag);
    if (w === CFG.contrastWidth) contrastChecks(doc, win, "me-share/" + lang + "/light");
    for (var bi = 0; bi < 20 && !doc.querySelector(".story-nav button").disabled; bi++) doc.querySelector(".story-nav button").click();
    await wait(200);
  }
  // Paper leaves out a full chart marked "twin": it must hold exactly the two values already drawn large, and no such repeat may go unmarked.
  [].slice.call(doc.querySelectorAll(".me-out .k-vs")).forEach(function (s) {
    var nums = function (root) { return [].slice.call(root.querySelectorAll("details.alt tbody td")).map(function (c) { return c.textContent.replace(/[^0-9.]/g, ""); }).filter(Boolean).sort().join("|"); };
    var fold = s.querySelector(".sl-more > details"), big = nums(s.querySelector(".sl-vis")), small = fold ? nums(fold) : "";
    if (!big || (fold && !small)) add("personal page: a comparison has no table to check", tag + " " + s.querySelector("h2").textContent);
    else if (fold && fold.classList.contains("twin") !== (big === small)) add("personal page: a repeated chart is printed, or a chart with more in it is left off paper", tag + " " + s.querySelector("h2").textContent + " " + big + " / " + small);
  });
  layoutChecks(doc, win, "me-pay-filled/" + tag);
  if (w === CFG.contrastWidth) contrastChecks(doc, win, "me-pay-filled/" + lang + "/light");
  setField(doc, win, "me-pay", "abc", "input"); await wait(500);
  if (!doc.querySelector(".me-out .err")) add("personal page: unreadable input shows no message", tag);
  setField(doc, win, "me-pay", "-5", "input"); await wait(500);
  if (!doc.querySelector(".me-out .err")) add("personal page: a negative amount is accepted", tag);
  house.click();
  setField(doc, win, "me-hh", "8000", "input"); await wait(500);
  setField(doc, win, "me-hh-state", firstOption(doc, "me-hh-state")); await wait(150);
  setField(doc, win, "me-hh-district", firstOption(doc, "me-hh-district")); await wait(300);
  cards = doc.querySelectorAll(".me-out section.card").length;
  if (cards < 5) add("personal page: household answer has too few cards", tag + " " + cards);
  layoutChecks(doc, win, "me-house-filled/" + tag);
  if (w === CFG.contrastWidth) contrastChecks(doc, win, "me-house-filled/" + lang + "/light");
  pay.click();
  setField(doc, win, "me-pay", "0", "input"); await wait(350);
  if (!doc.querySelector(".me-out .linkish")) add("personal page: zero pay has no way to the job-search comparison", tag);
  setField(doc, win, "me-pay", "", "input"); await wait(350);
  if (!doc.querySelector(".me-out .linkish")) add("personal page: empty pay has no way to the job-search comparison", tag);
  doc.querySelector('input[name="me-mode"][value="self"]').click();
  setField(doc, win, "me-sf-group", firstOption(doc, "me-sf-group")); await wait(300);
  cards = doc.querySelectorAll(".me-out section.card").length;
  if (cards < 3) add("personal page: self-employed answer has too few cards", tag + " " + cards);
  layoutChecks(doc, win, "me-self-filled/" + tag);
  if (w === CFG.contrastWidth) contrastChecks(doc, win, "me-self-filled/" + lang + "/light");
  var seek = doc.querySelector('input[name="me-mode"][value="seek"]'), grad = doc.querySelector('input[name="me-mode"][value="grad"]');
  if (!seek || !grad) { add("personal page: mode choice missing", tag); return; }
  seek.click();
  setField(doc, win, "me-sk-time", firstOption(doc, "me-sk-time")); doc.getElementById("me-sk-young").click();
  // Every state opens a list of districts, or says there is none; an empty list that can be opened looks broken.
  [].slice.call(doc.getElementById("me-sk-state").options, 1).forEach(function (o) {
    setField(doc, win, "me-sk-state", o.value); var d = doc.getElementById("me-sk-district");
    if (d.options.length < 2 && !d.disabled) add("personal page: empty district list can be opened", tag + " " + o.value);
  });
  var cert = [].map.call(doc.querySelectorAll("#me-cert option"), function (o) { return o.textContent; }).join();
  if (/schooling|persekolahan/.test(cert)) add("personal page: a certificate is named as schooling", tag);
  setField(doc, win, "me-sk-state", firstOption(doc, "me-sk-state")); await wait(150);
  setField(doc, win, "me-sk-district", firstOption(doc, "me-sk-district")); await wait(300);
  cards = doc.querySelectorAll(".me-out section.card").length; doc.getElementById("me-sk-young").click();
  if (cards < 5) add("personal page: job-search answer has too few cards", tag + " " + cards);
  layoutChecks(doc, win, "me-seek-filled/" + tag);
  if (w === CFG.contrastWidth) contrastChecks(doc, win, "me-seek-filled/" + lang + "/light");
  grad.click();
  setField(doc, win, "me-gr-cert", "degree"); setField(doc, win, "me-gr-age", firstOption(doc, "me-gr-age")); setField(doc, win, "me-gr-state", firstOption(doc, "me-gr-state")); await wait(300);
  cards = doc.querySelectorAll(".me-out section.card").length;
  if (cards < 5) add("personal page: graduate answer has too few cards", tag + " " + cards);
  layoutChecks(doc, win, "me-grad-filled/" + tag);
  if (w === CFG.contrastWidth) contrastChecks(doc, win, "me-grad-filled/" + lang + "/light");
  var stored = ""; try { stored = JSON.stringify(win.localStorage); } catch (e) { /* storage blocked */ }
  if (win.location.hash !== hash0 || win.location.search !== search0 || /3000|2500|8000/.test(win.location.hash + stored)) add("personal page: input reached the address or storage", tag);
  setField(doc, win, "me-hh", "", "input"); setField(doc, win, "me-hh-state", "");
  ["me-sf-group", "me-sk-time", "me-sk-state", "me-gr-cert", "me-gr-age", "me-gr-state"].forEach(function (id) { setField(doc, win, id, ""); });
  pay.click(); setField(doc, win, "me-pay", "", "input");
  setField(doc, win, "me-then-pay", "", "input");
  ["me-state", "me-age", "me-job", "me-cert", "me-industry", "me-sector", "me-then-year"].forEach(function (id) { setField(doc, win, id, ""); }); await wait(400);
  if (!doc.getElementById("me-sector").disabled) add("personal page: a sector can be chosen without an age, which changes nothing", tag);
}
// The page files carry the main figures as plain text for search engines. The heading must be the one the app draws,
// and every number in that text must also appear on the drawn page.
async function plainText(doc, view, lang) {
  var file = "/" + CFG.site + "/" + (lang === "ms" ? "ms/" : "") + (view === "overview" ? "index" : view) + ".html", tag = view + "/" + lang;
  var page = new DOMParser().parseFromString(await (await fetch(file)).text(), "text/html"), h1 = page.querySelector("main h1"), shown = doc.querySelector("main h1");
  var flat = function (e) { return e.textContent.replace(/\s+/g, " "); }; // the app joins RM to its amount with a no-break space
  if (!h1 || !shown || flat(h1) !== flat(shown)) { add("plain text heading differs from the page", tag + " '" + (h1 && h1.textContent) + "' vs '" + (shown && shown.textContent) + "'"); return; }
  if (page.title !== doc.title) add("title in the file differs from the app", tag);
  var facts = [].map.call(page.querySelectorAll("main .facts li"), function (e) { return e.textContent; }), all = " " + doc.querySelector("main").textContent.replace(/\s+/g, " ") + " ";
  if (!facts.length) add("plain text has no facts", tag);
  // Every question and answer in the file must be the one on a drawn card, and no card with an answer may be missing from the file.
  var qa = function (d, sel, q, a) { return [].map.call(d.querySelectorAll(sel), function (c) { var x = q(c), y = a(c); return x && y ? flat(x).trim() + " | " + flat(y).trim() : ""; }).filter(Boolean); };
  var told = qa(page, "main .asked h2", function (e) { return e; }, function (e) { return e.nextElementSibling; });
  var drawn = qa(doc, "main section.card, main .hero-chart", function (c) { return c.querySelector("h2"); }, function (c) { return c.querySelector(":scope > .lead"); });
  if (told.join("\n") !== drawn.join("\n")) add("question or answer in the file differs from the card", tag + " file " + told.length + ", page " + drawn.length + ": " + (told.filter(function (x) { return drawn.indexOf(x) < 0; })[0] || ""));
  if (lang === "ms") { // DOSM has a Malay name for every industry and price category, so no English one should be drawn
    var LM = doc.defaultView.LM, english = {};
    LM.rows("an_industry_names").concat(LM.rows("an_coicop_inflation")).forEach(function (r) { if (r.name !== r.name_ms) english[r.name] = 1; });
    [].forEach.call(doc.querySelectorAll("main *"), function (e) { if (!e.children.length && english[e.textContent.trim()]) add("English category name on a Malay page", tag + " " + e.textContent.trim()); });
  }
  facts.join(" ").match(/\d[\d,.]*\d|\d/g)?.forEach(function (x) { if (all.indexOf(x) < 0) add("plain text number not on the page", tag + " " + x); });
}
async function run() {
  for (var wi = 0; wi < CFG.widths.length; wi++) {
    var w = CFG.widths[wi]; await load(w); await wait(500);
    var win = document.getElementById("f").contentWindow, doc = win.document;
    // Text is measured below, so the site's own font must be in place first, not the stand-in.
    await doc.fonts.ready; if (!Array.from(doc.fonts).some(function (x) { return x.status === "loaded" && doc.defaultView.getComputedStyle(doc.body).fontFamily.replace(/["']/g, "").split(",")[0] === x.family.replace(/["']/g, ""); })) add("the site's own font did not load", "width " + w);
    for (var li = 0; li < CFG.langs.length; li++) {
      var lang = CFG.langs[li]; var lb = CFG.langSel ? doc.querySelector(CFG.langSel.replace("{lang}", lang)) : null; if (lb && doc.documentElement.lang !== lang) lb.click(); await wait(700);
      menuChecks(doc, win, "menu/" + lang + "/" + w);
      for (var vi = 0; vi < VIEWS.length; vi++) {
        win.location.hash = "#/" + VIEWS[vi]; await wait(CFG.settle); res.n++;
        if (!wi) await plainText(doc, VIEWS[vi], lang);
        await win.LM.loadMethods(); doc.querySelectorAll("main details.how").forEach(function (d) { d.open = true; }); await wait(60);
        if (!wi && !/^(me|about|research)$/.test(VIEWS[vi])) methodChecks(doc, win, VIEWS[vi], lang);
        if (!wi) foldChecks(doc, win, VIEWS[vi] + "/" + lang); filterChecks(doc, win, VIEWS[vi] + "/" + lang);
        layoutChecks(doc, win, VIEWS[vi] + "/" + lang + "/" + w);
        if (!wi && VIEWS[vi] !== "me" && VIEWS[vi] !== "research") wordingChecks(doc, VIEWS[vi] + "/" + lang);
        if (w === CFG.contrastWidth) { contrastChecks(doc, win, VIEWS[vi] + "/" + lang + "/light"); }
        if (VIEWS[vi] === "me") await meScenario(doc, win, lang, w);
        if (VIEWS[vi] === "overview") await paletteScenario(doc, win, lang, w);
      }
    }
    if (w === CFG.contrastWidth) {
      var tb = CFG.themeSel ? doc.querySelector(CFG.themeSel) : null; if (tb && getComputedStyle(tb).display !== "none") { tb.click(); await wait(900);
        for (var vj = 0; vj < VIEWS.length; vj++) { win.location.hash = "#/" + VIEWS[vj]; await wait(CFG.settle); contrastChecks(doc, win, VIEWS[vj] + "/en/dark"); }
        tb.click(); }
    }
  }
  document.getElementById("out").textContent = "AUDIT_" + "JSON" + JSON.stringify(res) + "AUDIT_" + "END";
}
run().catch(function (e) { document.getElementById("out").textContent = "AUDIT_" + "JSON" + JSON.stringify({ crash: String(e) }) + "AUDIT_" + "END"; });
</script>"""


def find_browser() -> str | None:
    for c in (r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
              r"C:\Program Files\Google\Chrome\Application\chrome.exe", "msedge", "chromium", "google-chrome", "chrome"):
        if Path(c).exists() or shutil.which(c):
            return c
    return None


def run_browser(quick: bool) -> None:
    exe = find_browser()
    if not exe:
        area("browser audit", [], ["no Edge/Chrome found, skipped"])
        return
    cfg = {"widths": CONFIG["widths"][:2] if quick else CONFIG["widths"], "contrastWidth": CONFIG["contrast_width"], "settle": 450,
           "views": CONFIG["views"], "langs": CONFIG["langs"], "langSel": CONFIG["lang_selector"], "themeSel": CONFIG["theme_button"], "menuSel": CONFIG["menu_button"], "navSel": CONFIG["menu_nav"], "maxHeaderPct": CONFIG["max_header_pct"],
           "site": CONFIG["site_dir"], "entry": CONFIG["entry"]}
    page = HARNESS.replace("__CFG__", json.dumps(cfg)).encode("utf-8")

    class H(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k):
            super().__init__(*a, directory=str(ROOT), **k)

        def do_GET(self):
            if self.path.startswith("/__audit.html"):
                self.send_response(200)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Content-Length", str(len(page)))
                self.end_headers()
                self.wfile.write(page)
            elif self.path.startswith("/" + CONFIG["site_dir"] + "/") or self.path.startswith("/favicon"):
                super().do_GET()
            else:
                self.send_error(404)

        def log_message(self, *a):
            pass

    class Server(socketserver.ThreadingTCPServer):
        request_queue_size = 128  # with the default of 5 a page can lose its script or stylesheet and fail every check

    with Server(("127.0.0.1", 0), H) as srv:
        port = srv.server_address[1]
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        prof = tempfile.mkdtemp(prefix="report-audit-")
        try:
            # CI runners restrict the user namespaces Chrome's sandbox needs; the page under test is our own local file.
            extra = ["--no-sandbox"] if os.environ.get("CI") else []
            r = subprocess.run([exe, *extra, "--headless=new", "--disable-gpu", "--no-first-run", f"--user-data-dir={prof}", "--disable-extensions",
                                "--virtual-time-budget=300000", "--dump-dom", f"http://127.0.0.1:{port}/__audit.html"],
                               capture_output=True, text=True, timeout=420)
        except subprocess.TimeoutExpired:
            area("browser audit", ["timed out"])
            return
        finally:
            srv.shutdown()
            shutil.rmtree(prof, ignore_errors=True)
    m = re.search(r"AUDIT_JSON(.*?)AUDIT_END", r.stdout, re.S)
    if not m:
        area("browser audit", ["no result from the browser (page did not finish)"])
        return
    data = json.loads(m.group(1).replace("&quot;", '"').replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">"))
    if "crash" in data:
        area("browser audit", ["harness crashed: " + data["crash"][:100]])
        return
    groups: dict[str, list[str]] = {}
    for key in data["fail"]:
        kind, msg = key.split("|", 1)
        groups.setdefault(kind, []).append(msg)
    contrast = groups.pop("low contrast", [])
    other = [f"{k} x{len(v)}: {v[0]}" for k, v in sorted(groups.items())]
    area("layout and charts", other, note=f"{data['n']} renders, widths {cfg['widths']}")
    area("contrast (both themes)", [f"{len(contrast)} text items below WCAG AA, e.g. {contrast[0]}"] if contrast else [])
    errs = sorted(set(e for e in data["errors"] if "Transition" not in e and "fetching the script" not in e))
    area("script errors", errs[:3])


def run_print(quick: bool) -> None:
    """Print every page to PDF in both languages and inspect the PDF (needs PyMuPDF; skipped when it is missing)."""
    try:
        import pymupdf
    except ImportError:
        try:
            import fitz as pymupdf  # older name of the same package
        except ImportError:
            area("print to PDF", [], ["PyMuPDF not installed, print check skipped"])
            return
    exe = find_browser()
    if not exe:
        area("print to PDF", [], ["no Edge/Chrome found, skipped"])
        return
    views = CONFIG["views"][:2] if quick else CONFIG["views"]
    bad: list[str] = []

    class H(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k):
            super().__init__(*a, directory=str(ROOT), **k)

        def log_message(self, *a):
            pass

    class Server(socketserver.ThreadingTCPServer):
        request_queue_size = 128  # several browsers connect at once; the default of 5 turns some away and prints an empty page

    def to_pdf(job: tuple[str, str]) -> tuple[bytes | None, str]:
        lang, v = job
        tmp = tempfile.mkdtemp(prefix="report-print-")
        pdf = Path(tmp) / "p.pdf"
        extra = ["--no-sandbox"] if os.environ.get("CI") else []
        # Malay pages are opened at their own address; the browser's language does not change the page.
        entry = ("ms/" if lang == "ms" else "") + CONFIG["entry"]
        try:
            subprocess.run([exe, *extra, "--headless=new", "--disable-gpu", "--no-first-run", f"--user-data-dir={tmp}/prof",
                            "--no-pdf-header-footer", "--virtual-time-budget=8000", f"--print-to-pdf={pdf}",
                            f"http://127.0.0.1:{port}/{CONFIG['site_dir']}/{entry}#/{v}"], capture_output=True, timeout=90)
            return (pdf.read_bytes(), "") if pdf.exists() else (None, "no PDF produced")
        except subprocess.TimeoutExpired:
            return None, "print timed out"
        finally:
            shutil.rmtree(tmp, ignore_errors=True)

    n = 0
    with Server(("127.0.0.1", 0), H) as srv:
        port = srv.server_address[1]
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        try:
            jobs = [(lang, v) for lang in ("en", "ms") for v in views]
            with ThreadPoolExecutor(3) as pool:
                printed = list(pool.map(to_pdf, jobs))
        finally:
            srv.shutdown()
    for (lang, v), (raw, problem) in zip(jobs, printed):
        if raw is None:
            bad.append(f"{v}/{lang}: {problem}")
            continue
        doc = pymupdf.open(stream=raw, filetype="pdf")
        n += 1
        want = "bukan produk rasmi" if lang == "ms" else "not an official"
        if want not in " ".join(doc[0].get_text().split()):
            bad.append(f"{v}/{lang}: printed in the wrong language")
        w, h_ = doc[0].rect.width, doc[0].rect.height
        if not 590 < w < 600:
            bad.append(f"{v}/{lang}: page is not A4 ({round(w)}pt wide)")
        for i, page in enumerate(doc):
            words = page.get_text("words")
            text = " ".join(page.get_text().split())
            body = [x for x in words if x[3] < h_ - 55]  # without the footer, which is on every sheet
            if len(body) < 12:
                bad.append(f"{v}/{lang}: page {i + 1} is nearly empty ({len(body)} words above the footer)")
            hits = [f"{a[4]} / {b[4]}" for k, a in enumerate(body) for b in body[k + 1:]
                    if a[4] != b[4] and min(a[2], b[2]) - max(a[0], b[0]) > 1.5 and min(a[3], b[3]) - max(a[1], b[1]) > 0.35 * min(a[3] - a[1], b[3] - b[1])]
            if hits:
                bad.append(f"{v}/{lang}: page {i + 1} has {len(hits)} pairs of words printed over each other ({hits[0]})")
            if any(x[2] > w - 33 or x[0] < 33 for x in body):
                bad.append(f"{v}/{lang}: page {i + 1} has words past the edge of the sheet's text area")
            sizes = [z["size"] for b in page.get_text("dict")["blocks"] for ln in b.get("lines", []) for z in ln["spans"] if z["text"].strip() and z["bbox"][3] < h_ - 55]
            if sizes and (min(sizes) < 5 or max(sizes) > 32):
                bad.append(f"{v}/{lang}: page {i + 1} has letters of {min(sizes):.1f} to {max(sizes):.1f}pt")
            if "DOSM" not in text or ("not an official" not in text and "bukan produk rasmi" not in text):
                bad.append(f"{v}/{lang}: page {i + 1} has no identifying footer")
            if f"/ {len(doc)}" not in text.replace("\u00a0", " "):
                bad.append(f"{v}/{lang}: page {i + 1} has no page number")
            if any(x[2] > w - 8 or x[0] < 8 or x[3] > h_ - 8 for x in words):
                bad.append(f"{v}/{lang}: page {i + 1} has text outside the margins")
        if v == "districts" and lang == "en":
            # The 162-row table must repeat its heading row on every page it spans.
            with_head = [i for i, p in enumerate(doc) if any(x[4] == "District" and x[1] < 70 for x in p.get_text("words"))]
            if len(with_head) < 3:
                bad.append(f"districts/en: table heading row not repeated across pages (found on {len(with_head)})")
    area("print to PDF", bad[:6] + ([f"... {len(bad) - 6} more"] if len(bad) > 6 else []), note=f"{n} PDFs, A4")


def check_table_notes() -> None:
    """Every table offered for download needs one plain line in tables.js, and every line needs a table."""
    noted = set(re.findall(r'^    (\w+): \["', read(SITE / "tables.js"), re.M))
    have = {p.stem for p in (ROOT / "data" / "derived").glob("*.csv")} | {r["name"] for r in csv.DictReader((ROOT / "data" / "sources.csv").open(encoding="utf-8"))}
    area("table descriptions", [f"no description in tables.js: {x}" for x in sorted(have - noted)] + [f"tables.js describes a table that does not exist: {x}" for x in sorted(noted - have)], note=f"{len(have)} tables")


def check_methods() -> None:
    """methods.js explains every chart: both languages, no figures typed in, and only tables, functions and methods that exist. The browser part matches it to the drawn cards."""
    src, code = read(SITE / "methods.js"), read(ROOT / "analysis/analyses.py")
    head, tail = src.split("LM.CHARTS = {")
    data = json.loads(re.search(r"\{.*\}", read(SITE / "data.js"), re.S).group(0))
    names = re.findall(r"^    (\w+): \{ n: \[", head, re.M)
    bad = []
    for name, body in zip(names, re.split(r"^    \w+: \{ n: ", head, flags=re.M)[1:]):
        body = "n: " + body
        for part in ("n", "how", "why", "but"):
            if not re.search(rf'(?:^|\s){part}: \["(?:[^"\\]|\\.)+", "(?:[^"\\]|\\.)+"\]', body):
                bad.append(f"{name}: '{part}' is missing or lacks a language")
        bad += [f"{name}: function {f} is not in analyses.py" for f in re.findall(r'fn: "(\w+)"', body) if f"def {f}(" not in code]
        words = " ".join(re.findall(r'"(?:[^"\\]|\\.)*"', re.sub(r"`[^`]*`", "", body)))
        bad += [f"{name}: typed-in figure {x}" for x in re.findall(r"\d+(?:\.\d+)?", re.sub(r"\bp\d+_\w+", "", words)) if x not in {"0", "1", "2", "10", "15", "24", "64", "65", "95", "100", "2019", "2020"}]
    entries = [json.loads(x) for x in re.findall(r'^      (\[".*\]),$', tail, re.M)]
    bad += [f"{e[0]}: needs an English title, a Malay title, methods and two lists of tables" for e in entries if len(e) != 5 or not e[1]]
    for title, _, ids, sources, tables in (e for e in entries if len(e) == 5):
        bad += [f"{title}: no method {x}" for x in ids.split() if x not in names] + ([] if ids else [f"{title}: no method"])
        bad += [f"{title}: no source table {x}" for x in sources.split() if x not in data["meta"]] + [f"{title}: no calculated table {x}" for x in tables.split() if x not in data["derived"]]
    bad += [f"method {x} is used by no chart" for x in names if x != "position" and not any(x in e[2].split() for e in entries if len(e) == 5)]
    area("how each chart was worked out", bad[:8], note=f"{len(names)} methods, {len(entries)} charts and tables")


def check_pages() -> None:
    """The per-page HTML files, sitemap and robots.txt must be what make_pages.py writes from today's index.html."""
    import importlib.util  # by path: CI runs "python -I", which leaves this folder off the import path
    spec = importlib.util.spec_from_file_location("make_pages", Path(__file__).with_name("make_pages.py"))
    make_pages = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(make_pages)
    stale = [p.name for p, text in make_pages.build().items() if not p.exists() or p.read_text(encoding="utf-8") != text]
    routes = set(re.findall(r'\{ id: "(\w+)", g: "', read(SITE / "views.js")))
    fails = ["out of date, run python analysis/make_pages.py: " + ", ".join(stale[:4])] if stale else []
    if routes != {"overview", *make_pages.PAGES}:
        fails.append("page list differs from views.js: " + ", ".join(sorted(routes ^ {"overview", *make_pages.PAGES})))
    # Search engines cut long titles and drop pages that share one.
    names = make_pages.routes()
    for i in (0, 1):
        titles = [r["title"][i] for r in names.values()]
        fails += [f"title over 60 characters: {t}" for t in titles if len(t) > 60]
        fails += [f"two pages share the title: {t}" for t in sorted({t for t in titles if titles.count(t) > 1})]
    # A missing preview picture is silent: the link is simply shared without one.
    for name in sorted({m for p, text in make_pages.build().items() if p.suffix == ".html" for m in re.findall(r'og:image" content="[^"]*/([^"/]+)"', text)}):
        if not (SITE / name).exists():
            fails.append(f"preview picture {name} is missing")
    area("page files and sitemap", fails)
    fixes = json.loads(read(ROOT / "analysis/corrections.json"))
    bad = [f"{c.get('date')} {c.get('page')}: page unknown, or a language is missing" for c in fixes if c.get("page") not in routes or not all(len(c.get(k, [])) == 2 and all(c[k]) for k in ("was", "now"))]
    if [c["date"] for c in fixes] != sorted((c["date"] for c in fixes), reverse=True):
        bad.append("not newest first")
    area("corrections list", bad, note=f"{len(fixes)} entries")


def main() -> int:
    static_only, quick = "--static" in sys.argv, "--quick" in sys.argv
    for fn in (check_rebuild, check_data_checks, check_data_references, check_typed_numbers, check_freshness, check_hardcoded_numbers, check_unsafe_patterns, check_versions, check_citation, check_series_colours, check_table_notes, check_methods, check_pages, check_i18n, check_titles, check_privacy, check_deploy_config):
        try:
            fn()
        except Exception as e:  # a broken check must not hide as a pass
            area(fn.__name__, [f"check crashed: {e}"])
    if not static_only:
        # Independent of each other, so they run side by side.
        with ThreadPoolExecutor(2) as pool:
            for done in [pool.submit(run_browser, quick), pool.submit(run_print, quick)]:
                done.result()
    print("\n".join(LINES))
    for w in WARNS:
        print("  warn:", w)
    for f in FAILS[:25]:
        print("  FAIL:", f)
    print(f"\n{'CLEAN' if not FAILS else str(len(FAILS)) + ' FAILURE(S)'} ({len(WARNS)} warning(s))")
    return 1 if FAILS else 0


if __name__ == "__main__":
    sys.exit(main())
