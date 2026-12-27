import { tx } from '@/lib/tx';
import { getLocale } from 'next-intl/server';
import Link from 'next/link';
import { lp } from '@/lib/pageUrls';
import { marketForLocale } from '@/lib/markets';

export default async function Hero() {
  const locale = await getLocale();
  const market = marketForLocale(locale);
  // Tasuta tarne piir turult: Eesti 200 €, Soome 300 €.
  const free = market.shipping.freeFrom;
  const facts: string[] = {
    et: [`Tasuta tarne alates ${free} €`, 'Tarne 1–3 päeva', 'Kõik RAL-toonid', '14-päevane tagastus (v.a RAL)'],
    ru: [`Бесплатная доставка от ${free} €`, 'Доставка 1–3 дня', 'Все оттенки RAL', 'Возврат 14 дней (кроме RAL)'],
    fi: [`Ilmainen toimitus alkaen ${free} €`, tx('fi', 'Доставка 1–3 дня', 'Tarne 1–3 päeva'), 'Kaikki RAL-sävyt', '14 päivän palautusoikeus (ei RAL)'],
    sv: [`Fri frakt från ${free} €`, tx('sv', 'Доставка 1–3 дня', 'Tarne 1–3 päeva'), 'Alla RAL-kulörer', '14 dagars returrätt (ej RAL)'],
  }[locale] ?? [];

  const catalogHref = lp('/tooted', locale);

  return (
    <section
      className="vp-hero"
      style={{
        position: 'relative',
        width: '100%',
        height: 'calc(100vh - 66px)',
        minHeight: 640,
        maxHeight: 920,
        overflow: 'hidden',
        background: '#0a0a0a',
        color: '#fff',
      }}
    >
      {/* Hero video — served from public/assets/hero.mp4 */}
      <video
        src="/assets/hero.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        style={{
          position: 'absolute', inset: 0,
          width: '100%', height: '100%',
          objectFit: 'cover',
          zIndex: 0,
        }}
      />

      {/* Gradient overlays */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none',
        background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.15) 30%, rgba(0,0,0,0.05) 55%, rgba(0,0,0,0.55) 100%)' }} />
      <div style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none',
        background: 'linear-gradient(90deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.1) 40%, transparent 60%)' }} />

      {/* Headline + CTA */}
      <div className="vp-hero-body" style={{
        position: 'absolute', inset: 0, zIndex: 3,
        display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
        padding: '100px 44px 112px',
      }}>
        <h1 className="vp-display" style={{
          fontSize: 'clamp(48px, 6.6vw, 104px)',
          margin: 0, lineHeight: 1, color: '#fff',
          maxWidth: '18ch', textShadow: '0 2px 40px rgba(0,0,0,0.3)',
        }}>
          {tx(locale, 'Чистая линия.', 'Puhas joon.')}<br />
          {tx(locale, 'Скрытый свет.', 'Peidetud valgus.')}
        </h1>

        <p style={{
          maxWidth: 480, fontSize: 17, lineHeight: 1.55,
          marginTop: 24, color: 'rgba(255,255,255,0.85)',
          textShadow: '0 1px 12px rgba(0,0,0,0.4)',
        }}>
          {tx(locale, 'Алюминиевые теневые профили для потолка, пола и стены. Вместо плинтусов и карнизов — тонкая теневая линия, при желании с мягкой LED-подсветкой.', 'Alumiiniumist varjuprofiilid laele, põrandale ja seinale. Liistude ja karniiside asemel peen varjujoon — soovi korral pehme LED-valgusega.')}
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginTop: 28 }}>
          <Link
            href={catalogHref}
            className="vp-btn vp-btn--lg"
            style={{ background: '#fff', color: '#000', borderColor: '#fff' }}
          >
            {tx(locale, 'В магазин →', 'Vaata poodi →')}
          </Link>
          <Link
            href={lp('/mis-on-varjuprofiil', locale)}
            className="vp-btn vp-btn--lg"
            style={{ background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,0.55)' }}
          >
            {tx(locale, 'Что такое теневой профиль?', 'Mis on varjuprofiil?')}
          </Link>
        </div>

        {/* Soome turul on ärieesmärk 2–3 edasimüüja leidmine, mitte
            üksikmüügi maht — seepärast on see kutse heros, aksentvärviga,
            ja seepärast ainult .fi turul. Eesti hero ei muutu. */}
        {market.id === 'fi' && (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14, marginTop: 26 }}>
            <Link
              href={lp('/edasimuujaks', locale)}
              className="vp-btn vp-btn--lg"
              style={{ background: 'var(--accent)', color: '#fff', borderColor: 'var(--accent)' }}
            >
              {locale === 'sv' ? 'Bli återförsäljare →' : 'Ryhdy jälleenmyyjäksi →'}
            </Link>
            <span
              className="vp-mono"
              style={{
                fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em',
                color: 'rgba(255,255,255,0.8)', textShadow: '0 1px 12px rgba(0,0,0,0.5)',
              }}
            >
              {locale === 'sv'
                ? 'Vi söker återförsäljare i Finland'
                : 'Etsimme jälleenmyyjiä Suomesta'}
            </span>
          </div>
        )}
      </div>

      {/* Neli fakti lihtsa tekstina */}
      <ul className="vp-hero-facts">
        {facts.map((f) => <li key={f}>{f}</li>)}
      </ul>
    </section>
  );
}
