'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { isInstantRedirectPath } from '../lib/analytics-policy';
import { trackPageView } from '../lib/analytics';

/**
 * page_view manual en la carga y en cada cambio de ruta del App Router.
 * Una sola estrategia: GA4 no manda el page_view automático ni el de historial
 * (hay que desactivar ese enhanced measurement; ver docs/ANALYTICS_SYSTEM.md).
 * Las rutas que redirigen al instante no cuentan como visita.
 */
let lastKey = '';

export default function AnalyticsPageViews() {
  const pathname = usePathname() || '/';

  useEffect(() => {
    const send = () => {
      if (typeof window.__raicesReadConsent === 'function' && window.__raicesReadConsent() !== 'granted') return false;
      if (isInstantRedirectPath(window.location.pathname)) return false;
      const key = `${window.location.pathname}${window.location.search}`;
      if (key === lastKey) return false;
      trackPageView();
      lastKey = key;
      return true;
    };

    send();
    const onConsent = () => send();
    window.addEventListener('raices-analytics-consent', onConsent);
    return () => window.removeEventListener('raices-analytics-consent', onConsent);
  }, [pathname]);

  return null;
}
