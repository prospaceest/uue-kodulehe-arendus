import { tx } from '@/lib/tx';
import { getLocale } from 'next-intl/server';
import Link from 'next/link';
import { lp } from '@/lib/pageUrls';
import { marketForLocale } from '@/lib/markets';

type Copy = { title: string; lead: string; facts: [string, string, string] };

const COPY: Record<string, Copy> = {
  et: {
    title: 'Liistu asemel varjujoon',
    lead: 'Alumiiniumist varjuprofiilid laele, seinale ja põrandale. Sein ja lagi saavad puhta serva ning katteliistu pole vaja.',
    facts: ['LED võimalus', 'RAL toonid', 'Tarne 1–3 päeva'],
  },
  ru: {
    title: 'Теневая линия вместо плинтуса',
    lead: 'Алюминиевые теневые профили для потолка, стен и пола. Аккуратный край без накладного плинтуса.',
    facts: ['LED-подсветка', 'Оттенки RAL', 'Доставка 1–3 дня'],
  },
  fi: {
    title: 'Varjoviiva listan sijaan',
    lead: 'Alumiiniset varjoprofiilit kattoon, seinään ja lattiaan. Siisti reuna ilman peitelistaa.',
    facts: ['LED-vaihtoehto', 'RAL-sävyt', tx('fi', 'Доставка 1–3 дня', 'Tarne 1–3 päeva')],
  },
  sv: {
    title: 'Skugglinje i stället för list',
    lead: 'Skuggprofiler i aluminium för tak, vägg och golv. En ren kant utan täcklist.',
    facts: ['LED som tillval', 'RAL-kulörer', tx('sv', 'Доставка 1–3 дня', 'Tarne 1–3 päeva')],
  },
};

const ICONS = [
  // valgus
  <path key="led" d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5.9 1.2.9 2V16h5.4v-.2c0-.8.3-1.5.9-2A6 6 0 0 0 12 3Z" />,
  // värvid
  <path key="ral" d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.600 6-11 6-11Z" />,
  // tarne
  <path key="tarne" d="M3 6h11v10H3zM14 10h4l3 3v3h-7zM7 19a1.700 1.700 0 1 0 0-3.400 1.700 1.700 0 0 0 0 3.400ZM17.500 19a1.700 1.700 0 1 0 0-3.400 1.700 1.700 0 0 0 0 3.400Z" />,
];

export default async function Hero() {
  const locale = await getLocale();
  const market = marketForLocale(locale);
  const copy = COPY[locale] ?? COPY.et;

  return (
    <section className="vp-hero2">
      <div className="vp-hero2-text">
        <h1>{copy.title}</h1>
        <p className="vp-hero2-lead">{copy.lead}</p>

        <div className="vp-hero2-actions">
          <Link href={lp('/tooted', locale)} className="vp-btn vp-btn--lg vp-btn--dark">
            {tx(locale, 'В магазин →', 'Vaata poodi →')}
          </Link>
          <Link href={lp('/mis-on-varjuprofiil', locale)} className="vp-hero2-link">
            {tx(locale, 'Что такое теневой профиль?', 'Mis on varjuprofiil?')}
          </Link>
        </div>

        {/* Soome turul otsime edasimüüjaid, seepärast on kutse ainult seal. */}
        {market.id === 'fi' && (
          <Link href={lp('/edasimuujaks', locale)} className="vp-hero2-link vp-hero2-partner">
            {locale === 'sv' ? 'Bli återförsäljare →' : 'Ryhdy jälleenmyyjäksi →'}
          </Link>
        )}

        <ul className="vp-hero2-facts">
          {copy.facts.map((f, i) => (
            <li key={f}>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {ICONS[i]}
              </svg>
              {f}
            </li>
          ))}
        </ul>
      </div>

      <div className="vp-hero2-media">
        <video src="/assets/hero.mp4" autoPlay muted loop playsInline preload="metadata" aria-hidden="true" />
      </div>
    </section>
  );
}
