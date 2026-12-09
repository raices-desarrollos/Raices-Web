'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { BASE } from '@/content/shared';
import { getAttribution } from '../lib/attribution';
import InterestDialog from './InterestDialog';

const InterestContext = createContext(null);

/** `open(trigger)` abre el registro de interés; `null` si no hay proveedor (la página sigue funcionando por enlace). */
export const useInterest = () => useContext(InterestContext);

const trimSlash = (path) => path.replace(/\/+$/, '');

/**
 * Presenta el registro de interés como un modal sobre la página del proyecto y lo mantiene
 * sincronizado con la URL `/{alias}/registro`, en un hosting estático (sin rutas interceptadas):
 *
 * - Ingreso directo a `/ceibo/registro` (WhatsApp): esa página renderiza la página del proyecto con
 *   `initialOpen`, así que el modal ya está en el HTML y se ve sin ningún clic.
 * - Desde «Quiero recibir novedades»: `history.pushState` agrega la entrada `/ceibo/registro/` sin
 *   recargar ni perder el scroll. El botón Atrás del navegador cierra el modal (`popstate`) y
 *   Adelante lo reabre con las respuestas intactas (el flujo queda montado).
 * - Cerrar (X, Esc, fondo): si abrimos nosotros la entrada → `history.back()`; si se entró directo →
 *   `history.replaceState` a la URL del proyecto (la página de fondo ya es la del proyecto), de modo
 *   que Atrás sigue saliendo hacia donde venía la persona (WhatsApp) y no queda un callejón.
 * Next integra `history.pushState/replaceState` nativos con su router.
 */
export default function InterestProvider({ lead, projectName, projectHref, brochureHref, initialOpen = false, locale = 'es', children }) {
  const [open, setOpen] = useState(initialOpen);
  const [mounted, setMounted] = useState(initialOpen); // una vez abierto, el flujo queda montado
  const pushed = useRef(false);
  const returnFocus = useRef(null);

  const interestUrl = `${BASE}${lead.href}/`;
  const projectUrl = `${BASE}${projectHref}/`;

  const openInterest = useCallback(
    (trigger) => {
      returnFocus.current = trigger ?? document.activeElement;
      const { utm } = getAttribution();
      const query = new URLSearchParams(Object.entries(utm).filter(([, value]) => value)).toString();
      window.history.pushState({ interestOpen: true }, '', query ? `${interestUrl}?${query}` : interestUrl);
      pushed.current = true;
      setMounted(true);
      setOpen(true);
    },
    [interestUrl],
  );

  const requestClose = useCallback(() => {
    if (pushed.current) {
      window.history.back(); // `popstate` cierra el modal
      return;
    }
    // Ingreso directo: la página de fondo ya es la del proyecto; solo se corrige la URL.
    window.history.replaceState(window.history.state, '', `${projectUrl}${window.location.search}`);
    setOpen(false);
  }, [projectUrl]);

  useEffect(() => {
    const onPopState = () => {
      const isInterest = trimSlash(window.location.pathname).endsWith(trimSlash(lead.href));
      pushed.current = isInterest;
      if (isInterest) setMounted(true);
      setOpen(isInterest);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [lead.href]);

  return (
    <InterestContext.Provider value={{ open: openInterest }}>
      {children}
      {mounted ? (
        <InterestDialog
          open={open}
          initialOpen={initialOpen}
          onRequestClose={requestClose}
          returnFocusRef={returnFocus}
          lead={lead}
          projectName={projectName}
          projectHref={projectHref}
          brochureHref={brochureHref}
          locale={locale}
        />
      ) : null}
    </InterestContext.Provider>
  );
}
