import type { Metadata } from 'next';
import { tx } from '@/lib/tx';
import { getLocale } from 'next-intl/server';
import Link from 'next/link';
import { products, productUrl, productText } from '@/lib/catalog';
import { getCardImagePath } from '@/lib/cardImages';
import { Price } from '@/lib/priceMode';
import { lp, pageAlternates } from '@/lib/pageUrls';
import { pageMetaOverride } from '@/lib/pageMeta';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const ru = locale === 'ru';
  return {
    title: tx(locale, 'Теневые профили – декоративные алюминиевые профили для потолка, стены, пола', 'Varjuprofiilid – dekoratiivsed alumiiniumprofiilid laele, seinale, põrandale'),
    description: tx(locale, 'Декоративные теневые профили без LED — чистая архитектурная теневая линия из алюминия. Для потолка, стены и пола. Любой оттенок RAL. Склад в Таллинне.', 'Dekoratiivsed varjuprofiilid ilma LED-ita — puhas arhitektuurne varjujoon alumiiniumist. Laele, seinale ja põrandale. Iga RAL-toon. Ladu Tallinnas.'),
    alternates: pageAlternates('/varjuprofiilid', locale),
    // Soome/rootsi title + description (lib/pageMeta.ts) kirjutavad
    // ülemised read üle; eesti ja vene keele puhul on see tühi objekt.
    ...pageMetaOverride('/varjuprofiilid', locale),
  };
}

const SUBCATEGORIES = [
  {
    slug: 'lae',
    labelEt: 'Lae varjuprofiilid', labelRu: 'Потолочные теневые профили',
    descEt: 'Paigaldatakse lae ja seina ühenduskohta — loob puhta arhitektuurse joone ilma valgustuseta.',
    descRu: 'Монтируются на стыке потолка и стены — создают чистую архитектурную линию без подсветки.',
    skus: 'AST5 · AST8 · AST10 · AST20', n: '01',
  },
  {
    slug: 'seina',
    labelEt: 'Seina varjuprofiilid', labelRu: 'Настенные теневые профили',
    descEt: 'Seinasiseste pindade üleminekud, akna- ja ukseraamid — dekoratiivne varjujoon.',
    descRu: 'Переходы внутри стен, обрамление окон и дверей — декоративная теневая линия.',
    skus: 'LPA909 · ASP611 · ASP411 · ASP168', n: '02',
  },
  {
    slug: 'poranda',
    labelEt: 'Põranda varjuprofiilid', labelRu: 'Напольные теневые профили',
    descEt: 'Asendab põrandaliistu — minimaalne, sirgjooneline alumiiniumprofiil ilma LED-ta.',
    descRu: 'Заменяет плинтус — минималистичный прямолинейный алюминиевый профиль без LED.',
    skus: 'ASP112 · ASP116 · ASP117 · ASP168', n: '03',
  },
];

export default async function Varjuprofiilid() {
  const locale = await getLocale();
  const ru = locale === 'ru';

  const dekorProducts = products.filter((p) =>
    p.urlPath.startsWith('/varjuprofiilid/')
  ).slice(0, 8);

  return (
    <div>
      {/* Breadcrumb */}
      <section style={{ padding: '32px 56px 0' }}>
        <div className="vp-eyebrow">
          <Link href={lp('/', locale)}>{tx(locale, 'Главная', 'Avaleht')}</Link>
          {' / '}
          <span style={{ color: 'var(--ink)' }}>{tx(locale, 'Теневые профили', 'Varjuprofiilid')}</span>
        </div>
      </section>

      {/* Hero */}
      <section style={{ padding: '48px 56px 64px', borderBottom: 'var(--border)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64 }}>
          <div>
            <div className="vp-eyebrow" style={{ marginBottom: 14 }}>
              {tx(locale, 'Sammas 2 · Декоративные, без LED', 'Sammas 2 · Dekoratiivsed, ilma LED-ita')}
            </div>
            <h1 className="vp-display" style={{ fontSize: 'clamp(48px, 7vw, 96px)', margin: '0 0 24px', lineHeight: 0.9 }}>
              {tx(locale, 'Теневые профили.', 'Varjuprofiilid.')}
            </h1>
            <p style={{ fontSize: 17, lineHeight: 1.75, color: 'var(--ink-2)', maxWidth: 520, marginBottom: 24 }}>
              {tx(locale, 'Теневые профили (по-английски shadow gap profiles) — алюминиевые профили, создающие между двумя поверхностями намеренную, равномерную теневую линию без подсветки. Чисто архитектурная деталь. Используются там, где нужна визуальная граница — не освещение.', 'Varjuprofiilid (inglise k. shadow gap profiles) on alumiiniumprofiilid, mis loovad kahe pinna vahele tahtliku, ühtlase varjujoone — ilma valgustuseta. Puhtalt arhitektuurne detail. Kasutatakse seal, kus on vaja visuaalset eraldust — mitte valgustust.')}
            </p>
            <div style={{ padding: '16px 20px', border: 'var(--border)', background: 'var(--paper-2)', marginBottom: 32, fontFamily: 'JetBrains Mono, monospace', fontSize: 13 }}>
              {tx(locale, '«Все LED профили — теневые профили. Но не все теневые профили — LED.»', '"Kõik LED profiilid on varjuprofiilid. Aga kõik varjuprofiilid ei ole LED."')}
            </div>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
              <Link href={lp(`/tooted`, locale)} className="vp-btn vp-btn--lg">{tx(locale, 'Все товары →', 'Vaata kõiki →')}</Link>
              <Link href={lp(`/led-varjuprofiilid`, locale)} className="vp-btn vp-btn--ghost">{tx(locale, 'LED версии →', 'LED versioonid →')}</Link>
            </div>
          </div>
          <div>
            <div className="vp-eyebrow" style={{ marginBottom: 14 }}>{tx(locale, 'Декоративные vs LED', 'Dekoratiivne vs LED')}</div>
            <div style={{ border: 'var(--border)' }}>
              {[
                { prop: tx(locale, 'LED-подсветка', 'LED-valgustus'), deco: tx(locale, '✗ нет', '✗ ei'), led: tx(locale, '✓ integreeritud', '✓ integreeritud') },
                { prop: tx(locale, 'Функция', 'Funktsioon'), deco: tx(locale, 'Архитект. деталь', 'Arhitektuurne detail'), led: tx(locale, 'Деталь + свет', 'Detail + valgus') },
                { prop: tx(locale, 'Монтаж', 'Paigaldus'), deco: tx(locale, 'Проще', 'Lihtsam'), led: tx(locale, 'Нужна проводка', 'Vajab juhtmestikku') },
                { prop: tx(locale, 'Цена', 'Hind'), deco: tx(locale, 'Ниже', 'Madalam'), led: tx(locale, 'Выше', 'Kõrgem') },
              ].map((row, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', borderBottom: i < 3 ? '1px solid rgba(0,0,0,0.1)' : 'none' }}>
                  <div style={{ padding: '14px 16px', fontWeight: 600, fontSize: 13, borderRight: '1px solid rgba(0,0,0,0.1)' }}>{row.prop}</div>
                  <div style={{ padding: '14px 16px', fontSize: 13, borderRight: '1px solid rgba(0,0,0,0.1)', background: 'var(--paper-2)' }}>{row.deco}</div>
                  <div style={{ padding: '14px 16px', fontSize: 13 }}>{row.led}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Sub-categories */}
      <section style={{ padding: '64px 56px', borderBottom: 'var(--border)' }}>
        <div className="vp-eyebrow" style={{ marginBottom: 14 }}>
          {tx(locale, 'Декоративные по месту установки', 'Dekoratiivsed asukoha järgi')}
        </div>
        <h2 className="vp-display" style={{ fontSize: 64, margin: '0 0 40px', lineHeight: 0.92 }}>
          {tx(locale, 'Потолок, стена, пол.', 'Lagi, sein, põrand.')}
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, background: 'var(--ink)', border: 'var(--border)' }}>
          {SUBCATEGORIES.map((cat) => (
            <Link key={cat.slug} href={lp(`/varjuprofiilid/${cat.slug}`, locale)} style={{ display: 'block', background: 'var(--paper)', padding: '36px 32px', textDecoration: 'none', color: 'inherit' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
                <span className="vp-display" style={{ fontSize: 48, lineHeight: 1, color: 'var(--accent)' }}>{cat.n}</span>
                <span style={{ fontSize: 20 }}>→</span>
              </div>
              <div className="vp-display" style={{ fontSize: 32, marginBottom: 8 }}>{tx(locale, cat.labelRu, cat.labelEt)}</div>
              <p style={{ fontSize: 14, lineHeight: 1.65, color: 'var(--ink-2)', margin: '0 0 14px' }}>{tx(locale, cat.descRu, cat.descEt)}</p>
              <div className="vp-mono" style={{ fontSize: 10, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{cat.skus}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Products */}
      {dekorProducts.length > 0 && (
        <section style={{ padding: '64px 56px', borderBottom: 'var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
            <div>
              <div className="vp-eyebrow" style={{ marginBottom: 8 }}>{tx(locale, 'Популярные деко профили', 'Populaarsed dekoratiivsed profiilid')}</div>
              <h2 className="vp-display" style={{ fontSize: 48, margin: 0 }}>{tx(locale, 'Выбор покупателей', 'Ostjate valik')}</h2>
            </div>
            <Link href={lp(`/tooted`, locale)} style={{ fontFamily: 'JetBrains Mono', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: 'var(--border)', paddingBottom: 2, color: 'var(--ink)', textDecoration: 'none' }}>
              {tx(locale, 'Все →', 'Kõik →')}
            </Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
            {dekorProducts.map((p) => {
              const img = getCardImagePath(p.sku);
              const href = productUrl(p, locale);
              return (
                <Link key={p.sku} href={href} style={{ border: 'var(--border)', display: 'block', textDecoration: 'none', color: 'inherit', background: 'var(--paper)' }}>
                  <div style={{ aspectRatio: '1', borderBottom: 'var(--border)', background: 'var(--paper-2)', overflow: 'hidden' }}>
                    {img
                      ? <img src={img} alt={p.sku} style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy" /> // eslint-disable-line @next/next/no-img-element
                      : <span className="label">{p.sku.toLowerCase()}</span>}
                  </div>
                  <div style={{ padding: '12px 14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 3 }}>
                      <span className="vp-mono" style={{ fontSize: 11 }}>{p.sku}</span>
                      <span style={{ fontWeight: 600, fontSize: 14 }}><Price gross={p.price} unit={tx(locale, '€/пог.м', '€/m')} /></span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--ink-2)' }}>{productText(p, locale).seoName}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Internal links */}
      <section style={{ padding: '48px 56px', borderBottom: 'var(--border)', background: 'var(--ink)', color: 'var(--paper)' }}>
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'center' }}>
          <span className="vp-eyebrow" style={{ color: 'rgba(255,255,255,0.5)' }}>{tx(locale, 'Смотрите также:', 'Vaata ka:')}</span>
          {[
            { hrefEt: '/led-varjuprofiilid', labelEt: 'LED varjuprofiilid', labelRu: 'LED теневые профили' },
            { hrefEt: '/mis-on-varjuprofiil', labelEt: 'Mis on varjuprofiil?', labelRu: 'Что такое теневой профиль?' },
            { hrefEt: '/tooted?cat=Põrandaliistud', labelEt: 'Alumiinium põrandaliistud', labelRu: 'Алюминиевые плинтусы' },
          ].map((l) => (
            <Link key={l.hrefEt} href={lp(l.hrefEt, locale)} style={{ color: 'var(--paper)', textDecoration: 'none', borderBottom: '1px solid rgba(255,255,255,0.4)', paddingBottom: 2, fontFamily: 'JetBrains Mono', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {tx(locale, l.labelRu, l.labelEt)}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
