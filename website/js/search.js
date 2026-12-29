/* ============================================================
   DIE ERSTE URSACHE — site search
   Runs entirely in the visitor's browser: nothing typed is sent anywhere.
   The texts come from search/<lang>.js (tools/build-search-index.py),
   loaded only when the search is used.
   ============================================================ */
(function () {
  "use strict";

  var SELF = document.currentScript.src;
  var ROOT = SELF.replace(/js\/search\.js.*$/, "");
  var VERSION = (SELF.match(/\?.*$/) || [""])[0];

  var STOP = {
    de: "der die das den dem des ein eine einen einem einer eines und oder ist sind war es ob wie was zu im in von vom mit auf fur gibt kann konnte konnen konnten idee uber als nicht",
    en: "the a an and or is are was were it of to in on for with that this there be could can like idea about how what does do did as not",
    es: "el la los las un una unos unas y o es son de del en a al con por para que hay puede pueden idea sobre como no",
    pt: "o a os as um uma uns umas e ou sao de do da dos das em no na com por para que ha pode podem ideia sobre como nao",
    fr: "le la les l un une des et ou est sont de du d en au aux a avec pour que qui il y peut idee sur comme ne pas",
    it: "il lo la i gli le un uno una e o sono di del della in nel con per che c ci puo possono idea su come non",
    hi: "का की के है हैं में से को और या एक यह वह क्या पर ने हो था थे",
    da: "den det de en et og eller er var i pa af til med for at der som kan kunne ide om ikke hvad",
    tr: "bir ve veya mi mu midir mudur bu su o da de ile icin var fikri",
    sv: "den det de en ett och eller ar var i pa av till med for att som kan kunde ide om inte vad finns",
    zh: "的 了 吗 呢 吧 啊 是 在 和 与 或 有 没有 什么 为什么 怎么 怎样 如何 谁 可能 可以 能 能够 会 不 也 就 都 这 那 这个 那个 一个 关于 还是 或者 有没有 是不是 会不会 能不能 是否 到底 究竟"
  };
  /* Words that mean the same idea. "*" = only understood when typed, never matched by itself. */
  var IDEAS = {
    de: [["mehrere", "viele", "verschiedene", "zwei", "multiple*"], ["gott", "schopfer", "gottheit", "allah"], ["zufall", "zufallig"], ["urknall", "big bang"], ["anfang", "beginn", "ursprung"], ["koran", "quran*"], ["anbetung", "anbeten", "gebet", "beten*"], ["nichts", "leere*"]],
    en: [["multiple", "several", "many", "two or more", "more than one"], ["god", "creator", "deity", "deities", "allah"], ["chance", "coincidence", "random", "accident"], ["big bang"], ["beginning", "origin", "starting point"], ["quran", "qur’an", "koran*"], ["worship", "prayer", "pray"], ["nothing", "nothingness"]],
    es: [["varios", "multiples", "muchos", "mas de un", "dos o mas"], ["dios", "creador", "ala"], ["azar", "casualidad"], ["big bang"], ["comienzo", "principio", "origen", "inicio"], ["coran"], ["adoracion", "adorar", "oracion"]],
    pt: [["varios", "multiplos", "muitos", "mais de um", "dois ou mais"], ["deus", "criador", "ala"], ["acaso", "coincidencia"], ["big bang"], ["comeco", "principio", "origem", "inicio"], ["alcorao", "corao"], ["adoracao", "adorar", "oracao"]],
    fr: [["plusieurs", "multiples", "deux ou"], ["dieu", "createur", "allah"], ["hasard", "coincidence"], ["big bang"], ["commencement", "debut", "origine"], ["coran"], ["adoration", "adorer", "priere"]],
    it: [["piu di un", "diversi", "molteplici", "due o piu", "piu creatori", "piu dei", "piu*"], ["dio", "creator", "divinita", "piu dei", "allah", "dei*"], ["caso", "casual", "coincidenza"], ["big bang"], ["inizio", "principio", "origine"], ["corano"], ["adorazione", "adorare", "preghiera"]],
    hi: [["कई", "अनेक", "एकाधिक", "दो या"], ["भगवान", "ईश्वर", "सृष्टिकर्ता", "रचयिता", "अल्लाह", "ख़ुदा"], ["संयोग"], ["बिग बैंग", "महाविस्फोट"], ["शुरुआत", "आरंभ", "प्रारंभ"], ["क़ुरआन", "क़ुरान", "कुरान"], ["इबादत", "उपासना", "पूजा"]],
    da: [["flere", "mange", "forskellige", "to eller"], ["gud", "skaber", "allah"], ["tilfældig"], ["big bang"], ["begyndelse", "oprindelse"], ["koran"], ["tilbedelse", "tilbede", "bøn"]],
    tr: [["birden fazla", "birden cok", "bircok", "iki veya", "coklu*", "cok*"], ["tanri", "yaratici", "allah", "ilah"], ["tesaduf", "rastlanti", "sans*"], ["buyuk patlama", "big bang"], ["baslangic", "koken"], ["kuran", "kur’an"], ["ibadet", "dua"]],
    sv: [["flera", "många", "olika", "två eller"], ["gud", "skapare", "allah"], ["slump", "tillfällighet"], ["big bang"], ["början", "ursprung"], ["koran"], ["tillbedjan", "dyrkan", "bön"]],
    zh: [["多个", "两位", "多位", "许多*", "几个*", "不止一个*"], ["神", "造物主", "真主", "安拉", "上帝*", "创造者*", "天主*"], ["偶然", "巧合", "随机", "碰巧"], ["大爆炸", "宇宙大爆炸*", "big bang*"], ["开端", "起点", "起源", "本源"], ["古兰经", "可兰经*", "koran*", "quran*"], ["崇拜", "礼拜", "祈祷", "敬拜*"], ["虚无", "无中", "从无到有*", "空无*"], ["恶", "邪恶*"], ["第一因", "第一原因*", "最初原因*"], ["多重宇宙", "平行宇宙*", "多元宇宙*"], ["圣训", "hadith*"], ["尔撒", "耶稣"], ["穆萨", "摩西"], ["易卜拉欣", "亚伯拉罕"], ["dna", "基因*"], ["苦难", "痛苦", "受苦"], ["精细调节", "微调*", "精细调整*"]]
  };
  var ENDINGS = {
    de: /(en|er|es|e|n|s)$/, en: /(es|s)$/, fr: /(es|s|x)$/, es: /(es|os|as|s|o|a)$/, pt: /(es|os|as|s|o|a)$/,
    it: /[aeio]$/, da: /(erne|ene|en|et|er|e|s)$/, sv: /(arna|erna|orna|en|et|ar|er|or|a|n|s)$/,
    tr: /(larin|lerin|lari|leri|lar|ler|i|u)$/, hi: /[\u093e-\u094c\u0902\u0901]+$/
  };
  var SPECIAL = { "ß": "ss", "æ": "ae", "ø": "o", "ı": "i", "œ": "oe", "ʼ": "’", "'": "’", "‘": "’" };
  /* 10²² in the index is 10<sup>22</sup> in the page: compare both as plain digits */
  "⁰¹²³⁴⁵⁶⁷⁸⁹".split("").forEach(function (c, i) { SPECIAL[c] = String(i); });

  /* Fold case + accents, and remember where each folded character came from */
  function fold(s) {
    var out = "", map = [];
    for (var i = 0; i < s.length; i++) {
      if (s.charCodeAt(i) > 64 && s.charCodeAt(i) < 123) { out += s[i].toLowerCase(); map.push(i); continue; }
      var c = s[i].toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u093c\u00ad]/g, "");
      var f = "";
      for (var k = 0; k < c.length; k++) f += SPECIAL[c[k]] || c[k];
      if (/\s/.test(f)) { if (out[out.length - 1] === " ") continue; f = " "; }
      for (k = 0; k < f.length; k++) { out += f[k]; map.push(i); }
    }
    return { t: out, m: map };
  }
  function f(s) { return fold(s).t; }
  var WORD = /[\p{L}\p{M}\p{N}]/u;

  /* Chinese is written without spaces between words: cut the question into
     words first (known words, then the browser's own word list) */
  var CJK = /[\u3400-\u9fff]/;
  var zhKnown = null, zhWords = null;
  function segment(t) {
    if (!zhKnown) {
      zhKnown = STOP.zh.split(" ");
      IDEAS.zh.forEach(function (g) { g.forEach(function (w) { zhKnown.push(w.replace("*", "")); }); });
      zhKnown = zhKnown.filter(function (w) { return w.length > 1 && CJK.test(w); })
        .sort(function (a, b) { return b.length - a.length; });
      if (window.Intl && Intl.Segmenter) zhWords = new Intl.Segmenter("zh", { granularity: "word" });
    }
    return t.replace(/[\u3400-\u9fff]+/g, function (run) {
      var out = [], buf = "", i = 0;
      function flush() {
        if (!buf) return;
        if (zhWords) Array.from(zhWords.segment(buf)).forEach(function (s) { out.push(s.segment); });
        else out.push(buf);
        buf = "";
      }
      while (i < run.length) {
        var w = zhKnown.filter(function (k) { return run.substr(i, k.length) === k; })[0];
        if (w) { flush(); out.push(w); i += w.length; } else buf += run[i++];
      }
      flush();
      return " " + out.join(" ") + " ";
    }).replace(/\s+/g, " ").trim();
  }
  /* 神 (God) is also part of other words, such as 精神 (mind) */
  var ZH_OTHER = /精神|神经|神圣|神父|神学|神话|神奇|神秘|神情|眼神|神义/;

  function stem(w, lang) {
    if (w.length < (lang === "hi" ? 3 : 4)) return w;
    var r = w.replace(ENDINGS[lang] || /$/, "");
    return r.length >= (/^(en|hi|da|sv)$/.test(lang) ? 3 : 4) ? r : w;
  }

  /* Query -> groups; every group holds the words that count as a match for it */
  function parse(q, lang) {
    var t = f(q.replace(/\^/g, "")).replace(/[^\p{L}\p{M}\p{N}’ ]/gu, " ").replace(/\s+/g, " ").trim();
    if (!t) return null;
    var ideas = (IDEAS[lang] || []).map(function (g) {
      return g.map(function (w) { var star = /\*$/.test(w); return { w: f(w.replace("*", "")), star: star }; });
    });
    var groups = [], used = {}, rest = " " + (lang === "zh" ? segment(t) : t) + " ";
    function addIdea(i, typed) {
      var g = used[i];
      if (!g) {
        g = used[i] = { terms: [] };
        ideas[i].forEach(function (x) { if (!x.star) g.terms.push({ w: x.w, s: 1 }); });
        groups.push(g);
      }
      if (typed) g.terms.unshift({ w: typed, s: 3 });
    }
    var consumed = [];
    ideas.forEach(function (g, i) {
      g.forEach(function (x) {
        if (x.w.indexOf(" ") > 0 && rest.indexOf(" " + x.w + " ") >= 0) { consumed.push(x.w); addIdea(i, x.w); }
      });
    });
    consumed.forEach(function (w) { rest = rest.replace(" " + w + " ", "  "); });
    var words = rest.trim().split(/\s+/).filter(Boolean);
    var stop = " " + (STOP[lang] || "") + " ";
    var main = words.filter(function (w) { return stop.indexOf(" " + w + " ") < 0; });
    if (lang === "zh") { /* a leftover single character says little beside real words */
      var known = function (w) { return w.length > 1 || !CJK.test(w) || ideas.some(function (g) { return g.some(function (x) { return x.w === w; }); }); };
      if (main.some(known)) main = main.filter(known);
    }
    if (!main.length && !groups.length) main = words;
    main.forEach(function (w) {
      var st = stem(w, lang), hit = -1, star = false;
      ideas.forEach(function (g, i) {
        g.forEach(function (x) {
          if (hit >= 0 || x.w.indexOf(" ") > 0) return;
          if (x.w === w || stem(x.w, lang) === st) { hit = i; star = x.star; }
        });
      });
      if (hit >= 0) { addIdea(hit, star ? null : w); if (!star && st !== w) used[hit].terms.push({ w: st, s: 2 }); return; }
      var terms = [{ w: w, s: 3 }];
      if (st !== w) terms.push({ w: st, s: 2 });
      /* "Schoepfer" typed without umlaut keys */
      if (/(ae|oe|ue)/.test(w)) terms.push({ w: w.replace(/(a|o|u)e/g, "$1"), s: 3 });
      groups.push({ terms: terms });
    });
    return { groups: groups, phrase: t, english: lang === "en", zh: lang === "zh", compounds: /^(de|da|sv|hi)$/.test(lang) };
  }

  /* All matches of one term in folded text, widened to whole words */
  function occurrences(t, term, P) {
    var res = [], i = -1, w = term.w;
    while ((i = t.indexOf(w, i + 1)) >= 0) {
      if (P.zh) { /* no word borders to look for, except around Latin words (的DNA) */
        var e = i + w.length;
        if (!CJK.test(w)) {
          if (i && /[a-z0-9]/.test(t[i - 1])) continue;
          while (e < t.length && /[a-z0-9]/.test(t[e])) e++;
        } else if (w === "神" && ZH_OTHER.test(t.slice(Math.max(0, i - 1), i + 2))) continue;
        res.push({ a: i, b: e, s: term.s });
        continue;
      }
      var start = i === 0 || !WORD.test(t[i - 1]);
      if (!start && (!P.compounds || term.s < 3 || w.length < 4)) continue;
      var a = i, b = i + w.length;
      while (a > 0 && WORD.test(t[a - 1])) a--;
      if (!start && i - a < 5) continue; /* Lieblings|kaffee yes, s|kaffe no */
      while (b < t.length && WORD.test(t[b])) b++;
      if (term.s < 3 && w.length <= 3 && b - a > w.length + (P.english ? 2 : 3)) continue; /* seas -> sea, not search */
      res.push({ a: a, b: b, s: start ? term.s : 2 });
    }
    return res;
  }
  function match(folded, P) {
    var ranges = [], score = 0, got = 0, firsts = [];
    P.groups.forEach(function (g) {
      var best = 0, all = [];
      g.terms.forEach(function (term) {
        occurrences(folded.t, term, P).forEach(function (r) { best = Math.max(best, r.s); all.push(r); });
      });
      if (best) { got++; score += best; firsts.push(all); ranges = ranges.concat(all); }
    });
    if (!got) return null;
    ranges.sort(function (x, y) { return x.a - y.a || y.b - x.b; });
    var merged = [];
    ranges.forEach(function (r) {
      var l = merged[merged.length - 1];
      if (l && (r.a < l.b || (P.zh && r.a === l.b) || folded.t.slice(l.b, r.a) === " ")) { l.b = Math.max(l.b, r.b); return; }
      merged.push({ a: r.a, b: r.b });
    });
    if (P.groups.length > 1 && got === P.groups.length) {
      var near = 1e9;
      firsts[0].forEach(function (x) { firsts[1].forEach(function (y) { near = Math.min(near, Math.abs(x.a - y.a)); }); });
      if (near < 25) score += 4; else if (near < 80) score += 2;
    }
    if ((P.phrase.indexOf(" ") > 0 || (P.zh && P.groups.length > 1)) && folded.t.indexOf(P.phrase) >= 0) score += 4;
    var m = folded.m;
    return {
      full: got === P.groups.length, got: got, score: score,
      ranges: merged.map(function (r) { return { a: m[r.a], b: m[r.b - 1] + 1 }; })
    };
  }
  /* One Chinese character can be a whole word */
  function tooShort(q) { return q.length < 2 && !CJK.test(q); }
  function find(pages, q, lang) {
    var P = parse(q, lang);
    if (!P || tooShort(P.phrase)) return { full: [], part: [] };
    var full = [], part = [];
    pages.forEach(function (p) {
      var hits = [];
      p.blocks.forEach(function (b) {
        var r = match(b.f, P);
        if (!r) return;
        r.level = b.level; r.text = b.text;
        r.score *= b.level === 1 ? 2.2 : b.level === 2 ? 1.4 : 1;
        hits.push(r);
      });
      var fh = hits.filter(function (h) { return h.full; });
      var use = fh.length ? fh : hits;
      if (!use.length) return;
      var top = Math.max.apply(null, use.map(function (h) { return h.score; }));
      var item = { page: p, hits: use, score: top + Math.log(use.length) * 0.5 + (p.station ? 1 : 0) };
      (fh.length ? full : part).push(item);
    });
    var by = function (a, b) { return b.score - a.score; };
    return { full: full.sort(by), part: part.sort(by) };
  }

  /* ============================================================
     Page side: button, panel, results, landing on the word
     ============================================================ */
  var tools = document.querySelector(".topnav .site-tools");
  if (!tools) return;
  var startHash = location.hash; /* the slide show (signs.html) rewrites it */
  var lang = (document.documentElement.getAttribute("lang") || "de").slice(0, 2);
  var NAMES = {
    de: "Deutsch", en: "English", es: "Español", pt: "Português", fr: "Français",
    it: "Italiano", hi: "हिन्दी", da: "Dansk", tr: "Türkçe", sv: "Svenska", zh: "简体中文"
  };
  if (!NAMES[lang]) return;

  /* Order: button, placeholder, "for example", count, nothing found, other
     languages, more, similar, close, next, previous, one passage */
  var L = {
    de: ["Suchen", "Wort oder Thema suchen …", "Zum Beispiel", "{n} Stellen auf {p} Seiten", "Nichts gefunden für „{q}“. Versuche ein anderes Wort.", "Auf Deutsch nicht gefunden, aber hier:", "{n} weitere Stellen", "Kein genauer Treffer. Ähnliche Stellen:", "Schließen", "Nächste Stelle", "Vorherige Stelle", "1 Stelle"],
    en: ["Search", "Search a word or topic …", "For example", "{n} passages on {p} pages", "Nothing found for “{q}”. Try another word.", "Not found in English, but here:", "{n} more passages", "No exact match. Similar passages:", "Close", "Next passage", "Previous passage", "1 passage"],
    es: ["Buscar", "Busca una palabra o un tema …", "Por ejemplo", "{n} pasajes en {p} páginas", "No se encontró nada para «{q}». Prueba con otra palabra.", "No aparece en español, pero sí aquí:", "{n} pasajes más", "Sin coincidencia exacta. Pasajes similares:", "Cerrar", "Pasaje siguiente", "Pasaje anterior", "1 pasaje"],
    pt: ["Buscar", "Busque uma palavra ou um tema …", "Por exemplo", "{n} trechos em {p} páginas", "Nada encontrado para “{q}”. Tente outra palavra.", "Não encontrado em português, mas aqui:", "Mais {n} trechos", "Sem resultado exato. Trechos parecidos:", "Fechar", "Próximo trecho", "Trecho anterior", "1 trecho"],
    fr: ["Rechercher", "Cherche un mot ou un thème …", "Par exemple", "{n} passages sur {p} pages", "Aucun résultat pour « {q} ». Essaie un autre mot.", "Introuvable en français, mais ici :", "{n} autres passages", "Pas de résultat exact. Passages proches :", "Fermer", "Passage suivant", "Passage précédent", "1 passage"],
    it: ["Cerca", "Cerca una parola o un tema …", "Per esempio", "{n} passaggi su {p} pagine", "Nessun risultato per “{q}”. Prova un’altra parola.", "Non trovato in italiano, ma qui:", "Altri {n} passaggi", "Nessun risultato esatto. Passaggi simili:", "Chiudi", "Passaggio successivo", "Passaggio precedente", "1 passaggio"],
    hi: ["खोजें", "कोई शब्द या विषय खोजें …", "उदाहरण के लिए", "{p} पृष्ठों पर {n} अंश", "“{q}” के लिए कुछ नहीं मिला। कोई और शब्द आज़माएँ।", "हिन्दी में नहीं मिला, लेकिन यहाँ है:", "{n} और अंश", "सटीक परिणाम नहीं। मिलते-जुलते अंश:", "बंद करें", "अगला अंश", "पिछला अंश", "1 अंश"],
    da: ["Søg", "Søg efter et ord eller emne …", "For eksempel", "{n} steder på {p} sider", "Intet fundet for “{q}”. Prøv et andet ord.", "Ikke fundet på dansk, men her:", "{n} steder mere", "Intet præcist resultat. Lignende steder:", "Luk", "Næste sted", "Forrige sted", "1 sted"],
    tr: ["Ara", "Bir kelime veya konu ara …", "Örneğin", "{p} sayfada {n} yer", "“{q}” için sonuç yok. Başka bir kelime dene.", "Türkçede bulunamadı, ama burada var:", "{n} yer daha", "Tam eşleşme yok. Benzer yerler:", "Kapat", "Sonraki yer", "Önceki yer", "1 yer"],
    sv: ["Sök", "Sök efter ett ord eller ämne …", "Till exempel", "{n} ställen på {p} sidor", "Inget hittades för ”{q}”. Prova ett annat ord.", "Hittades inte på svenska, men här:", "{n} ställen till", "Ingen exakt träff. Liknande ställen:", "Stäng", "Nästa ställe", "Föregående ställe", "1 ställe"],
    zh: ["搜索", "搜索词语或主题……", "例如", "{p}个页面中的{n}处", "没有找到“{q}”。请换一个词试试。", "中文页面中没有找到，但这里有：", "另外{n}处", "没有完全匹配的结果。相近的内容：", "关闭", "下一处", "上一处", "1处"]
  }[lang];
  var EXAMPLES = {
    de: ["Kaffee", "mehrere Götter", "Urknall", "Zufall"],
    en: ["coffee", "multiple gods", "Big Bang", "chance"],
    es: ["café", "varios dioses", "Big Bang", "azar"],
    pt: ["café", "vários deuses", "Big Bang", "acaso"],
    fr: ["café", "plusieurs dieux", "Big Bang", "hasard"],
    it: ["caffè", "più dei", "Big Bang", "caso"],
    hi: ["कॉफ़ी", "कई भगवान", "बिग बैंग", "संयोग"],
    da: ["kaffe", "flere guder", "Big Bang", "tilfældighed"],
    tr: ["kahve", "birden fazla tanrı", "Büyük Patlama", "tesadüf"],
    sv: ["kaffe", "flera gudar", "Big Bang", "slump"],
    zh: ["咖啡", "多个神", "大爆炸", "偶然"]
  }[lang];

  var MAG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>';
  function chevron(d) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  }
  function make(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html) e.innerHTML = html;
    if (tag === "button") e.type = "button";
    return e;
  }
  function esc(s) {
    return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }

  /* ---------- Index files: search/<lang>.js, loaded only when needed ---------- */
  var loading = {};
  window.firstCauseSearch = function (code, pages) {
    loading[code].pages = pages.map(function (p) {
      return {
        lang: code, path: p[0], label: p[1], station: p[2] === 1, title: p[3],
        blocks: p[4].map(function (b) {
          var level = +b[0], text = b.slice(1);
          return { level: level, text: text, f: fold(text) };
        })
      };
    });
  };
  function pagesOf(code) {
    if (!loading[code]) {
      var job = loading[code] = {};
      job.promise = new Promise(function (resolve, reject) {
        var s = document.createElement("script");
        s.src = ROOT + "search/" + code + ".js" + VERSION;
        s.onload = function () { job.pages ? resolve(job.pages) : reject(); };
        s.onerror = function () { delete loading[code]; s.remove(); reject(); };
        document.head.appendChild(s);
      });
    }
    return loading[code].promise;
  }

  /* ---------- Button + panel ---------- */
  var openBtn = make("button", "st-btn st-search", MAG + '<span class="st-txt">' + L[0] + "</span>");
  openBtn.setAttribute("aria-label", L[0]);
  openBtn.setAttribute("aria-haspopup", "dialog");
  tools.insertBefore(openBtn, tools.firstChild);

  var panel = make("div", "sp");
  panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-label", L[0]);
  var box = make("div", "sp-box");
  var top = make("div", "sp-top", MAG);
  var body = make("div", "sp-body");
  var input = make("input", "sp-in");
  input.type = "search";
  input.placeholder = L[1];
  input.setAttribute("aria-label", L[1]);
  input.setAttribute("enterkeyhint", "search");
  input.autocomplete = "off";
  input.spellcheck = false;
  var closeBtn = make("button", "sp-x", "&times;");
  closeBtn.setAttribute("aria-label", L[8]);
  top.appendChild(input);
  top.appendChild(closeBtn);
  box.appendChild(top);
  box.appendChild(body);
  panel.appendChild(box);
  document.body.appendChild(panel);

  function snippet(hit) {
    var t = hit.text, r = hit.ranges, a = 0, b = t.length;
    if (CJK.test(t)) { /* no spaces to cut at: start after a punctuation mark if one is near */
      if (t.length > 100) {
        a = Math.max(0, r[0].a - 30);
        var stop = a ? t.slice(a, r[0].a).search(/[，。！？；：]/) : -1;
        if (stop >= 0) a += stop + 1;
        b = Math.max(Math.min(t.length, a + 90), r[0].b);
      }
    } else if (t.length > 190) {
      a = Math.max(0, r[0].a - 60);
      b = Math.min(t.length, a + 180);
      if (a) a = t.indexOf(" ", a) + 1;
      if (b < t.length) b = Math.max(t.lastIndexOf(" ", b), r[0].b);
    }
    var out = a ? "… " : "", p = a;
    r.forEach(function (k) {
      if (k.a < p || k.b > b) return;
      out += esc(t.slice(p, k.a)) + "<mark>" + esc(t.slice(k.a, k.b)) + "</mark>";
      p = k.b;
    });
    return out + esc(t.slice(p, b)) + (b < t.length ? " …" : "");
  }

  var selected = -1, run = 0, timer = null, slowTimer = null;
  function hitLinks() { return Array.prototype.slice.call(body.querySelectorAll(".sp-hit")); }
  function select(i, scroll) {
    var els = hitLinks();
    if (!els.length) { selected = -1; return; }
    selected = (i + els.length) % els.length;
    els.forEach(function (e, k) { e.classList.toggle("is-on", k === selected); });
    if (scroll) els[selected].scrollIntoView({ block: "nearest", behavior: "instant" });
  }
  function note(text) {
    var p = make("p", "sp-info");
    p.setAttribute("role", "status");
    p.textContent = text;
    body.appendChild(p);
  }
  function list(items, withLang, q) {
    items.forEach(function (it) {
      var p = it.page, sec = make("section", "sp-page");
      sec.lang = p.lang;
      sec.appendChild(make("h3", "", "<small>" + esc((withLang ? NAMES[p.lang] + " · " : "") + p.label) + "</small>" + esc(p.title)));
      /* The page title is already shown above its passages */
      var shown = it.hits.map(function (k, i) { return { k: k, i: i }; })
        .filter(function (x) { return x.k.level !== 1 || it.hits.length === 1; });
      function add(x) {
        var a = make("a", "sp-hit", snippet(x.k));
        a.href = ROOT + p.path + "#q=" + encodeURIComponent(q) + "&n=" + (x.i + 1);
        sec.appendChild(a);
      }
      shown.slice(0, 2).forEach(add);
      if (shown.length > 2) {
        var more = make("button", "sp-more", "+ " + (shown.length === 3 ? L[11] : L[6].replace("{n}", shown.length - 2)));
        more.addEventListener("click", function () {
          var from = sec.querySelectorAll(".sp-hit").length;
          more.remove();
          shown.slice(2).forEach(add);
          sec.querySelectorAll(".sp-hit")[from].focus();
        });
        sec.appendChild(more);
      }
      body.appendChild(sec);
    });
  }
  function clean() { body.innerHTML = ""; body.scrollTop = 0; }

  function showExamples() {
    clean();
    note(L[2]);
    var chips = make("div", "sp-chips");
    EXAMPLES.forEach(function (w) {
      var b = make("button");
      b.textContent = w;
      b.addEventListener("click", function () { input.value = w; search(); input.focus(); });
      chips.appendChild(b);
    });
    body.appendChild(chips);
  }

  function search() {
    var q = input.value.trim(), my = ++run;
    clearTimeout(timer);
    clearTimeout(slowTimer);
    selected = -1;
    if (tooShort(q)) { showExamples(); return Promise.resolve(); }
    return pagesOf(lang).then(function (pages) {
      if (my !== run) return;
      var r = find(pages, q, lang);
      clean();
      if (r.full.length) {
        var n = r.full.reduce(function (sum, i) { return sum + i.hits.length; }, 0);
        note(n === 1 ? L[11] : L[3].replace("{n}", n).replace("{p}", r.full.length));
        list(r.full, false, q);
        select(0);
        return;
      }
      /* Nothing in this language: look in the others, once typing has stopped */
      slowTimer = setTimeout(function () {
        var others = Object.keys(NAMES).filter(function (c) { return c !== lang; });
        Promise.all(others.map(function (c) {
          return pagesOf(c).then(function (pg) { return find(pg, q, c).full.slice(0, 4); }, function () { return []; });
        })).then(function (all) {
          if (my !== run) return;
          var found = [].concat.apply([], all).sort(function (a, b) { return b.score - a.score; });
          clean();
          if (found.length) { note(L[5]); list(found.slice(0, 8), true, q); }
          else if (r.part.length) { note(L[7]); list(r.part.slice(0, 8), false, q); }
          else note(L[4].replace("{q}", q));
          select(0);
        });
      }, 350);
    }, function () {
      if (my === run) { clean(); note(L[4].replace("{q}", q)); }
    });
  }

  function open(q) {
    panel.hidden = false;
    document.body.style.overflow = "hidden";
    input.value = q || "";
    search();
    input.focus();
    input.select();
  }
  function close() {
    panel.hidden = true;
    document.body.style.overflow = "";
    run++;
    clearTimeout(timer);
    clearTimeout(slowTimer);
  }
  function closeAndReturn() { close(); openBtn.focus({ preventScroll: true }); }

  openBtn.addEventListener("click", function () { open(""); });
  openBtn.addEventListener("pointerenter", function () { pagesOf(lang).catch(function () {}); }, { once: true });
  closeBtn.addEventListener("click", closeAndReturn);
  panel.addEventListener("click", function (e) {
    if (e.target === panel) { closeAndReturn(); return; }
    var a = e.target.closest(".sp-hit");
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    var u = new URL(a.href);
    if (samePage(u)) {
      e.preventDefault();
      close();
      history.pushState(null, "", u.href);
      land(u.hash);
    } else {
      close(); /* so the panel is not open when the reader comes back */
    }
  });
  input.addEventListener("input", function (e) {
    clearTimeout(timer);
    /* Chinese keyboards show the Latin letters first: wait for the characters */
    if (lang === "zh" && e.isComposing && /[a-z]$/i.test(input.value)) return;
    timer = setTimeout(search, 90);
  });
  if (lang === "zh") input.addEventListener("compositionend", function () { clearTimeout(timer); timer = setTimeout(search, 90); });
  /* Typing and scrolling in the panel must not turn slides behind it */
  ["wheel", "touchstart", "touchend"].forEach(function (ev) {
    panel.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true });
  });
  panel.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") e.stopPropagation();
    if (e.key === "Tab") {
      var els = [input, closeBtn].concat(Array.prototype.slice.call(body.querySelectorAll("a, button")));
      var i = els.indexOf(document.activeElement);
      e.preventDefault();
      els[(i + (e.shiftKey ? -1 : 1) + els.length) % els.length].focus();
    }
    if (e.target !== input || e.isComposing) return;
    if (e.key === "ArrowDown") { e.preventDefault(); select(selected + 1, true); }
    else if (e.key === "ArrowUp") { e.preventDefault(); select(selected - 1, true); }
    else if (e.key === "Enter") {
      e.preventDefault();
      var go = function () { var t = hitLinks()[Math.max(selected, 0)]; if (t) t.click(); };
      if (timer && input.value.trim() !== lastShown()) search().then(go); else go();
    }
  });
  /* Query the visible results belong to */
  function lastShown() {
    var a = body.querySelector(".sp-hit");
    return a ? new URLSearchParams(new URL(a.href).hash.slice(1)).get("q") : null;
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (!panel.hidden) closeAndReturn(); else if (unmark) unmark(true);
    } else if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k" && panel.hidden) {
      e.preventDefault();
      open("");
    }
  });

  /* ---------- Landing on the word: page.html#q=Kaffee&n=2 ----------
     n = which of the page's matching passages to show first. The passages
     are found again in the live page with the same rules as
     tools/build-search-index.py, so no ids are needed in the HTML. */
  function samePage(u) {
    var c = function (p) { return p.replace(/index\.html$/, ""); };
    return u.origin === location.origin && c(u.pathname) === c(location.pathname);
  }
  var INLINE = /^(SPAN|A|B|STRONG|EM|I|SMALL|SUP|SUB|BR|Q|CITE|U|ABBR|TIME|WBR|MARK)$/;
  var SKIP = ".next-chapter,.station-fragen,.verwandt,.weiter,.ex-sofar,.ex-tabs,.ex-after,.ex-scene,.side-dots,.chapter-meta,[aria-hidden=true]:not(.slide),button,script,svg,nav,footer,.home-paths" +
    /* added by main.js, so not in the index */
    ",.arrival-note,.chapter-toc,.tts-bar,.resume-banner";
  function isBlock(e) {
    if (INLINE.test(e.tagName) || !e.textContent.trim()) return false;
    return !Array.prototype.some.call(e.querySelectorAll("*"), function (k) {
      return !INLINE.test(k.tagName) && !k.closest("svg,button") && k.textContent.trim();
    });
  }
  function liveBlocks() {
    return Array.prototype.filter.call(document.querySelectorAll("h1, main *, .home-head *"), function (e) {
      return !e.closest(SKIP) && isBlock(e);
    });
  }

  var unmark = null;
  function wrap(el, ranges, firstId) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, pos = 0, jobs = [];
    while ((n = walker.nextNode())) {
      ranges.forEach(function (r, i) {
        var a = Math.max(r.a, pos) - pos, b = Math.min(r.b, pos + n.data.length) - pos;
        if (a < b) jobs.push({ n: n, a: a, b: b, id: firstId + i });
      });
      pos += n.data.length;
    }
    jobs.reverse().forEach(function (j) {
      var t = j.n.splitText(j.a);
      t.splitText(j.b - j.a);
      var m = make("mark", "hl");
      m.setAttribute("data-hl", j.id);
      t.parentNode.replaceChild(m, t);
      m.appendChild(t);
    });
  }
  /* Make the passage visible: homepage example tab, accordion, scroll reveal */
  function reveal(el) {
    var ex = el.closest(".ex-panel");
    if (ex) {
      var tab = document.getElementById(ex.getAttribute("aria-labelledby"));
      if (tab && tab.getAttribute("aria-selected") !== "true") tab.click();
      ex.querySelectorAll(".rv").forEach(function (r) { r.classList.add("in"); });
    }
    var slide = el.closest(".deck .slide");
    if (slide) slide.dispatchEvent(new CustomEvent("showslide", { bubbles: true }));
    var d = el.closest("details");
    if (d) d.open = true;
    var rv = el.closest(".reveal");
    if (rv) rv.classList.add("is-visible");
  }

  function land(hash) {
    if (unmark) unmark(false);
    if (!/^#q=/.test(hash)) return;
    var args = new URLSearchParams(hash.slice(1));
    var q = (args.get("q") || "").slice(0, 100), nth = parseInt(args.get("n"), 10) || 1;
    var P = parse(q, lang);
    if (!P || tooShort(P.phrase)) return;
    var hits = [];
    liveBlocks().forEach(function (el) {
      var r = match(fold(el.textContent), P);
      if (r) hits.push({ el: el, r: r });
    });
    var full = hits.filter(function (x) { return x.r.full; });
    if (full.length) hits = full;
    if (!hits.length) return;
    var total = 0, first = 0;
    hits.forEach(function (x, i) {
      if (i === Math.min(nth, hits.length) - 1) first = total;
      wrap(x.el, x.r.ranges, total);
      total += x.r.ranges.length;
    });

    var bar = make("div", "fb");
    var again = make("button", "fb-q", MAG + "<span>" + esc(q) + "</span>");
    again.setAttribute("aria-label", L[0] + ": " + q);
    var num = make("span", "fb-n");
    num.setAttribute("role", "status");
    var up = make("button", "", chevron("M5 15l7-7 7 7"));
    var down = make("button", "", chevron("M5 9l7 7 7-7"));
    var x = make("button", "", "&times;");
    up.setAttribute("aria-label", L[10]);
    down.setAttribute("aria-label", L[9]);
    x.setAttribute("aria-label", L[8]);
    [again, num, up, down, x].forEach(function (e) { bar.appendChild(e); });
    document.body.appendChild(bar);
    document.body.classList.add("fb-on");

    var now = first, touched = false;
    function show(i) {
      now = (i + total) % total;
      document.querySelectorAll("mark.hl").forEach(function (m) {
        m.classList.toggle("is-now", +m.getAttribute("data-hl") === now);
      });
      num.textContent = (now + 1) + " / " + total;
      var m = document.querySelector('mark.hl[data-hl="' + now + '"]');
      var go = function () {
        if (!m.isConnected) return;
        reveal(m);
        m.scrollIntoView({ block: "center", behavior: "instant" });
      };
      go();
      setTimeout(go, 60); /* after an example tab has switched */
    }
    ["wheel", "touchmove", "keydown"].forEach(function (ev) {
      window.addEventListener(ev, function () { touched = true; }, { once: true, passive: true });
    });
    unmark = function (dropHash) {
      document.querySelectorAll("mark.hl").forEach(function (m) {
        var p = m.parentNode;
        while (m.firstChild) p.insertBefore(m.firstChild, m);
        m.remove();
        p.normalize();
      });
      bar.remove();
      document.body.classList.remove("fb-on");
      unmark = null;
      if (dropHash) history.replaceState(null, "", location.pathname + location.search);
    };
    up.addEventListener("click", function () { touched = true; show(now - 1); });
    down.addEventListener("click", function () { touched = true; show(now + 1); });
    x.addEventListener("click", function () { unmark(true); });
    again.addEventListener("click", function () { open(q); });
    show(first);
    /* Late fonts change line breaks: centre once more, unless the reader moved on */
    var mine = unmark;
    if (document.fonts) document.fonts.ready.then(function () { if (!touched && unmark === mine) show(first); });
  }
  window.addEventListener("popstate", function () { land(location.hash); });
  if (document.querySelector(".deck")) {
    document.addEventListener("DOMContentLoaded", function () { land(startHash); }); /* once the slide show runs */
  } else {
    land(startHash);
  }
})();
