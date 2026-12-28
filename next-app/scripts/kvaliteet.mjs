/**
 * Kvaliteedikontroll enne iga muudatuse ülespanekut.
 *   npx next build && npx next start -p 3000
 *   node scripts/kvaliteet.mjs http://localhost:3000
 *
 * 1. Kõik sitemap'ides olevad lehed (et, ru, fi, sv): leht avaneb ilma ümbersuunamiseta, pealkiri,
 *    kirjeldus ja üks h1 on olemas, canonical osutab lehele endale, noindex'it ei ole, struktuurandmed
 *    on loetavad, keelatud nimesid ei ole ja siselingid ei ole katki.
 * 2. Tähtsad lehed telefonis ja arvutis: pildid pole katki, midagi ei ulatu ekraanist välja, programmiviga ei ole.
 * 3. Lighthouse telefonivaates: kiirus, SEO ja ligipääsetavus.
 *    Mõõdetakse ainult esimest saiti (varjuprofiilid.ee).
 * Lehed ja alampiirid: kvaliteet.config.json. Üks viga peatab muudatuse. Tähelepanekud (ℹ️) ei peata.
 * „teadaVead“: vead, mis olid lehel juba enne kontrolli tegemist. Neid näidatakse (⚠️), aga need ei peata.
 * Kui viga on parandatud, võta see nimekirjast ära, siis peatab kordumine muudatuse.
 */
import { readFileSync, appendFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const base = (process.argv[2] || 'http://localhost:3000').replace(/\/$/, '');
const cfg = JSON.parse(readFileSync(new URL('../kvaliteet.config.json', import.meta.url)));
const { chromium, devices } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');
// Next saadab lehe päise eri robotitele erinevalt. Kontrollime seda, mida näeb Google.
const GOOGLEBOT = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';
const out = [];
let vigu = 0;
const viga = (t) => { vigu++; out.push(`❌ ${t}`); };
const teada = (liik, t) => { if (cfg.teadaVead.includes(liik)) out.push(`⚠️ teada viga: ${t}`); else viga(t); };
const korras = (t) => out.push(`✅ ${t}`);
// Kontoalad vajavad Clerki võtmeid, mida kontrollis meelega ei ole.
const konto = (p) => cfg.ainultPariskeskkonnas.some((k) => p === k || p.startsWith(`${k}/`));
const esimene = (s, re) => (s.match(re) || [])[1] || '';
const kordused = (m) => [...m.entries()].filter(([, v]) => v.length > 1);
const reas = async (list, n, fn) => {
  const q = [...list];
  await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()); }));
};

// ── 0. Sitemap'i muutmiskuupäevad ───────────────────────────────────────────
try {
  const m = execFileSync('node', [new URL('muutmiskuupaevad.mjs', import.meta.url).pathname, '--kontroll'], { encoding: 'utf8' }).trim();
  out.push(m.startsWith('Muutunud lehti ei ole') ? '✅ sitemap\'i muutmiskuupäevad on ajakohased' : `ℹ️ sitemap'i kuupäev uuendamata, käivita node scripts/muutmiskuupaevad.mjs. ${m}`);
} catch (e) { out.push(`ℹ️ sitemap'i kuupäevi ei saanud kontrollida: ${String(e.stderr || e.message).slice(0, 200)}`); }

// ── 1. Kõik avalikud lehed ──────────────────────────────────────────────────
for (const s of cfg.saidid) {
  const headers = { 'x-forwarded-host': s.host };
  const get = (p) => fetch(base + p, { headers: { ...headers, 'user-agent': GOOGLEBOT }, redirect: 'manual' });
  const lingid = new Map(); // siselink → leht, kust see leiti
  const kirjeldused = new Map();
  const teed = new Set();
  const valjaspoolPaist = [];
  const enne = vigu;

  for (const sm of s.sitemapid) {
    const r = await get(sm);
    const locs = r.ok ? [...(await r.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1])) : [];
    if (!locs.length) viga(`${s.host}${sm}: sitemap ei avane või on tühi (${r.status})`);
    for (const u of locs) {
      if (u.host !== s.host) viga(`${s.host}${sm}: võõras domeen ${u.href}`);
      if (teed.has(u.pathname)) out.push(`ℹ️ ${s.host}${sm}: aadress on kaks korda: ${u.pathname}`);
      teed.add(u.pathname);
    }
  }

  await reas(teed, 6, async (p) => {
    const bad = [];
    try {
      const r = await get(p);
      const html = await r.text();
      if (r.status !== 200) bad.push(`vastus ${r.status}, peab olema 200`);
      else {
        const kirjeldus = esimene(html, /<meta name="description" content="([^"]*)"/);
        const canonical = esimene(html, /<link rel="canonical" href="([^"]*)"/);
        const pais = html.slice(0, html.indexOf('</head>'));
        if (![/<title>/, /<meta name="description"/, /<link rel="canonical"/].every((re) => re.test(pais))) valjaspoolPaist.push(p);
        const h1 = (html.match(/<h1[\s>]/g) || []).length;
        if (!esimene(html, /<title>([^<]*)<\/title>/).trim()) bad.push('pealkiri puudub');
        if (!kirjeldus.trim()) bad.push('kirjeldus puudub');
        else kirjeldused.set(kirjeldus, [...(kirjeldused.get(kirjeldus) || []), p]);
        if (h1 !== 1) bad.push(`h1 pealkirju on ${h1}, peab olema 1`);
        const oma = new URL(p, `https://${s.host}`).href;
        if (!canonical || new URL(canonical, oma).href !== oma) bad.push(`canonical on ${canonical || 'puudu'}`);
        if (/noindex/i.test(r.headers.get('x-robots-tag') || '') || /<meta name="(?:robots|googlebot)" content="[^"]*noindex/i.test(html)) bad.push('leht on noindex');
        for (const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
          try { JSON.parse(m[1]); } catch { bad.push('struktuurandmed ei ole loetavad'); }
        }
        for (const k of s.keelatud) if (html.toLowerCase().includes(k)) bad.push(`lehel on keelatud nimi „${k}“`);
        for (const m of html.matchAll(/<a\s[^>]*href="(\/[^"#?]*)/g)) if (!m[1].startsWith('//') && !lingid.has(m[1])) lingid.set(m[1], p);
      }
    } catch (e) { bad.push(e.message); }
    if (bad.length) viga(`${s.host}${p} – ${[...new Set(bad)].join('; ')}`);
  });

  await reas([...lingid].filter(([l]) => !teed.has(l) && !konto(l)), 6, async ([l, p]) => {
    const r = await get(l);
    await r.arrayBuffer();
    if (r.status >= 400) viga(`${s.host}${p} – katkine link ${l} (${r.status})`);
  });

  if (valjaspoolPaist.length) teada('pais', `${s.host}: pealkiri, kirjeldus või canonical on väljaspool lehe päist (<head>) ${valjaspoolPaist.length} lehel, nt ${valjaspoolPaist[0]}`);
  // Sama kirjeldus soome ja rootsi (või eesti ja vene) lehel tähendab, et tõlge on puudu.
  const keel = (p) => (p.match(/^\/(ru|sv)(?=\/|$)/) || [])[1] || 'põhikeel';
  for (const [, v] of kordused(kirjeldused)) if (new Set(v.map(keel)).size > 1) viga(`${s.host}: tõlge puudub, eri keeltes on sama kirjeldus: ${v.slice(0, 4).join(', ')}`);
  for (const [, v] of kordused(kirjeldused)) out.push(`ℹ️ ${s.host}: sama kirjeldus ${v.length} lehel: ${v.slice(0, 3).join(', ')}`);
  if (vigu === enne) korras(`${s.host}: uusi vigu ei ole, ${teed.size} lehte ja ${lingid.size} siselinki`);
}

// ── 2. Tähtsad lehed telefonis ja arvutis ───────────────────────────────────
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
for (const s of cfg.saidid) {
  for (const [name, opts] of [['telefon', devices['iPhone 13']], ['arvuti', { viewport: { width: 1366, height: 850 } }]]) {
    const { defaultBrowserType, ...o } = opts;
    const ctx = await browser.newContext(o);
    await ctx.route((u) => u.href.startsWith(base), (r) => r.continue({ headers: { ...r.request().headers(), 'x-forwarded-host': s.host } }));
    for (const path of s.lehed) {
      const page = await ctx.newPage();
      const bad = [];
      page.on('pageerror', (e) => bad.push(`programmiviga: ${e.message.slice(0, 160)}`));
      page.on('response', (r) => {
        if (r.url().startsWith(base) && r.status() >= 500 && !konto(new URL(r.url()).pathname)) bad.push(`viga ${r.status()}: ${r.url().slice(base.length, base.length + 120)}`);
      });
      try {
        const res = await page.goto(base + path, { waitUntil: 'load', timeout: 45000 });
        if (!res || res.status() >= 400) bad.push(`leht ei avane (${res?.status()})`);
        const h1 = await page.locator('h1').count();
        if (h1 !== 1) bad.push(`h1 pealkirju on ${h1}, peab olema 1`);
        // keri lõpuni, et ka allpool olevad pildid laeksid
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
        });
        await page.waitForTimeout(1200);
        // globals.css peidab üleulatuva osa (overflow-x: clip), mõõtmiseks võtame selle maha
        await page.addStyleTag({ content: 'html,body{overflow-x:visible!important}' });
        const r = await page.evaluate((b) => ({
          pildid: [...document.images].filter((i) => i.complete && i.currentSrc.startsWith(b) && !i.naturalWidth).map((i) => i.currentSrc.slice(b.length, b.length + 120)),
          lai: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        }), base);
        if (r.pildid.length) bad.push(`katkised pildid: ${r.pildid.slice(0, 3).join(', ')}`);
        if (r.lai > 2) teada('laius', `${name} ${s.host}${path} – sisu ulatub ${r.lai} px ekraanist välja`);
      } catch (e) { bad.push(e.message.split('\n')[0]); }
      await page.close();
      if (bad.length) viga(`${name} ${s.host}${path} – ${[...new Set(bad)].join('; ')}`);
      else korras(`${name} ${s.host}${path}`);
    }
    await ctx.close();
  }
}
await browser.close();

// ── 3. Lighthouse ───────────────────────────────────────────────────────────
const NIMED = { performance: 'kiirus', seo: 'SEO', accessibility: 'ligipääsetavus' };
const dir = mkdtempSync(join(tmpdir(), 'lh-'));
let i = 0;
const measure = (path) => {
  const f = join(dir, `${i++}.json`);
  execFileSync('npx', ['--yes', 'lighthouse@12', base + path, '--quiet', '--output=json', `--output-path=${f}`,
    '--only-categories=performance,seo,accessibility', `--extra-headers=${JSON.stringify({ 'x-forwarded-host': cfg.saidid[0].host })}`, '--chrome-flags=--headless=new --no-sandbox'],
    { stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, CHROME_PATH: process.env.CHROME_PATH || '/usr/bin/google-chrome' } });
  const rep = JSON.parse(readFileSync(f));
  const fails = ['seo', 'accessibility'].flatMap((c) => rep.categories[c].auditRefs.filter((a) => a.weight > 0).map((a) => rep.audits[a.id])).filter((a) => a.score === 0).map((a) => a.title);
  return { s: Object.fromEntries(Object.entries(rep.categories).map(([k, v]) => [k, Math.round(v.score * 100)])), fails };
};
for (const path of cfg.lighthouse) {
  const ok = (r) => Object.entries(cfg.piirid).every(([k, v]) => r.s[k] >= v);
  let r = measure(path);
  if (!ok(r)) { const r2 = measure(path); if (r2.s.performance > r.s.performance) r = r2; } // kiirus kõigub: teine katse
  const t = `Lighthouse ${path}: ${Object.entries(r.s).map(([k, v]) => `${NIMED[k]} ${v}${v < cfg.piirid[k] ? ` (piir ${cfg.piirid[k]})` : ''}`).join(', ')}${r.fails.length ? ` – puudused: ${r.fails.join('; ')}` : ''}`;
  if (ok(r)) korras(t); else viga(t);
}

const text = `## Kvaliteedikontroll: ${vigu ? `EI läbitud (${vigu} viga)` : 'läbitud'}\n\n${out.map((l) => `- ${l}`).join('\n')}\n`;
console.log(text);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, text);
process.exit(vigu ? 1 : 0);
