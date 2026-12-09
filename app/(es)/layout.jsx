import RootShell, { rootMetadata, rootViewport } from '../_shell/root';

export const metadata = rootMetadata;
export const viewport = rootViewport;

/** Raíz del sitio en español: <html lang="es-AR"> desde el HTML estático. */
export default function SpanishRootLayout({ children }) {
  return <RootShell lang="es-AR">{children}</RootShell>;
}
