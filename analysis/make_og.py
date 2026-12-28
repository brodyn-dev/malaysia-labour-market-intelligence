"""Draws site/og.png and site/og-ms.png, the pictures shown when a link to the site is shared (English and Malay pages).

Run by hand after a design change (needs Pillow and an Arial Bold font); the build does not call it.
They carry no figures on purpose, so they never go out of date.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

SITE = Path(__file__).resolve().parent.parent / "site"
INK, LIME, WHITE, GREY = "#14182b", "#c8f169", "#ffffff", "#c9cede"
TEXT = {
    "og.png": ("MALAYSIA LABOUR MARKET", "Where do you stand?", "Jobs, pay and prices in official numbers",
               ("My pay", "My household", "Job search", "Prices"), "Open data from DOSM. Independent, not official."),
    "og-ms.png": ("PASARAN BURUH MALAYSIA", "Di mana kedudukan anda?", "Pekerjaan, gaji dan harga dalam angka rasmi",
                  ("Gaji saya", "Isi rumah saya", "Cari kerja", "Harga"), "Data terbuka DOSM. Analisis bebas, bukan rasmi."),
}


def font(size, bold=True):
    return ImageFont.truetype("arialbd.ttf" if bold else "arial.ttf", size)


def fit(text, size, width):
    """The largest bold font up to `size` that keeps the text within `width`."""
    while font(size).getlength(text) > width:
        size -= 1
    return font(size)


for name, (site, question, topics, tiles, source) in TEXT.items():
    im = Image.new("RGB", (1200, 630), INK)
    d = ImageDraw.Draw(im)
    for x, y, r, fill in ((1130, 60, 210, "#ff5d8f"), (1200, 260, 120, "#7b5cff")):
        d.ellipse((x - r, y - r, x + r, y + r), fill=fill)
    d.text((70, 70), site, font=font(32), fill=LIME)
    big = fit(question, 86, 880)  # stops before the circles
    d.text((70, 150 + (86 - big.size) // 2), question, font=big, fill=WHITE)
    d.text((70, 270), topics, font=font(38, False), fill=GREY)
    for i, (label, fill) in enumerate(zip(tiles, (LIME, "#ff8a65", "#b8a4ff", "#7fd4ff"))):
        x = 70 + i * 270
        d.rounded_rectangle((x, 370, x + 250, 480), 30, fill=fill)
        d.text((x + 125, 425), label, font=fit(label, 32, 222), fill=INK, anchor="mm")
    d.text((70, 535), source, font=font(28, False), fill=GREY)
    im.save(SITE / name, optimize=True)
    print(name, (SITE / name).stat().st_size, "bytes")
