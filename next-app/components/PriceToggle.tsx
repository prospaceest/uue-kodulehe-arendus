'use client';

import { useLocale } from 'next-intl';
import { setPriceMode, usePriceMode, type PriceMode } from '@/lib/priceMode';

const TEXT: Record<string, { aria: string; gross: string; net: string }> = {
  et: { aria: 'Hinnad', gross: 'Eraklient', net: 'Äriklient' },
  ru: { aria: 'Цены', gross: 'Частный', net: 'Бизнес' },
  fi: { aria: 'Hinnat', gross: 'Kuluttaja', net: 'Yritys' },
  sv: { aria: 'Priser', gross: 'Privat', net: 'Företag' },
};

/** Hinnavaade: eraklient km-ga või äriklient km-ta. */
export default function PriceToggle() {
  const t = TEXT[useLocale()] ?? TEXT.et;
  const { mode, labels } = usePriceMode();
  return (
    <div role="group" aria-label={t.aria} className="vp-mode">
      {(['gross', 'net'] as PriceMode[]).map((m) => (
        <button key={m} type="button" aria-pressed={mode === m} onClick={() => setPriceMode(m)}>
          {t[m]} <small>{labels[m]}</small>
        </button>
      ))}
    </div>
  );
}
