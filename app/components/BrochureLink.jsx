'use client';

import Link from 'next/link';
import { noteBrochureOpen } from '../lib/brochure-open';

/**
 * Enlace a `/ceibo/brochure`. Misma apariencia que un `Link` con `target="_blank"`:
 * el evento se registra en esta pestaña, antes de que la nueva abra Drive.
 */
export default function BrochureLink({ href, project, className, children, ...rest }) {
  return (
    <Link
      {...rest}
      className={className}
      href={href}
      target="_blank"
      rel="noopener"
      onClick={() => noteBrochureOpen(project)}>
      {children}
    </Link>
  );
}
