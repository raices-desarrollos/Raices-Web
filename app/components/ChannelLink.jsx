'use client';

import { trackEmailClick, trackWhatsAppClick } from '../lib/analytics';

/**
 * Enlace de email o de WhatsApp que ya tiene su href armado (no cambia el destino).
 * `location` es el lugar del acceso (`footer`, `contact-email`…), nunca un dato de la persona.
 */
export default function ChannelLink({ kind = 'email', location, href, className, children, ...rest }) {
  return (
    <a
      {...rest}
      href={href}
      className={className}
      onClick={() => (kind === 'whatsapp' ? trackWhatsAppClick(location) : trackEmailClick(location))}>
      {children}
    </a>
  );
}
