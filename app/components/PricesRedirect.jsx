'use client';

import { useLayoutEffect } from 'react';
import { trackPricesOpened } from '../lib/analytics';
import { withIncomingUtms } from '../lib/prices-redirect';

/**
 * Respaldo de la redirección de `<head>`. Si el script ya navegó, este efecto no llega a correr.
 * Si llegó a correr, no vuelve a emitir `prices_opened`.
 */
export default function PricesRedirect({ project, destination }) {
  useLayoutEffect(() => {
    const url = withIncomingUtms(destination, window.location.search, window.location.hash);
    if (!window.__ceiboPricesRedirected) {
      trackPricesOpened(project);
      window.__ceiboPricesRedirected = 1;
    }
    window.location.replace(url);
  }, [project, destination]);
  return null;
}
