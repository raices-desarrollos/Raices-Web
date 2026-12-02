'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { trackInterestCtaClicked } from '../lib/analytics';
import { getAttribution } from '../lib/attribution';
import { useInterest } from './InterestProvider';

/**
 * Botón que abre el registro de interés como modal sobre la página (sin navegar). Sigue siendo un
 * enlace real a `/ceibo/registro`: con Ctrl/Cmd/clic central, sin JavaScript, o si no hay proveedor
 * en la página, el navegador abre esa URL, que muestra la misma experiencia ya abierta.
 * Fuera de la página del proyecto (sin proveedor, p. ej. la tarjeta de `/proyectos`) navega a esa
 * URL llevando los UTM de la sesión, igual que hace el proveedor al abrir el modal.
 */
export default function InterestLink({ href, project, source, className, children }) {
  const interest = useInterest();
  const router = useRouter();

  function handleClick(event) {
    trackInterestCtaClicked(project, source);
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    if (interest) {
      event.preventDefault();
      interest.open(event.currentTarget);
      return;
    }
    const query = new URLSearchParams(Object.entries(getAttribution().utm).filter(([, value]) => value)).toString();
    if (!query) return;
    event.preventDefault();
    router.push(`${href}?${query}`);
  }

  return (
    <Link className={className} href={href} onClick={handleClick}>
      {children}
    </Link>
  );
}
