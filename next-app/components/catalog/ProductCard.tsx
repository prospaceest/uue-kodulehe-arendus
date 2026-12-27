'use client';

import Link from 'next/link';
import { marketForLocale, marketPrice } from '@/lib/markets';
import { useTx } from '@/lib/useTx';
import { useState } from 'react';
import { productUrl, type Product, productText } from '@/lib/catalog';
import { getCardImagePath } from '@/lib/cardImages';
import { Price } from '@/lib/priceMode';

const TOP10_SKUS = ['AST22', 'AST14_12', 'RST14', 'AST30', 'AST50', 'ASPL35', 'ASP112', 'ASP904', 'ASP60', 'ASP198'];
const TOP10_RANK: Record<string, number> = Object.fromEntries(TOP10_SKUS.map((s, i) => [s, i + 1]));

type Props = { product: Product; locale: string };

export default function ProductCard({ product: p, locale }: Props) {
  const imgSrc = getCardImagePath(p.sku);
  const [imgFailed, setImgFailed] = useState(false);
  const topRank = TOP10_RANK[p.sku];
  const tx = useTx();
  const market = marketForLocale(locale);

  const href = productUrl(p, locale);
  const label = productText(p, locale).seoName;

  const perPiece = p.unit === 'tk' || p.unit === 'kpl';

  return (
    <Link href={href} className="vp-card">
      <div className="vp-photo vp-card-img">
        {imgSrc && !imgFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imgSrc} alt={`${p.sku} – ${label}`} onError={() => setImgFailed(true)} loading="lazy" />
        ) : (
          <span className="label">{p.sku.toLowerCase()}</span>
        )}
        {(topRank || p.ribbon === 'UUS') && <span className="vp-card-badge">{topRank ? 'TOP' : tx('НОВИНКА', 'UUS')}</span>}
      </div>
      <div className="vp-card-body">
        <div className="vp-card-code">
          <span>{p.sku}</span>
          {p.ledCompatible && <span className="led">LED</span>}
        </div>
        <div className="vp-card-name">{label}</div>
        <div className="vp-card-price">
          <Price gross={marketPrice(p.price, market)} unit={perPiece ? `€/${tx('шт', 'tk')}` : tx('€/пог.м', '€/m')} />
        </div>
        <div className="vp-card-foot">
          {p.colors.length > 0 && (
            <span className="dots">
              {p.colors.map((c) => (
                <i key={c.hex} title={c.name} style={{ background: c.hex }} />
              ))}
              + RAL
            </span>
          )}
          {p.ribbon === 'LAOS' && <span className="stock">{tx('В наличии', 'Laos')}</span>}
        </div>
      </div>
    </Link>
  );
}
