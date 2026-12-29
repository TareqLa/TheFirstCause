#!/usr/bin/env python3
"""Build the search index files used by website/js/search.js.

For each of the 11 languages this reads the HTML pages and writes their
reading text, unchanged, into one file:

    website/search/<lang>.js

Each passage is one heading, paragraph, list item etc. Left out: navigation,
footer, buttons, "next" cards, related links, the question overview page (it
only repeats the question pages), Impressum, Datenschutz and 404.

The rules for what counts as a passage (SKIP, INLINE, is_block) must stay the
same as in website/js/search.js, which finds the passages again in the page.
<sup> digits become superscript characters (10²², not 1022); search.js treats
them as normal digits when it compares.

Run this after EVERY text change, then raise the "?v=..." number of search.js
in the HTML files, otherwise returning visitors keep the old index.

Usage (from the repository root):
    python tools/build-search-index.py
"""
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

WEB = Path(__file__).resolve().parent.parent / "website"

# station, question, home, resources, "The Signs" (English only)
LABELS = {
    "de": ("Station", "Frage", "Startseite", "Ressourcen"),
    "en": ("Station", "Question", "Home", "Resources"),
    "es": ("Estación", "Pregunta", "Inicio", "Recursos"),
    "pt": ("Estação", "Pergunta", "Início", "Recursos"),
    "fr": ("Étape", "Question", "Accueil", "Ressources"),
    "it": ("Tappa", "Domanda", "Home", "Risorse"),
    "hi": ("पड़ाव", "प्रश्न", "मुखपृष्ठ", "संसाधन"),
    "da": ("Station", "Spørgsmål", "Forside", "Ressourcer"),
    "tr": ("Durak", "Soru", "Ana sayfa", "Kaynaklar"),
    "sv": ("Station", "Fråga", "Startsida", "Resurser"),
    # {n} = station number in Chinese characters
    "zh": ("第{n}站", "问题", "首页", "资源"),
}
NO_INDEX = {"404", "impressum", "datenschutz"}
OVERVIEW = {"fragen", "questions", "preguntas", "perguntas", "domande",
            "prashn", "spoergsmaal", "sorular", "fragor", "wenti"}
ROMANS = ["", "I", "II", "III", "IV", "V", "VI"]
HAN = "〇一二三四五六"
STATION = re.compile(r"(?:kapitel|chapter|capitulo|capitolo|chapitre|adhyay|bolum|zhang)-(\d)$")

INLINE = {"span", "a", "b", "strong", "em", "i", "small", "sup", "sub", "br",
          "q", "cite", "u", "abbr", "time", "wbr", "mark"}
SKIP_CLASSES = {"next-chapter", "station-fragen", "verwandt", "weiter",
                "ex-sofar", "ex-tabs", "ex-after", "ex-scene", "side-dots",
                "chapter-meta", "home-paths"}
SKIP_TAGS = {"button", "script", "svg", "nav", "footer"}
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link",
        "meta", "source", "track", "wbr", "path", "circle", "rect", "line"}

SUPERSCRIPT = str.maketrans("0123456789", "⁰¹²³⁴⁵⁶⁷⁸⁹")


class Node:
    def __init__(self, tag, attrs, parent):
        self.tag, self.attrs, self.parent = tag, dict(attrs), parent
        self.children = []
        self.classes = set((self.attrs.get("class") or "").split())

    def text(self):
        s = "".join(c if isinstance(c, str) else c.text() for c in self.children)
        return s.translate(SUPERSCRIPT) if self.tag == "sup" else s

    def walk(self):
        for c in self.children:
            if isinstance(c, Node):
                yield c
                yield from c.walk()

    def up(self):
        n = self
        while n:
            yield n
            n = n.parent

    def skipped(self):
        return any(n.tag in SKIP_TAGS or n.classes & SKIP_CLASSES
                   or n.attrs.get("aria-hidden") == "true" for n in self.up())


class Tree(HTMLParser):
    def __init__(self, name):
        super().__init__(convert_charrefs=True)
        self.root = self.cur = Node("#root", [], None)
        self.name = name

    def handle_starttag(self, tag, attrs):
        node = Node(tag, attrs, self.cur)
        self.cur.children.append(node)
        if tag not in VOID:
            self.cur = node

    def handle_startendtag(self, tag, attrs):
        self.cur.children.append(Node(tag, attrs, self.cur))

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if self.cur.tag != tag:
            sys.exit(f"{self.name}: </{tag}> closes <{self.cur.tag}> (line {self.getpos()[0]})")
        self.cur = self.cur.parent

    def handle_data(self, data):
        self.cur.children.append(data)


def squeeze(s):
    return re.sub(r"\s+", " ", s).strip()


def is_block(n):
    if n.tag in INLINE or not n.text().strip():
        return False
    for k in n.walk():
        if k.tag in INLINE or any(u.tag in ("svg", "button") for u in k.up()):
            continue
        if k.text().strip():
            return False
    return True


def read_page(path):
    tree = Tree(path.relative_to(WEB).as_posix())
    tree.feed(path.read_text(encoding="utf-8"))
    tree.close()
    title, blocks = None, []
    for n in tree.root.walk():
        if n.tag == "h1" and title is None:
            title = squeeze(n.text())
        inside = n.tag == "h1" or any(u.tag == "main" or "home-head" in u.classes
                                      for u in n.parent.up())
        if not inside or n.skipped() or not is_block(n):
            continue
        level = {"h1": "1", "h2": "2", "h3": "2", "h4": "2"}.get(n.tag, "0")
        blocks.append(level + squeeze(n.text()))
    return title, blocks


def main():
    out = WEB / "search"
    out.mkdir(exist_ok=True)
    for lang, (station, question, home, resources) in LABELS.items():
        folder = WEB if lang == "de" else WEB / lang
        pages = []
        for path in sorted(folder.glob("*.html")):
            stem = path.stem
            if stem in NO_INDEX or stem in OVERVIEW:
                continue
            m = STATION.match(stem)
            if m:
                label = (station.format(n=HAN[int(m[1])]) if "{n}" in station
                         else f"{station} {ROMANS[int(m[1])]}")
            elif stem == "index":
                label = home
            elif stem == "signs":
                label = "The Signs"
            elif "-" in stem:
                label = question
            else:
                label = resources
            title, blocks = read_page(path)
            if not title or not blocks:
                sys.exit(f"{path}: no title or no text found")
            # Homepages are linked by folder ("" or "en/"), never as index.html
            url = re.sub(r"index\.html$", "", path.relative_to(WEB).as_posix())
            pages.append([url, label, 1 if m else 0, title, blocks])
        body = ",\n".join(json.dumps(p, ensure_ascii=False, separators=(",", ":")) for p in pages)
        js = f'/* Built by tools/build-search-index.py, do not edit */\nfirstCauseSearch("{lang}",[\n{body}\n]);\n'
        (out / f"{lang}.js").write_text(js, encoding="utf-8", newline="\n")
        print(f"search/{lang}.js  {len(pages)} pages  {sum(len(p[4]) for p in pages)} passages")


if __name__ == "__main__":
    main()
