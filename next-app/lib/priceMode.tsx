'use client';

// Hinnavaade: eraklient (km-ga) või äriklient (km-ta). Ainult kuvamine —
// ostukorv, tellimus ja struktuurandmed hoiavad hinda alati käibemaksuga.
import { useSyncExternalStore } from 'react';
import { useLocale } from 'next-intl';
import { marketForLocale } from './markets';

export type PriceMode = 'gross' | 'net';
const KEY = 'vp-price-mode';
const EVENT = 'vp-price-mode';
let memory: PriceMode = 'gross';

const read = (): PriceMode => {
  try {
    return localStorage.getItem(KEY) === 'net' ? 'net' : 'gross';
  } catch {
    return memory;
  }
};
const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener('storage', cb);
  };
};
export function setPriceMode(mode: PriceMode) {
  memory = mode;
  try {
    localStorage.setItem(KEY, mode);
  } catch {
    // privaatrežiim: valik kehtib selle lehe avamise ajal
  }
  window.dispatchEvent(new Event(EVENT));
}

const VAT_LABEL: Record<string, Record<PriceMode, string>> = {
  et: { gross: 'km-ga', net: 'km-ta' },
  ru: { gross: 'с НДС', net: 'без НДС' },
  fi: { gross: 'sis. ALV', net: 'ilman ALV' },
  sv: { gross: 'inkl. moms', net: 'exkl. moms' },
};

/** show(): turu brutohind → kuvatav hind; label: käibemaksu märge selle kõrvale. */
export function usePriceMode() {
  const locale = useLocale();
  const mode = useSyncExternalStore(subscribe, read, () => 'gross' as PriceMode);
  const vat = marketForLocale(locale).vatPercent;
  const labels = VAT_LABEL[locale] ?? VAT_LABEL.et;
  return {
    mode,
    labels,
    label: labels[mode],
    show: (gross: number) => (mode === 'net' ? gross / (1 + vat / 100) : gross),
  };
}

/** Hind koos ühiku ja käibemaksu märkega; sobib ka serverikomponendi sisse. */
export function Price({ gross, unit }: { gross: number; unit: string }) {
  const { show, label } = usePriceMode();
  return (
    <span className="vp-price">
      {show(gross).toFixed(2).replace('.', ',')} {unit} <small>{label}</small>
    </span>
  );
}
