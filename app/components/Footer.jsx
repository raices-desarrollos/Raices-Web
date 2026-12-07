'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { contact } from '@/content/contact';
import { featuredProject, projects } from '@/content/projects';
import { brand, navItems, routes, ui } from '@/content/shared';
import { mailtoHref, whatsappHref } from '../lib/contact';
import { navEn, routesEn, uiEn, whatsappMessageEn } from '../content/en';
import { routesEs } from '../content/es';

export default function Footer() {
  const year = new Date().getFullYear();
  const pathname = usePathname() || '/';
  const isEn = pathname === '/en' || pathname.startsWith('/en/');
  const text = isEn ? uiEn : ui;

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
          <p className="site-footer-claim">{brand.slogan}</p>
        </div>

        <nav className="site-footer-nav" aria-label={text.footer.sectionsLabel}>
          <Link href={isEn ? routesEn.home : routes.home}>{text.footer.homeLink}</Link>
          {isEn ? <Link href={routesEn.faq}>FAQ</Link> : null}
          {isEn ? <Link href={routesEn.payment}>Payment plan</Link> : null}
          {isEn ? <Link href={routesEn.saavedra}>Saavedra</Link> : null}
          {(isEn ? navEn : navItems).map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
          {!isEn ? <Link href={routesEs.prices}>Precios</Link> : null}
          {!isEn ? <Link href={routesEs.payment}>Forma de pago</Link> : null}
          {!isEn ? <Link href={routesEs.faq}>Preguntas frecuentes</Link> : null}
          {!isEn && projects.map((entry) => (
            <Link key={entry.slug} href={routes.project(entry.slug)}>
              {entry.name}
            </Link>
          ))}
        </nav>

        <div className="site-footer-contact">
          <span className="label">{text.footer.contactLabel}</span>
          <a href={mailtoHref()}>{contact.email}</a>
          <a href={whatsappHref(isEn ? whatsappMessageEn : undefined)} target="_blank" rel="noopener noreferrer">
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
