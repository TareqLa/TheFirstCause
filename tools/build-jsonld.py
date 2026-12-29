"""Add or refresh the structured data (JSON-LD) of every page in website/.

Run from the repo root:  python tools/build-jsonld.py

What it does (metadata only; it never touches visible text):
- Adds one <script type="application/ld+json" id="ld-graph"> block per page with
  WebPage (+ BreadcrumbList), WebSite, the author (Person), and on the six station
  pages an Article that is part of the journey (CreativeWork) with its position.
  Translations are linked to the German original (translationOfWork / workTranslation).
- Replaces the old WebSite/CreativeWork block on the language home pages.
- Turns the old single-question QAPage blocks into FAQPage (QAPage is meant for
  forums where users post answers; FAQPage is the type for answers written by
  the site). Question and answer texts are kept exactly.
- Running it again replaces its own block, so it is safe to re-run.
"""
import html
import json
import os
import re
import sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "website")
BASE = "https://whygodexists.org/"
LANGS = ["de", "en", "es", "pt", "fr", "it", "hi", "da", "sv", "tr", "zh"]
# Language tag written into the pages where it differs from the folder name
TAGS = {"zh": "zh-Hans"}
CH_RE = re.compile(r"^(?:kapitel|chapter|capitulo|capitolo|chapitre|adhyay|bolum|zhang)-([1-6])\.html$")
SKIP = {"404.html", "impressum.html", "datenschutz.html"}  # error page + noindex legal pages
AUTHOR_ID = BASE + "#author"
AUTHOR = {"@type": "Person", "@id": AUTHOR_ID, "name": "Tarek Lafi"}

# Topics each station actually discusses (checked against the German text),
# linked to Wikipedia so AI systems can identify them. Describes, never cites.
W = "https://en.wikipedia.org/wiki/"
STATION_TOPICS = {
    1: [("Ex nihilo nihil fit", "Ex_nihilo_nihil_fit"), ("Cosmological argument", "Cosmological_argument")],
    2: [("First law of thermodynamics", "First_law_of_thermodynamics"),
        ("Second law of thermodynamics", "Second_law_of_thermodynamics"),
        ("Big Bang", "Big_Bang"), ("Cosmic microwave background", "Cosmic_microwave_background"),
        ("Infinite regress", "Infinite_regress"), ("Quantum fluctuation", "Quantum_fluctuation")],
    3: [("Fine-tuned universe", "Fine-tuned_universe"), ("DNA", "DNA"),
        ("Teleological argument", "Teleological_argument")],
    4: [("Monotheism", "Monotheism"), ("Omnipotence", "Omnipotence")],
    5: [("Quran", "Quran"), ("Muhammad", "Muhammad"), ("Inimitability of the Quran", "I%27jaz")],
    6: [("Islam", "Islam"), ("Shahada", "Shahada"), ("Five Pillars of Islam", "Five_Pillars_of_Islam"),
        ("Salah", "Salah"), ("Zakat", "Zakat"), ("Sawm", "Sawm"), ("Hajj", "Hajj"),
        ("Iman (Islam)", "Iman_%28Islam%29")],
}

LD_RE = re.compile(r'\s*<script type="application/ld\+json"( id="ld-graph")?>(.*?)</script>', re.S)


def read(p):
    with open(p, encoding="utf-8", newline="") as f:
        return f.read()


def text(s):
    s = re.sub(r"<[^>]+>", "", s)
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


def first(pattern, s, default=""):
    m = re.search(pattern, s, re.S)
    return html.unescape(m.group(1)).strip() if m else default


def word_count(s):
    """Words between spaces; Chinese has none, so each character counts as one."""
    cjk = re.compile(r"[\u3400-\u9fff]")
    n = len(cjk.findall(s))
    return n + len(re.findall(r"[\w.,%-]+", cjk.sub(" ", s))) if n else len(s.split())


def lang_dir(lang):
    return "" if lang == "de" else lang + "/"


def url_of(rel):
    rel = rel.replace("\\", "/")
    return BASE + (rel[:-10] if rel.endswith("index.html") else rel)


_SITEMAP_DATES = None


def sitemap_date(url):
    """dateModified = the page's <lastmod> in sitemap.xml, so both always agree."""
    global _SITEMAP_DATES
    if _SITEMAP_DATES is None:
        sm = read(os.path.join(ROOT, "sitemap.xml"))
        _SITEMAP_DATES = dict(re.findall(r"<loc>(.*?)</loc>.*?<lastmod>(.*?)</lastmod>", sm, re.S))
    return _SITEMAP_DATES.get(url)



def ld_dump(obj):
    return json.dumps(obj, ensure_ascii=False, indent=2)


def collect():
    pages = {}
    for lang in LANGS:
        d = os.path.join(ROOT, lang_dir(lang))
        for fn in sorted(os.listdir(d)):
            if not fn.endswith(".html") or (lang == "de" and fn in SKIP):
                continue
            rel = lang_dir(lang) + fn
            s = read(os.path.join(ROOT, rel))
            pages[rel] = {"lang": lang, "fn": fn, "src": s, "url": url_of(rel)}
    return pages


def main():
    pages = collect()
    by_url = {p["url"]: rel for rel, p in pages.items()}

    # Per-language facts read from each home page.
    site = {}
    for lang in LANGS:
        home = pages[lang_dir(lang) + "index.html"]["src"]
        links = re.findall(r'class="nav-link" href="([^"]+)"', home)
        journey, site_desc = {}, ""
        for _, block in LD_RE.findall(home):
            data = json.loads(block)
            for node in data.get("@graph", [data]):
                if node.get("@type") == "CreativeWork":
                    journey = node
                if node.get("@type") == "WebSite":
                    site_desc = node.get("description", "")
        site[lang] = {
            "brand": first(r'class="brand-text">([^<]+)<', home),
            "hub": links[0], "res": links[1],
            "root": BASE + lang_dir(lang),
            "journey_name": journey.get("name", ""),
            "journey_about": journey.get("about", []),
            "site_desc": site_desc,
        }
        assert site[lang]["journey_name"], lang

    # Six stations per language.
    stations = {lang: {} for lang in LANGS}
    for rel, p in pages.items():
        m = CH_RE.match(p["fn"])
        if m:
            stations[p["lang"]][int(m.group(1))] = rel
    for lang in LANGS:
        assert sorted(stations[lang]) == [1, 2, 3, 4, 5, 6], lang

    hub_names = {}
    for lang in LANGS:
        hub_names[lang] = text(first(r"<h1[^>]*>(.*?)</h1>", pages[lang_dir(lang) + site[lang]["hub"]]["src"]))

    changed = 0
    for rel, p in pages.items():
        s, lang, url = p["src"], p["lang"], p["url"]
        S = site[lang]
        title = first(r"<title>(.*?)</title>", s)
        desc = first(r'<meta name="description" content="([^"]*)"', s)
        h1 = text(first(r"<h1[^>]*>(.*?)</h1>", s))
        image = first(r'<meta property="og:image" content="([^"]+)"', s)
        alts = dict(re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"', s))
        alts.pop("x-default", None)
        de_url = alts.get("de")
        m = CH_RE.match(p["fn"])
        kind = ("home" if p["fn"] == "index.html" else
                "station" if m else
                "hub" if p["fn"] == S["hub"] else
                "resources" if p["fn"] == S["res"] else "question")

        website_id = S["root"] + "#website"
        journey_id = S["root"] + "#journey"
        page_id = url + "#webpage"
        graph = []

        # Breadcrumb
        crumbs = [(S["brand"], S["root"])]
        if kind == "station":
            crumbs.append((h1, url))
        elif kind == "question":
            crumbs += [(hub_names[lang], S["root"] + S["hub"]), (h1, url)]
        elif kind in ("hub", "resources"):
            crumbs.append((h1, url))
        breadcrumb = None
        if len(crumbs) > 1:
            breadcrumb = {
                "@type": "BreadcrumbList", "@id": url + "#breadcrumb",
                "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": u}
                                    for i, (n, u) in enumerate(crumbs)],
            }

        webpage = {
            "@type": "CollectionPage" if kind in ("hub", "resources") else "WebPage",
            "@id": page_id, "url": url, "name": title, "inLanguage": TAGS.get(lang, lang),
            "isPartOf": {"@id": website_id},
        }
        if desc:
            webpage["description"] = desc
        if image:
            webpage["primaryImageOfPage"] = {"@type": "ImageObject", "url": image, "width": 1200, "height": 630}
        if breadcrumb:
            webpage["breadcrumb"] = {"@id": breadcrumb["@id"]}
        mod = sitemap_date(url)
        if mod:
            webpage["dateModified"] = mod

        website = {
            "@type": "WebSite", "@id": website_id, "url": S["root"], "name": S["brand"],
            "inLanguage": TAGS.get(lang, lang), "publisher": {"@id": AUTHOR_ID},
            # The same site under its names in the other languages and its domain.
            "alternateName": [site[l]["brand"] for l in LANGS if l != lang] + ["whygodexists.org"],
        }
        if S["site_desc"]:
            website["description"] = S["site_desc"]

        def journey_node(full):
            node = {"@type": "CreativeWork", "@id": journey_id, "name": S["journey_name"],
                    "url": S["root"], "inLanguage": TAGS.get(lang, lang), "author": {"@id": AUTHOR_ID}}
            if full:
                if S["journey_about"]:
                    node["about"] = S["journey_about"]
                node["hasPart"] = [{"@id": BASE + stations[lang][n] + "#article"} for n in range(1, 7)]
                if lang == "de":
                    node["workTranslation"] = [{"@id": site[l]["root"] + "#journey"} for l in LANGS if l != "de"]
                else:
                    node["translationOfWork"] = {"@id": BASE + "#journey"}
            return node

        if kind == "home":
            webpage["mainEntity"] = {"@id": journey_id}
            webpage["about"] = {"@id": journey_id}
            graph += [webpage, website, journey_node(True), AUTHOR]
            # Short stubs so the hasPart list carries names, URLs and order.
            for n in range(1, 7):
                srel = stations[lang][n]
                graph.append({"@type": "Article", "@id": BASE + srel + "#article",
                              "headline": text(first(r"<h1[^>]*>(.*?)</h1>", pages[srel]["src"])),
                              "url": BASE + srel, "position": n})
        elif kind == "station":
            n = int(m.group(1))
            body = first(r'<div class="prose">(.*?)</main>', s)
            article = {
                "@type": "Article", "@id": url + "#article", "headline": h1[:110], "url": url,
                "mainEntityOfPage": {"@id": page_id}, "inLanguage": TAGS.get(lang, lang),
                "author": {"@id": AUTHOR_ID}, "publisher": {"@id": AUTHOR_ID},
                "isPartOf": {"@id": journey_id}, "position": n,
                "wordCount": word_count(text(body)),
            }
            article["about"] = [{"@type": "Thing", "name": n, "sameAs": W + w} for n, w in STATION_TOPICS[n]]
            if desc:
                article["description"] = desc
            if image:
                article["image"] = image
            if mod:
                article["dateModified"] = mod
            if lang == "de":
                article["workTranslation"] = [{"@id": h + "#article"} for l, h in alts.items() if l != "de"]
            elif de_url:
                article["translationOfWork"] = {"@id": de_url + "#article"}
            webpage["mainEntity"] = {"@id": article["@id"]}
            graph += [webpage, article, journey_node(False), website, AUTHOR]
        else:
            if kind == "question":
                rel_links = []
                for h in re.findall(r'<div class="(?:verwandt|weiter)[^"]*">(.*?)</div>', s, re.S):
                    for href in re.findall(r'href="([^"#]+)"', h):
                        u = BASE + lang_dir(lang) + href
                        if u in by_url and u not in rel_links and u != url:
                            rel_links.append(u)
                if rel_links:
                    webpage["relatedLink"] = rel_links
                webpage["author"] = {"@id": AUTHOR_ID}
            graph += [webpage, website, AUTHOR]

        # Translations of non-station pages
        if kind != "station" and alts:
            if lang == "de":
                webpage["workTranslation"] = [{"@id": h + "#webpage"} for l, h in alts.items() if l != "de"]
            elif de_url:
                webpage["translationOfWork"] = {"@id": de_url + "#webpage"}
        if breadcrumb:
            graph.append(breadcrumb)

        block = ('\n  <script type="application/ld+json" id="ld-graph">\n'
                 + ld_dump({"@context": "https://schema.org", "@graph": graph})
                 + "\n  </script>")

        new = s

        # Old home-page block (WebSite + CreativeWork without @id) is replaced.
        def drop_old(mo):
            if mo.group(1):
                return ""
            data = json.loads(mo.group(2))
            types = {n.get("@type") for n in data.get("@graph", [data])}
            return "" if types <= {"WebSite", "CreativeWork"} else mo.group(0)
        new = LD_RE.sub(drop_old, new)

        # QAPage -> FAQPage (texts unchanged)
        def qa_to_faq(mo):
            data = json.loads(mo.group(2))
            if data.get("@type") != "QAPage":
                return mo.group(0)
            q = data["mainEntity"]
            faq = {"@context": "https://schema.org", "@type": "FAQPage"}
            if "inLanguage" in data:
                faq["inLanguage"] = data["inLanguage"]
            faq["url"] = url
            faq["mainEntity"] = [{"@type": "Question", "name": q["name"],
                                  "acceptedAnswer": {"@type": "Answer", "text": q["acceptedAnswer"]["text"]}}]
            nl = "\r\n" if "\r\n" in mo.group(0) else "\n"
            out = '\n  <script type="application/ld+json">\n' + ld_dump(faq) + "\n  </script>"
            return out.replace("\n", nl)
        new = LD_RE.sub(qa_to_faq, new)

        nl = "\r\n" if "\r\n" in s else "\n"
        new = new.replace("</head>", block.replace("\n", nl) + nl + "</head>", 1)
        if new != s:
            with open(os.path.join(ROOT, rel), "w", encoding="utf-8", newline="") as f:
                f.write(new)
            changed += 1
    print(f"{len(pages)} pages checked, {changed} written")


if __name__ == "__main__":
    sys.exit(main())
