'use client';

import { useLayoutEffect } from 'react';
import { trackBrochureOpened } from '../lib/analytics';
import { withIncomingUtms } from '../lib/prices-redirect';

/**
 * Respaldo si el script de `<head>` no llegó a correr. No vuelve a emitir `brochure_opened`
 * cuando ese script ya marcó la redirección. Los `utm_*` de la visita se copian al destino.
 */
export default function BrochureRedirect({ project, destination }) {
  useLayoutEffect(() => {
    if (window.__ceiboBrochureRedirected) return undefined;
    window.__ceiboBrochureRedirected = 1;
    const url = withIncomingUtms(destination, window.location.search, window.location.hash, window.location.origin);
    let left = false;
    const go = () => {
      if (left) return;
      left = true;
      window.location.replace(url);
    };
    trackBrochureOpened(project, { eventCallback: go, eventTimeout: 200 });
    const safety = window.setTimeout(go, 320);
    return () => window.clearTimeout(safety);
  }, [project, destination]);
  return null;
}
