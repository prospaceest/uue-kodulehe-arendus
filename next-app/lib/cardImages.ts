// Poe kaartide, kategoorialehtede ja ostukorvi pildid ühtse halli taustaga
// (assets/products/kaart/, genereerib scripts/kaardipildid.py). Ainult kuvamiseks:
// struktuurandmed ja jagamispildid kasutavad endiselt lib/productImages.ts faile.
import { getProductImagePath } from './productImages';

const CARD_IMAGES: Record<string, string> = {
  ASP115: 'kaart/asp115-joonis.webp',
  RST14: 'rst14-lae-varjuprofiil-led.webp',
  MPA317: 'mpa317-alumiinium-porandaliist-hobe.webp',
  LPA126: 'kaart/lpa126.webp',
  DKP1010: 'kaart/dkp1010-skeem.webp',
  DKP1515: 'kaart/dkp1515-skeem.webp',
  DKP2020: 'kaart/dkp2020-skeem.webp',
  ASL300: 'kaart/asl300-joonis.webp',
  ASL302: 'kaart/asl302-joonis.webp',
  ASL312: 'kaart/asl312-joonis.webp',
  ASL25: 'kaart/asl25-profiilis.webp',
  ASL40: 'kaart/asl40-joonis.webp',
  ASK100: 'kaart/ask100-profiilis.webp',
  'HAJUTI-M': 'kaart/hajuti-m.webp',
};

for (const mm of [40, 60, 80, 100]) {
  CARD_IMAGES[`F${mm}`] = `kaart/asp${mm}-endcap.webp`;
  CARD_IMAGES[`ASP${mm}-NS`] = `kaart/asp${mm}-inner.webp`;
  CARD_IMAGES[`ASP${mm}-NV`] = `kaart/asp${mm}-outer.webp`;
  CARD_IMAGES[`ASP${mm}-OK`] = `kaart/asp${mm}-endcap.webp`;
  CARD_IMAGES[`ASP${mm}-Y`] = `kaart/asp${mm}-connector.webp`;
}

export function getCardImagePath(sku: string): string | null {
  const own = CARD_IMAGES[sku];
  return own ? `/assets/products/${own}` : getProductImagePath(sku);
}

/** Tootelehe galerii: esimene pilt sama taustaga nagu kaardil, ülejäänud muutmata. */
export function withCardImage(sku: string, images: string[]): string[] {
  const own = CARD_IMAGES[sku];
  if (!own) return images;
  const src = `/assets/products/${own}`;
  // Tarvikute valge taustaga foto asendub; profiilide joonised ja fotod jäävad alles.
  return /-(NS|NV|OK|Y)$/.test(sku) ? [src, ...images.slice(1)] : [src, ...images];
}
