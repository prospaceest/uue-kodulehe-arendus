import { getLocale } from 'next-intl/server';
import { tx } from '@/lib/tx';
import { marketForLocale } from '@/lib/markets';

const TILES = [
  { img: '/assets/projects/eduardi-maja/01-elutuba-hero.jpg',        cap: 'Eduardi maja — AST50 LED perimeeter elutoas. 184 jm ühte rütmi.' },
  { img: '/assets/products/AST22_1.jpg',                             cap: 'AST22 must matt — õhuke joon põranda ja seina vahel.' },
  { img: '/assets/projects/tallinna-korter/02-kook-hoeljuv-lagi.jpg', cap: 'Tallinna korter — hõljuv lagi köögi kohal, omanik ise paigaldas.' },
  { img: '/assets/LHV10/LHV10_1.jpg',                                 cap: 'LHV10 — meie enimmüüdud lae peiteprofiil.' },
  { img: '/assets/projects/viimsi-vannituba/01-profiilitulled.jpg',   cap: 'Viimsi vannituba — ainult profiilide LED. Kaks joont, kolm stsenaariumi.' },
  { img: '/assets/products/AST30_1.jpg',                             cap: 'AST30 — 30 mm LED-tasku, sobib uksesilluste ja niššide raamimiseks.' },
  { img: '/assets/products/ASPL35_1.jpg',                             cap: 'ASPL35 — 35 mm põranda LED varjuprofiil, 2,6 m standard.' },
  { img: '/assets/products/ASP904_4.webp',                            cap: 'ASP904 LED-profiil — 24 V valgusriba ühildub täielikult.' },
  { img: '/assets/projects/eduardi-maja/11-terrass-led.jpg',          cap: 'Terrass — AST50 LED välimine varjuprofiil. Töötab ka aastaringselt.' },
];

export default async function InstagramFeed() {
  const locale = await getLocale();
  const ru = locale === 'ru';
  // Instagrami konto on turu oma: @varjuprofiilid.ee vs @varjoprofiilit.fi.
  const market = marketForLocale(locale);

  return (
    <section style={{ borderBottom: 'var(--border)', background: 'var(--paper)' }}>
      {/* Header */}
      <div style={{ padding: '64px 56px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24, flexWrap: 'wrap' }}>
        <div>
          <div className="vp-eyebrow" style={{ marginBottom: 10 }}>
            {tx(locale, '06 / Соцсети', '06 / Sotsiaalmeedia')}
          </div>
          <h2 className="vp-display" style={{ fontSize: 64, margin: 0, lineHeight: 0.95 }}>
            {market.social.instagramHandle}
          </h2>
          <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--ink-2)', maxWidth: 520, marginTop: 14 }}>
            {tx(locale, 'Следите за нами в Instagram — вдохновение и последние тренды.', 'Jälgi meid Instagrammis, saa inspiratsiooni ja ole alati kursis viimaste suundadega.')}
          </p>
        </div>
        <a href={market.social.instagram} target="_blank" rel="noopener noreferrer" className="vp-btn vp-btn--ghost" style={{ alignSelf: 'flex-end' }}>
          {tx(locale, 'Подписаться в Instagram →', 'Jälgi Instagramis →')}
        </a>
      </div>

      {/* Viis pilti, kõik viivad Instagrami */}
      <div className="vp-ig-viewport" style={{ paddingBottom: 64 }}>
        <div className="vp-ig-track">
          {TILES.slice(0, 5).map((tile, i) => (
            <a key={i} href={market.social.instagram} target="_blank" rel="noopener noreferrer" className="vp-ig-tile">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={tile.img} alt={tx(locale, tile.cap, tile.cap)} loading="lazy" />
              <span className="vp-ig-corner" />
              <div className="vp-ig-tile-meta">
                <div className="vp-ig-tile-caption">{tx(locale, tile.cap, tile.cap)}</div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
