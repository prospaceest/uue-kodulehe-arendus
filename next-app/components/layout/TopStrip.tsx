'use client';

import { useLocale } from 'next-intl';
import { marketForLocale } from '@/lib/markets';
import { setPriceMode, usePriceMode, type PriceMode } from '@/lib/priceMode';

// Paigal seisev inforiba (asendab jooksvat riba) + hinnavaate lüliti.
const TEXT: Record<string, { free: (eur: number) => string; returns: string; prices: string; gross: string; net: string }> = {
  et: { free: (e) => `Tasuta tarne alates ${e} €`, returns: '14-päevane tagastus (v.a RAL-värvitud tooted)', prices: 'Hinnad', gross: 'Eraklient', net: 'Äriklient' },
  ru: { free: (e) => `Бесплатная доставка от ${e} €`, returns: 'Возврат 14 дней (кроме окраски RAL)', prices: 'Цены', gross: 'Частный', net: 'Бизнес' },
  fi: { free: (e) => `Ilmainen toimitus alkaen ${e} €`, returns: '14 päivän palautusoikeus (ei RAL-maalatut)', prices: 'Hinnat', gross: 'Kuluttaja', net: 'Yritys' },
  sv: { free: (e) => `Fri frakt från ${e} €`, returns: '14 dagars returrätt (ej RAL-målade)', prices: 'Priser', gross: 'Privat', net: 'Företag' },
};

export default function TopStrip() {
  const locale = useLocale();
  const t = TEXT[locale] ?? TEXT.et;
  const { mode, labels } = usePriceMode();
  return (
    <div className="vp-strip">
      <p>
        {t.free(marketForLocale(locale).shipping.freeFrom)}
        <span className="more"> · {t.returns}</span>
      </p>
      <div role="group" aria-label={t.prices} className="vp-strip-mode">
        {(['gross', 'net'] as PriceMode[]).map((m) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => setPriceMode(m)}>
            {m === 'gross' ? t.gross : t.net} · {labels[m]}
          </button>
        ))}
      </div>
    </div>
  );
}
