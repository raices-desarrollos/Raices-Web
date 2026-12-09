'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { contact } from '@/content/contact';
import { BASE, brand } from '@/content/shared';
import { chrome } from '../content/chrome';
import { localeOfPath, switchPath, withTrailingSlash } from '../content/locales';
import WhatsAppLink from './WhatsAppLink';

const normalize = (path) => (path.length > 1 ? path.replace(/\/$/, '') : path);

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [navOpen, setNavOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateHeader = () => setScrolled(window.scrollY > 18);
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
    return () => window.removeEventListener('scroll', updateHeader);
  }, []);

  // El menú móvil se cierra al navegar (estado derivado durante el render, sin efecto).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setNavOpen(false);
  }

  // Con el menú abierto el scroll se bloquea y el contenido de fondo queda inerte: ni el foco
  // del teclado ni un toque pueden caer detrás del overlay.
  useEffect(() => {
    document.body.classList.toggle('nav-open', navOpen);
    const background = document.querySelectorAll('#contenido, .site-footer, .whatsapp-float-region');
    background.forEach((node) => {
      node.inert = navOpen;
    });
    return () => {
      document.body.classList.remove('nav-open');
      background.forEach((node) => {
        node.inert = false;
      });
    };
  }, [navOpen]);

  // Si la ventana pasa a desktop con el menú abierto, se cierra: no queda el fondo bloqueado.
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 760px)');
    const closeOnDesktop = (event) => {
      if (event.matches) setNavOpen(false);
    };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key !== 'Escape') return;
      setNavOpen(false);
      // Cerrar con el teclado devuelve el foco al botón que abrió el menú.
      if (document.activeElement?.closest('.site-nav')) document.querySelector('.nav-toggle')?.focus();
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, []);

  const current = normalize(pathname || '/');
  const locale = localeOfPath(current);
  const { ui: text, nav: items, routes: localeRoutes, switchTo } = chrome[locale];
  const homeHref = localeRoutes.home;
  const switchHref = withTrailingSlash(switchPath(current, switchTo.locale));
  const isActive = (href) => current === href || (href !== '/' && current.startsWith(`${href}/`));

  // El selector conserva la query y el ancla de la URL actual al pasar a la página equivalente.
  const switchLanguage = (event) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    setNavOpen(false);
    // La URL real puede haber cambiado sin pasar por el router (el modal de registro cambia la URL con
    // history.pushState/replaceState): el destino se calcula con la ruta actual del navegador.
    let live = window.location.pathname;
    if (BASE && live.startsWith(BASE)) live = live.slice(BASE.length) || '/';
    const target = withTrailingSlash(switchPath(normalize(live), switchTo.locale));
    router.push(`${target}${window.location.search}${window.location.hash}`);
  };
  const close = () => setNavOpen(false);

  return (
    <header
      className={`site-header ${current === homeHref ? 'is-home' : ''} ${scrolled ? 'is-scrolled' : ''} ${navOpen ? 'nav-active' : ''}`}>
      <Link className="brand" href={homeHref} aria-label={text.header.brandHomeLabel} onClick={close}>
        <img
          src={brand.logos.text.src}
          width={brand.logos.text.width}
          height={brand.logos.text.height}
          alt={brand.name}
          className="brand-logo logo-on-dark"
          decoding="async"
        />
      </Link>

      <button
        className="nav-toggle"
        type="button"
        aria-label={navOpen ? text.header.closeMenu : text.header.openMenu}
        aria-expanded={navOpen}
        aria-controls="site-nav"
        onClick={() => setNavOpen((value) => !value)}>
        <span />
        <span />
      </button>

      <nav className="site-nav" id="site-nav" aria-label={text.header.navLabel}>
        {items
          .filter((item) => item.href !== localeRoutes.contact)
          .map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={close}
              className={isActive(item.href) ? 'is-active' : undefined}
              aria-current={isActive(item.href) ? 'page' : undefined}>
              {item.label}
            </Link>
          ))}
        <Link
          className="lang-switch"
          href={switchHref}
          hrefLang={switchTo.hrefLang}
          lang={switchTo.lang}
          onClick={switchLanguage}
          aria-label={switchTo.aria}>
          {switchTo.label}
        </Link>
        <Link
          className={`button button-small site-nav-cta${isActive(localeRoutes.contact) ? ' is-active' : ''}`}
          href={localeRoutes.contact}
          onClick={close}
          aria-current={isActive(localeRoutes.contact) ? 'page' : undefined}>
          {text.header.consultCta}
        </Link>
        <div className="site-nav-mobile">
          <WhatsAppLink source="menu" className="button button-fill" message={chrome[locale].whatsappMessage}>
            {text.whatsapp.consultLabel}
          </WhatsAppLink>
          <span className="label">{contact.whatsappDisplay}</span>
        </div>
      </nav>
    </header>
  );
}
