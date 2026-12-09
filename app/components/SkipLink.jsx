'use client';

import { usePathname } from 'next/navigation';
import { chrome } from '../content/chrome';
import { localeOfPath } from '../content/locales';

/** Enlace "saltar al contenido" en el idioma de la página. */
export default function SkipLink() {
  const { ui } = chrome[localeOfPath(usePathname() || '/')];
  return (
    <a className="skip-link" href="#contenido">
      {ui.skipToContent}
    </a>
  );
}
