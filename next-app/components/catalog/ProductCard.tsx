'use client';

import Link from 'next/link';
import { marketForLocale, marketPrice } from '@/lib/markets';
import { useTx } from '@/lib/useTx';
import { useState } from 'react';
import { productUrl, type Product, productText } from '@/lib/catalog';
import { getProductImagePath } from '@/lib/productImages';

const TOP10_SKUS = ['AST22', 'AST14_12', 'RST14', 'AST30', 'AST50', 'ASPL35', 'ASP112', 'ASP904', 'ASP60', 'ASP198'];
const TOP10_RANK: Record<string, number> = Object.fromEntries(TOP10_SKUS.map((s, i) => [s, i + 1]));

// Kaardipilt toodetele, millel pole nurga- ega paigaldusvaadet: tarviku foto või mõõtjoonis.
// Kehtib ainult poe kaardil, tootelehe pildid ja jagamispildid ei muutu.
const CARD_FALLBACK: Record<string, string> = {
  F40: 'f40-tarvik.webp',
  F60: 'f60-tarvik.webp',
  F80: 'f80-tarvik.webp',
  F100: 'f100-tarvik.webp',
  'HAJUTI-M': 'hajuti-m-tarvik.webp',
  ASP115: 'asp115-poranda-varjuprofiil-mootmed-2.webp',
  AVP859: 'avp859-poranda-varjuprofiil-mootmed-1.png',
  ASL300: 'asl300-varjuprofiili-tarvik-mootmed-1.webp',
  ASL40: 'asl40-varjuprofiili-tarvik-mootmed-1.webp',
};

type Props = { product: Product; locale: string };

export default function ProductCard({ product: p, locale }: Props) {
  const cover = getProductImagePath(p.sku);
  const fallback = CARD_FALLBACK[p.sku];
  const imgSrc = cover ?? (fallback ? `/assets/products/${fallback}` : null);
  const [imgFailed, setImgFailed] = useState(false);
  const topRank = TOP10_RANK[p.sku];
  const tx = useTx();
  const market = marketForLocale(locale);

  const href = productUrl(p, locale);
  const label = productText(p, locale).seoName;

  return (
    <Link
      href={href}
      style={{ border: 'var(--border)', display: 'block', position: 'relative', background: 'var(--paper)', textDecoration: 'none', color: 'inherit' }}
    >
      {/* Image */}
      <div className="vp-photo" style={{ aspectRatio: '1', borderBottom: 'var(--border)', position: 'relative' }}>
        {imgSrc && !imgFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imgSrc}
            alt={`${p.sku} – ${label}`}
            onError={() => setImgFailed(true)}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', ...(cover ? { objectFit: 'cover' } : { objectFit: 'contain', background: '#fff', padding: '5%' }) }}
            loading="lazy"
          />
        ) : (
          <span className="label">{p.sku.toLowerCase()}</span>
        )}

        {/* Badges — top left */}
        <div style={{ position: 'absolute', top: 6, left: 6, display: 'flex', flexDirection: 'column', gap: 4, zIndex: 3 }}>
          {topRank && (
            <span style={{ background: 'var(--ink)', color: 'var(--paper)', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: 9, padding: '3px 6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              ★ TOP
            </span>
          )}
          {p.ledCompatible && (
            <span style={{ background: '#F4B400', color: '#3a2400', border: '1.5px solid #3a2400', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: 9, padding: '3px 6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              ⚡ LED
            </span>
          )}
        </div>

        {/* Ribbon — top right */}
        {p.ribbon && (
          <span style={{ position: 'absolute', top: 6, right: 6, background: 'var(--paper)', border: 'var(--border)', fontFamily: 'JetBrains Mono', fontSize: 9, padding: '3px 6px', textTransform: 'uppercase', zIndex: 3 }}>
            {p.ribbon}
          </span>
        )}
      </div>

      {/* Card body */}
      <div style={{ padding: '10px 12px 12px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '2px 8px', marginBottom: 4 }}>
          <span className="vp-mono" style={{ fontSize: 12, fontWeight: 500 }}>{p.sku}</span>
          <span style={{ fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap' }}>
            {marketPrice(p.price, market).toFixed(2).replace('.', ',')} {p.unit === 'tk' || p.unit === 'kpl' ? `€/${tx('шт', 'tk')}` : tx('€/пог.м', '€/m')}
          </span>
        </div>
        <div style={{ fontSize: 12.5, lineHeight: 1.4, color: 'var(--ink-2)' }}>{label}</div>

        {/* Color dots */}
        {p.colors.length > 0 && (
          <div style={{ display: 'flex', gap: 5, marginTop: 10, alignItems: 'center' }}>
            {p.colors.map((c) => (
              <span
                key={c.hex}
                title={c.name}
                style={{ width: 14, height: 14, borderRadius: '50%', background: c.hex, border: '1px solid var(--ink)', flexShrink: 0 }}
              />
            ))}
            <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: 'var(--muted)', marginLeft: 4 }}>
              + RAL
            </span>
          </div>
        )}
      </div>
    </Link>
  );
}
