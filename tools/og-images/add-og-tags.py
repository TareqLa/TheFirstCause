"""Adds the share-picture tags to every page listed in pages.json
(written by make-og-images.mjs). Safe to run again: it replaces the tags
it wrote before.

    python tools/og-images/add-og-tags.py
"""
import html
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
SITE = HERE.parent.parent / "website"
DOMAIN = "https://whygodexists.org/"

pages = json.loads((HERE / "pages.json").read_text(encoding="utf-8"))
OLD_BLOCK = re.compile(
    r'(?:[ \t]*<meta property="og:image(?::[a-z]+)?" content="[^"]*">\n)*'
    r'[ \t]*<meta name="twitter:card" content="[^"]*">'
)
changed = 0
for p in pages:
    path = SITE / p["rel"]
    src = path.read_text(encoding="utf-8")
    alt = html.escape(p["alt"], quote=True)
    block = (
        f'  <meta property="og:image" content="{DOMAIN}{p["img"]}">\n'
        f'  <meta property="og:image:width" content="1200">\n'
        f'  <meta property="og:image:height" content="630">\n'
        f'  <meta property="og:image:alt" content="{alt}">\n'
        f'  <meta name="twitter:card" content="summary_large_image">'
    )
    if not (SITE / p["img"]).exists():
        raise SystemExit(f"missing picture {p['img']}")
    new, n = OLD_BLOCK.subn(block, src, count=1)
    if n != 1:
        raise SystemExit(f"no twitter:card tag in {p['rel']}")
    if new != src:
        path.write_bytes(new.encode("utf-8"))
        changed += 1
print(f"{changed} of {len(pages)} pages changed")
