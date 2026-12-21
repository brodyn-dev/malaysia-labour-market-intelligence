"""One-off: draw the app icons into site/. Needs PyMuPDF (pip install pymupdf); the PNG output is committed, so builds do not need it."""
import sys
from pathlib import Path
import pymupdf

OUT = Path(__file__).resolve().parent.parent / "site"
DEEP, LIGHT, ACCENT = (0.086, 0.125, 0.176), (0.945, 0.949, 0.957), (0.78, 0.24, 0.33)


def draw(size: int, pad: float, name: str) -> None:
    doc = pymupdf.open()
    page = doc.new_page(width=size, height=size)
    page.draw_rect(page.rect, color=None, fill=DEEP)  # full bleed: the OS crops it for maskable icons
    inner = size * (1 - 2 * pad)
    x0, y1 = size * pad, size * (1 - pad)
    w, gap = inner * 0.2, inner * 0.1
    for i, h in enumerate((0.38, 0.6, 0.9)):
        x = x0 + inner * 0.1 + i * (w + gap)
        page.draw_rect(pymupdf.Rect(x, y1 - inner * h, x + w, y1), color=None, fill=ACCENT if i == 2 else LIGHT)
    page.get_pixmap(alpha=False).save(str(OUT / name))


if __name__ == "__main__":
    draw(192, 0.16, "icon-192.png")
    draw(512, 0.16, "icon-512.png")
    draw(512, 0.26, "icon-maskable-512.png")  # content stays inside the 80% safe zone
    draw(180, 0.16, "apple-touch-icon.png")
    print("icons written to", OUT, file=sys.stderr)
