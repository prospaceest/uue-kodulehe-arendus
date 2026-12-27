'use client';

import { useMemo, useState } from 'react';
import { marketForLocale, marketPrice } from '@/lib/markets';
import { useTx } from '@/lib/useTx';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import ProductCard from './ProductCard';
import { byDisplayOrder, type Product, type Category } from '@/lib/catalog';
import { lp } from '@/lib/pageUrls';
import { usePriceMode } from '@/lib/priceMode';
import PriceToggle from '@/components/PriceToggle';

const CAT_RU: Record<string, string> = {
  Laeprofiilid: 'Потолочные',
  Põrandaprofiilid: 'Напольные',
  Põrandaliistud: 'Плинтусы',
  'Seina peiteprofiilid': 'Настенные скрытые',
  Kardinaprofiilid: 'Карнизные',
  Lisatarvikud: 'Аксессуары',
  Nurgaprofiilid: 'Угловые',
  'Muud tooted': 'Прочие товары',
};

// Värvus tuleb kataloogist nime järgi (sama värvi hex on kataloogis eri kujul:
// must on nii #0a0a0a kui #000000), seega võrdleme nime, mitte koodi.
const COLOR_CHOICES = [
  { key: 'Töötlemata', hex: '#A8A8A8', nameRu: 'Без обработки' },
  { key: 'Hõbe',       hex: '#D4D4D4', nameRu: 'Серебро' },
  { key: 'Must',       hex: '#0a0a0a', nameRu: 'Чёрный' },
  { key: 'Valge',      hex: '#FFFFFF', nameRu: 'Белый' },
];
const CAT_ORDER = ['Laeprofiilid', 'Põrandaprofiilid', 'Seina peiteprofiilid', 'Põrandaliistud', 'Nurgaprofiilid', 'Kardinaprofiilid', 'Lisatarvikud', 'Muud tooted'];
const MAX_PRICE = 50;

const colorKey = (name: string) => (name === 'Matt valge' ? 'Valge' : name);
const catsOf = (p: Product) => p.collection.split(';').map((s) => s.trim());
/** LED-filter käib ainult profiilide kohta: tarvikud ei kuulu kumbagi rühma. */
const ledOf = (p: Product): Led | undefined =>
  catsOf(p).includes('Lisatarvikud') ? undefined : p.ledCompatible ? 'led' : 'no-led';

type Props = {
  products: Product[];
  categories: Category[];
  initialCat?: string;
};

type Led = 'led' | 'no-led';
type SortKey = 'catalog' | 'price-asc' | 'price-desc';

export default function CatalogClient({ products, categories, initialCat }: Props) {
  const locale = useLocale();
  const tx = useTx();
  const market = marketForLocale(locale);
  const { mode, show, label: vatLabel } = usePriceMode();

  const [activeCat, setActiveCat] = useState<string | null>(initialCat ?? null);
  const [colors, setColors] = useState<string[]>([]);
  const [led, setLed] = useState<Led[]>([]);
  const [stock, setStock] = useState(false);
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE);
  const [sort, setSort] = useState<SortKey>('catalog');
  const [open, setOpen] = useState(false); // filtrid telefonis

  // Kategoorianimi tuleb kataloogist eesti keeles. Vene tõlge on CAT_RU
  // kaardis, soome ja rootsi oma sõnastikus (tx).
  const catLabel = (name: string) => tx(CAT_RU[name] ?? name, name);
  const ledLabel = (k: Led) => (k === 'led' ? tx('С LED', 'LED-iga') : tx('Без LED', 'LED-ita'));
  const colorLabel = (key: string) => tx(COLOR_CHOICES.find((c) => c.key === key)?.nameRu ?? key, key);
  const flip = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  // Üks toode võib olla kahes kategoorias, aga loendis ja arvudes on ta üks kord.
  const items = useMemo(() => [...new Map(products.map((p) => [p.sku, p])).values()], [products]);

  const catList = useMemo(() => {
    const names = [...new Set(categories.flatMap((c) => c.name.split(';').map((s) => s.trim())))];
    const rank = (n: string) => (CAT_ORDER.indexOf(n) + 1 || 99);
    return names
      .map((name) => ({ name, count: items.filter((p) => catsOf(p).includes(name)).length }))
      .filter((c) => c.count > 0)
      .sort((a, b) => rank(a.name) - rank(b.name));
  }, [items, categories]);

  // Arvud filtrite taga on valitud kategooria sees, nagu Nordhelas.
  const inCat = useMemo(() => (activeCat ? items.filter((p) => catsOf(p).includes(activeCat)) : items), [items, activeCat]);
  const ledCount = (k: Led) => inCat.filter((p) => ledOf(p) === k).length;
  const colorCount = (key: string) => inCat.filter((p) => p.colors.some((c) => colorKey(c.name) === key)).length;
  const showLed = led.length > 0 || (ledCount('led') > 0 && ledCount('no-led') > 0);

  const filtered = useMemo(() => {
    const list = inCat.filter((p) => {
      const l = ledOf(p);
      return (
        (!led.length || (l !== undefined && led.includes(l))) &&
        (!colors.length || p.colors.some((c) => colors.includes(colorKey(c.name)))) &&
        (!stock || p.ribbon === 'LAOS') &&
        (maxPrice >= MAX_PRICE || show(marketPrice(p.price, market)) <= maxPrice)
      );
    });
    // Vaikimisi kataloogi järjestus (lib/catalog.ts DISPLAY_ORDER) — lagi →
    // põrand → pealepandavad liistud → süvistatavad → nurga/kardina.
    if (sort === 'price-asc') return list.sort((a, b) => marketPrice(a.price, market) - marketPrice(b.price, market));
    if (sort === 'price-desc') return list.sort((a, b) => marketPrice(b.price, market) - marketPrice(a.price, market));
    return list.sort(byDisplayOrder);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- show sõltub ainult mode'ist ja turust
  }, [inCat, led, colors, stock, maxPrice, sort, market, mode]);

  const chips = [
    ...(activeCat ? [{ label: catLabel(activeCat), remove: () => setActiveCat(null) }] : []),
    ...led.map((k) => ({ label: ledLabel(k), remove: () => setLed(led.filter((x) => x !== k)) })),
    ...colors.map((k) => ({ label: colorLabel(k), remove: () => setColors(colors.filter((x) => x !== k)) })),
    ...(stock ? [{ label: tx('В наличии', 'Laos'), remove: () => setStock(false) }] : []),
    ...(maxPrice < MAX_PRICE ? [{ label: `≤ ${maxPrice} €`, remove: () => setMaxPrice(MAX_PRICE) }] : []),
  ];
  const clearAll = () => {
    setActiveCat(null);
    setColors([]);
    setLed([]);
    setStock(false);
    setMaxPrice(MAX_PRICE);
  };

  const pageTitle = activeCat ? catLabel(activeCat) : tx('Все товары.', 'Kõik tooted.');

  return (
    <div className="vp-shop">
      <header className="vp-shop-head">
        <div className="vp-eyebrow">
          <Link href={lp('/', locale)}>{tx('Главная', 'Avaleht')}</Link>
          {' / '}
          <Link href={lp('/tooted', locale)}>{tx('Магазин', 'Pood')}</Link>
          {activeCat && <> / <span style={{ color: 'var(--ink)' }}>{catLabel(activeCat)}</span></>}
        </div>
        <h1 className="vp-display">{pageTitle}</h1>
      </header>

      <div className="vp-shop-body">
        <button type="button" className="vp-btn vp-btn--ghost vp-shop-toggle" aria-expanded={open} aria-controls="shop-filters" onClick={() => setOpen((o) => !o)}>
          {tx('Фильтры', 'Filtrid')}{chips.length ? ` (${chips.length})` : ''}
        </button>

        <aside id="shop-filters" aria-label={tx('Фильтры', 'Filtrid')} className={open ? 'vp-shop-side open' : 'vp-shop-side'}>
          <div role="group" aria-label={tx('Категория', 'Kategooria')} className="vp-shop-cats">
            <span className="vp-shop-legend">{tx('Категория', 'Kategooria')}</span>
            {[{ name: null as string | null, count: items.length }, ...catList].map((c) => (
              <button key={c.name ?? 'all'} type="button" aria-pressed={activeCat === c.name} onClick={() => setActiveCat(c.name)}>
                <span>{c.name ? catLabel(c.name) : tx('Все', 'Kõik')}</span>
                <span className="n">{c.count}</span>
              </button>
            ))}
          </div>

          {showLed && (
            <fieldset>
              <legend>LED</legend>
              {(['led', 'no-led'] as const).map((k) => (
                <label key={k}>
                  <input type="checkbox" checked={led.includes(k)} onChange={() => setLed(flip(led, k))} />
                  <span>{ledLabel(k)}</span>
                  <span className="n">{ledCount(k)}</span>
                </label>
              ))}
            </fieldset>
          )}

          <fieldset>
            <legend>{tx('Цвет', 'Värvus')}</legend>
            {COLOR_CHOICES.filter((c) => colors.includes(c.key) || colorCount(c.key) > 0).map((c) => (
              <label key={c.key}>
                <input type="checkbox" checked={colors.includes(c.key)} onChange={() => setColors(flip(colors, c.key))} />
                <i style={{ background: c.hex }} />
                <span>{colorLabel(c.key)}</span>
                <span className="n">{colorCount(c.key)}</span>
              </label>
            ))}
            <span className="vp-shop-note">+ {tx('RAL под заказ', 'RAL eritellimus')}</span>
          </fieldset>

          <fieldset>
            <legend>{tx('Наличие', 'Saadavus')}</legend>
            <label>
              <input type="checkbox" checked={stock} onChange={(e) => setStock(e.target.checked)} />
              <span>{tx('Только в наличии', 'Ainult laos')}</span>
              <span className="n">{inCat.filter((p) => p.ribbon === 'LAOS').length}</span>
            </label>
          </fieldset>

          <fieldset>
            <legend>{tx('Цена (€/пог.м)', 'Hind (€/m)')} · {vatLabel}</legend>
            <div className="vp-shop-range"><span>0 €</span><span>{maxPrice} €</span></div>
            <input
              type="range" min={1} max={MAX_PRICE} step={1} value={maxPrice}
              aria-label={tx('Цена (€/пог.м)', 'Hind (€/m)')}
              onChange={(e) => setMaxPrice(parseInt(e.target.value, 10))}
            />
          </fieldset>
        </aside>

        <div className="vp-shop-main">
          <div className="vp-shop-bar">
            <div className="vp-shop-chips">
              <strong aria-live="polite">{filtered.length} {tx('товаров', 'toodet')}</strong>
              {chips.map((c) => (
                <button key={c.label} type="button" className="vp-shop-chip" onClick={c.remove} aria-label={`${tx('Убрать фильтр', 'Eemalda filter')}: ${c.label}`}>
                  {c.label} <span aria-hidden="true">✕</span>
                </button>
              ))}
              {chips.length > 0 && (
                <button type="button" className="vp-shop-clear" onClick={clearAll}>{tx('Очистить все', 'Tühjenda kõik')}</button>
              )}
            </div>
            <PriceToggle />
            <select aria-label={tx('Сортировка', 'Järjestus')} value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
              <option value="catalog">{tx('По каталогу', 'Kataloogi järjestus')}</option>
              <option value="price-asc">{tx('Цена ↑', 'Hind ↑')}</option>
              <option value="price-desc">{tx('Цена ↓', 'Hind ↓')}</option>
            </select>
          </div>

          {filtered.length > 0 ? (
            <div className="vp-shop-grid">
              {filtered.map((p) => (
                <ProductCard key={p.sku} product={p} locale={locale} />
              ))}
            </div>
          ) : (
            <p style={{ padding: '48px 0', color: 'var(--muted)' }}>
              {tx('По этим фильтрам товаров не найдено.', 'Selle filtriga tooteid ei leitud.')}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
