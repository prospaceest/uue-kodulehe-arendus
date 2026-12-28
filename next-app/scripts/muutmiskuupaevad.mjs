/**
 * Lehtede päris muutmiskuupäevad sitemap'i jaoks: content/muutmiskuupaevad.json.
 *   node scripts/muutmiskuupaevad.mjs            leht, mille sisu on muutunud, saab tänase kuupäeva
 *   node scripts/muutmiskuupaevad.mjs --ajalugu  arvuta kõik uuesti git'i ajaloost (vajab täielikku ajalugu)
 *   node scripts/muutmiskuupaevad.mjs --kontroll ainult näita, mis on muutunud
 *
 * Käivita pärast teksti või toote muutmist ja lisa fail samasse PR-i.
 * Toote sisu = selle kirje kataloogis (hind, mõõdud, eesti ja vene tekst). Muu lehe sisu = lehe oma fail(id).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const KAUST = new URL('..', import.meta.url);
const FAIL = new URL('content/muutmiskuupaevad.json', KAUST);
const L = 'app/[locale]';
const git = (...a) => execFileSync('git', a, { cwd: KAUST, encoding: 'utf8', maxBuffer: 1e9, stdio: ['ignore', 'pipe', 'ignore'] });
const rasi = (s) => createHash('sha256').update(s).digest('hex').slice(0, 12);

const kettalt = (f) => { try { return readFileSync(new URL(f.split('/').map(encodeURIComponent).join('/'), KAUST), 'utf8'); } catch { return ''; } };

const pages = kettalt('lib/pageUrls.ts');
const nimekiri = (nimi) => [...pages.match(new RegExp(`export const ${nimi} = \\[([^\\]]*)\\]`))[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);

// Tee → tekst, mille järgi otsustame, kas leht on muutunud.
function leheSisu(tee, loe) {
  if (tee === '/') return ['Hero', 'InteractiveShowroom', 'CategoryGrid', 'ConfiguratorSection', 'InspirationGrid', 'B2BSalon', 'InstagramFeed', 'Partners'].map((k) => loe(`components/home/${k}.tsx`)).join('') + loe(`${L}/page.tsx`);
  if (tee === '/tooted') return loe(`${L}/tooted/page.tsx`) + loe('components/catalog/CatalogClient.tsx');
  let m = tee.match(/^\/(led-varjuprofiilid|varjuprofiilid)\/(\w+)$/);
  if (m) {
    // Ühes failis on mitu lehte: võtame ainult selle asukoha tekstid.
    const osa = loe(`${L}/${m[1]}/[asukoht]/page.tsx`).match(new RegExp(`\\n  ${m[2]}: \\{[\\s\\S]*?\\n  \\},`));
    return osa ? osa[0] : '';
  }
  m = tee.match(/^\/inspiratsioon\/(.+)$/);
  if (m) {
    const osa = loe(`${L}/inspiratsioon/[slug]/page.tsx`).match(new RegExp(`\\n  '${m[1]}': \\{[\\s\\S]*?\\n  \\},`));
    return osa ? osa[0] : '';
  }
  return loe(`${L}${tee}/page.tsx`);
}

function koikRasid(loe) {
  const o = {};
  for (const tee of [...nimekiri('STATIC_PAGES'), ...nimekiri('INSPIRATION_SLUGS').map((s) => `/inspiratsioon/${s}`)]) {
    const s = leheSisu(tee, loe);
    if (s) o[tee] = rasi(s);
  }
  const kataloog = loe('content/catalog.json');
  const tooted = {};
  for (const p of kataloog ? JSON.parse(kataloog).products : []) {
    // Aadressid ning soome ja rootsi tekst ei ole eesti ja vene lehe sisu.
    const sisu = Object.fromEntries(Object.entries(p).filter(([k]) => !/^(urlPath|slug)|(Fi|Sv)$/.test(k)));
    const tee = p.urlPath.replace(/\/$/, '');
    tooted[tee] = (tooted[tee] || '') + JSON.stringify(sisu);
  }
  for (const [tee, s] of Object.entries(tooted)) o[tee] = rasi(s);
  return o;
}

// Ajaloost varasemat kuupäeva ei anna: 8.8.2026 said vene lehed praegused aadressid
// ja 11.8.2026 said kõik tootelehed uue tekstiosa ja mõõtjoonised.
const VARASEIM = { leht: '2026-08-08', toode: '2026-08-11' };
// Nendes muutus ainult kood: eesti ja vene lehe tekst jäi samaks.
const AINULT_KOOD = ['3170634', 'c0ea860', '1526c06'];
const tana = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Tallinn' }).format(new Date());
const praegu = koikRasid(kettalt);
const puudu = [...nimekiri('STATIC_PAGES'), ...nimekiri('INSPIRATION_SLUGS').map((s) => `/inspiratsioon/${s}`)].filter((t) => !praegu[t]);
if (puudu.length) { console.error(`Lehe faili ei leitud: ${puudu.join(', ')}`); process.exit(1); }

let vana = {};
if (process.argv.includes('--ajalugu')) {
  if (git('rev-parse', '--is-shallow-repository').trim() === 'true') { console.error('Ajalugu on poolik. Enne: git fetch --unshallow'); process.exit(1); }
  const juur = git('rev-parse', '--show-prefix').trim();
  for (const rida of git('log', '--first-parent', '--reverse', '--format=%H %cs', '--', '.').trim().split('\n')) {
    const [c, kuupaev] = rida.split(' ');
    const loe = (f) => { try { return git('show', `${c}:${juur}${f}`); } catch { return ''; } };
    for (const [tee, r] of Object.entries(koikRasid(loe))) {
      if (vana[tee]?.rasi === r) continue;
      const jaab = vana[tee] && AINULT_KOOD.some((k) => c.startsWith(k));
      vana[tee] = { kuupaev: jaab ? vana[tee].kuupaev : kuupaev, rasi: r };
    }
  }
  const lehed = new Set(nimekiri('STATIC_PAGES'));
  for (const [tee, v] of Object.entries(vana)) {
    const alam = lehed.has(tee) || tee.startsWith('/inspiratsioon/') ? VARASEIM.leht : VARASEIM.toode;
    if (v.kuupaev < alam) v.kuupaev = alam;
  }
} else vana = JSON.parse(kettalt('content/muutmiskuupaevad.json') || '{}');

const uus = {};
const muutus = [];
for (const [tee, r] of Object.entries(praegu)) {
  if (vana[tee]?.rasi === r) uus[tee] = vana[tee];
  else { uus[tee] = { kuupaev: tana, rasi: r }; muutus.push(tee); }
}
console.log(muutus.length ? `Muutunud (${muutus.length}): ${muutus.join(', ')}` : 'Muutunud lehti ei ole.');
if (!process.argv.includes('--kontroll')) writeFileSync(FAIL, `${JSON.stringify(uus, null, 1)}\n`);
