/* ============================================================
   DIE ERSTE URSACHE — Startseite: Beispiele
   All text is already in the HTML. This script only switches tabs,
   reveals lines on scroll and runs the typing monkey.
   ============================================================ */
(function () {
  "use strict";

  var root = document.querySelector(".examples");
  if (!root) return;

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasIO = "IntersectionObserver" in window;
  var tablist = root.querySelector(".ex-tabs");
  var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
  var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
  var hint = document.getElementById("scrollHint");
  var hintTimer = null;
  var hintExpired = false;
  /* The pill sits in a dark strip at the very bottom of the screen */
  if (hint && !hint.querySelector("span")) {
    var pillText = document.createElement("span");
    pillText.textContent = hint.textContent.trim();
    hint.textContent = "";
    hint.appendChild(pillText);
  }

  var cur = 0;
  var obs = null;
  var timers = [];
  var typeT = null;
  var queue = 0;
  var hintBase = 0;

  /* ---------- Reveal on scroll ---------- */
  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
    queue = 0;
  }

  function show(el, instant) {
    if (el.getAttribute("data-shown")) return;
    el.setAttribute("data-shown", "1");
    if (obs) obs.unobserve(el);
    if (instant) { el.classList.add("in"); return; }
    /* 0.08 s per line, never more than 0.6 s in total */
    var delay = Math.min(queue * 80, 600);
    queue++;
    timers.push(setTimeout(function () {
      el.classList.add("in");
      queue = Math.max(0, queue - 1);
    }, delay));
  }

  function startReveal(panel) {
    var els = Array.prototype.slice.call(panel.querySelectorAll(".rv"));
    if (obs) obs.disconnect();
    clearTimers();
    els.forEach(function (el) { el.classList.remove("in"); el.removeAttribute("data-shown"); });

    if (reduced || !hasIO) {
      els.forEach(function (el) { show(el, true); });
      return;
    }
    /* The huge top margin makes anything ABOVE the viewport count as
       "reached" too, so jumping straight to the bottom never leaves gaps. */
    obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var idx = els.indexOf(en.target);
        for (var j = 0; j <= idx; j++) {
          var r = els[j].getBoundingClientRect();
          show(els[j], r.bottom < 0); /* already scrolled past: no delay */
        }
      });
    }, { rootMargin: "100000px 0px -12% 0px", threshold: 0 });
    els.forEach(function (el) { obs.observe(el); });
  }

  /* ---------- Typing monkey ---------- */
  function stopTyper() {
    if (typeT) { clearInterval(typeT); typeT = null; }
  }

  function startTyper(panel) {
    var box = panel.querySelector(".sc-typer");
    if (!box || reduced) return;
    /* Target phrase and keyboard come from the HTML, so every language
       can use its own 9-character phrase and alphabet. */
    var T = box.getAttribute("data-target") || "IM ANFANG";
    var A = box.getAttribute("data-keys") || "ABCDEFGHIJKLMNOPQRSTUVWXYZ ";
    var locale = document.documentElement.lang || "de";
    var el = box.querySelector(".try");
    var n = box.querySelector(".n");
    var cnt = 0, cs = "", fail = false;
    typeT = setInterval(function () {
      if (fail) { cs = ""; fail = false; }
      var p = cs.length;
      var c = Math.random() < 0.2 ? T[p] : A[Math.floor(Math.random() * A.length)];
      cs += c;
      var ok = 0;
      for (var k = 0; k < cs.length && cs[k] === T[k]; k++) ok++;
      el.innerHTML = "<b>" + cs.slice(0, ok) + "</b>" + cs.slice(ok);
      if (cs[p] !== T[p] || cs.length >= T.length) fail = true;
      cnt += 1 + Math.floor(Math.random() * 35);
      n.textContent = cnt.toLocaleString(locale);
    }, 150);
  }

  /* ---------- Hint "↓ Weiterscrollen" ---------- */
  function updateHint() {
    if (!hint) return;
    var after = panels[cur].querySelector(".ex-after");
    var atEnd = after && after.getBoundingClientRect().top < window.innerHeight;
    /* Only once the examples are on screen; above them, the head has its own way down */
    var notYet = root.getBoundingClientRect().top > window.innerHeight * 0.6;
    hint.classList.toggle("is-off", hintExpired || window.scrollY > hintBase + 60 || atEnd || notYet);
  }

  /* ---------- Tabs ---------- */
  function centerTab(tab) {
    if (tablist.scrollWidth <= tablist.clientWidth) return;
    var left = tab.offsetLeft - (tablist.clientWidth - tab.offsetWidth) / 2;
    tablist.scrollTo({ left: left, behavior: reduced ? "auto" : "smooth" });
  }

  function activate(i, fromUser) {
    stopTyper();
    panels[cur].classList.add("is-hidden");
    cur = i;
    tabs.forEach(function (t, k) {
      var on = k === i;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
    });
    var panel = panels[i];
    panel.classList.remove("is-hidden");
    centerTab(tabs[i]);

    if (fromUser) {
      /* Jump back up to the top of the example section (never down). */
      var navH = 72;
      var top = root.getBoundingClientRect().top + window.scrollY - navH;
      if (window.scrollY > top) window.scrollTo({ top: top, behavior: "instant" });
    }
    hintBase = window.scrollY;
    if (hint) {
      hint.hidden = reduced;
      /* Show the hint for about 4 seconds, then let it go */
      hintExpired = false;
      clearTimeout(hintTimer);
      hintTimer = setTimeout(function () { hintExpired = true; updateHint(); }, 4000);
    }

    /* Wait a frame so the jump has happened before observing. */
    requestAnimationFrame(function () {
      startReveal(panel);
      startTyper(panel);
      updateHint();
    });
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { if (i !== cur) activate(i, true); });
    tab.addEventListener("keydown", function (e) {
      var to = null;
      if (e.key === "ArrowRight") to = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft") to = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") to = 0;
      else if (e.key === "End") to = tabs.length - 1;
      if (to === null) return;
      e.preventDefault();
      activate(to, true);
      tabs[to].focus({ preventScroll: true });
    });
  });

  root.querySelectorAll(".ex-more, .ex-next").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var next = (cur + 1) % tabs.length;
      activate(next, true);
      tabs[next].focus({ preventScroll: true });
    });
  });

  var hintTick = false;
  window.addEventListener("scroll", function () {
    if (hintTick) return;
    hintTick = true;
    requestAnimationFrame(function () { hintTick = false; updateHint(); });
  }, { passive: true });

  activate(0, false);
})();
