"""Draws site/og.png, the picture shown when the site's link is shared.

Run by hand after a design change (needs Pillow and an Arial Bold font); the build does not call it.
It carries no figures on purpose, so it never goes out of date.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent.parent / "site" / "og.png"
INK, LIME, WHITE, GREY = "#14182b", "#c8f169", "#ffffff", "#c9cede"


def font(size, bold=True):
    return ImageFont.truetype("arialbd.ttf" if bold else "arial.ttf", size)


im = Image.new("RGB", (1200, 630), INK)
d = ImageDraw.Draw(im)
for x, y, r, fill in ((1130, 60, 210, "#ff5d8f"), (1200, 260, 120, "#7b5cff")):
    d.ellipse((x - r, y - r, x + r, y + r), fill=fill)
d.text((70, 70), "MALAYSIA LABOUR MARKET", font=font(32), fill=LIME)
d.text((70, 150), "Where do you stand?", font=font(86), fill=WHITE)
d.text((70, 270), "Jobs, pay and prices in official numbers", font=font(38, False), fill=GREY)
for i, (label, fill) in enumerate((("My pay", LIME), ("My household", "#ff8a65"), ("Job search", "#b8a4ff"), ("Prices", "#7fd4ff"))):
    x = 70 + i * 270
    d.rounded_rectangle((x, 370, x + 250, 480), 30, fill=fill)
    d.text((x + 125, 425), label, font=font(32), fill=INK, anchor="mm")
d.text((70, 535), "Open data from DOSM. Independent, not official.", font=font(28, False), fill=GREY)
im.save(OUT, optimize=True)
print(OUT, OUT.stat().st_size, "bytes")
