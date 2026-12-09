import RootShell, { rootMetadata, rootViewport } from '../_shell/root';

export const metadata = rootMetadata;
export const viewport = rootViewport;

/** Raíz del sitio en inglés (/en/*): <html lang="en"> desde el HTML estático. */
export default function EnglishRootLayout({ children }) {
  return <RootShell lang="en">{children}</RootShell>;
}
