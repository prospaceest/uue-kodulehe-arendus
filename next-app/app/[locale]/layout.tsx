import '@/app/globals.css';
import { tx } from '@/lib/tx';
import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { ClerkProvider } from '@clerk/nextjs';
import { routing } from '@/i18n/routing';
import type { Locale } from '@/i18n/config';
import Header from '@/components/layout/Header';
import TopStrip from '@/components/layout/TopStrip';
import Footer from '@/components/layout/Footer';
import { CartProvider } from '@/lib/cart';
import JsonLd from '@/components/seo/JsonLd';
import { site } from '@/lib/site';
import { marketForLocale, type Market, OG_LOCALE } from '@/lib/markets';

// Site-wide structured data. Organization identifies the business (used for
// knowledge-panel / brand entity); WebSite names the site. Firmafaktid tulevad
// lib/site.ts-ist (samad mõlemal turul), poe nimi ja aadress turult — .fi peal
// on need PROSPACE / www.prospace.fi.
function orgSchema(market: Market) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: site.legal,
    alternateName: market.storefront,
    url: market.origin,
    logo: `${market.origin}/assets/logo-must.svg`,
    email: market.email,
    telephone: site.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.addressLine1,
      addressLocality: site.city,
      postalCode: '10412',
      addressCountry: 'EE',
    },
    vatID: site.kmkr,
    // Turu enda kanalid — Soome kontot ei tohi siduda Eesti saidiga ega vastupidi.
    sameAs: [market.social.instagram, market.social.facebook].filter(Boolean),
  };
}

// inLanguage peab katma ainult selle turu keeled — .fi ei ole eestikeelne sait.
const SCHEMA_LANGS: Record<string, string> = {
  et: 'et-EE', ru: 'ru-RU', fi: 'fi-FI', sv: 'sv-FI',
};

function websiteSchema(market: Market) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: market.storefront,
    url: market.origin,
    inLanguage: market.locales.map((l) => SCHEMA_LANGS[l] ?? l),
    publisher: { '@type': 'Organization', name: site.legal },
  };
}

// Locale-aware defaults. NB: no `alternates` here — every indexable page sets
// its own canonical + hreflang pair via pageAlternates(). A site-wide default
// would make the noindex utility routes advertise the homepage as their
// translation.
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const ru = locale === 'ru';
  const market = marketForLocale(locale);
  return {
    title: {
      template: `%s | ${market.storefront}`,
      default: tx(locale, 'Varjuprofiilid.ee — Алюминиевые теневые профили', 'Varjuprofiilid.ee — Alumiinium varjuprofiilid'),
    },
    description: tx(locale, 'Алюминиевые теневые профили с LED-подсветкой и декоративные — для потолка, пола, стены. PROSPACE OÜ, Таллинн.', 'Alumiinium varjuprofiilid LED-valgustusega ja dekoratiivsed — laele, põrandale, seinale. PROSPACE OÜ, Tallinn.'),
    // Turu päritolu, mitte kõva domeen: .fi lehtede OG- ja pildilingid peavad
    // jääma prospace.fi peale, muidu satub jagaja Eesti saidile.
    metadataBase: new URL(market.origin),
    openGraph: {
      siteName: market.storefront,
      type: 'website',
      locale: OG_LOCALE[locale] ?? 'et_EE',
      alternateLocale: market.locales.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      images: [{ url: '/assets/hero-hoeljuv-lagi.jpg', width: 1200, height: 630, alt: 'Varjuprofiilid — hõljuva lae efekt' }],
    },
    twitter: {
      card: 'summary_large_image',
      images: ['/assets/hero-hoeljuv-lagi.jpg'],
    },
  };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Zoom jäetud sisse ligipääsetavuse huvides (ära lisa maximumScale/userScalable).
  // Vaba "panimise" tõkestab globals.css overflow-x: clip.
  viewportFit: 'cover',
};

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as Locale)) {
    notFound();
  }

  const market = marketForLocale(locale);
  const messages = await getMessages();

  return (
    <ClerkProvider>
      <html lang={locale}>
        <head>
          {/* Yandex Webmaster verification — replace with actual code from webmaster.yandex.com */}
          {process.env.NEXT_PUBLIC_YANDEX_VERIFICATION && (
            <meta name="yandex-verification" content={process.env.NEXT_PUBLIC_YANDEX_VERIFICATION} />
          )}
          <JsonLd data={[orgSchema(market), websiteSchema(market)]} />
        </head>
        <body>
          <NextIntlClientProvider messages={messages}>
            <CartProvider>
              <TopStrip />
              <Header />
              <main>{children}</main>
              <Footer />
            </CartProvider>
          </NextIntlClientProvider>
          {/* Yandex.Metrica — add counter ID in .env.local */}
          {process.env.NEXT_PUBLIC_YM_COUNTER && (
            <script
              dangerouslySetInnerHTML={{
                __html: `(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return;}}k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,"script","https://mc.yandex.ru/metrika/tag.js","ym");ym(${process.env.NEXT_PUBLIC_YM_COUNTER},"init",{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:true});`,
              }}
            />
          )}
        </body>
      </html>
    </ClerkProvider>
  );
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}
