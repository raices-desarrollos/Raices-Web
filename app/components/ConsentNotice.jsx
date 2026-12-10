'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { localeOfPath } from '../content/locales';
import { consentCopy } from '../content/analytics-consent';

/**
 * Aviso mínimo. Siempre está en el HTML (el servidor no conoce la elección).
 * Si ya hay una, el script del `<head>` pone `data-analytics-consent` y el CSS lo oculta
 * antes del primer pintado. Las dos acciones tienen el mismo peso.
 */
export default function ConsentNotice() {
  const pathname = usePathname() || '/';
  const copy = consentCopy[localeOfPath(pathname)];

  const choose = (grant) => {
    if (grant) window.__raicesGrantAnalytics?.();
    else window.__raicesRevokeAnalytics?.();
    document.documentElement.dataset.analyticsConsent = grant ? 'granted' : 'denied';
    if (grant) window.dispatchEvent(new Event('raices-analytics-consent'));
  };

  return (
    <aside id="cookie-notice" className="cookie-notice" role="region" aria-label={copy.manageLabel}>
      <p>
        {copy.text}{' '}
        <Link href={copy.privacyHref} className="text-link">
          {copy.privacy}
        </Link>
      </p>
      <div className="cookie-notice-actions">
        <button type="button" className="cookie-choice" onClick={() => choose(false)}>
          {copy.reject}
        </button>
        <button type="button" className="cookie-choice" onClick={() => choose(true)}>
          {copy.accept}
        </button>
      </div>
    </aside>
  );
}
