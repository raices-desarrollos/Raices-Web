'use client';

import { useLayoutEffect } from 'react';
import { trackPricesOpened } from '../lib/analytics';
import { withIncomingUtms } from '../lib/prices-redirect';

/**
 * Respaldo de la redirección de `<head>`. Si el script ya tomó la navegación, no emite
 * `prices_opened` de nuevo ni vuelve a redirigir.
 */
export default function PricesRedirect({ project, destination }) {
  useLayoutEffect(() => {
    if (window.__ceiboPricesRedirected) return undefined;
    const url = withIncomingUtms(destination, window.location.search, window.location.hash, window.location.origin);
    window.__ceiboPricesRedirected = 1;
    let left = false;
    const go = () => {
      if (left) return;
      left = true;
      window.location.replace(url);
    };
    trackPricesOpened(project, { eventCallback: go, eventTimeout: 200 });
    const safety = window.setTimeout(go, 320);
    return () => window.clearTimeout(safety);
  }, [project, destination]);
  return null;
}
