#!/usr/bin/env python3
"""Build llms-full.txt files: the six stations of the journey as plain Markdown.

For each of the 11 languages this reads the six station (chapter) pages in
order and writes their reading text, unchanged, into one Markdown file:

    website/llms-full.txt          German original
    website/<lang>/llms-full.txt   the other ten languages

What is copied, per station page:
  - the hero <h1> (station title) and the eyebrow line above it,
  - every heading, paragraph, list item, label and verse block inside .prose.

What is skipped: navigation, side dots, progress bar, the .station-fragen
aside, the .next-chapter card, the footer, ornaments, argument numbers,
scripts and SVGs.

The text itself is never edited. HTML entities are decoded and runs of
whitespace (including non-breaking spaces) are collapsed to one space;
nothing else changes, except that <sup> digits become superscript characters
(10<sup>22</sup> -> 10²², not 1022). Inline emphasis (<em>, <strong>) is dropped, because
Markdown markers inside the text would no longer match the page verbatim.

After writing, the script checks both directions and exits non-zero on any
mismatch:
  (a) every text segment in each llms-full.txt occurs verbatim in its page,
  (b) every text element inside each page's .prose (and the <h1>) occurs
      verbatim in the llms-full.txt.

Usage (from the repository root):
    python tools/build-llms-full.py            build + verify
    python tools/build-llms-full.py --check    verify only, write nothing

Re-run it whenever the text of a station page changes.
"""

from __future__ import annotations

import argparse
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "website"
BASE_URL = "https://whygodexists.org/"

# code, folder ('' = site root), chapter file stem, English name, native name
LANGS = [
    ("de", "", "kapitel", "German", "Deutsch"),
    ("en", "en", "chapter", "English", "English"),
    ("es", "es", "capitulo", "Spanish", "Español"),
    ("pt", "pt", "capitulo", "Portuguese", "Português"),
    ("fr", "fr", "chapitre", "French", "Français"),
    ("it", "it", "capitolo", "Italian", "Italiano"),
    ("hi", "hi", "adhyay", "Hindi", "हिन्दी"),
    ("da", "da", "kapitel", "Danish", "Dansk"),
    ("tr", "tr", "bolum", "Turkish", "Türkçe"),
    ("sv", "sv", "kapitel", "Swedish", "Svenska"),
    ("zh-Hans", "zh", "zhang", "Chinese (Simplified)", "简体中文"),
]

VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link",
        "meta", "source", "track", "wbr"}

# Elements inside .prose that are decoration or UI, never reading text.
SKIP_TAGS = {"script", "style", "svg", "noscript", "template", "button",
             "canvas", "nav", "aside", "footer"}
SKIP_CLASSES = {"ornament", "arg-num", "station-fragen", "next-chapter"}

WS = re.compile(r"\s+")
SUPERSCRIPT = str.maketrans("0123456789", "⁰¹²³⁴⁵⁶⁷⁸⁹")


def norm(text: str) -> str:
    """Collapse all whitespace (incl. NBSP) to single spaces and trim."""
    return WS.sub(" ", text).strip()


# --------------------------------------------------------------------------
# Minimal DOM
# --------------------------------------------------------------------------
class Node:
    __slots__ = ("tag", "attrs", "children", "parent")

    def __init__(self, tag, attrs=None, parent=None):
        self.tag = tag
        self.attrs = dict(attrs or [])
        self.children: list = []  # Node or str
        self.parent = parent

    @property
    def classes(self) -> set:
        return set((self.attrs.get("class") or "").split())

    def iter(self):
        yield self
        for c in self.children:
            if isinstance(c, Node):
                yield from c.iter()

    def find(self, tag=None, cls=None):
        for n in self.iter():
            if (tag is None or n.tag == tag) and (cls is None or cls in n.classes):
                return n
        return None

    def text(self) -> str:
        """Visible text of this element, skipping decoration."""
        out = []
        for c in self.children:
            if isinstance(c, str):
                out.append(c)
            elif c.tag == "br":
                out.append(" ")
            elif not is_skipped(c):
                t = c.text()
                out.append(t.translate(SUPERSCRIPT) if c.tag == "sup" else t)
        return "".join(out)


def is_skipped(n: Node) -> bool:
    return (n.tag in SKIP_TAGS or bool(n.classes & SKIP_CLASSES)
            or n.attrs.get("aria-hidden") == "true" or "hidden" in n.attrs)


class DomBuilder(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node("#root")
        self.stack = [self.root]

    def handle_starttag(self, tag, attrs):
        node = Node(tag, attrs, self.stack[-1])
        self.stack[-1].children.append(node)
        if tag not in VOID:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        node = Node(tag, attrs, self.stack[-1])
        self.stack[-1].children.append(node)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i].tag == tag:
                del self.stack[i:]
                return

    def handle_data(self, data):
        self.stack[-1].children.append(data)


def parse(path: Path) -> Node:
    b = DomBuilder()
    b.feed(path.read_text(encoding="utf-8"))
    b.close()
    return b.root


# --------------------------------------------------------------------------
# Extraction: .prose -> list of blocks
# A block is (kind, [segments]). Segments are verbatim page text; the
# Markdown around them is added only when rendering.
# --------------------------------------------------------------------------
LABEL_CLASSES = {"analogy-tag", "fazit-tag", "vorwort-kicker"}
HEADINGS = {"h2": "##", "h3": "###", "h4": "####", "h5": "#####", "h6": "######"}
TEXT_BLOCKS = set(HEADINGS) | {"p", "li", "blockquote", "figcaption", "dt", "dd"}


class Extractor:
    def __init__(self, page: str):
        self.page = page
        self.blocks: list[tuple[str, list[str]]] = []
        self.warnings: list[str] = []

    def add(self, kind, *segs):
        segs = [norm(s) for s in segs]
        segs = [s for s in segs if s]
        if segs:
            self.blocks.append((kind, segs))

    def walk(self, node: Node, quote=False):
        for c in node.children:
            if isinstance(c, str):
                if norm(c):
                    self.warnings.append(f"{self.page}: loose text {norm(c)[:60]!r}")
                    self.add("p", c)
                continue
            if is_skipped(c):
                continue
            cls = c.classes
            if "contact-item" in cls:
                label = c.find(cls="contact-label")
                value = "".join(
                    x.text() for x in c.children
                    if isinstance(x, Node) and x is not label)
                self.add("contact", label.text() if label else "", value)
            elif cls & LABEL_CLASSES:
                self.add("label", c.text())
            elif "verse" in cls or "shahada-block" in cls:
                self.walk(c, quote=True)
            elif "verse-text" in cls or "verse-ref" in cls or "shahada-text" in cls:
                self.add("quote", c.text())
            elif c.tag in HEADINGS:
                self.add(c.tag, c.text())
            elif c.tag in ("ul", "ol"):
                for i, li in enumerate(
                        (x for x in c.children if isinstance(x, Node) and x.tag == "li"), 1):
                    self.add("li" if c.tag == "ul" else f"ol{i}", li.text())
            elif c.tag in TEXT_BLOCKS:
                self.add("quote" if quote else "p", c.text())
            elif c.tag in ("div", "section", "article", "figure", "header"):
                self.walk(c, quote)
            else:
                # inline element directly inside a container (e.g. a <span>)
                self.warnings.append(f"{self.page}: inline <{c.tag} class={sorted(cls)}> treated as paragraph")
                self.add("quote" if quote else "p", c.text())


def render_blocks(blocks) -> str:
    out: list[str] = []
    prev = None
    for kind, segs in blocks:
        text = " ".join(segs)
        if kind in HEADINGS:
            line = f"{HEADINGS[kind]} {text}"
        elif kind == "li":
            line = f"- {text}"
        elif kind.startswith("ol"):
            line = f"{kind[2:]}. {text}"
        elif kind == "contact":
            line = "- " + ": ".join(segs)
        elif kind == "label":
            line = f"**{text}**"
        elif kind == "quote":
            line = f"> {text}"
        else:
            line = text
        list_like = kind in ("li", "contact") or kind.startswith("ol")
        prev_list = prev in ("li", "contact") or (prev or "").startswith("ol")
        if out:
            if list_like and prev_list:
                out.append("\n")
            elif kind == "quote" and prev == "quote":
                out.append("\n>\n")
            else:
                out.append("\n\n")
        out.append(line)
        prev = kind
    return "".join(out)


# --------------------------------------------------------------------------
# Station pages
# --------------------------------------------------------------------------
def station_pages(folder: str, stem: str):
    base = SITE / folder if folder else SITE
    return [base / f"{stem}-{n}.html" for n in range(1, 7)]


def page_url(folder: str, path: Path) -> str:
    return BASE_URL + (f"{folder}/" if folder else "") + path.name


def extract_station(path: Path, folder: str):
    root = parse(path)
    hero = root.find("header", "chapter-hero")
    h1 = hero.find("h1") if hero else root.find("h1")
    eyebrow = hero.find(cls="chapter-eyebrow") if hero else None
    prose = root.find(cls="prose")
    if h1 is None or prose is None:
        raise SystemExit(f"{path}: no <h1> or .prose found")
    canon = None
    for n in root.iter():
        if n.tag == "link" and n.attrs.get("rel") == "canonical":
            canon = n.attrs.get("href")
            break
    expected = page_url(folder, path)
    if canon != expected:
        print(f"WARNING {path.relative_to(ROOT)}: canonical {canon!r} != {expected!r}")
    ex = Extractor(str(path.relative_to(ROOT)))
    ex.walk(prose)
    for w in ex.warnings:
        print("WARNING", w)
    brand = root.find(cls="brand-text")
    return {
        "path": path,
        "url": canon or expected,
        "h1": norm(h1.text()),
        "eyebrow": norm(eyebrow.text()) if eyebrow else "",
        "blocks": ex.blocks,
        "brand": norm(brand.text()) if brand else "",
        "root": root,
        "prose": prose,
        "h1node": h1,
    }


def build_file(code, folder, stem, en_name, native) -> tuple[str, list]:
    stations = [extract_station(p, folder) for p in station_pages(folder, stem)]
    brand = stations[0]["brand"]
    lang_label = f"{en_name} — {native}" if en_name != native else en_name
    original = "This is the German original." if code == "de" else \
        "The journey was originally written in German; this is an AI translation of it. " \
        "German original: " + BASE_URL + "llms-full.txt"
    head = [
        f"# {brand} — full text of the journey ({en_name})",
        "",
        f"> The complete text of the six stations of the journey \"{brand}\" on "
        f"whygodexists.org, in one file.",
        "",
        "Notes:",
        "",
        f"- Language: {lang_label} (`{code}`).",
        "- This is an unchanged copy of the reading text of the six station pages of the "
        "website. Navigation, buttons and links to question pages are left out.",
        f"- {original}",
        "- Overview of all pages in all 11 languages: " + BASE_URL + "llms.txt",
        "",
        "Stations:",
        "",
    ]
    for i, s in enumerate(stations, 1):
        head.append(f"{i}. [{s['h1']}]({s['url']})")
    parts = ["\n".join(head)]
    for s in stations:
        sec = [f"# {s['h1']}", ""]
        if s["eyebrow"]:
            sec += [s["eyebrow"], ""]
        sec += [s["url"], "", render_blocks(s["blocks"])]
        parts.append("\n".join(sec))
    text = "\n\n---\n\n".join(parts) + "\n"
    return text, stations


# --------------------------------------------------------------------------
# Verification
# --------------------------------------------------------------------------
MD_PREFIX = re.compile(r"^(#{1,6} |- |\d+\. |> ?)")


def md_segments(md: str) -> list[str]:
    """Text segments of the station part of an llms-full file (header excluded)."""
    body = md.split("\n\n---\n\n", 1)[1]
    segs = []
    for line in body.split("\n"):
        line = line.strip()
        if not line or line in ("---", ">"):
            continue
        if line.startswith(BASE_URL) and " " not in line:
            continue  # station URL line (metadata)
        line = MD_PREFIX.sub("", line)
        if line.startswith("**") and line.endswith("**"):
            line = line[2:-2]
        # contact lines are "label: value" — check each side separately
        segs.extend([line])
    return segs


def page_haystack(st) -> str:
    root = st["root"]
    texts = [norm(st["h1node"].text())]
    hero = root.find("header", "chapter-hero")
    if hero:
        texts.append(norm(hero.text()))
    texts.append(norm(st["prose"].text()))
    return "\n".join(texts)


def prose_leaves(st) -> list[str]:
    """Every text element of the page that must appear in llms-full."""
    leaves = [norm(st["h1node"].text())]
    if st["eyebrow"]:
        leaves.append(st["eyebrow"])

    def rec(n: Node):
        for c in n.children:
            if not isinstance(c, Node) or is_skipped(c):
                continue
            cls = c.classes
            if (c.tag in TEXT_BLOCKS or cls & LABEL_CLASSES or "verse-ref" in cls
                    or "contact-label" in cls or (c.tag == "a" and "contact-item" in n.classes)):
                t = norm(c.text())
                if t:
                    leaves.append(t)
                if c.tag == "li":
                    rec(c)  # nested lists, if any
            else:
                rec(c)
    rec(st["prose"])
    return leaves


def verify(md: str, stations, label: str) -> tuple[int, int, int, int]:
    """Compare each station section of the file with its own page."""
    sections = md.split("\n\n---\n\n")[1:]
    if len(sections) != len(stations):
        print(f"{label}: expected {len(stations)} station sections, found {len(sections)}")
        return 0, 1, 0, 1
    n_segs = n_leaves = 0
    miss_a, miss_b = [], []
    for st, sec in zip(stations, sections):
        hay = page_haystack(st)
        segs = md_segments("x\n\n---\n\n" + sec)
        n_segs += len(segs)
        for seg in segs:
            pieces = [seg]
            if ": " in seg and seg not in hay:  # contact line "label: value"
                pieces = seg.split(": ", 1)
            if not all(p in hay for p in pieces):
                miss_a.append(f"{st['path'].name}: {seg}")
        flat = norm(sec)
        leaves = prose_leaves(st)
        n_leaves += len(leaves)
        miss_b += [f"{st['path'].name}: {l}" for l in leaves if l not in flat]
        # Coverage: once all counted elements are removed, no text may be left
        # in .prose, so no reading text can hide outside those elements.
        rest = norm(st["prose"].text())
        for l in sorted(leaves[1:], key=len, reverse=True):
            rest = rest.replace(l, " ")
        rest = norm(rest)
        if rest:
            miss_b.append(f"{st['path'].name}: uncounted .prose text: {rest}")
    segs, leaves = range(n_segs), range(n_leaves)
    print(f"{label:<22} (a) {len(segs):4d} md segments, {len(miss_a)} not in pages | "
          f"(b) {len(leaves):4d} page elements, {len(miss_b)} not in llms-full")
    for m in miss_a:
        print("    (a) MISSING IN PAGE:", m[:120])
    for m in miss_b:
        print("    (b) MISSING IN LLMS-FULL:", m[:120])
    return len(segs), len(miss_a), len(leaves), len(miss_b)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--check", action="store_true", help="verify existing files only")
    args = ap.parse_args()
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    tot = [0, 0, 0, 0]
    for code, folder, stem, en_name, native in LANGS:
        out = (SITE / folder if folder else SITE) / "llms-full.txt"
        text, stations = build_file(code, folder, stem, en_name, native)
        if args.check:
            existing = out.read_text(encoding="utf-8") if out.exists() else ""
            if existing != text:
                print(f"STALE: {out.relative_to(ROOT)} differs from a fresh build")
                tot[1] += 1
            text = existing or text
        else:
            out.write_text(text, encoding="utf-8", newline="\n")
        r = verify(text, stations, str(out.relative_to(SITE)).replace("\\", "/"))
        tot = [a + b for a, b in zip(tot, r)]
    print(f"TOTAL (a) {tot[0]} segments, {tot[1]} mismatches | "
          f"(b) {tot[2]} page elements, {tot[3]} mismatches")
    sys.exit(1 if tot[1] or tot[3] else 0)


if __name__ == "__main__":
    main()
