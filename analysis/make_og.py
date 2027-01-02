"""Draws site/og.png and site/og-ms.png, the pictures shown when a link to the site is shared (English and Malay pages).

Same look as the picture a visitor can share from "Where do I stand?" (mePoster in site/views.js). It carries no figures,
so it never goes out of date. Needs Edge or Chrome, which draw it with the site's own font. Run only when the words or the look change.
"""
import base64
import importlib.util
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent / "site"
TEXT = {
    "og.png": ("Malaysia labour market", "Where do<br>you stand?", "Compare your pay or household income with other Malaysians", "Open data from DOSM. Independent, not official."),
    "og-ms.png": ("Pasaran buruh Malaysia", "Di mana<br>kedudukan anda?", "Bandingkan gaji atau pendapatan isi rumah anda dengan rakyat Malaysia lain", "Data terbuka DOSM. Laman bebas, bukan laman rasmi."),
}
PAGE = """<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: HG; src: url(data:font/woff2;base64,%(font)s); font-weight: 100 900; }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; overflow: hidden; font-family: HG; color: #f7f8fc; background: linear-gradient(#1a2540, #10172a 55%%, #0b101d); }
main { position: absolute; left: 76px; top: 0; height: 630px; width: 720px; display: flex; flex-direction: column; justify-content: center; }
.k { font-size: 25px; font-weight: 600; letter-spacing: .16em; text-transform: uppercase; color: #a9b1c6; }
h1 { font-size: 88px; line-height: 1.04; font-weight: 650; letter-spacing: -.02em; margin: 22px 0 26px; }
p { font-size: 33px; line-height: 1.3; max-width: 640px; color: #d5daea; }
.u { font-size: 31px; font-weight: 650; color: #c8f169; margin-top: 40px; } .s { font-size: 21px; color: #a9b1c6; margin-top: 8px; }
svg { position: absolute; right: 76px; top: 155px; }
</style><main><div class="k">%(kicker)s</div><h1>%(title)s</h1><p>%(lede)s</p><div class="u">labourmarket.brodynhq.com</div><div class="s">%(source)s</div></main>
<svg width="320" height="320" viewBox="0 0 320 320"><circle cx="160" cy="160" r="144" fill="none" stroke="#ffffff22" stroke-width="24"/>
<circle cx="160" cy="160" r="144" fill="none" stroke="#c8f169" stroke-width="24" stroke-linecap="round" pathLength="100" stroke-dasharray="62 100" transform="rotate(-90 160 160)"/>
<text x="160" y="212" text-anchor="middle" font-family="HG" font-size="150" font-weight="650" fill="#f7f8fc">?</text></svg>"""


def draw(name: str, browser: str) -> None:
    kicker, title, lede, source = TEXT[name]
    font = base64.b64encode(next((SITE / "fonts").glob("hanken-grotesk-*.woff2")).read_bytes()).decode()
    tmp = Path(tempfile.mkdtemp(prefix="og-"))
    try:
        (tmp / "p.html").write_text(PAGE % {"font": font, "kicker": kicker, "title": title, "lede": lede, "source": source}, encoding="utf-8")
        subprocess.run([browser, *(["--no-sandbox"] if os.environ.get("CI") else []), "--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars", "--force-device-scale-factor=1",
                        f"--user-data-dir={tmp / 'profile'}", "--window-size=1200,630", "--virtual-time-budget=2000", f"--screenshot={tmp / 'p.png'}", (tmp / "p.html").as_uri()],
                       capture_output=True, timeout=60, check=True)
        shutil.copyfile(tmp / "p.png", SITE / name)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    spec = importlib.util.spec_from_file_location("make_pages", Path(__file__).with_name("make_pages.py"))
    pages = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(pages)
    for name in TEXT:
        draw(name, pages.find_browser())
        print("wrote", SITE / name)
