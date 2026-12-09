'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { contact } from '@/content/contact';
import { featuredProject } from '@/content/projects';
import { brand } from '@/content/shared';
import { mailtoHref, whatsappHref } from '../lib/contact';
import { chrome } from '../content/chrome';
import { localeOfPath } from '../content/locales';

export default function Footer() {
  const year = new Date().getFullYear();
  const pathname = usePathname() || '/';
  const locale = localeOfPath(pathname);
  const { ui: text, nav, routes, slogan, whatsappMessage, mailSubject, footer } = chrome[locale];

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-brand">
          <img
            src={brand.logos.full.src}
            width={brand.logos.full.width}
            height={brand.logos.full.height}
            alt={brand.name}
            className="site-footer-logo logo-on-dark"
            loading="lazy"
            decoding="async"
          />
          <p className="site-footer-claim">{slogan}</p>
        </div>

        <nav className="site-footer-nav" aria-label={text.footer.sectionsLabel}>
          <Link href={routes.home}>{text.footer.homeLink}</Link>
          {nav.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
          {/* Una sola vez el nombre del proyecto: como título de sección, no también como enlace. */}
          <span className="label site-footer-kicker">{footer.projectKicker}</span>
          {footer.projectLinks.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="site-footer-contact">
          <span className="label">{text.footer.contactLabel}</span>
          <a href={mailtoHref({ subject: mailSubject })}>{contact.email}</a>
          <a href={whatsappHref(whatsappMessage)} target="_blank" rel="noopener noreferrer">
            {contact.whatsappDisplay}
          </a>
          <span className="site-footer-address">
            {featuredProject.name} · {featuredProject.address} · {featuredProject.neighborhood}, {featuredProject.city}
          </span>
        </div>
      </div>

      <div className="site-footer-bottom">
        <p>
          © {year} {brand.name} · {brand.city}
        </p>
        <a href="#contenido">
          {text.footer.backToTop}
          <span aria-hidden="true"> ↑</span>
        </a>
      </div>
    </footer>
  );
}
