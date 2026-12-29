/* ============================================================
   DIE ERSTE URSACHE — shared interactions
   ============================================================ */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Starfield ---------- */
  var canvas = document.getElementById("stars");
  if (canvas && !reducedMotion) {
    var ctx = canvas.getContext("2d");
    var stars = [];
    var shooting = [];
    var w, h, dpr;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var rect = canvas.parentElement.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initStars();
    }

    function initStars() {
      stars = [];
      var count = Math.min(260, Math.floor((w * h) / 4200));
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.15 + 0.25,
          base: Math.random() * 0.55 + 0.25,
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.0012 + 0.0004,
          drift: Math.random() * 0.02 + 0.005,
          gold: Math.random() < 0.12
        });
      }
    }

    function maybeShoot() {
      if (Math.random() < 0.004 && shooting.length < 2) {
        shooting.push({
          x: Math.random() * w * 0.8 + w * 0.1,
          y: Math.random() * h * 0.35,
          vx: -(Math.random() * 5 + 4),
          vy: Math.random() * 2.4 + 1.6,
          life: 1
        });
      }
    }

    /* Only animate while the starfield can be seen: stop when the tab is
       in the background or the hero has scrolled out of view, so long
       chapter pages don't redraw an invisible canvas while being read. */
    var last = 0;
    var running = false;
    var inView = true;
    function canRun() { return inView && !document.hidden; }
    function start() {
      if (running || !canRun()) return;
      running = true;
      last = performance.now();
      requestAnimationFrame(frame);
    }
    function frame(t) {
      if (!canRun()) { running = false; return; }
      var dt = Math.min(Math.max(t - last, 0), 50);
      last = t;
      ctx.clearRect(0, 0, w, h);

      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        s.phase += s.speed * dt;
        s.y += s.drift * (dt / 16.7) * 0.15;
        if (s.y > h + 2) s.y = -2;
        var a = s.base + Math.sin(s.phase) * 0.3;
        if (a < 0.05) a = 0.05;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.gold
          ? "rgba(224, 195, 130," + a + ")"
          : "rgba(226, 232, 245," + a + ")";
        ctx.fill();
      }

      maybeShoot();
      for (var j = shooting.length - 1; j >= 0; j--) {
        var m = shooting[j];
        m.x += m.vx * (dt / 16.7);
        m.y += m.vy * (dt / 16.7);
        m.life -= 0.012 * (dt / 16.7);
        if (m.life <= 0) { shooting.splice(j, 1); continue; }
        var grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 9, m.y - m.vy * 9);
        grad.addColorStop(0, "rgba(240, 230, 200," + 0.75 * m.life + ")");
        grad.addColorStop(1, "rgba(240, 230, 200, 0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * 9, m.y - m.vy * 9);
        ctx.stroke();
      }

      requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", start);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[entries.length - 1].isIntersecting;
        start();
      }).observe(canvas);
    }
    start();
  }

  /* ---------- Reading progress ---------- */
  var fill = document.querySelector(".progress-track span");
  var nav = document.querySelector(".topnav");
  function onScroll() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    if (fill) fill.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
    if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 40);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Journey memory (localStorage) ---------- */
  var ROMANS = ["", "I", "II", "III", "IV", "V", "VI"];
  var TOTAL_STATIONS = 6;

  /* Language-aware bits: German lives at the root, other languages in
     subfolders (e.g. /en/) with localized chapter filenames. */
  var lang = (document.documentElement.getAttribute("lang") || "de").slice(0, 2);
  var CH_PREFIXES = {
    de: "kapitel-", en: "chapter-", es: "capitulo-",
    pt: "capitulo-", fr: "chapitre-", it: "capitolo-", hi: "adhyay-",
    da: "kapitel-", tr: "bolum-", sv: "kapitel-", zh: "zhang-"
  };
  var CH_PREFIX = CH_PREFIXES[lang] || CH_PREFIXES.de;
  var CH_RE = /(?:kapitel|chapter|capitulo|capitolo|chapitre|adhyay|bolum|zhang)-(\d)/;

  var STR = {
    de: {
      completed: "✓ Abgeschlossen",
      resumeDone: "Du hast die Reise vollendet — Station VI erneut besuchen",
      resumeContinue: "Setze deine Reise fort · Station ",
      pill: 'Weiterlesen, wo du warst <span class="arrow">↓</span>'
    },
    en: {
      completed: "✓ Completed",
      resumeDone: "You’ve completed the journey — revisit Station VI",
      resumeContinue: "Continue your journey · Station ",
      pill: 'Continue where you left off <span class="arrow">↓</span>'
    },
    es: {
      completed: "✓ Completado",
      resumeDone: "Has completado el viaje — vuelve a visitar la Estación VI",
      resumeContinue: "Continúa tu viaje · Estación ",
      pill: 'Sigue donde lo dejaste <span class="arrow">↓</span>'
    },
    pt: {
      completed: "✓ Concluído",
      resumeDone: "Você completou a viagem — revisite a Estação VI",
      resumeContinue: "Continue sua viagem · Estação ",
      pill: 'Continue de onde parou <span class="arrow">↓</span>'
    },
    fr: {
      completed: "✓ Terminé",
      resumeDone: "Tu as terminé le voyage — revisite l’Étape VI",
      resumeContinue: "Continue ton voyage · Étape ",
      pill: 'Reprends où tu t’es arrêté <span class="arrow">↓</span>'
    },
    it: {
      completed: "✓ Completato",
      resumeDone: "Hai completato il viaggio — rivisita la Tappa VI",
      resumeContinue: "Continua il tuo viaggio · Tappa ",
      pill: 'Riprendi da dove eri rimasto <span class="arrow">↓</span>'
    },
    hi: {
      completed: "✓ पूर्ण",
      resumeDone: "आपने यात्रा पूरी कर ली — पड़ाव VI फिर से देखें",
      resumeContinue: "अपनी यात्रा जारी रखें · पड़ाव ",
      pill: 'जहाँ छोड़ा था वहीं से जारी रखें <span class="arrow">↓</span>'
    },
    da: {
      completed: "✓ Gennemført",
      resumeDone: "Du har gennemført rejsen — besøg station VI igen",
      resumeContinue: "Fortsæt din rejse · Station ",
      pill: 'Læs videre, hvor du slap <span class="arrow">↓</span>'
    },
    tr: {
      completed: "✓ Tamamlandı",
      resumeDone: "Yolculuğu tamamladın — VI. Durağı yeniden ziyaret et",
      resumeContinue: "Yolculuğuna devam et · Durak ",
      pill: 'Kaldığın yerden devam et <span class="arrow">↓</span>'
    },
    sv: {
      completed: "✓ Avklarad",
      resumeDone: "Du har fullbordat resan — besök station VI igen",
      resumeContinue: "Fortsätt din resa · Station ",
      pill: 'Fortsätt där du slutade <span class="arrow">↓</span>'
    },
    zh: {
      completed: "✓ 已完成",
      resumeDone: "你已完成旅程——重访第六站",
      resumeContinue: "继续你的旅程 · 第{n}站",
      pill: '从上次停下的地方继续阅读 <span class="arrow">↓</span>'
    }
  };
  var T = STR[lang] || STR.de;
  /* Station number inside a sentence: "Station III", Chinese "第三站" */
  function stationNo(n) { return lang === "zh" ? "〇一二三四五六".charAt(n) : ROMANS[n]; }

  /* Progress is tracked per language so the editions never cross-link. */
  var KEY_SUFFIX = lang === "de" ? "" : "." + lang;
  var KEY_DONE = "ersteUrsache.done" + KEY_SUFFIX;
  var KEY_POS = "ersteUrsache.pos" + KEY_SUFFIX;

  function store(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  function load(key, fallback) {
    try {
      var v = JSON.parse(localStorage.getItem(key));
      return v === null || v === undefined ? fallback : v;
    } catch (e) { return fallback; }
  }

  var done = load(KEY_DONE, []);
  var pos = load(KEY_POS, null);
  var match = location.pathname.match(CH_RE);
  var chapter = match ? parseInt(match[1], 10) : 0;

  function chapterFromHref(href) {
    var m = (href || "").match(CH_RE);
    return m ? parseInt(m[1], 10) : 0;
  }

  /* Mark completed stations in top nav + side dots (all pages) */
  document.querySelectorAll(".nav-stations a, .side-dots a").forEach(function (a) {
    var c = chapterFromHref(a.getAttribute("href"));
    if (c && done.indexOf(c) !== -1) a.classList.add("is-done");
  });

  /* ----- Landing page: journey map state + resume banner ----- */
  document.querySelectorAll(".station[data-chapter]").forEach(function (st) {
    var c = parseInt(st.getAttribute("data-chapter"), 10);
    var node = st.querySelector(".station-node");
    var eyebrow = st.querySelector(".station-eyebrow");
    if (done.indexOf(c) !== -1) {
      node.classList.add("is-done");
      node.textContent = "✓";
      if (eyebrow && !eyebrow.querySelector(".station-state")) {
        var tag = document.createElement("span");
        tag.className = "station-state";
        tag.textContent = T.completed;
        eyebrow.appendChild(tag);
      }
    } else if (pos && pos.c === c) {
      node.classList.add("is-current");
    }
  });

  var banner = document.getElementById("resumeBanner");
  if (banner) {
    if (done.length >= TOTAL_STATIONS) {
      banner.innerHTML = '<a class="resume-link" href="' + CH_PREFIX + '6.html">' +
        '<span class="resume-mark">✦</span> ' + T.resumeDone +
        ' <span class="arrow">→</span></a>';
      banner.hidden = false;
    } else if (pos && pos.c >= 1 && pos.c <= TOTAL_STATIONS) {
      banner.innerHTML = '<a class="resume-link" href="' + CH_PREFIX + pos.c + '.html">' +
        '<span class="resume-mark">✦</span> ' +
        (T.resumeContinue.indexOf("{n}") < 0 ? T.resumeContinue + ROMANS[pos.c]
          : T.resumeContinue.replace("{n}", stationNo(pos.c))) +
        ' <span class="arrow">→</span></a>';
      banner.hidden = false;
    }
  }

  /* ----- Chapter pages: orientation + progress chip ----- */
  var STATION_LABEL = {
    de: "Station {n} von VI",
    en: "Station {n} of VI",
    es: "Estación {n} de VI",
    pt: "Estação {n} de VI",
    fr: "Étape {n} sur VI",
    it: "Tappa {n} di VI",
    hi: "पड़ाव {n} / VI",
    da: "Station {n} af VI",
    tr: "Durak {n} / VI",
    sv: "Station {n} av VI",
    zh: "第{n}站 · 共六站"
  };
  var TOC_LABEL = {
    de: "In dieser Station", en: "In this station", es: "En esta estación",
    pt: "Nesta estação", fr: "Dans cette étape", it: "In questa tappa", hi: "इस पड़ाव में",
    da: "I denne station", tr: "Bu durakta", sv: "I den här stationen",
    zh: "本站内容"
  };
  var CHIP_LABEL = {
    de: "Deine Reise", en: "Your journey", es: "Tu viaje",
    pt: "Sua viagem", fr: "Ton voyage", it: "Il tuo viaggio", hi: "आपकी यात्रा",
    da: "Din rejse", tr: "Yolculuğun", sv: "Din resa", zh: "你的旅程"
  };
  var CHIP_ARIA = {
    de: "{d} von 6 Stationen abgeschlossen — zur Übersicht",
    en: "{d} of 6 stations completed — back to overview",
    es: "{d} de 6 estaciones completadas — volver al inicio",
    pt: "{d} de 6 estações concluídas — voltar à visão geral",
    fr: "{d} étapes sur 6 terminées — retour à la vue d’ensemble",
    it: "{d} di 6 tappe completate — torna alla panoramica",
    hi: "6 में से {d} पड़ाव पूर्ण — अवलोकन पर जाएँ",
    da: "{d} af 6 stationer gennemført — tilbage til oversigten",
    tr: "6 duraktan {d} tanesi tamamlandı — genel bakışa dön",
    sv: "{d} av 6 stationer avklarade — tillbaka till översikten",
    zh: "六站中已完成{d}站——返回总览"
  };

  var READ_TIME = {
    de: "<b>{m} Min.</b> Lesezeit", en: "<b>{m} min</b> read", es: "<b>{m} min</b> de lectura",
    pt: "<b>{m} min</b> de leitura", fr: "<b>{m} min</b> de lecture", it: "<b>{m} min</b> di lettura",
    hi: "पढ़ने का समय: <b>{m} मिनट</b>", da: "<b>{m} min.</b> læsetid",
    tr: "<b>{m} dk.</b> okuma süresi", sv: "<b>{m} min</b> lästid",
    zh: "阅读时间约<b>{m}分钟</b>"
  };

  /* Chapter meta line: "9 Min. Lesezeit · Station III von VI".
     Two parts that never break in the middle; on phones they sit on
     two lines (see .chapter-meta in style.css). */
  if (chapter) {
    var meta = document.querySelector(".chapter-meta");
    if (meta) {
      var mins = (meta.textContent.match(/\d+/) || [])[0];
      var mTime = document.createElement("span");
      mTime.className = "meta-part meta-time";
      if (mins) mTime.innerHTML = (READ_TIME[lang] || READ_TIME.de).replace("{m}", mins);
      else mTime.textContent = meta.textContent.trim();
      var mDot = document.createElement("span");
      mDot.className = "meta-dot";
      mDot.setAttribute("aria-hidden", "true");
      mDot.textContent = "·";
      var mStation = document.createElement("span");
      mStation.className = "meta-part meta-station";
      mStation.textContent = (STATION_LABEL[lang] || STATION_LABEL.de).replace("{n}", stationNo(chapter));
      meta.textContent = "";
      meta.appendChild(mTime);
      meta.appendChild(mDot);
      meta.appendChild(mStation);
    }
  }

  /* Mini table of contents for the long chapters (5 and 6) */
  if (chapter >= 5) {
    var prose = document.querySelector("main .prose");
    var heads = document.querySelectorAll("main .prose h2");
    if (prose && heads.length >= 2) {
      var toc = document.createElement("details");
      toc.className = "chapter-toc";
      var sum = document.createElement("summary");
      sum.textContent = TOC_LABEL[lang] || TOC_LABEL.de;
      toc.appendChild(sum);
      var list = document.createElement("ol");
      heads.forEach(function (h, i) {
        if (!h.id) h.id = "abschnitt-" + (i + 1);
        var li = document.createElement("li");
        var a = document.createElement("a");
        a.href = "#" + h.id;
        a.textContent = h.textContent;
        li.appendChild(a);
        list.appendChild(li);
      });
      toc.appendChild(list);
      prose.insertBefore(toc, prose.firstChild);
    }
  }

  /* Arrival note on Station V for readers who start there (e.g. they
     already believe in God). Shown only if none of Stations I–V was
     finished or last open. It sits outside .prose, so the read-aloud
     player skips it. */
  var ARRIVAL = {
    de: {
      label: "Hinweis zum Einstieg",
      html: 'Du steigst bei Station V ein. Warum es einen Schöpfer geben muss, zeigen ' +
        '<a href="./#beispiele">die fünf Beispiele</a> (ca. 5 Min.) und ' +
        '<a href="kapitel-1.html">die Stationen I–IV</a> (ca. 23 Min.). ' +
        "Du kannst aber auch direkt hier weiterlesen."
    },
    en: {
      label: 'Note on where you start',
      html: 'You are starting at Station V. Why there must be a Creator is shown by <a href="./#examples">the five examples</a> (approx. 5 min) and <a href="chapter-1.html">Stations I–IV</a> (approx. 23 min). But you can also keep reading right here.'
    },
    es: {
      label: 'Nota sobre el punto de partida',
      html: 'Empiezas en la Estación V. Por qué tiene que existir un Creador lo muestran <a href="./#ejemplos">los cinco ejemplos</a> (aprox. 5 min) y <a href="capitulo-1.html">las Estaciones I–IV</a> (aprox. 23 min). Pero también puedes seguir leyendo aquí mismo.'
    },
    pt: {
      label: 'Nota sobre o ponto de partida',
      html: 'Você está começando pela Estação V. Por que tem de existir um Criador é o que mostram <a href="./#exemplos">os cinco exemplos</a> (cerca de 5 min) e <a href="capitulo-1.html">as Estações I–IV</a> (cerca de 23 min). Mas você também pode continuar lendo aqui mesmo.'
    },
    fr: {
      label: 'Note sur le point de départ',
      html: 'Tu commences à l\'Étape V. Pourquoi il doit exister un Créateur, <a href="./#exemples">les cinq exemples</a> (env. 5 min) et <a href="chapitre-1.html">les Étapes I–IV</a> (env. 23 min) le montrent. Mais tu peux aussi continuer à lire directement ici.'
    },
    it: {
      label: 'Nota sul punto di partenza',
      html: 'Inizi dalla Tappa V. Perché debba esistere un Creatore lo mostrano <a href="./#esempi">i cinque esempi</a> (circa 5 min) e <a href="capitolo-1.html">le Tappe I–IV</a> (circa 23 min). Ma puoi anche continuare a leggere direttamente qui.'
    },
    hi: {
      label: 'शुरुआत के बारे में सूचना',
      html: 'आप पड़ाव V से शुरू कर रहे हैं। एक सृष्टिकर्ता का होना क्यों ज़रूरी है, यह <a href="./#udaharan">पाँच उदाहरण</a> (लगभग 5 मिनट) और <a href="adhyay-1.html">पड़ाव I–IV</a> (लगभग 23 मिनट) दिखाते हैं। लेकिन आप सीधे यहीं से भी पढ़ना जारी रख सकते हैं।'
    },
    da: {
      label: 'Bemærkning om indgangen',
      html: 'Du begynder ved station V. Hvorfor der må være en Skaber, viser <a href="./#eksempler">de fem eksempler</a> (ca. 5 min.) og <a href="kapitel-1.html">stationerne I–IV</a> (ca. 23 min.). Men du kan også læse videre direkte her.'
    },
    tr: {
      label: 'Başlangıç hakkında not',
      html: 'V. Duraktan başlıyorsun. Neden bir Yaratıcının olması gerektiğini <a href="./#ornekler">beş örnek</a> (yakl. 5 dk.) ve <a href="bolum-1.html">I–IV. duraklar</a> (yakl. 23 dk.) gösteriyor. Ama doğrudan buradan okumaya devam da edebilirsin.'
    },
    sv: {
      label: 'Om var du börjar',
      html: 'Du börjar vid station V. Varför det måste finnas en Skapare visar <a href="./#exempel">de fem exemplen</a> (ca 5 min) och <a href="kapitel-1.html">stationerna I–IV</a> (ca 23 min). Men du kan också läsa vidare direkt här.'
    },
    zh: {
      label: '关于起点的说明',
      html: '你从第五站开始。为什么必定有一位造物主，<a href="./#lizi">五个例子</a>（约5分钟）和<a href="zhang-1.html">第一站至第四站</a>（约24分钟）会告诉你。不过，你也可以直接从这里继续读下去。'
    }
  };
  if (chapter === 5 && ARRIVAL[lang]) {
    var readBefore = [1, 2, 3, 4, 5].some(function (c) { return done.indexOf(c) !== -1; }) ||
      (pos && pos.c >= 1 && pos.c <= 4);
    var proseV = document.querySelector("main .prose");
    if (!readBefore && proseV) {
      var note = document.createElement("aside");
      note.className = "arrival-note";
      note.setAttribute("aria-label", ARRIVAL[lang].label);
      note.innerHTML = "<p>" + ARRIVAL[lang].html + "</p>";
      proseV.parentNode.insertBefore(note, proseV);
    }
  }

  /* Progress chip: "Deine Reise ●●●○○○ 3/6" */
  function renderChip() {
    if (!chapter || !done.length) return;
    var chip = document.querySelector(".journey-chip");
    if (!chip) {
      chip = document.createElement("a");
      chip.className = "journey-chip";
      chip.href = "./";
      document.body.appendChild(chip);
    }
    chip.setAttribute("aria-label",
      (CHIP_ARIA[lang] || CHIP_ARIA.de).replace("{d}", done.length));
    chip.innerHTML = "";
    var label = document.createElement("span");
    label.className = "jc-label";
    label.textContent = CHIP_LABEL[lang] || CHIP_LABEL.de;
    chip.appendChild(label);
    var dots = document.createElement("span");
    dots.className = "jc-dots";
    dots.setAttribute("aria-hidden", "true");
    for (var i = 1; i <= TOTAL_STATIONS; i++) {
      var d = document.createElement("span");
      d.className = "jc-dot" + (i <= done.length ? " is-done" : "");
      d.textContent = i <= done.length ? "●" : "○";
      dots.appendChild(d);
    }
    chip.appendChild(dots);
    var count = document.createElement("span");
    count.className = "jc-count";
    count.textContent = done.length + "/" + TOTAL_STATIONS;
    chip.appendChild(count);
  }
  renderChip();

  /* Fade the chip out while the footer or the read-aloud bar is on
     screen, so it never covers the footer links or the play button. */
  var chipEl = document.querySelector(".journey-chip");
  if (chipEl && "IntersectionObserver" in window) {
    var chipHideBy = {};
    var watchChip = function (el, key) {
      if (!el) return;
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { chipHideBy[key] = e.isIntersecting; });
        chipEl.classList.toggle("is-hidden", !!(chipHideBy.footer || chipHideBy.tts));
      }, { threshold: 0 }).observe(el);
    };
    watchChip(document.querySelector("footer"), "footer");
    /* The read-aloud bar is added further down in this script. */
    setTimeout(function () { watchChip(document.querySelector(".tts-bar"), "tts"); }, 0);
  }

  /* ----- Chapter pages: save position, mark completion, resume pill ----- */
  if (chapter) {
    var saveTimer = null;
    window.addEventListener("scroll", function () {
      if (saveTimer) return;
      saveTimer = setTimeout(function () {
        saveTimer = null;
        store(KEY_POS, { c: chapter, y: Math.round(window.scrollY), t: Date.now() });
      }, 400);
    }, { passive: true });
    if (!pos || pos.c !== chapter) {
      store(KEY_POS, { c: chapter, y: 0, t: Date.now() });
    }

    /* Completed when the end-of-chapter card comes into view */
    var endCard = document.querySelector(".next-chapter");
    if (endCard && "IntersectionObserver" in window) {
      var doneIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          if (done.indexOf(chapter) === -1) {
            done.push(chapter);
            store(KEY_DONE, done);
            document.querySelectorAll(".nav-stations a, .side-dots a").forEach(function (a) {
              if (chapterFromHref(a.getAttribute("href")) === chapter) a.classList.add("is-done");
            });
            renderChip();
          }
          doneIO.disconnect();
        });
      }, { threshold: 0.4 });
      doneIO.observe(endCard);
    }

    /* Resume pill: returning reader with a saved position further down */
    if (pos && pos.c === chapter && pos.y > 900 && window.scrollY < 300) {
      var pill = document.createElement("button");
      pill.type = "button";
      pill.className = "resume-pill";
      pill.innerHTML = T.pill;
      document.body.appendChild(pill);
      var savedY = pos.y;
      requestAnimationFrame(function () { pill.classList.add("is-shown"); });
      var hidePill = function () {
        pill.classList.remove("is-shown");
        setTimeout(function () { pill.remove(); }, 500);
      };
      pill.addEventListener("click", function () {
        window.scrollTo({ top: savedY, behavior: "smooth" });
        hidePill();
      });
      var pillScroll = function () {
        if (window.scrollY > savedY - 200) {
          hidePill();
          window.removeEventListener("scroll", pillScroll);
        }
      };
      window.addEventListener("scroll", pillScroll, { passive: true });
      setTimeout(hidePill, 14000);
    }
  }

  /* ---------- Mobile menu (hamburger + drawer) ---------- */
  var MENU_LABELS = {
    de: { open: "Menü öffnen", close: "Menü schließen",
          progress: "{d} von 6 Stationen gelesen", cont: "Weiter mit Station {n}",
          min: "{m} Min.", done: "gelesen", home: "Startseite", language: "Sprache · Language" },
    en: { open: "Open menu", close: "Close menu",
          progress: "{d} of 6 stations read", cont: "Continue with Station {n}",
          min: "{m} min", done: "read", home: "Home", language: "Language" },
    es: { open: "Abrir menú", close: "Cerrar menú",
          progress: "{d} de 6 estaciones leídas", cont: "Continuar con la Estación {n}",
          min: "{m} min", done: "leída", home: "Inicio", language: "Idioma · Language" },
    pt: { open: "Abrir menu", close: "Fechar menu",
          progress: "{d} de 6 estações lidas", cont: "Continuar na Estação {n}",
          min: "{m} min", done: "lida", home: "Início", language: "Idioma · Language" },
    fr: { open: "Ouvrir le menu", close: "Fermer le menu",
          progress: "{d} étapes sur 6 lues", cont: "Continuer avec l’Étape {n}",
          min: "{m} min", done: "lue", home: "Accueil", language: "Langue · Language" },
    it: { open: "Apri il menu", close: "Chiudi il menu",
          progress: "{d} di 6 tappe lette", cont: "Continua con la Tappa {n}",
          min: "{m} min", done: "letta", home: "Home", language: "Lingua · Language" },
    hi: { open: "मेनू खोलें", close: "मेनू बंद करें",
          progress: "6 में से {d} पड़ाव पढ़े गए", cont: "पड़ाव {n} से आगे पढ़ें",
          min: "{m} मिनट", done: "पढ़ा गया", home: "मुखपृष्ठ", language: "भाषा · Language" },
    da: { open: "Åbn menu", close: "Luk menu",
          progress: "{d} af 6 stationer læst", cont: "Fortsæt med station {n}",
          min: "{m} min.", done: "læst", home: "Forside", language: "Sprog · Language" },
    tr: { open: "Menüyü aç", close: "Menüyü kapat",
          progress: "6 duraktan {d} tanesi okundu", cont: "Durak {n} ile devam et",
          min: "{m} dk.", done: "okundu", home: "Ana sayfa", language: "Dil · Language" },
    sv: { open: "Öppna menyn", close: "Stäng menyn",
          progress: "{d} av 6 stationer lästa", cont: "Fortsätt med station {n}",
          min: "{m} min", done: "läst", home: "Startsida", language: "Språk · Language" },
    zh: { open: "打开菜单", close: "关闭菜单",
          progress: "六站中已读{d}站", cont: "继续第{n}站",
          min: "{m}分钟", done: "已读", home: "首页", language: "语言 · Language" }
  };
  var ML = MENU_LABELS[lang] || MENU_LABELS.de;

  /* Station titles and reading times, as on each language's homepage cards */
  var STATION_TITLES = {
    de: ["Kann etwas aus dem Nichts entstehen?", "Könnte das Universum sich selbst verursacht haben?",
         "Kraft, Zufall — oder Schöpfer?", "Die Eigenschaften der Ersten Ursache",
         "Die Botschaft", "Der neue Anfang"],
    en: ["Can something come from nothing?", "Could the universe have caused itself?",
         "Force, chance — or Creator?", "The properties of the First Cause",
         "The Message", "The New Beginning"],
    es: ["¿Puede algo surgir de la nada?", "¿Podría el universo haberse causado a sí mismo?",
         "¿Fuerza, azar — o Creador?", "Las propiedades de la Primera Causa",
         "El Mensaje", "El nuevo comienzo"],
    pt: ["Pode algo surgir do nada?", "Poderia o universo ter causado a si mesmo?",
         "Força, acaso — ou Criador?", "Os atributos da Primeira Causa",
         "A Mensagem", "O novo começo"],
    fr: ["Quelque chose peut-il naître du néant ?", "L'univers aurait-il pu se causer lui-même ?",
         "Force, hasard — ou Créateur ?", "Les attributs de la Cause Première",
         "Le Message", "Le nouveau commencement"],
    it: ["Può qualcosa nascere dal nulla?", "L'universo potrebbe aver causato se stesso?",
         "Forza, caso — o Creatore?", "Gli attributi della Causa Prima",
         "Il Messaggio", "Il nuovo inizio"],
    hi: ["क्या कुछ भी शून्य से उत्पन्न हो सकता है?", "क्या ब्रह्मांड स्वयं अपना कारण हो सकता है?",
         "शक्ति, संयोग — या सृष्टिकर्ता?", "प्रथम कारण के गुण",
         "संदेश", "नई शुरुआत"],
    da: ["Kan noget opstå af ingenting?", "Kunne universet have forårsaget sig selv?",
         "Kraft, tilfældighed — eller Skaber?", "Den Første Årsags egenskaber",
         "Budskabet", "Den nye begyndelse"],
    tr: ["Yoktan bir şey var olabilir mi?", "Evren kendi kendisinin sebebi olabilir mi?",
         "Güç, tesadüf — yoksa Yaratıcı mı?", "İlk Sebep’in sıfatları",
         "Mesaj", "Yeni başlangıç"],
    sv: ["Kan något uppstå ur ingenting?", "Kan universum ha orsakat sig självt?",
         "Kraft, slump — eller Skapare?", "Den Första Orsakens egenskaper",
         "Budskapet", "Den nya början"],
    zh: ["无中能生有吗？", "宇宙可能是它自己的原因吗？",
         "力量、偶然——还是造物主？", "第一因的属性",
         "讯息", "新的开始"]
  };
  /* Chinese is counted in characters, so its times differ slightly */
  var STATION_MINUTES = lang === "zh" ? [2, 6, 10, 6, 13, 14] : [2, 6, 9, 6, 12, 13];

  /* Each language in its own name (no flags) */
  var LANG_NAMES = {
    de: "Deutsch", en: "English", es: "Español", pt: "Português",
    fr: "Français", it: "Italiano", hi: "हिन्दी", da: "Dansk",
    tr: "Türkçe", sv: "Svenska", zh: "简体中文"
  };
  var GLOBE_SVG = '<svg class="globe" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
    'stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/>' +
    '<path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3z"/></svg>';

  /* Next station to read: the saved one if unfinished, else the next unread */
  function nextStation() {
    if (done.length >= TOTAL_STATIONS) return 0;
    if (pos && pos.c >= 1 && pos.c <= TOTAL_STATIONS && done.indexOf(pos.c) === -1) return pos.c;
    var from = pos && pos.c ? pos.c : 0, i;
    for (i = from + 1; i <= TOTAL_STATIONS; i++) if (done.indexOf(i) === -1) return i;
    for (i = 1; i <= TOTAL_STATIONS; i++) if (done.indexOf(i) === -1) return i;
    return 0;
  }

  /* Language links taken from the page's own .lang-switch */
  function langItems(sw) {
    return Array.prototype.map.call(sw.querySelectorAll("a[hreflang]"), function (a) {
      var code = a.getAttribute("hreflang");
      return {
        code: code,
        href: a.getAttribute("href"),
        name: LANG_NAMES[code.slice(0, 2)] || a.textContent.trim(), /* zh-Hans -> zh */
        active: a.classList.contains("is-active")
      };
    });
  }

  var topnav = document.querySelector(".topnav");
  var navStations = topnav && topnav.querySelector(".nav-stations");
  if (topnav && navStations) {
    var toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "nav-toggle";
    toggle.setAttribute("aria-label", ML.open);
    toggle.setAttribute("aria-expanded", "false");
    toggle.innerHTML = '<span class="nav-toggle-bars"></span>';
    topnav.appendChild(toggle);

    var stationLinks = Array.prototype.filter.call(navStations.children, function (el) {
      return el.tagName === "A" && !el.classList.contains("nav-link") && !el.classList.contains("nav-label");
    });
    var navLabel = navStations.querySelector(".nav-label");
    var textLinks = navStations.querySelectorAll(".nav-link");
    var titles = STATION_TITLES[lang] || STATION_TITLES.de;

    var menu = document.createElement("div");
    menu.className = "mobile-menu";
    menu.setAttribute("role", "dialog");
    menu.setAttribute("aria-modal", "true");
    menu.hidden = true;

    var inner = document.createElement("div");
    inner.className = "mobile-menu-inner";

    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "mobile-menu-close";
    closeBtn.setAttribute("aria-label", ML.close);
    closeBtn.innerHTML = "&times;";
    menu.appendChild(closeBtn);

    /* "Startseite" row at the top: on phones the header only shows the ✦,
       which few people recognise as a link home (hidden on the homepage) */
    var brandLink = topnav.querySelector(".brand");
    if (brandLink) {
      var homePath = function (u) { return u.replace(/[?#].*$/, "").replace(/index\.html$/, ""); };
      if (homePath(brandLink.href) !== homePath(location.href)) {
        var homeRow = document.createElement("a");
        homeRow.className = "mobile-menu-home";
        homeRow.href = brandLink.getAttribute("href");
        homeRow.innerHTML = '<span class="mm-home-icon" aria-hidden="true">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" ' +
          'stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg></span>' +
          '<span class="mm-home-text"><span class="mm-home-title"></span><span class="mm-home-sub"></span></span>' +
          '<span class="mm-home-arrow" aria-hidden="true">→</span>';
        homeRow.querySelector(".mm-home-title").textContent = ML.home;
        var brandText = brandLink.querySelector(".brand-text");
        homeRow.querySelector(".mm-home-sub").textContent = brandText ? brandText.textContent.trim() : "";
        inner.appendChild(homeRow);
      }
    }

    if (navLabel) {
      var kicker = document.createElement("p");
      kicker.className = "mobile-menu-kicker";
      var labelText = navLabel.firstChild ? navLabel.firstChild.textContent.trim() : navLabel.textContent.trim();
      kicker.textContent = labelText;
      inner.appendChild(kicker);
      menu.setAttribute("aria-label", labelText);
    }

    /* "2 von 6 Stationen gelesen" + bar + "Weiter mit Station III →" */
    var progWrap = document.createElement("div");
    progWrap.className = "mobile-menu-progress";
    inner.appendChild(progWrap);

    var stationsWrap = document.createElement("div");
    stationsWrap.className = "mobile-menu-stations";
    var menuItems = [];
    stationLinks.forEach(function (a, i) {
      var c = chapterFromHref(a.getAttribute("href")) || i + 1;
      var item = document.createElement("a");
      item.href = a.getAttribute("href");
      item.className = "mobile-menu-station";
      if (a.classList.contains("is-active")) {
        item.classList.add("is-active");
        item.setAttribute("aria-current", "page");
      }
      var num = document.createElement("span");
      num.className = "mm-num";
      num.setAttribute("aria-hidden", "true");
      num.textContent = a.textContent.trim();
      var label = document.createElement("span");
      label.className = "mm-label";
      var title = document.createElement("span");
      title.className = "mm-title";
      title.textContent = titles[c - 1] || a.getAttribute("title") || a.textContent.trim();
      var time = document.createElement("span");
      time.className = "mm-time";
      time.textContent = ML.min.replace("{m}", STATION_MINUTES[c - 1]);
      label.appendChild(title);
      label.appendChild(time);
      var check = document.createElement("span");
      check.className = "mm-check";
      check.innerHTML = '<span aria-hidden="true">✓</span><span class="sr-only">' + ML.done + "</span>";
      item.appendChild(num);
      item.appendChild(label);
      item.appendChild(check);
      stationsWrap.appendChild(item);
      menuItems.push({ el: item, c: c });
    });
    inner.appendChild(stationsWrap);

    /* Fragen + Ressourcen side by side */
    if (textLinks.length) {
      var pills = document.createElement("div");
      pills.className = "mobile-menu-pills";
      textLinks.forEach(function (link) {
        var res = document.createElement("a");
        res.href = link.getAttribute("href");
        res.className = "mobile-menu-link";
        if (link.classList.contains("is-active")) res.classList.add("is-active");
        res.textContent = link.textContent.trim();
        pills.appendChild(res);
      });
      inner.appendChild(pills);
    }

    function updateMenuState() {
      var nxt = nextStation();
      menuItems.forEach(function (m) {
        m.el.classList.toggle("is-done", done.indexOf(m.c) !== -1);
        m.el.classList.toggle("is-next", m.c === nxt && done.length > 0);
      });
      progWrap.innerHTML = "";
      var started = done.length > 0 || (pos && pos.c >= 1);
      progWrap.hidden = !started;
      if (!started) return;
      var txt = document.createElement("p");
      txt.className = "mm-progress-text";
      txt.textContent = ML.progress.replace("{d}", done.length);
      var bar = document.createElement("span");
      bar.className = "mm-bar";
      bar.setAttribute("aria-hidden", "true");
      var barFill = document.createElement("span");
      barFill.style.width = (done.length / TOTAL_STATIONS) * 100 + "%";
      bar.appendChild(barFill);
      progWrap.appendChild(txt);
      progWrap.appendChild(bar);
      /* No shortcut to the page the reader is already on */
      if (nxt && nxt !== chapter && stationLinks[nxt - 1]) {
        var go = document.createElement("a");
        go.className = "mobile-menu-continue";
        go.href = stationLinks[nxt - 1].getAttribute("href");
        go.innerHTML = "<span></span><span aria-hidden=\"true\">→</span>";
        go.firstChild.textContent = ML.cont.replace("{n}", stationNo(nxt));
        go.addEventListener("click", function () { closeMenu(); });
        progWrap.appendChild(go);
      }
    }

    menu.appendChild(inner);
    document.body.appendChild(menu);

    var closeTimer = null;
    function openMenu() {
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
      updateMenuState();
      menu.hidden = false;
      void menu.offsetWidth; /* force reflow so the opacity transition plays */
      menu.classList.add("is-open");
      toggle.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      menu.scrollTop = 0;
      closeBtn.focus({ preventScroll: true });
    }
    function closeMenu() {
      if (!menu.classList.contains("is-open")) return;
      menu.classList.remove("is-open");
      toggle.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      closeTimer = setTimeout(function () { menu.hidden = true; }, 380);
      if (menu.contains(document.activeElement)) toggle.focus({ preventScroll: true });
    }
    toggle.addEventListener("click", function () {
      if (menu.classList.contains("is-open")) closeMenu(); else openMenu();
    });
    closeBtn.addEventListener("click", closeMenu);
    menu.addEventListener("click", function (e) { if (e.target === menu) closeMenu(); });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || !menu.classList.contains("is-open")) return;
      closeMenu();
    });
    inner.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { closeMenu(); });
    });
    /* The menu is only for narrow screens: close it if the window grows */
    window.addEventListener("resize", function () {
      if (window.getComputedStyle(toggle).display === "none") closeMenu();
    });
  }

  /* ---------- Language button ("🌐 Deutsch ▾"), visible on every screen size ----------
     Sits in .site-tools at the right end of the top bar; search.js adds the
     search button next to it. Replaces the row of language codes (the row
     stays in the HTML, so the links still work without JavaScript). */
  var deskSwitch = document.querySelector(".topnav .nav-stations .lang-switch");
  if (deskSwitch) {
    var ddItems = langItems(deskSwitch);
    var ddCur = ddItems.filter(function (x) { return x.active; })[0] || { code: lang, name: LANG_NAMES[lang] || lang };
    var tools = document.createElement("div");
    tools.className = "site-tools";
    var ddWrap = document.createElement("div");
    ddWrap.className = "st-lang";
    var ddBtn = document.createElement("button");
    ddBtn.type = "button";
    ddBtn.className = "st-btn";
    ddBtn.setAttribute("aria-expanded", "false");
    ddBtn.setAttribute("aria-controls", "langList");
    ddBtn.setAttribute("aria-label", ML.language + ": " + ddCur.name);
    ddBtn.innerHTML = GLOBE_SVG + '<span class="st-name">' + ddCur.name +
      '</span><span class="st-code">' + ddCur.code.slice(0, 2).toUpperCase() +
      '</span><span class="st-caret" aria-hidden="true">▾</span>';
    var ddList = document.createElement("ul");
    ddList.className = "st-langs";
    ddList.id = "langList";
    ddList.hidden = true;
    ddItems.forEach(function (x) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = x.href;
      a.hreflang = x.code;
      a.lang = x.code;
      a.textContent = x.name;
      if (x.active) {
        a.setAttribute("aria-current", "true");
        a.insertAdjacentHTML("beforeend", '<span aria-hidden="true">✓</span>');
      }
      li.appendChild(a);
      ddList.appendChild(li);
    });
    ddWrap.appendChild(ddBtn);
    ddWrap.appendChild(ddList);
    tools.appendChild(ddWrap);
    var ddNav = deskSwitch.closest(".topnav");
    ddNav.insertBefore(tools, ddNav.querySelector(".nav-toggle"));
    deskSwitch.classList.add("is-replaced");
    ddNav.classList.add("has-lang-dd");

    var ddLinks = function () { return Array.prototype.slice.call(ddList.querySelectorAll("a")); };
    var ddSet = function (open, focusFirst) {
      ddList.hidden = !open;
      ddBtn.setAttribute("aria-expanded", open ? "true" : "false");
      if (open && focusFirst) ddLinks()[0].focus();
    };
    ddBtn.addEventListener("click", function () { ddSet(ddList.hidden, false); });
    ddBtn.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); ddSet(true, true); }
    });
    ddList.addEventListener("keydown", function (e) {
      var links = ddLinks(), i = links.indexOf(document.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); links[(i + 1) % links.length].focus(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); links[(i - 1 + links.length) % links.length].focus(); }
      else if (e.key === "Home") { e.preventDefault(); links[0].focus(); }
      else if (e.key === "End") { e.preventDefault(); links[links.length - 1].focus(); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !ddList.hidden) { ddSet(false); ddBtn.focus(); }
    });
    document.addEventListener("click", function (e) {
      if (!ddList.hidden && !ddWrap.contains(e.target)) ddSet(false);
    });
    ddWrap.addEventListener("focusout", function (e) {
      if (!ddList.hidden && e.relatedTarget && !ddWrap.contains(e.relatedTarget)) ddSet(false);
    });
  }

  /* ---------- Make Quran references clickable (content untouched) ---------- */
  var REF_LABEL = {
    de: "Vers {ref} auf quran.com lesen",
    en: "Read verse {ref} on quran.com",
    es: "Leer el versículo {ref} en quran.com",
    pt: "Ler o versículo {ref} em quran.com",
    fr: "Lire le verset {ref} sur quran.com",
    it: "Leggi il versetto {ref} su quran.com",
    hi: "quran.com पर आयत {ref} पढ़ें",
    da: "Læs vers {ref} på quran.com",
    tr: "{ref}. ayeti quran.com’da oku",
    sv: "Läs vers {ref} på quran.com",
    zh: "在quran.com上阅读经文{ref}"
  };
  var refLabel = REF_LABEL[lang] || REF_LABEL.de;

  function quranLink(ref, text) {
    var a = document.createElement("a");
    a.href = "https://quran.com/" + ref;
    a.target = "_blank";
    a.rel = "noopener";
    a.setAttribute("aria-label", refLabel.replace("{ref}", ref));
    a.textContent = text;
    return a;
  }

  /* 1) The gold [surah:ayah] tags under verse blocks */
  document.querySelectorAll(".verse-ref").forEach(function (el) {
    if (el.querySelector("a")) return;
    var m = el.textContent.match(/(\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?/);
    if (!m) return;
    var ref = m[3] ? m[1] + ":" + m[2] + "-" + m[3] : m[1] + ":" + m[2];
    var a = quranLink(ref, el.textContent);
    el.textContent = "";
    el.appendChild(a);
  });

  /* 2) Inline (surah:ayah) citations in chapter prose — text nodes only,
     so the book text in the HTML source is never edited. */
  var REF_RE = lang === "zh" /* Chinese uses full-width brackets */
    ? /[（(](\d{1,3}:\d{1,3}(?:-\d{1,3})?)[）)]/g
    : /\((\d{1,3}:\d{1,3}(?:-\d{1,3})?)\)/g;
  document.querySelectorAll(".prose p, .prose li").forEach(function (p) {
    Array.prototype.slice.call(p.childNodes).forEach(function (node) {
      if (node.nodeType !== 3) return; /* text nodes only */
      var s = node.nodeValue;
      REF_RE.lastIndex = 0;
      if (!REF_RE.test(s)) return;
      REF_RE.lastIndex = 0;
      var frag = document.createDocumentFragment();
      var lastIdx = 0, m;
      while ((m = REF_RE.exec(s))) {
        frag.appendChild(document.createTextNode(s.slice(lastIdx, m.index)));
        var a = quranLink(m[1], m[0]);
        a.className = "quran-ref";
        frag.appendChild(a);
        lastIdx = m.index + m[0].length;
      }
      frag.appendChild(document.createTextNode(s.slice(lastIdx)));
      node.parentNode.replaceChild(frag, node);
    });
  });

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Voice reader (Web Speech / text-to-speech) ----------
     Reads a whole station aloud in the page's own language — from the
     title straight through to the conclusion. No backend, no audio files:
     it uses the visitor's built-in browser voices. Own scope so its
     locals never clash with the shared vars above. */
  (function () {
    if (!chapter || !("speechSynthesis" in window)) return;

    var synth = window.speechSynthesis;
    try { synth.cancel(); } catch (e) {} /* clear any stuck queue on load */

    var TTS = {
      de: { listen: "Diese Station anhören", playing: "Wird vorgelesen …", paused: "Pausiert",
            play: "Vorlesen", pauseA: "Pause", resume: "Fortsetzen", stop: "Vorlesen beenden",
            group: "Vorlese-Steuerung" },
      en: { listen: "Listen to this station", playing: "Reading aloud …", paused: "Paused",
            play: "Play", pauseA: "Pause", resume: "Resume", stop: "Stop reading",
            group: "Read-aloud controls" },
      es: { listen: "Escuchar esta estación", playing: "Leyendo en voz alta …", paused: "En pausa",
            play: "Reproducir", pauseA: "Pausar", resume: "Reanudar", stop: "Detener la lectura",
            group: "Controles de lectura" },
      pt: { listen: "Ouvir esta estação", playing: "Lendo em voz alta …", paused: "Pausado",
            play: "Reproduzir", pauseA: "Pausar", resume: "Retomar", stop: "Parar a leitura",
            group: "Controles de leitura" },
      fr: { listen: "Écouter cette étape", playing: "Lecture en cours …", paused: "En pause",
            play: "Lire", pauseA: "Pause", resume: "Reprendre", stop: "Arrêter la lecture",
            group: "Commandes de lecture" },
      it: { listen: "Ascolta questa tappa", playing: "Lettura in corso …", paused: "In pausa",
            play: "Riproduci", pauseA: "Pausa", resume: "Riprendi", stop: "Ferma la lettura",
            group: "Controlli di lettura" },
      hi: { listen: "इस पड़ाव को सुनें", playing: "पढ़ा जा रहा है …", paused: "रुका हुआ",
            play: "चलाएँ", pauseA: "रोकें", resume: "जारी रखें", stop: "पढ़ना बंद करें",
            group: "वाचन नियंत्रण" },
      da: { listen: "Lyt til denne station", playing: "Læser højt …", paused: "På pause",
            play: "Afspil", pauseA: "Sæt på pause", resume: "Fortsæt", stop: "Stop oplæsningen",
            group: "Styring af oplæsning" },
      tr: { listen: "Bu durağı dinle", playing: "Sesli okunuyor …", paused: "Duraklatıldı",
            play: "Oynat", pauseA: "Duraklat", resume: "Devam et", stop: "Sesli okumayı durdur",
            group: "Sesli okuma kontrolleri" },
      sv: { listen: "Lyssna på den här stationen", playing: "Läser högt …", paused: "Pausad",
            play: "Spela upp", pauseA: "Pausa", resume: "Fortsätt", stop: "Sluta läsa högt",
            group: "Styrning av uppläsning" },
      zh: { listen: "收听本站", playing: "正在朗读……", paused: "已暂停",
            play: "朗读", pauseA: "暂停", resume: "继续", stop: "停止朗读",
            group: "朗读控制" }
    };
    var S = TTS[lang] || TTS.de;
    var BCP = {
      de: "de-DE", en: "en-US", es: "es-ES",
      pt: "pt-BR", fr: "fr-FR", it: "it-IT", hi: "hi-IN", da: "da-DK", tr: "tr-TR", sv: "sv-SE", zh: "zh-CN"
    };

    var ICON_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
    var ICON_PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
    var ICON_STOP = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg>';

    /* Voices load asynchronously in most browsers. */
    var voices = [];
    function loadVoices() { voices = synth.getVoices() || []; }
    loadVoices();
    if (typeof synth.addEventListener === "function") {
      synth.addEventListener("voiceschanged", loadVoices);
    }
    function pickVoice() {
      var pool = voices.filter(function (v) {
        return v.lang && v.lang.toLowerCase().indexOf(lang) === 0;
      });
      if (!pool.length) return null;
      if (lang === "zh") {
        /* Simplified text: a mainland Mandarin voice first, Cantonese (Hong Kong) last */
        var cn = pool.filter(function (v) { return /^zh[-_](cn|hans)/i.test(v.lang); });
        if (!cn.length) cn = pool.filter(function (v) { return !/hk|yue/i.test(v.lang); });
        if (cn.length) pool = cn;
      }
      var best = null;
      pool.forEach(function (v) { if (!best && v.localService && v.default) best = v; });
      return best || pool[0];
    }

    function normalize(s) { return s.replace(/\s+/g, " ").trim(); }

    /* 10<sup>22</sup> is spoken "10 to the power of 22", not "1022" */
    var POWER = {
      de: "hoch", en: "to the power of", es: "elevado a", pt: "elevado a", fr: "puissance",
      it: "alla", hi: "की घात", da: "opløftet til", tr: "üzeri", sv: "upphöjt till"
    }; /* Chinese puts the number in the middle: 10的22次方 */
    function spoken(el) {
      if (!el.querySelector("sup")) return el.textContent;
      var copy = el.cloneNode(true);
      copy.querySelectorAll("sup").forEach(function (s) {
        if (!/^\d+$/.test(s.textContent)) return;
        s.textContent = lang === "zh" ? "的" + s.textContent + "次方" : " " + (POWER[lang] || POWER.de) + " " + s.textContent;
      });
      return copy.textContent;
    }

    /* Break a block into utterance-sized pieces (<=200 chars) so the reader
       stays smooth and dodges the Chrome long-utterance cut-off bug. */
    function chunk(s) {
      if (lang === "zh") return chunkZh(s);
      var sentences = s.match(/[^.!?…]+[.!?…]+["'”’)\]]*\s*|[^.!?…]+$/g) || [s];
      var pieces = [];
      sentences.forEach(function (sent) {
        sent = normalize(sent);
        if (!sent) return;
        if (sent.length <= 200) { pieces.push(sent); return; }
        var words = sent.split(/\s+/), buf = "";
        words.forEach(function (w) {
          if (buf && (buf + " " + w).length > 200) { pieces.push(buf); buf = w; }
          else buf = buf ? buf + " " + w : w;
        });
        if (buf) pieces.push(buf);
      });
      return pieces.length ? pieces : [s];
    }

    /* Chinese has its own full stops (。！？；) and no spaces between words.
       A character takes about as long to say as three letters, so the pieces
       are shorter; longer sentences are cut after a comma where possible. */
    function chunkZh(s) {
      var LIMIT = 70, pieces = [];
      (s.match(/[^。！？；!?;…]*[。！？；!?;…]+["'”’」』》）)\]]*|[^。！？；!?;…]+$/g) || [s]).forEach(function (sent) {
        sent = normalize(sent);
        while (sent.length > LIMIT) {
          var cut = 0, re = /[，、：,:]|——/g, m;
          while ((m = re.exec(sent)) && m.index + m[0].length <= LIMIT) cut = m.index + m[0].length;
          if (cut < 15) cut = LIMIT;
          pieces.push(sent.slice(0, cut));
          sent = normalize(sent.slice(cut));
        }
        if (/[\u3400-\u9fffA-Za-z0-9]/.test(sent)) pieces.push(sent);
        else if (sent && pieces.length) pieces[pieces.length - 1] += sent;
      });
      return pieces.length ? pieces : [s];
    }

    /* Reading order: the title, then every paragraph / heading / list item
       in the prose. The injected table of contents is skipped; ornaments,
       the big argument numbers and the [surah:ayah] tags aren't <p>/<li>,
       so they fall out on their own. */
    var blocks = [];
    var units = [];
    var els = [];
    var h1 = document.querySelector(".chapter-hero h1");
    if (h1) els.push(h1);
    document.querySelectorAll(
      "main .prose h2, main .prose h3, main .prose p, main .prose li"
    ).forEach(function (el) {
      if (el.closest(".chapter-toc")) return;
      if (!normalize(el.textContent)) return;
      els.push(el);
    });
    els.forEach(function (el, bi) {
      blocks.push(el);
      chunk(normalize(spoken(el))).forEach(function (t) {
        units.push({ text: t, block: bi });
      });
    });
    if (!units.length) return;

    /* ----- Build the player ----- */
    var bar = document.createElement("div");
    bar.className = "tts-bar";
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", S.group);

    var toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "tts-toggle";

    var metaWrap = document.createElement("div");
    metaWrap.className = "tts-meta";
    var label = document.createElement("span");
    label.className = "tts-label";
    label.setAttribute("aria-live", "polite");
    var progress = document.createElement("span");
    progress.className = "tts-progress";
    progress.setAttribute("aria-hidden", "true");
    var progressFill = document.createElement("span");
    progress.appendChild(progressFill);
    metaWrap.appendChild(label);
    metaWrap.appendChild(progress);

    var stopBtn = document.createElement("button");
    stopBtn.type = "button";
    stopBtn.className = "tts-stop";
    stopBtn.innerHTML = ICON_STOP;
    stopBtn.setAttribute("aria-label", S.stop);
    stopBtn.hidden = true;

    bar.appendChild(toggle);
    bar.appendChild(metaWrap);
    bar.appendChild(stopBtn);

    var prose = document.querySelector("main .prose");
    prose.insertBefore(bar, prose.firstChild);

    /* ----- Playback state ----- */
    var state = "idle"; /* idle | playing | paused */
    var idx = 0;
    var curBlock = -1;

    function render() {
      var playing = state === "playing";
      toggle.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
      toggle.setAttribute("aria-label",
        playing ? S.pauseA : (state === "paused" ? S.resume : S.play));
      label.textContent =
        playing ? S.playing : (state === "paused" ? S.paused : S.listen);
      stopBtn.hidden = state === "idle";
      bar.classList.toggle("is-active", state !== "idle");
    }
    function updateProgress() {
      progressFill.style.width = (idx / units.length) * 100 + "%";
    }
    function clearHighlight() {
      if (curBlock >= 0 && blocks[curBlock]) blocks[curBlock].classList.remove("tts-reading");
      curBlock = -1;
    }
    function highlight(bi) {
      if (bi === curBlock) return;
      clearHighlight();
      curBlock = bi;
      var el = blocks[bi];
      if (!el) return;
      el.classList.add("tts-reading", "is-visible");
      var r = el.getBoundingClientRect();
      var vh = window.innerHeight || document.documentElement.clientHeight;
      if (r.top < vh * 0.15 || r.bottom > vh * 0.85) {
        el.scrollIntoView({ block: "center", behavior: reducedMotion ? "auto" : "smooth" });
      }
    }

    function speakNext() {
      if (idx >= units.length) { stop(); return; }
      var u = units[idx];
      highlight(u.block);
      updateProgress();
      var utt = new SpeechSynthesisUtterance(u.text);
      var v = pickVoice();
      if (v) utt.voice = v;
      utt.lang = v ? v.lang : (BCP[lang] || "en-US");
      utt.rate = 1;
      utt.pitch = 1;
      utt.onend = function () { if (state === "playing") { idx++; speakNext(); } };
      utt.onerror = function () { if (state === "playing") { idx++; speakNext(); } };
      synth.speak(utt);
    }

    function play() {
      if (state === "paused") { state = "playing"; synth.resume(); render(); return; }
      if (state === "playing") return;
      if (idx >= units.length) idx = 0;
      state = "playing";
      render();
      speakNext();
    }
    function pause() {
      if (state !== "playing") return;
      state = "paused";
      synth.pause();
      render();
    }
    function stop() {
      state = "idle";
      idx = 0;
      synth.cancel();
      clearHighlight();
      updateProgress();
      render();
    }

    toggle.addEventListener("click", function () {
      if (state === "playing") pause(); else play();
    });
    stopBtn.addEventListener("click", stop);

    /* Stop narration when the reader leaves or hides the page. */
    window.addEventListener("pagehide", function () { try { synth.cancel(); } catch (e) {} });
    window.addEventListener("beforeunload", function () { try { synth.cancel(); } catch (e) {} });

    render();
    updateProgress();
  })();
})();
