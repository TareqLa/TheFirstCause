# What changed on whygodexists.org (branch `homepage-beispiele`)

This list is for you, Tarek. It covers everything done in Phases 1–6 of the guide: what is new, what was changed, and what you still have to do yourself.

All site files are in `website/`. File names below are relative to `website/` unless they start with the repo root.

Your six chapters (in all 7 languages) were not touched, with one exception you approved in Phase 4: the small box "Häufige Fragen zu dieser Station" at the end of each chapter. A check in Phase 6 confirmed this: all 42 chapter files are byte-for-byte the same as before Phase 1 once that box is taken out.

---

## Phase 1: new German homepage (commit `9fc48fd`)

- **`index.html`** (changed): the homepage now starts with the short examples ("Wähle ein Beispiel. Die Antwort ist immer dieselbe.") with tabs, the scene animations, the gold conclusion box and the two buttons "Die ganze Reise beginnen →" and "Ich habe eine bestimmte Frage". The station overview and your Vorwort are still there, further down. All examples are in the HTML, so Google can read them.
- **`css/home.css`** (new): the look of the new homepage (example tabs, scenes, starfield, reduced-motion rules).
- **`js/home.js`** (new): tabs, "Noch ein Beispiel →", text that appears while you scroll, the typing monkey. With JavaScript off, all text is still there.

## Phase 2: homepage in all languages (commit `d7d88af`)

- **`en/index.html`, `es/index.html`, `pt/index.html`, `fr/index.html`, `it/index.html`, `hi/index.html`** (changed): the same example homepage in each language, reusing the wording of your existing chapter translations. Each language has its own 9-character monkey phrase with recalculated numbers (Hindi phrase as you chose it).
- **`index.html`**, **`css/home.css`**, **`js/home.js`** (changed): small fixes so all 7 homepages share them.

## Phase 3: German question pages (commit `bd17442`)

- **13 new pages**, each answering one question in your words (about 70 % of the sentences are taken word for word from your chapters):
  `frage-gibt-es-einen-schoepfer.html`, `frage-urknall-schoepfer.html`, `frage-unendliche-kette-von-ursachen.html`, `frage-quantenphysik-teilchen-aus-dem-nichts.html`, `frage-multiversum.html`, `frage-affe-schreibmaschine.html`, `frage-dna-zufall.html`, `frage-feinabstimmung-universum.html`, `frage-herausforderung-des-korans.html`, `frage-wurde-der-koran-veraendert.html`, `frage-wie-wird-man-muslim.html`, `frage-fuenf-saeulen-des-islams.html`, `frage-islam-freiheit.html`.
- **8 existing question pages** (changed): each got a "Kurze Antwort" box at the top. Nothing else on them changed:
  `frage-kann-etwas-aus-dem-nichts-entstehen.html`, `frage-hat-das-universum-sich-selbst-erschaffen.html`, `frage-koennte-eine-kraft-das-universum-erschaffen.html`, `frage-ist-alles-durch-zufall-entstanden.html`, `frage-wer-hat-gott-erschaffen.html`, `frage-koennte-es-mehrere-goetter-geben.html`, `frage-ist-der-koran-von-gott.html`, `frage-braucht-gott-unsere-anbetung.html`.
- **`css/style.css`** (changed): styles for the question pages.
- **`STYLE-NOTES.md`** (new, repo root, not uploaded): notes on your phrases, analogies and how you answer counterarguments. They were used to write the pages.

## Phase 4: FAQ page, links between pages, sitemap (commit `38dfd72`)

- **`fragen.html`** (changed): your heading and your 8 teasers stay. All 21 questions are now listed, grouped by station, each with its Kurze Antwort and "Weiterlesen →". One hidden FAQ block for Google (JSON-LD) repeats exactly the visible questions and answers.
- **`kapitel-1.html` … `kapitel-6.html`** (changed): only the box "Häufige Fragen zu dieser Station" at the end, linking to that station's question pages.
- **All 21 `frage-*.html` pages** (changed): a "Verwandte Fragen" block with 2 related questions and a link to their station.
- **`css/style.css`** (changed): styles for the FAQ page and the boxes.

## Phase 3 follow-ups (commit `b213efc`)

- **The 9 older German question pages** (changed): a more compact title area, like the new ones.
- **`it/domanda-una-forza-potrebbe-aver-creato-luniverso.html`** (renamed): the old file name had a typo ("lumiverso"). All links point to the new name.

## Phase 5: question pages and FAQ in all languages (commit `36df1cd`)

In each of the 6 languages: 13 new question pages, the Short-answer box and related questions on the 8 older question pages, the full FAQ page, and the question box at the end of each chapter. Questions are phrased the way people search for them in that language. Repeated sentences come word for word from your chapter translations.

- **English (`en/`)**
  - New: `question-is-there-a-creator.html`, `question-does-the-big-bang-prove-a-creator.html`, `question-infinite-chain-of-causes.html`, `question-quantum-physics-particles-from-nothing.html`, `question-multiverse.html`, `question-monkey-typewriter.html`, `question-dna-by-chance.html`, `question-fine-tuning-argument.html`, `question-challenge-of-the-quran.html`, `question-has-the-quran-been-changed.html`, `question-how-to-become-muslim.html`, `question-five-pillars-of-islam.html`, `question-does-islam-take-away-freedom.html`
  - Changed: `questions.html`, `chapter-1.html` … `chapter-6.html` (box only), and the 8 older question pages (`question-can-something-come-from-nothing.html`, `question-did-the-universe-create-itself.html`, `question-could-a-force-have-created-the-universe.html`, `question-did-everything-arise-by-chance.html`, `question-who-created-god.html`, `question-could-there-be-multiple-gods.html`, `question-is-the-quran-from-god.html`, `question-does-god-need-our-worship.html`)
- **Spanish (`es/`)**
  - New: `pregunta-existe-un-creador.html`, `pregunta-demuestra-el-big-bang-un-creador.html`, `pregunta-cadena-infinita-de-causas.html`, `pregunta-fisica-cuantica-particulas-de-la-nada.html`, `pregunta-multiverso.html`, `pregunta-mono-maquina-de-escribir.html`, `pregunta-adn-por-azar.html`, `pregunta-argumento-del-ajuste-fino.html`, `pregunta-desafio-del-coran.html`, `pregunta-ha-sido-modificado-el-coran.html`, `pregunta-como-hacerse-musulman.html`, `pregunta-cinco-pilares-del-islam.html`, `pregunta-el-islam-quita-la-libertad.html`
  - Changed: `preguntas.html`, `capitulo-1.html` … `capitulo-6.html` (box only), and the 8 older question pages (`pregunta-puede-algo-surgir-de-la-nada.html`, `pregunta-se-creo-el-universo-a-si-mismo.html`, `pregunta-pudo-una-fuerza-crear-el-universo.html`, `pregunta-surgio-todo-por-azar.html`, `pregunta-quien-creo-a-dios.html`, `pregunta-podria-haber-varios-dioses.html`, `pregunta-es-el-coran-de-dios.html`, `pregunta-necesita-dios-nuestra-adoracion.html`)
- **Portuguese (`pt/`)**
  - New: `pergunta-existe-um-criador.html`, `pergunta-o-big-bang-prova-um-criador.html`, `pergunta-cadeia-infinita-de-causas.html`, `pergunta-fisica-quantica-particulas-do-nada.html`, `pergunta-multiverso.html`, `pergunta-macaco-maquina-de-escrever.html`, `pergunta-dna-por-acaso.html`, `pergunta-argumento-do-ajuste-fino.html`, `pergunta-desafio-do-alcorao.html`, `pergunta-o-alcorao-foi-alterado.html`, `pergunta-como-se-tornar-muculmano.html`, `pergunta-cinco-pilares-do-isla.html`, `pergunta-o-isla-tira-a-liberdade.html`
  - Changed: `perguntas.html`, `capitulo-1.html` … `capitulo-6.html` (box only), and the 8 older question pages (`pergunta-pode-algo-surgir-do-nada.html`, `pergunta-o-universo-criou-a-si-mesmo.html`, `pergunta-uma-forca-poderia-ter-criado-o-universo.html`, `pergunta-tudo-surgiu-por-acaso.html`, `pergunta-quem-criou-deus.html`, `pergunta-poderia-haver-varios-deuses.html`, `pergunta-o-alcorao-e-de-deus.html`, `pergunta-deus-precisa-da-nossa-adoracao.html`)
- **French (`fr/`)**
  - New: `question-existe-t-il-un-createur.html`, `question-le-big-bang-prouve-t-il-un-createur.html`, `question-chaine-infinie-de-causes.html`, `question-physique-quantique-particules-du-neant.html`, `question-multivers.html`, `question-singe-machine-a-ecrire.html`, `question-adn-par-hasard.html`, `question-argument-du-reglage-fin.html`, `question-defi-du-coran.html`, `question-le-coran-a-t-il-ete-modifie.html`, `question-comment-devenir-musulman.html`, `question-cinq-piliers-de-lislam.html`, `question-lislam-prive-t-il-de-liberte.html`
  - Changed: `questions.html`, `chapitre-1.html` … `chapitre-6.html` (box only), and the 8 older question pages (`question-quelque-chose-peut-il-venir-du-neant.html`, `question-lunivers-sest-il-cree-lui-meme.html`, `question-une-force-a-t-elle-pu-creer-lunivers.html`, `question-tout-est-il-apparu-par-hasard.html`, `question-qui-a-cree-dieu.html`, `question-pourrait-il-y-avoir-plusieurs-dieux.html`, `question-le-coran-vient-il-de-dieu.html`, `question-dieu-a-t-il-besoin-de-notre-adoration.html`)
- **Italian (`it/`)**
  - New: `domanda-esiste-un-creatore.html`, `domanda-il-big-bang-dimostra-un-creatore.html`, `domanda-catena-infinita-di-cause.html`, `domanda-fisica-quantistica-particelle-dal-nulla.html`, `domanda-multiverso.html`, `domanda-scimmia-macchina-da-scrivere.html`, `domanda-dna-per-caso.html`, `domanda-argomento-della-regolazione-fine.html`, `domanda-sfida-del-corano.html`, `domanda-il-corano-e-stato-modificato.html`, `domanda-come-diventare-musulmano.html`, `domanda-cinque-pilastri-dellislam.html`, `domanda-lislam-toglie-la-liberta.html`
  - Changed: `domande.html`, `capitolo-1.html` … `capitolo-6.html` (box only), and the 8 older question pages (`domanda-puo-qualcosa-nascere-dal-nulla.html`, `domanda-luniverso-ha-creato-se-stesso.html`, `domanda-una-forza-potrebbe-aver-creato-luniverso.html`, `domanda-tutto-e-nato-per-caso.html`, `domanda-chi-ha-creato-dio.html`, `domanda-potrebbero-esserci-piu-dei.html`, `domanda-il-corano-viene-da-dio.html`, `domanda-dio-ha-bisogno-della-nostra-adorazione.html`)
- **Hindi (`hi/`)**
  - New: `prashn-kya-koi-srishtikarta-hai.html`, `prashn-kya-big-bang-srishtikarta-ko-siddh-karta-hai.html`, `prashn-karanon-ki-anant-shrinkhala.html`, `prashn-quantum-bhautiki-shunya-se-kan.html`, `prashn-multiverse.html`, `prashn-bandar-aur-typewriter.html`, `prashn-kya-dna-sanyog-se-bana.html`, `prashn-sukshm-santulan-ka-tark.html`, `prashn-quran-ki-chunauti.html`, `prashn-kya-quran-badla-gaya.html`, `prashn-muslim-kaise-bane.html`, `prashn-islam-ke-paanch-stambh.html`, `prashn-kya-islam-azadi-chheenta-hai.html`
  - Changed: `prashn.html`, `adhyay-1.html` … `adhyay-6.html` (box only), and the 8 older question pages (`prashn-kya-kuch-shunya-se-aa-sakta-hai.html`, `prashn-kya-brahmand-ne-khud-ko-banaya.html`, `prashn-kya-koi-shakti-brahmand-bana-sakti-thi.html`, `prashn-kya-sab-kuch-sanyog-se-hua.html`, `prashn-bhagwan-ko-kisne-banaya.html`, `prashn-kya-kai-bhagwan-ho-sakte-hain.html`, `prashn-kya-quran-allah-ki-taraf-se-hai.html`, `prashn-kya-bhagwan-ko-hamari-ibadat-ki-zaroorat-hai.html`)
- **German**: all 21 `frage-*.html` pages (changed): only the language links in the page head and the language switcher, so each question page now links to its translations.
- **`sitemap.xml`** (changed): now lists all 211 pages in all languages, each with its language versions. `robots.txt` already points to it.

## Small fixes after Phases 1–5 (commit `eda4a20`)

- **`css/style.css`** (changed): on Hindi pages, small labels (for example "संक्षिप्त उत्तर", the labels above titles, menu, buttons, footer) no longer have wide letter spacing. It used to split Hindi words into pieces ("सं क्षि प्त").
- **Hindi spelling, 11 pages** (changed): the older Hindi question pages and the Hindi FAQ page now use your chapter spelling ईश्वर and क़ुरआन instead of भगवान and कुरान (69 places). The same goes for 4 link titles in the question box under Adhyay 4 and 5. Your chapter text was not touched. Page addresses (for example `prashn-bhagwan-ko-kisne-banaya.html`) stay the same.
  Files: `hi/prashn.html`, `hi/prashn-bhagwan-ko-kisne-banaya.html`, `hi/prashn-kya-kai-bhagwan-ho-sakte-hain.html`, `hi/prashn-kya-quran-allah-ki-taraf-se-hai.html`, `hi/prashn-kya-bhagwan-ko-hamari-ibadat-ki-zaroorat-hai.html`, `hi/prashn-quran-ki-chunauti.html`, `hi/prashn-kya-quran-badla-gaya.html`, `hi/prashn-kya-koi-srishtikarta-hai.html`, `hi/prashn-kya-islam-azadi-chheenta-hai.html`, `hi/prashn-islam-ke-paanch-stambh.html`, `hi/prashn-karanon-ki-anant-shrinkhala.html`, `hi/adhyay-4.html`, `hi/adhyay-5.html` (box only).
- **FAQ intro in all 7 languages** (changed): the intro said every answer is given "Wort für Wort", but the short answers on that page are summaries. As you chose, it now reads: "Zu jeder Frage liest du hier eine kurze Antwort, und mit einem Klick die ganze Antwort aus der Reise — mit einem Wegweiser, …". The subtitle and the Google description now say "Jede Antwort aus der Reise". The 6 translations got the same change.
  Files: `fragen.html`, `en/questions.html`, `es/preguntas.html`, `pt/perguntas.html`, `fr/questions.html`, `it/domande.html`, `hi/prashn.html`.
- **FAQ language links** (changed): `fragen.html`, `en/questions.html` and `es/preguntas.html` told Google only about the DE/EN/ES versions of the FAQ page. Now they name all 7 languages, like the other four.
- **Homepage language links** (changed): `index.html`, `en/index.html`, `es/index.html` named the PT/FR/IT/HI homepages as `/xx/index.html` in the page head. Now they use `/xx/`, like the sitemap and the other homepages. The visible language switcher did not change.
- **`pt/pergunta-o-universo-criou-a-si-mesmo.html`** (changed): typo "Tempo di leitura" → "Tempo de leitura".
- **Top menu on tablets** (changed, in `css/style.css`; found during the final check): between 721 and about 1100 px wide (for example an iPad), the top bar was wider than the screen. "Ressourcen" and the DE … HI language links were cut off at the right and could not be reached. This was already so before Phase 1. Now the menu button (☰) is used up to 1120 px. It contains all stations, Fragen, Ressourcen and all 7 languages. On wider screens nothing changed.

## Phase 6: final check and this file

- **`CHANGES.md`** (new, repo root, not uploaded): this file.

Results of the final check:

- **Links:** all 214 pages, 8,612 links inside the site: 0 broken. Every page's own address (canonical) and its language links (hreflang) point to pages that exist, and every language version names the same set of translations (210 pages). All 211 addresses in `sitemap.xml` load. Every page in a language can be reached within 2 clicks from that language's homepage. 46 of 48 outside links work; see "Worth a look" below for the other two.
- **Google data (JSON-LD):** all 162 blocks are valid. The FAQ block on every FAQ page matches the visible questions and answers exactly.
- **Banned AI phrases** (from the guide, plus the same kind of phrases in ES/PT/FR/IT/HI): none in any text added since Phase 1 (24,649 new lines in 208 files).
- **Chapters:** all 42 chapter files (6 chapters × 7 languages) are unchanged apart from the question box.
- **Screen sizes:** every page (214) at 375, 768 and 1280 px: no sideways scrolling. Up close at all three widths: the homepage, `frage-urknall-schoepfer.html`, `en/question-is-there-a-creator.html` and `hi/prashn-kya-quran-allah-ki-taraf-se-hai.html`. Layout fine, no errors in the browser console, the menu button opens and closes.

## Danish edition (`da/`)

A full Danish version of the site, translated directly from your German text (not from the English), with the same pages as the other languages: 30 pages in `da/`.

- **New, `da/`:** `index.html`, `kapitel-1.html` … `kapitel-6.html`, `ressourcer.html`, `spoergsmaal.html` (FAQ with all 21 questions) and 21 question pages:
  `spoergsmaal-findes-der-en-skaber.html`, `spoergsmaal-kan-noget-opstaa-af-ingenting.html`, `spoergsmaal-har-universet-skabt-sig-selv.html`, `spoergsmaal-beviser-big-bang-en-skaber.html`, `spoergsmaal-uendelig-kaede-af-aarsager.html`, `spoergsmaal-kvantefysik-partikler-af-ingenting.html`, `spoergsmaal-kunne-en-kraft-have-skabt-universet.html`, `spoergsmaal-er-alt-opstaaet-ved-tilfaeldighed.html`, `spoergsmaal-multivers.html`, `spoergsmaal-abe-skrivemaskine.html`, `spoergsmaal-dna-ved-tilfaeldighed.html`, `spoergsmaal-finjustering-af-universet.html`, `spoergsmaal-hvem-skabte-gud.html`, `spoergsmaal-kunne-der-vaere-flere-guder.html`, `spoergsmaal-er-koranen-fra-gud.html`, `spoergsmaal-koranens-udfordring.html`, `spoergsmaal-er-koranen-blevet-aendret.html`, `spoergsmaal-hvordan-bliver-man-muslim.html`, `spoergsmaal-islams-fem-soejler.html`, `spoergsmaal-tager-islam-friheden-fra-en.html`, `spoergsmaal-har-gud-brug-for-vores-tilbedelse.html`.
- **Name and wording:** the site is called "Den Første Årsag". The work is called "rejsen" (the journey), never "bogen".
- **Typing monkey:** the Danish phrase is "EN SKABER" (9 characters, 30 keys incl. Æ, Ø, Å). The numbers were worked out the same way as in the other languages: over 19.6 trillion (in Danish "19,6 billioner") possibilities, over 5 million years.
- **Quran verses:** you chose the Danish translation on alislam.org ("Den Hellige Qur'ān", Islam International Publications, 2024). It is the edition of the Ahmadiyya Muslim Community, translated from Maulawī Sher ʿAlī's English translation; most Sunni scholars, and sites like quran.com, do not accept it as a reliable translation. quran.com has no Danish translation. The verse text is copied word for word from that edition, and a credit line under the verses says where it comes from. That edition counts the Basmala as verse 1, so its verse numbers are one higher (2:163 there is 2:164). The site shows the usual numbers (as on quran.com), and the credit line explains this. If you later want a different Danish translation, only the 8 verses in `da/kapitel-5.html`, `da/kapitel-6.html`, `da/spoergsmaal-er-koranen-fra-gud.html` and `da/spoergsmaal-er-koranen-blevet-aendret.html` need to change.
- **Hadith:** on `da/spoergsmaal-har-gud-brug-for-vores-tilbedelse.html`, the hadith "O Adams søn …" (Tirmidhī 3540, an-Nawawī 42) is quoted word for word from the Danish translation on HadeethEnc.com, with a link. For the hadith of the man who killed 99 people (Bukhārī 3470), no Danish translation from a reliable source could be found. HadeethEnc has no Danish version of it. So it is translated from sunnah.com and labelled "Oversat fra Sahih al-Bukhari 3470 — sunnah.com", the same way the German page labels its own translation.
- **The 7 "Ord for ord fra kapitel …" pages** repeat the Danish chapter text exactly (checked automatically).
- **All other pages** (213 files: all German pages and all EN/ES/PT/FR/IT/HI pages, plus `impressum.html`, `datenschutz.html`, `404.html`) (changed): a "DA" link in the language switcher and, where there is one, a Danish line in the language links in the page head. `en/signs.html` has no translations and was left alone.
- **`js/main.js`** (changed): Danish labels for the parts the script adds (station counter, "I dette kapitel", progress chip, menu button, read-aloud buttons, Quran links). Progress is saved separately for Danish, like the other languages.
- **`css/style.css`** (changed): with 8 languages the top bar needs about 1150 px. The menu button (☰) is now used up to 1180 px instead of 1120 px. On wider screens nothing changed.
- **`sitemap.xml`** (changed): 241 addresses now (the 30 Danish pages added), and every page names its Danish version.

Check: 240 pages with language links, all pointing at each other correctly; all links inside `da/` work; all Google data (JSON-LD) on the Danish pages is valid and repeats the visible "Kort svar" exactly; tested in the browser (Danish labels, menu, verse credit, hadith sources, top bar at 1130–1280 px in all languages).

## Turkish edition (`tr/`) (not committed yet)

A full Turkish version, translated directly from your German text, with the same 30 pages as the other languages.

- **New, `tr/`:** `index.html` (the new homepage with the 5 numbered examples), `bolum-1.html` … `bolum-6.html`, `sorular.html` (FAQ with all 21 questions), `kaynaklar.html` and 21 question pages `soru-….html`. The German → Turkish file names are listed in the shared notes file `tr-slugs.txt`.
- **Name and wording:** the site is called "İlk Sebep", the journey "yolculuk" (never "kitap"), a station "Durak". The reader is addressed with "sen", like "du". "Gott" is "Tanrı" and "Allah" is "Allah", exactly as in your German text, sentence by sentence (also in titles and file names: `soru-kuran-tanridan-mi.html`, `soru-tanrinin-ibadetimize-ihtiyaci-var-mi.html`). Exception: Quran verses stay word for word in the Diyanet translation, which says "Allah" where the German translation says "Gott".
- **Typing monkey:** the Turkish phrase is "İLK SEBEP" (9 characters, 30 keys: the 29 letters of the Turkish alphabet and the space bar). Same maths as Danish: over 19.6 trillion ("19,6 trilyon") possibilities, over 5 million years.
- **Quran verses:** the Diyanet İşleri translation, word for word as published on quran.com, with a credit line under the verses. Hadith "Ey âdemoğlu …" (Tirmidhī 3540) word for word from the Turkish translation on HadeethEnc.com; Bukhārī 3470 word for word from the published Turkish Sahîh-i Buhârî translation as shown on islamidelil.com (the same translation is on islamiokul.com; neither names the translator), credited "Türkçe çeviri: islamidelil.com". Only two typing slips fixed ("kabulolur" → "kabul olur", "Saıd el-Hudrı" → "Said el-Hudri").
- **Font:** Inter only had the basic Latin letters, so ş, ğ and İ appeared in a stand-in font. Added the matching "latin-ext" files (`fonts/inter-400/500/600/700-latin-ext.woff2`, Inter 4.001 from the official @fontsource/inter package, SIL Open Font License, text in `fonts/OFL-Inter.txt`) with `unicode-range` in `css/fonts.css`. The browser only loads them when a page needs those letters. Still self-hosted, no outside requests. `fonts.css?v=` raised to `20261214d` on all pages.
- **All other pages** (243 files, incl. `impressum.html`, `datenschutz.html`, `404.html`): a "TR" link in the language switcher and a Turkish line in the language links in the page head. `en/signs.html` left alone.
- **`js/main.js`:** Turkish labels for everything the script adds. **`sitemap.xml`:** 271 addresses, every page names its Turkish version. **`img/og/tr/`:** 30 share pictures.

## Swedish edition (`sv/`)

A full Swedish version, translated directly from your German text, with the same 30 pages as the other languages.

- **New, `sv/`:** `index.html` (homepage with the 5 numbered examples), `kapitel-1.html` … `kapitel-6.html`, `fragor.html` (FAQ with all 21 questions), `resurser.html` and 21 question pages `fraga-….html` (for example `fraga-finns-det-en-skapare.html`, `fraga-vem-skapade-gud.html`, `fraga-ar-koranen-fran-gud.html`).
- **Name and wording:** the site is called "Den Första Orsaken", the journey "resan" (never "boken"), a station "station". The reader is addressed with "du". "Gott" is "Gud" and "Allah" stays "Allah", as in your German text.
- **Typing monkey:** the Swedish phrase is "EN BÖRJAN" ("a beginning", 9 characters, 30 keys: the 29 letters of the Swedish alphabet and the space bar). Same maths as Danish and Turkish: over 19.6 trillion ("19,6 biljoner") possibilities, over 5 million years.
- **Quran verses:** Knut Bernström's translation *Koranens budskap*, word for word as published on quran.com, with a credit line under the verses. Only two small changes: the capital letters at the start of 2:163 and 39:62 ("ER GUD", "GUD") are written normally, and your `…` cuts on 23:91 and 57:3 are kept. Bernström translates from Muhammad Asad's English commentary edition; it is the Swedish translation quran.com offers.
- **Hadith:** "Adams barn! …" (Tirmidhī 3540) word for word from the Swedish translation on HadeethEnc.com, with a link. Bukhārī 3470 has no Swedish translation from a reliable source, so it is translated from sunnah.com and labelled "Översatt från Sahih al-Bukhari 3470 — sunnah.com", like the German and Danish pages.
- **The 7 "Ord för ord från kapitel …" pages** repeat the Swedish chapter text exactly (checked automatically).
- **All other pages** (272 files, incl. `impressum.html`, `datenschutz.html`, `404.html`): an "SV" link in the language switcher and a Swedish line in the language links in the page head. `en/signs.html` left alone.
- **`js/main.js`:** Swedish labels for everything the script adds (station counter, menu, progress, read-aloud, Quran links). Progress is saved separately for Swedish. `?v=` raised to `20261214e` on all pages.
- **`sitemap.xml`:** 301 addresses, every page names its Swedish version. **`img/og/sv/`:** 30 share pictures.
- **Upload:** the new `sv/` and `img/og/sv/` folders, `js/main.js`, `sitemap.xml` and all changed pages.

## Mobile menu: way back to the homepage

On phones the header only shows the ✦, which few people recognise as a link to the homepage, and the menu had no homepage link at all.

- **`js/main.js`:** the mobile menu now starts with a gold-framed row "Startseite" (house icon, the site name below it, →), in all 10 languages ("Home", "Inicio", "Início", "Accueil", "मुखपृष्ठ", "Forside", "Ana sayfa", "Startsida"). It leads to the homepage of the current language and is left out on the homepage itself.
- **`css/style.css`:** the look of that row.
- **`?v=`** raised to `20261214f` on all pages, so visitors get the new menu straight away.
- **Upload:** `js/main.js`, `css/style.css` and all pages (because of `?v=`).

## `llms.txt` for AI search services

- **New, `llms.txt`** (in the main folder, next to `robots.txt`): a plain list of all 301 pages for AI services such as ChatGPT, Claude or Perplexity, grouped by language: homepage, the six stations, the question overview, the 21 question pages, resources. German and English entries also carry the page description. At the top: what the site is, that the journey was originally written in German and translated with AI, and that every page exists in all 10 languages.
- It is a young proposal; it is not certain that the big AI services read it yet. It costs nothing and changes nothing on the pages.
- **If you add or rename a page later,** the list has to be updated too (ask Claude; it is made from `sitemap.xml` and the page titles).
- **Upload:** only `llms.txt`, into `/public`.

---

## UI/UX review: your picks 4–9 (not committed yet)

What you picked on the review page (`ui-ux-review/index.html`), built in all 8 languages.

- **4 · Homepage ending (Option A).** Under the last line of the argument chain ("Die Frage: Welche Botschaft beschreibt genau diese Ursache?") there is now a closing card: "Finde es heraus", one line ("Die Antwort steht am Ende der Reise. Sechs Stationen, Schritt für Schritt."), the gold button "Mit Station I beginnen →" and the small link "Ich habe eine bestimmte Frage" (to the FAQ page). Translated from the German.
  Files: the 8 homepages (`index.html`, `en/`, `es/`, `pt/`, `fr/`, `it/`, `hi/`, `da/index.html`), `css/home.css`.
- **5 · Phone menu (Option B + language row).** Each station row shows its title and reading time (as on that language's homepage cards). Above the rows: "2 von 6 Stationen gelesen" with a small gold bar, and a gold "Weiter mit Station III →" once someone has started reading (it uses the reading memory the site already had). Read stations get a ✓. Fragen and Ressourcen sit side by side. Below them is the row "🌐 Sprache · Language — Deutsch ›", which opens a list of all languages in their own names (no flags). Esc closes the list, a second Esc closes the menu. This replaces the row of codes. All new words are in the language tables in `js/main.js`.
  Files: `js/main.js`, `css/style.css`.
- **6 · Hindi font.** The Hindi pages now use the self-hosted Tiro Devanagari Hindi, with more line height (1.4) and no fake bold, as in the review.
  File: `css/style.css` (end of the file).
- **7 · Text sizes.** Station card label 12 px and a bit brighter; argument chain labels 12 px; the fact box in the monkey example 15.5 px; footer links 13.5 px / 400; Impressum and Datenschutz 12.5 px / 400; chapter and question text weight 400 on phones (instead of 300).
  Files: `css/style.css`, `css/home.css`.
- **8 · Share pictures (Option B).** Every page in the sitemap (241 pages) now has its own 1200 × 630 picture in the night-and-gold look: "✦ Die Erste Ursache" (in each language), the page's own question or title, and whygodexists.org. Stations also show "Station III". Hindi is set in Tiro. The pictures are JPEGs of 23–60 KB in `img/og/<language>/` (German: `img/og/de/`). Every one of those pages got `og:image`, its width and height, `og:image:alt`, and `twitter:card` = `summary_large_image`. Impressum, Datenschutz and 404 are not indexed, so they got none. No share button (not picked).
  To make the pictures again (for example after a new page or a changed title), run from the repo folder: `node tools/og-images/make-og-images.mjs`, then `python tools/og-images/add-og-tags.py`. It needs Node and Microsoft Edge or Chrome, nothing else. The tools are outside `website/` and are not uploaded.
  Files: all 241 pages (5 lines in the page head), new folder `website/img/og/`, new folder `tools/og-images/`.
- **9 · Five small fixes.**
  - **a** The station header line now reads "9 Min. Lesezeit · Station III von VI"; on phones it is two lines that never break in the middle.
  - **b** "Station" (Estación, Estação, Étape, Tappa, पड़ाव) is now used in the footer (Station I … Station VI instead of "Kapitel I … Der neue Anfang"), in the buttons at the end of each station and question page ("Weiter zu Station IV →", "← Zurück zu Station II"), on the homepage station cards ("Station 1 · 2 Min.") and in the small contents list of Stations V and VI ("In dieser Station"). Your own text was not touched. These stay as they are: page titles, the station header "Station III · Kapitel Drei", the "Wort für Wort aus Kapitel …" labels and the prose.
  - **c** Homepage lines appear 0.08 s after each other (was 0.18 s), never more than 0.6 s in total.
  - **d** "↓ Weiterscrollen" now sits at the very bottom over a dark strip and fades out after about 4 seconds.
  - **e** On computers the row of language codes is now one small button, "🌐 DE ▾", that opens a list of language names (keyboard: ↓ opens it, ↑/↓ move, Esc closes it). The full top bar now fits from 1000 px (before: 1181 px), so an iPad held sideways gets it again. This is the computer half of Option A from point 1 of the review. Without JavaScript the old row of codes stays.
  Files: `js/main.js`, `js/home.js`, `css/style.css`, `css/home.css`, and the footer, end buttons and card labels in 243 pages.

The chapter files changed only in their page head (share picture), the buttons at the end of each station and the footer. The chapter text itself was not touched.

Check: in the browser at 375, 768 and 1280 px (homepage, a station, a question page and the FAQ page in all 8 languages, with the menu and language list open), plus all 244 pages at 375 px: no sideways scrolling, no script errors. The top bar was measured at 1000, 1100 and 1280 px in all languages.

## Before the upload (14 Dec 2026)

- **Fresh CSS and JS for returning visitors.** Every page now loads `css/…` and `js/…` with `?v=20261214` at the end. Browsers that still have the old files saved then fetch the new ones, so the new menu never shows with an old `style.css`. After a later change to a CSS or JS file, raise the number in all pages (search and replace `v=20261214c`, the current number).
- **"Deine Reise" chip no longer covers the Listen button.** On station pages the progress chip now also fades out while the read-aloud bar is on screen (before: only near the footer). File: `js/main.js`.
- **No more "Book" for Google.** The hidden Google block on the 8 homepages now says `"@type": "CreativeWork"` instead of `"Book"`.
- **Old Italian address.** `website/.htaccess` now sends the old misspelled address `it/domanda-una-forza-potrebbe-aver-creato-lumiverso.html` to the new one (permanent redirect, 301). You don't need to delete the old file on the server; it simply is never shown again.

- **Sources on the Quran question pages.** The 16 `TODO Simon` places now have a small source line under the sentence, in all 8 languages:
  - "Challenge of the Quran": the verses 2:23 · 10:38 · 11:13 · 17:88 · 52:33–34, each a link to quran.com.
  - "Has the Quran been changed?": the Birmingham Quran manuscript, radiocarbon-dated to AD 568–645 (University of Birmingham, 2015), and the Tübingen Quran fragment, AD 649–675 (University of Tübingen, 2014), each a link to the university's own page.
  Files: the 16 question pages, `css/style.css` (`.src-note`).
- **Datenschutz:** the broken IONOS terms link now points to `https://www.ionos.de/terms-gtc/terms/` (the IONOS AGB). A new section "Vorlesefunktion" says that the browser may send the read-aloud text to its maker (Google in Chrome, Microsoft in Edge), and the date now reads "Stand: 14. Dezember 2026".
- **Browser cache rules** in `.htaccess`: pages, sitemap and text files are always checked for a newer version; CSS, JS and pictures are kept 30 days, fonts 1 year. This makes return visits faster. CSS and JS still change safely because of the `?v=` number.

- **Note on the German original and AI.** At the very bottom of every page (243 pages, all 8 languages) a small line now says that the journey was originally written in German, that all translations were made with AI, and that parts of the German website were made with AI too. File: the footer of each page, `css/style.css` (`.footer-ai`).
- **Borrowed-book example:** the chain of smileys (🙂 ← 🙂 ← …) on the 8 homepages is now a chain of books (📖 ← 📖 ← …).

## New homepage guidance in all 10 languages (14 Dec 2026)

The homepage change you approved in German is now in all 10 languages (de, en, es, pt, fr, it, hi, da, tr, sv). Drafts and reasoning: `entwuerfe/startseite-wegfuehrung-optionen.html` (repo root, not uploaded).

- **Homepage head** (`index.html` in each language): "✦ The First Cause · The Journey to the Beginning of Everything", the question "Is there a Creator?" as the title, then your Vorwort thesis word for word (intro line, the three points, the conclusion with "an almighty Creator" in bold). Below: "Choose your path" with two cards and identical gold buttons: 5 short examples (approx. 5 min) and 6 stations (approx. 48 min), plus a quiet link for readers who already believe in God, to Station V. The old title line now sits above the example tabs.
- **Examples:** a "So far" card after examples 1–4 that grows by one clue each time; after examples 3 and 4 a small link "Already convinced? On to the Message →". After example 5: "Your five clues" and "And now?" with three choices (Station V, the whole journey from Station I, all questions).
- **Journey map:** each station card now shows its premise in one line; Station V says it is a starting point if you believe in God. The Vorwort and chain-of-reasoning sections at the bottom of the homepage are gone (nothing linked to them); the end block keeps the start button and "I have a specific question".
- **Station I** (`kapitel-1.html`, `en/chapter-1.html`, `es/capitulo-1.html`, `pt/capitulo-1.html`, `fr/chapitre-1.html`, `it/capitolo-1.html`, `hi/adhyay-1.html`, `da/kapitel-1.html`, `tr/bolum-1.html`, `sv/kapitel-1.html`): your Vorwort, word for word as it was on each homepage, now opens the chapter. Nothing else in the chapters changed.
- **Station V** (the 10 `…-5.html` files): a short note for readers who start there without having read Stations I–IV, linking to the five examples and Station I. It is shown only if none of Stations I–V was read before. The text lives in `js/main.js` (`ARRIVAL`), one entry per language.
- **Small fixes:** on the Swedish homepage the "Skip to content" and "Resan ↓" links now point to the right places.
- **Shared files:** `css/home.css`, `css/style.css`, `js/home.js` (the "keep scrolling" hint appears only once the examples are on screen), `js/main.js`. The 30 changed pages load them with `?v=20261214n`. `sitemap.xml`: date 2026-12-14 for these 30 pages.

Check: all 10 homepages at 375 and 1280 px (both buttons, no sideways scrolling, So far / five clues / And now? present, no script errors); Station I shows the Vorwort and Station V the note with an empty browser memory; all 30 changed HTML files have balanced tags.

---

## What you still have to do yourself

1. **Put it live.**
   - Upload the contents of the `website/` folder with FileZilla to IONOS, into `/public`. Overwrite the old files. Upload `css/` and `js/` too, otherwise the new pages look wrong.
   - Upload the new `img/og/` folder and the new `da/` folder too, otherwise the share pictures and the Danish pages are missing.
   - Upload `.htaccess` (it has the new redirect). FileZilla only shows it with "Server → Force showing hidden files"; turn that on, also on your own computer's side.
   - Keep `d1efd61d0d624acebe8352f14098cfb2.txt` in `/public`: it is the IndexNow key. Never delete it.
   - After the upload, open a page and press Ctrl+F5, then check `https://whygodexists.org/da/` and `https://whygodexists.org/img/og/de/index.jpg`.
   - Then run the IndexNow command from `INDEXNOW-ANLEITUNG.txt` in PowerShell (answer 200 = done).
   - Don't upload `CHANGES.md`, `STYLE-NOTES.md`, `INDEXNOW-ANLEITUNG.txt`, `mockups/`, `ui-ux-review/` or `tools/`; they are outside `website/`.
2. **Submit the sitemap** `https://whygodexists.org/sitemap.xml`:
   - in Google Search Console (Sitemaps → add the address → Submit);
   - in Bing Webmaster Tools (Sitemaps → Submit sitemap). Bing feeds ChatGPT search.
3. **Test 3 pages in Google's Rich Results Test** (https://search.google.com/test/rich-results), after the upload:
   - `https://whygodexists.org/fragen.html`: the FAQ page (FAQPage with 21 questions);
   - `https://whygodexists.org/frage-urknall-schoepfer.html`: a new question page (QAPage);
   - `https://whygodexists.org/en/question-is-there-a-creator.html`: an English question page (QAPage).

   The test should find the structured data with no errors. Google only shows FAQ-style results for some sites, so "valid" is the goal here, not a guaranteed rich result.

## Worth a look (found during the check, not changed)

- **Cormorant accents.** In Cormorant Garamond the circumflex sits a little off-centre on some letters ("ê" to the right, "â" to the left). This is how the font is drawn: the current Google Fonts file (version 4.001) is the same as ours and looks the same, so a newer font file would not fix it. Only a different heading font would.
- **Danish Quran verses.** They are still the Ahmadiyya edition (alislam.org). The alternative, "Den Klare Koran" (Tronen.dk, shown on adan.dk), may only be copied with Tronen's permission. Your decision (14 Dec 2026): the Ahmadiyya verses stay for now; you ask Tronen, and once they say yes, the 8 verses in the 4 files are swapped.

---

## AI search optimization (2026-12-17, not yet committed)

Technical only; your chapters and all visible text are byte-for-byte unchanged (checked for all 304 pages). Full details and the recommendations that need your OK: `AI-SEO-REPORT.md` in the repo root.

- **All `.html` files** (changed, inside `<head>` only): structured data (JSON-LD) linking the six stations, the journey, the author and the translations; question pages switched from QAPage to FAQPage; font preload; `?v=20261217a`.
- **`robots.txt`**, **`llms.txt`** (changed), **`llms-full.txt`** in every language folder (new): explicit crawler policy and the full journey text for AI tools.
- **`.htaccess`**, **`css/style.css`**, **`js/main.js`** (changed): compression, caching and safe headers; text visible without JavaScript; the starfield pauses when off-screen.
- **`tools/build-jsonld.py`**, **`tools/build-llms-full.py`** (new): re-run both after any text change.
- **To do for you:** upload these files with FileZilla (with hidden files shown, for `.htaccess`), then submit the sitemap in Google Search Console and Bing Webmaster Tools.

---

## Language button and search (2026-12-20, not yet committed)

Your texts are unchanged. Demo of the design: `entwuerfe/sprache-und-suche-demo.html`.

- **`js/search.js`**, **`search/<lang>.js`** (new): search button at the top of every page, results while typing, jump to the passage with the word highlighted. Runs in the visitor's browser; nothing typed is sent anywhere. The list of related words per language is `IDEAS` at the top of `js/search.js`.
- **`js/main.js`**, **`css/style.css`** (changed): one language button, visible on every screen size. It replaces the old desktop dropdown and the language row in the phone menu.
- **All `.html` files except `404.html`** (changed): load `search.js`; `?v=20261220a`.
- **`en/signs.html`** (changed): language button (the other languages lead to their page "Is the Quran really from God?"), and the slide show opens the right slide for a search result.
- **`tools/build-search-index.py`** (new): **run it after every text change**, then raise the `?v=` number in the HTML files. Otherwise the search shows old text.
- **To do for you:** upload the whole `website/` folder with FileZilla, including the new `search/` folder.

---

## One address per homepage (2026-12-23, not yet committed)

Your texts are unchanged (checked for all 304 pages). Google saw each homepage under two addresses, for example `/en/` and `/en/index.html`.

- **All `.html` files except `404.html`** (changed): links to the homepages now use `/`, `/en/` and so on, never `index.html`; `?v=20261223a`.
- **`js/main.js`**, **`search/<lang>.js`** (changed): same for the links they create.
- **`.htaccess`** (changed): the old addresses ending in `index.html` redirect to the new ones. Not tested on a real server before upload.
- **`tools/build-search-index.py`** (changed): writes homepage addresses without `index.html`.
- **To do for you:** upload the whole `website/` folder with FileZilla, including the hidden `.htaccess`. When you open a page directly from your computer (double-click), links to the homepage now show the folder instead of the page; on the website they work normally.

---

## Approved corrections to the book text (2026-12-23, not yet committed)

The only changes to your text so far. You approved each one after the source check (`QUELLEN-OPTIONEN.html`). German first, then all nine translations, on the station pages and on every question page that repeats the sentence.

- **Station 2:** energy in the universe (final wording by you: "Betrachtet man das Universum als ein geschlossenes System …"). **Station 3:** Moon and tides. **Station 4:** number of stars (ESA range). **Station 5:** protection by the atmosphere, pain receptors (no "90 %"), motion of the sun (Herschel 1783). **Station 6:** German marriage law (1977), House of Wisdom (no numbers).
- **Approved afterwards, same day:** Station 2 speaks of "nutzbare Energie" (heading 1 and the next paragraph) and the battery sentence no longer names the first law; Station 5: Swammerdam showed in 1668 that the "king" bee is a queen.
- **`en/signs.html`** (changed): the Station 5 sentences there too, and the matching "Confirmed" dates (sun 1783, atmosphere "in modern times", bee 1668).
- **`llms-full.txt`** (all languages), **`search/<lang>.js`** (rebuilt); `?v=20261223g` in all `.html` files except `404.html`.
- **`tools/build-llms-full.py`**, **`tools/build-search-index.py`**, **`js/search.js`**, **`js/main.js`** (changed): powers of ten are written 10²² instead of "1022" in the text files and the search, and the voice reader says "10 hoch 22" (in each language).
- **To do for you:** the German manuscript `.txt` in the repo root has the same corrections (your own print file, e.g. Word or PDF, does not). Upload the whole `website/` folder with FileZilla.

---

## Source links in the text, all 10 languages (2026-12-23, not yet committed)

- **`kapitel-2.html` … `kapitel-6.html`** (changed): 11 links on the words that state a fact; the same 11 in each translation. The wording is unchanged.
- **`css/style.css`** (changed): `.source-link`.
- Held back until you decide: NASA eclipses, NASA habitable zone, NASA Earth facts, MacTutor on al-Khwarizmi, Ibn al-Haytham and Ibn Sina.

---

## New question page: If God is good, why is there evil? (2026-12-29, all 10 languages)

- **`en/question-if-god-is-good-why-is-there-evil.html`** (new): the answer to the problem of evil, about 11 minutes, with 16 Quran passages (The Clear Quran) and 10 narrations (Sahih al-Bukhari, Sahih Muslim, at-Tirmidhi, an-Nasa’i, Al-Adab al-Mufrad).
- **`frage-warum-gibt-es-das-boese.html`** (new): the same answer in German. Verses: Bubenheim/Elyas, as on quran.com. Muslim 2577 and al-Bukhari 3166 as published on hadeethenc.com; the other quoted narrations are translated from sunnah.com and labelled "Übersetzt aus".
- **Eight more languages** (new): `es/pregunta-por-que-existe-el-mal.html`, `pt/pergunta-por-que-existe-o-mal.html`, `fr/question-pourquoi-le-mal-existe-t-il.html`, `it/domanda-perche-esiste-il-male.html`, `hi/prashn-burai-kyon-hai.html`, `da/spoergsmaal-hvorfor-findes-det-onde.html`, `tr/soru-kotuluk-neden-var.html`, `sv/fraga-varfor-finns-ondskan.html`, translated from the German page. Verses use each language's existing Quran translation (Hindi and French in the corrected edition on quran.com). Narrations: hadeethenc.com where published, otherwise translated from sunnah.com and labelled. Each language also has a new entry in its question overview, search, sitemap and llms.txt, and a share picture. All ten pages link to each other.
- **`en/questions.html`**, **`fragen.html`** (changed): new entry under "Beyond the journey" / "Über die Reise hinaus". **`sitemap.xml`**, **`llms.txt`** (changed): new pages added. **`img/og/en/`**, **`img/og/de/`**: share pictures. **`search/en.js`**, **`search/de.js`** (rebuilt).
- **All `.html` files except `404.html`** (changed): `?v=20261229a`; the hidden structured data now has the right "last changed" dates (111 pages) and word counts (station pages).
- **To do for you:** upload the whole `website/` folder with FileZilla.

---

## Chinese edition (`zh/`, Simplified Chinese) (2026-12-29)

The site now has 11 languages. Your texts in the other ten languages are unchanged (checked by script on all 314 pages).

- **`zh/`** (new folder, 31 pages): homepage, 6 stations (`zhang-1.html` … `zhang-6.html`), resources (`ziyuan.html`), question overview (`wenti.html`) and 22 question pages (`wenti-….html`), translated directly from the German pages. Also `zh/llms-full.txt`.
- **Verses:** Ma Jian, exactly as on quran.com, with a credit line under the verses.
- **Narrations:** at-Tirmidhi 3540, Muslim 2577 and al-Bukhari 6016 as published in Chinese on hadeethenc.com. Translated by us from sunnah.com and labelled "译自": al-Bukhari 3470, 2444 and 3166 (with "forty years' distance", as you asked; the published Chinese text only says "ten thousand miles"), at-Tirmidhi 3895, Al-Adab al-Mufrad 112, an-Nasa’i 4995, Muslim 2807.
- **Word for God:** 造物主 (Creator) and 神 (God) in the logical part, 真主 as soon as Islam speaks. A line under the verses explains that 真主 means "Allah".
- **Typing monkey:** "DI YI YIN" (第一因, "First Cause", in Latin letters), 9 characters, 27 keys: more than 7.6万亿 (7.6 trillion) possibilities, on average more than 2 million years.
- **`css/style.css`**, **`js/main.js`**, **`js/search.js`** (changed): Chinese fonts from the reader's own device (nothing is loaded from other companies), reading aloud in short pieces, and a search that works without spaces between words. Nothing changes for the other languages.
- **All other `.html` files** (changed): Chinese in the language button, hidden language links for Google, `?v=20261229b`.
- **`sitemap.xml`**, **`llms.txt`**, all **`llms-full.txt`**, **`.htaccess`**, **`404.html`** (changed); **`search/zh.js`**, **`img/og/zh/`** (new: search data and 31 share pictures).
- **`tools/`** (changed): the scripts now know Chinese.
- **To do for you:**
  1. Ask a native Chinese speaker, best a Muslim, to read the pages before the upload, above all the religious words and the shahada in station 6.
  2. Upload the whole `website/` folder with FileZilla, including the hidden `.htaccess`.
  3. Good to know: the site may load slowly or not at all in mainland China. This has not been tested.
