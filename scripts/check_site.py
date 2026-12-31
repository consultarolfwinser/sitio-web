#!/usr/bin/env python3
"""Comprobaciones estáticas del sitio antes de publicar (Python 3, sin dependencias)."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
import sys

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://rolfwinser.cl/"
HOSTS = {"rolfwinser.cl", "www.rolfwinser.cl"}


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = Counter()
        self.links = []
        self.errors = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            self.ids[a["id"]] += 1
        if tag == "img" and "alt" not in a:
            self.errors.append("imagen sin atributo alt")
        if tag == "meta" and a.get("name", "").lower() == "generator":
            self.errors.append("metadato generator innecesario")
        for attr in ("href", "src", "poster"):
            if a.get(attr):
                self.links.append(a[attr])

    handle_startendtag = handle_starttag


def run():
    pages = {}
    errors = []
    checked = 0
    downloads = set()
    for file in sorted(ROOT.rglob("*.html")):
        relative = file.relative_to(ROOT)
        if any(part.startswith(".") for part in relative.parts):
            continue
        page = Page()
        page.feed(file.read_text(encoding="utf-8"))
        pages[relative.as_posix()] = page
        errors.extend(f"{relative}: {e}" for e in page.errors)
        errors.extend(f"{relative}: id duplicado {i}" for i, n in page.ids.items() if n > 1)

    for name, page in pages.items():
        for url in page.links:
            target = urlsplit(urljoin(ORIGIN + name, url))
            if target.scheme not in {"http", "https"} or target.hostname not in HOSTS:
                continue
            path = unquote(target.path).lstrip("/")
            if not path or path.endswith("/"):
                path += "index.html"
            checked += 1
            if not (ROOT / path).is_file():
                errors.append(f"{name}: destino inexistente {url}")
                continue
            if target.fragment and path in pages and unquote(target.fragment) not in pages[path].ids:
                errors.append(f"{name}: ancla inexistente {url}")
            if path.endswith(".pdf"):
                downloads.add(path)

    for name in ("pacientes.html", "descarga.html"):
        text = (ROOT / name).read_text(encoding="utf-8")
        if "data-no-analytics" not in text or "privacy-analytics.js" in text:
            errors.append(f"{name}: revisar exclusión de analítica")
    print(f"{len(pages)} páginas; {checked} referencias internas; {len(downloads)} PDF enlazados.")
    for error in errors:
        print("ERROR:", error)
    print("Revisión estática:", "con errores" if errors else "sin errores")
    return int(bool(errors))


if __name__ == "__main__":
    sys.exit(run())
