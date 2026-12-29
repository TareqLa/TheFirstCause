// Makes one 1200 × 630 share picture (og:image) for every page in
// website/sitemap.xml, using template.html and headless Microsoft Edge
// (or Chrome). No packages to install: needs Node 22+ only.
//
//   node tools/og-images/make-og-images.mjs            all pages
//   node tools/og-images/make-og-images.mjs kapitel-1  only paths containing "kapitel-1"
//
// Pictures go to website/img/og/<lang>/<page>.jpg (German pages: de/).
// Run it again after adding pages or changing a page title.

import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");
const SITE = path.join(ROOT, "website");
const OUT = path.join(SITE, "img", "og");
const DOMAIN = "https://whygodexists.org/";
const MAX_BYTES = 100 * 1024;
const filter = process.argv[2] || "";

const BROWSERS = [
  process.env.BROWSER,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);

/* ---------- read the pages ---------- */
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘",
  rdquo: "”", ldquo: "“", mdash: "—", ndash: "–", hellip: "…", shy: "" };
function decode(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&([a-z]+);/gi, (m, n) => (n in ENT ? ENT[n] : m));
}
function text(html) {
  return decode(html.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
}
function first(html, re) {
  const m = html.match(re);
  return m ? text(m[1]) : "";
}

function pagesFromSitemap() {
  const xml = fs.readFileSync(path.join(SITE, "sitemap.xml"), "utf8");
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  return locs.map((url) => {
    let rel = url.replace(DOMAIN, "");
    if (rel === "" || rel.endsWith("/")) rel += "index.html";
    return { url, rel };
  });
}

function pageData({ url, rel }) {
  const file = path.join(SITE, rel);
  const html = fs.readFileSync(file, "utf8");
  const lang = (html.match(/<html[^>]*lang="([a-z]{2})/) || [, "de"])[1];
  const brand = first(html, /class="footer-brand">([\s\S]*?)<\/p>/).replace(/^✦\s*/, "")
    || first(html, /og:site_name" content="([^"]*)"/);
  const h1 = first(html, /<h1[^>]*>([\s\S]*?)<\/h1>/);
  let title = h1, kicker = "", sub = "";
  const homeKicker = first(html, /class="home-kicker">([\s\S]*?)<\/p>/);
  if (homeKicker) {
    // Homepage: its question, with the heading below it
    title = homeKicker;
    sub = h1;
  } else if (/class="chapter-hero"/.test(html)) {
    // Station page: "Station III" above the station title
    kicker = first(html, /class="chapter-eyebrow">([\s\S]*?)<\/p>/).split(" · ")[0];
  }
  if (!title) title = first(html, /og:title" content="([^"]*)"/).split(" | ")[0];
  const dir = rel.includes("/") ? rel.split("/")[0] : "de";
  const name = path.basename(rel, ".html");
  const img = `img/og/${dir}/${name}.jpg`;
  const alt = `${brand} — ${title}`;
  return { url, rel, file, lang, brand, title, kicker, sub, img, alt };
}

/* ---------- drive the browser over the DevTools protocol ---------- */
function findBrowser() {
  const b = BROWSERS.find((p) => fs.existsSync(p));
  if (!b) throw new Error("No Edge or Chrome found. Set BROWSER=path/to/browser.");
  return b;
}

async function waitForJson(port, tries = 80) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/list`);
      const list = await r.json();
      const page = list.find((t) => t.type === "page");
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error("Browser did not start.");
}

function cdp(wsUrl) {
  const ws = new WebSocket(wsUrl);
  let id = 0;
  const waiting = new Map();
  const events = [];
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && waiting.has(msg.id)) {
      const { ok, fail } = waiting.get(msg.id);
      waiting.delete(msg.id);
      msg.error ? fail(new Error(msg.error.message)) : ok(msg.result);
    } else if (msg.method) {
      events.forEach((f) => f(msg));
    }
  };
  const open = new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  return {
    open,
    send(method, params = {}) {
      return new Promise((ok, fail) => {
        const n = ++id;
        waiting.set(n, { ok, fail });
        ws.send(JSON.stringify({ id: n, method, params }));
      });
    },
    once(method) {
      return new Promise((r) => {
        const f = (m) => { if (m.method === method) { events.splice(events.indexOf(f), 1); r(m.params); } };
        events.push(f);
      });
    },
    close() { ws.close(); },
  };
}

async function main() {
  const all = pagesFromSitemap().map(pageData);
  // The full list is always written, so add-og-tags.py sees every page
  fs.writeFileSync(path.join(HERE, "pages.json"), JSON.stringify(all.map(({ file, ...rest }) => rest), null, 1));
  const pages = all.filter((p) => p.rel.includes(filter));
  console.log(`${pages.length} pages`);

  const port = 9300 + Math.floor(Math.random() * 500);
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "og-edge-"));
  const browser = spawn(findBrowser(), [
    "--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
    "--allow-file-access-from-files", "--hide-scrollbars", "--no-first-run",
    "--force-device-scale-factor=1", "--window-size=1200,630", "about:blank",
  ], { stdio: "ignore" });

  let c;
  try {
    c = cdp(await waitForJson(port));
    await c.open;
    await c.send("Page.enable");
    await c.send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
    const loaded = c.once("Page.loadEventFired");
    await c.send("Page.navigate", { url: pathToFileURL(path.join(HERE, "template.html")).href });
    await loaded;

    const report = [];
    for (const p of pages) {
      const res = await c.send("Runtime.evaluate", {
        expression: `render(${JSON.stringify({ lang: p.lang, brand: p.brand, title: p.title, kicker: p.kicker, sub: p.sub })})`,
        awaitPromise: true, returnByValue: true,
      });
      // Make sure the site's own fonts were used (Tiro for Hindi)
      const fam = p.lang === "hi" ? "Tiro Devanagari Hindi" : "Cormorant Garamond";
      const fontOk = p.lang === "zh" ? { result: { value: true } } /* system fonts, see template.html */ : await c.send("Runtime.evaluate", {
        expression: `document.fonts.check('600 60px "${fam}"', ${JSON.stringify(p.title)}) &&
          [...document.fonts].some(f => f.family.replace(/"/g,'') === ${JSON.stringify(fam)} && f.status === 'loaded')`,
        returnByValue: true,
      });
      if (!fontOk.result.value) throw new Error(`Font ${fam} not loaded for ${p.rel}`);

      let quality = 84, buf;
      do {
        const shot = await c.send("Page.captureScreenshot", {
          format: "jpeg", quality, clip: { x: 0, y: 0, width: 1200, height: 630, scale: 1 },
        });
        buf = Buffer.from(shot.data, "base64");
        quality -= 6;
      } while (buf.length > MAX_BYTES && quality > 50);

      const out = path.join(SITE, p.img);
      fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.writeFileSync(out, buf);
      report.push({ img: p.img, kb: +(buf.length / 1024).toFixed(1), size: res.result.value });
      if (process.env.OG_DEBUG) console.log(p.rel, res.result.value);
      process.stdout.write(".");
    }
    console.log("");
    const kb = report.map((r) => r.kb);
    console.log(`done: ${report.length} pictures, ${Math.min(...kb)}–${Math.max(...kb)} KB`);
    const big = report.filter((r) => r.kb > MAX_BYTES / 1024);
    if (big.length) console.log("over 100 KB:", big);
  } finally {
    if (c) c.close();
    browser.kill();
    setTimeout(() => { try { fs.rmSync(profile, { recursive: true, force: true }); } catch {} }, 1500);
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
