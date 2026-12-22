"""Local preview that answers /pay with site/pay.html, as the hosting does. Usage: python analysis/serve.py [port]"""
import http.server
import sys
from functools import partial
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent / "site"


class Handler(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        found = Path(super().translate_path(path))
        page = found.with_name(found.name + ".html")
        return str(page if not found.exists() and page.is_file() else found)


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    http.server.ThreadingHTTPServer(("127.0.0.1", port), partial(Handler, directory=str(SITE))).serve_forever()
