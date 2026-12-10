import localFont from 'next/font/local';
import { Montserrat } from 'next/font/google';
import '../globals.css';
import '../cinematic.css';
import '../project.css';
import '../commercial.css';
import { projects } from '@/content/projects';
import { BASE, SITE_URL, brand, seo } from '@/content/shared';
import { analyticsBootstrapScript } from '../lib/analytics-inline';
import { BROCHURE_OPENED_KEY, BROCHURE_OPENED_WINDOW_MS } from '../lib/brochure-open';
import { commercialRedirectHeadScript } from '../lib/prices-redirect';
import LogoIntro from '../components/LogoIntro';
import SkipLink from '../components/SkipLink';
import Header from '../components/Header';
import Footer from '../components/Footer';
import WhatsAppButton from '../components/WhatsAppButton';
import ScrollEffects from '../components/ScrollEffects';
import AttributionCapture from '../components/AttributionCapture';
import AnalyticsPageViews from '../components/AnalyticsPageViews';
import ConsentNotice from '../components/ConsentNotice';

// Titulares editoriales: M PLUS U (fuente oficial de marca). Variable 300–500, archivo local
// porque `next/font/google` no la incluye en su catálogo. No tiene itálica: el énfasis es
// cambio de peso y de color, nunca cursiva. El wordmark del logo sigue siendo Montserrat.
const MPlusU = localFont({
  src: '../fonts/m-plus-u-latin.woff2',
  weight: '300 500',
  style: 'normal',
  display: 'swap',
  variable: '--font-mplus',
});

const body = Montserrat({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-montserrat',
});

export const rootMetadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  title: {
    default: seo.defaultTitle,
    template: `%s · ${brand.name}`,
  },
  description: seo.description,
  applicationName: brand.name,
  // canonical y hreflang los define cada página (lib/meta.js), según su idioma.
  openGraph: {
    type: 'website',
    locale: seo.locale,
    url: '/',
    siteName: brand.name,
    title: seo.defaultTitle,
    description: seo.description,
    images: [{ url: brand.ogImage, width: 1200, height: 630, alt: seo.ogImageAlt }],
  },
  twitter: {
    card: 'summary_large_image',
    title: seo.defaultTitle,
    description: seo.description,
    images: [brand.ogImage],
  },
  icons: {
    icon: [
      // Isotipo sin fondo: negro para pestañas claras, caliza para pestañas oscuras.
      { url: `${BASE}/icon-dark.svg?v=7`, type: 'image/svg+xml', media: '(prefers-color-scheme: light)' },
      { url: `${BASE}/icon-light.svg?v=7`, type: 'image/svg+xml', media: '(prefers-color-scheme: dark)' },
      { url: `${BASE}/favicon.ico?v=7`, sizes: 'any' },
      { url: `${BASE}/favicon-32x32.png?v=7`, sizes: '32x32', type: 'image/png' },
      { url: `${BASE}/icon-192.png?v=7`, sizes: '192x192', type: 'image/png' },
      { url: `${BASE}/icon-512.png?v=7`, sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: `${BASE}/apple-touch-icon.png?v=7`, sizes: '180x180', type: 'image/png' }],
    shortcut: `${BASE}/favicon.ico?v=7`,
  },
  robots: { index: true, follow: true },
};

export const rootViewport = {
  themeColor: '#101210',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

/*
 * Decide antes del primer pintado si la intro se muestra. Corre inline (sin esperar a
 * hidratar) para que no haya parpadeo ni bloqueo de scroll: `playing` solo si la sesión es
 * nueva, la carga es la de la Home y el usuario no pidió movimiento reducido. En cualquier
 * otra ruta queda `seen`, de modo que aterrizar directo en /contacto nunca bloquea la página.
 */
const introGate = `(function(){var d=document.documentElement;try{var b=${JSON.stringify(BASE)};var p=location.pathname.replace(/index\\.html$/,'').replace(/\\/+$/,'');var seen=sessionStorage.getItem('raices-intro-seen');var rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;d.dataset.intro=((p===b||p===b+'/en')&&!seen&&!rm)?'playing':'seen';}catch(e){d.dataset.intro='seen';}})();`;

/*
 * GA4 se define antes de las redirecciones comerciales: /ceibo/precios y /ceibo/brochure
 * llaman a window.__raicesTrack y navegan antes de hidratar. Sin consentimiento, el
 * script no carga gtag y la redirección sigue de inmediato.
 */
const analyticsBootstrap = analyticsBootstrapScript();

const commercialRedirect = commercialRedirectHeadScript([
  ...projects
    .filter((entry) => entry.prices?.alias && entry.prices.destination)
    .map((entry) => ({
      path: `${BASE}/${entry.prices.alias}/precios`,
      destination: entry.prices.destination,
      project: entry.slug,
      event: 'prices_opened',
      flag: '__ceiboPricesRedirected',
    })),
  ...projects
    .filter((entry) => entry.brochure?.alias && entry.brochure.destination)
    .map((entry) => ({
      path: `${BASE}/${entry.brochure.alias}/brochure`,
      destination: entry.brochure.destination,
      project: entry.slug,
      event: 'brochure_opened',
      flag: '__ceiboBrochureRedirected',
      dedupeKey: BROCHURE_OPENED_KEY,
      dedupeMs: BROCHURE_OPENED_WINDOW_MS,
    })),
]);

/**
 * Documento raíz compartido por los dos idiomas. Cada árbol (`app/(es)` y `app/(en)`) tiene su
 * propio layout raíz que lo usa con su `lang`, así el HTML estático ya sale con el idioma correcto
 * (es-AR / en), sin depender de JavaScript.
 */
export default function RootShell({ lang, children }) {
  return (
    <html
      lang={lang}
      className={`${MPlusU.variable} ${body.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: analyticsBootstrap }} />
        <script dangerouslySetInnerHTML={{ __html: commercialRedirect }} />
        <script dangerouslySetInnerHTML={{ __html: introGate }} />
        {/* La intro usa el logo completo: se precarga para que no espere la descarga del PNG. */}
        <link rel="preload" as="image" href={brand.logos.full.src} fetchPriority="high" />
      </head>
      <body suppressHydrationWarning>
        <SkipLink />
        <LogoIntro />
        <Header />
        {children}
        <Footer />
        <WhatsAppButton />
        <ScrollEffects />
        <AttributionCapture />
        <AnalyticsPageViews />
        <ConsentNotice />
      </body>
    </html>
  );
}
