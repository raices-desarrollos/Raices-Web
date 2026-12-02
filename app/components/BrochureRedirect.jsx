'use client';

import { useEffect } from 'react';
import { trackBrochureOpened } from '../lib/analytics';

/**
 * Redirige a la carpeta de venta. Registra `brochure_opened` (acceso al enlace, no descarga ni
 * lectura) y navega con `replace`: la URL corta no queda en el historial y el destino puede
 * cambiar sin que ningún navegador lo tenga cacheado como redirección permanente.
 */
export default function BrochureRedirect({ project, destination }) {
  useEffect(() => {
    trackBrochureOpened(project);
    const timer = window.setTimeout(() => window.location.replace(destination), 120);
    return () => window.clearTimeout(timer);
  }, [project, destination]);
  return null;
}
