import Link from 'next/link';
import { routes, ui } from '@/content/shared';
import { PageHeader } from './components/Primitives';
import RootShell, { rootMetadata, rootViewport } from './_shell/root';

export const metadata = {
  ...rootMetadata,
  title: ui.notFound.seoTitle,
  robots: { index: false, follow: true },
};
export const viewport = rootViewport;

/**
 * 404 global: como no hay un layout raíz único (hay uno por idioma), Next pide esta página con su
 * propio documento. El 404 es en español (no se puede saber el idioma de una URL inexistente).
 */

export default function GlobalNotFound() {
  return (
    <RootShell lang="es-AR">
      <main id="contenido" className="page-enter">
        <PageHeader kicker={ui.notFound.kicker} title={ui.notFound.title} lead={ui.notFound.lead}>
      <div className="hero-actions hero-anim">
        <Link className="button button-fill" href={routes.home}>
          {ui.notFound.homeLabel}
        </Link>
        <Link className="button" href={routes.projects}>
          {ui.notFound.projectsLabel}
        </Link>
      </div>
        </PageHeader>
      </main>
    </RootShell>
  );
}
