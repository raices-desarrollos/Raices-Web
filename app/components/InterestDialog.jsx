'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { getLeadContent } from '@/content/lead-content';
import InterestFlow from './InterestFlow';

const EASE_OUT = 'cubic-bezier(0.16, 1, 0.3, 1)';
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Capa modal del registro de interés. Vive dentro de `<main>` (así sale renderizada en el HTML del
 * ingreso directo), por eso el fondo no se inertiza con `main.inert` sino hermano por hermano.
 * Escritorio: ventana amplia sobre un fondo atenuado. Mobile: pantalla completa.
 */
export default function InterestDialog({ open, initialOpen, onRequestClose, returnFocusRef, lead, projectName, projectHref, brochureHref, locale = 'es' }) {
  const layerRef = useRef(null);
  const dialogRef = useRef(null);
  const firstRender = useRef(true);

  // Estado derivado durante el render: mientras corre la animación de salida la capa sigue visible.
  const [prevOpen, setPrevOpen] = useState(open);
  const [closing, setClosing] = useState(false);
  if (open !== prevOpen) {
    setPrevOpen(open);
    setClosing(!open);
  }
  const visible = open || closing;

  // Entrada animada (se omite en el ingreso directo: la página debe verse ya abierta).
  useLayoutEffect(() => {
    const skip = firstRender.current && initialOpen;
    firstRender.current = false;
    if (!open || skip || prefersReducedMotion()) return;
    layerRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' });
    dialogRef.current?.animate(
      [
        { opacity: 0, transform: 'translateY(20px)', clipPath: 'inset(6% 0 0 0)' },
        { opacity: 1, transform: 'translateY(0)', clipPath: 'inset(0 0 0 0)' },
      ],
      { duration: 620, easing: EASE_OUT },
    );
  }, [open, initialOpen]);

  // Salida animada.
  useEffect(() => {
    if (!closing) return undefined;
    const layer = layerRef.current;
    if (!layer || prefersReducedMotion()) {
      const t = setTimeout(() => setClosing(false), 0);
      return () => clearTimeout(t);
    }
    dialogRef.current?.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(12px)' }], { duration: 260, easing: 'ease-in', fill: 'forwards' });
    const animation = layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' });
    animation.onfinish = () => setClosing(false);
    return () => animation.cancel();
  }, [closing]);

  // Mientras está abierto: fondo inerte, scroll bloqueado, foco dentro y devuelto al cerrar.
  useEffect(() => {
    if (!open) return undefined;
    const layer = layerRef.current;
    const main = document.getElementById('contenido');
    const background = [
      ...(main ? [...main.children] : []),
      ...document.querySelectorAll('.site-header, .site-footer, .whatsapp-float, .skip-link'),
    ].filter((el) => el !== layer && !layer?.contains(el));
    const restore = background.filter((el) => !el.inert);
    restore.forEach((el) => {
      el.inert = true;
    });
    // Mobile: la capa sigue al viewport visible, así el teclado no tapa el campo ni el botón.
    const viewport = window.visualViewport;
    const syncViewport = () => {
      if (!viewport || !layer) return;
      layer.style.setProperty('--interest-vh', `${viewport.height}px`);
      layer.style.setProperty('--interest-top', `${viewport.offsetTop}px`);
      layer.toggleAttribute('data-keyboard', viewport.height < window.innerHeight * 0.78);
    };
    syncViewport();
    viewport?.addEventListener('resize', syncViewport);
    viewport?.addEventListener('scroll', syncViewport);

    const html = document.documentElement;
    const previousOverflow = html.style.overflow;
    html.style.overflow = 'hidden';

    const focusTarget = () => dialogRef.current?.querySelector('[data-autofocus]') ?? dialogRef.current;
    const raf = requestAnimationFrame(() => focusTarget()?.focus({ preventScroll: true }));
    const trigger = returnFocusRef.current;

    return () => {
      cancelAnimationFrame(raf);
      viewport?.removeEventListener('resize', syncViewport);
      viewport?.removeEventListener('scroll', syncViewport);
      restore.forEach((el) => {
        el.inert = false;
      });
      html.style.overflow = previousOverflow;
      if (trigger && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [open, returnFocusRef]);

  const onKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onRequestClose();
      return;
    }
    if (event.key !== 'Tab') return;
    const items = [...dialogRef.current.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div ref={layerRef} className="interest-layer" hidden={!visible}>
      <div className="interest-backdrop" onClick={onRequestClose} aria-hidden="true" />
      <div
        ref={dialogRef}
        className="interest-dialog lead-section-light"
        role="dialog"
        aria-modal="true"
        aria-label={getLeadContent(locale).flow.aria(projectName)}
        tabIndex={-1}
        onKeyDown={onKeyDown}
      >
        <InterestFlow
          open={open}
          lead={lead}
          projectName={projectName}
          projectHref={projectHref}
          brochureHref={brochureHref}
          onRequestClose={onRequestClose}
          locale={locale}
        />
      </div>
    </div>
  );
}
