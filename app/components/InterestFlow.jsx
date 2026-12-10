'use client';

import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { contact } from '@/content/contact';
import { getLeadContent } from '@/content/lead-content';
import { getAttribution } from '../lib/attribution';
import { HEARD_FROM_DETAIL_MAX, heardFromDetailForPayload } from '../lib/heard-from';
import {
  trackInterestFormClosed,
  trackInterestFormError,
  trackInterestFormStarted,
  trackInterestFormSubmitted,
  trackInterestStep,
} from '../lib/analytics';
import BrochureLink from './BrochureLink';
import WhatsAppLink from './WhatsAppLink';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^\+?[0-9 ()\-.]+$/;
const MAX = { name: 120, email: 254, phone: 30 };
const STEPS = ['typologies', 'purpose', 'heardFrom', 'name', 'contact', 'consents'];
const elapsedSince = (startedAt) => Date.now() - startedAt;
const OPTIONAL = new Set(['purpose', 'heardFrom']);
const AUTO_ADVANCE = new Set(['purpose', 'heardFrom']);
const FIELD_STEP = { typologies: 0, purpose: 1, heardFrom: 2, name: 3, email: 4, phone: 4 };
const EASE_OUT = 'cubic-bezier(0.16, 1, 0.3, 1)';
const LETTERS = 'ABCDEFGH';
/** Tipo de etapa: decide la composición (lista, texto) y si la lámina se muestra en mobile. */
const KIND = { typologies: 'choice', purpose: 'choice', heardFrom: 'choice', name: 'text', contact: 'text', consents: 'choice', thanks: 'message', unavailable: 'message' };

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const newSubmissionId = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;

const emptyHeardFromDetails = (copy) =>
  Object.fromEntries(copy.fields.heardFrom.options.filter((option) => option.detail).map((option) => [option.id, '']));

const initialAnswers = (copy) => ({
  typologies: [],
  purpose: '',
  heardFrom: '',
  /** Borrador de cada opción con detalle. Se conserva al cambiar de etapa; al enviar solo viaja el de la opción activa. */
  heardFromDetails: emptyHeardFromDetails(copy),
  name: '',
  email: '',
  phone: '',
  projectConsent: false,
  raicesConsent: false,
});

/** Errores por campo; las mismas reglas que el backend (functions/leads/model.js), que valida de nuevo. */
function validate(answers, copy) {
  const errors = {};
  if (answers.typologies.length === 0) errors.typologies = copy.fields.typologies.required;
  if (answers.name.trim().length < 2) errors.name = copy.fields.name.required;
  const email = answers.email.trim();
  if (!email) errors.email = copy.fields.email.required;
  else if (!EMAIL_PATTERN.test(email)) errors.email = copy.fields.email.invalid;
  const phone = answers.phone.trim();
  if (phone) {
    const digits = phone.replace(/\D/g, '').length;
    if (!PHONE_PATTERN.test(phone) || digits < 7 || digits > 15) errors.phone = copy.fields.phone.invalid;
  }
  return errors;
}

const firstStepWithError = (errors) => Math.min(...Object.keys(errors).map((key) => FIELD_STEP[key] ?? 0));

const PLATE_SIZES = '(max-width: 759px) 100vw, 520px';

function Mark({ kind }) {
  return (
    <span className="interest-row-mark" data-kind={kind} aria-hidden="true">
      {kind === 'arrow' ? (
        <svg viewBox="0 0 20 12" width="20" height="12" focusable="false">
          <path d="M0 6h18M13 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.1" />
        </svg>
      ) : (
        <svg viewBox="0 0 14 14" width="14" height="14" focusable="false">
          <path d="M2.5 7.4 5.8 10.6 11.6 3.8" fill="none" stroke="currentColor" strokeWidth="1.4" pathLength="1" />
        </svg>
      )}
    </span>
  );
}

/**
 * Fila seleccionable: una línea de índice editorial (filete inferior), no un botón de encuesta.
 * `role` radio (una opción, marca de flecha) o checkbox (varias, casilla). La letra del atajo no se
 * muestra, pero sigue activa (`aria-keyshortcuts`).
 */
function Row({ index, label, meta, text, selected, role, markFirst = false, onSelect, onPreview, autoFocus }) {
  const mark = <Mark kind={role === 'radio' ? 'arrow' : 'check'} />;
  return (
    <button
      type="button"
      role={role}
      aria-checked={selected}
      aria-keyshortcuts={index < LETTERS.length ? LETTERS[index] : undefined}
      className={`interest-row ${selected ? 'is-selected' : ''} ${markFirst ? 'is-mark-first' : ''}`}
      style={{ '--i': index }}
      data-autofocus={autoFocus ? '' : undefined}
      onClick={onSelect}
      onPointerEnter={onPreview}
      onFocus={onPreview}>
      {markFirst ? mark : null}
      <span className="interest-row-text">
        <span className="interest-row-label">{label}</span>
        {text ? <span className="interest-row-sub">{text}</span> : null}
      </span>
      {meta ? <span className="interest-row-meta">{meta}</span> : null}
      {markFirst ? null : mark}
    </button>
  );
}

/**
 * Registro de interés conversacional: una pregunta por pantalla, avance automático en las de
 * elección única, transiciones horizontales (Web Animations API, sin dependencias) y todos los datos
 * se envían juntos al final (`POST /leads`); nunca se guarda un registro incompleto. Las respuestas
 * viven en este componente: volver atrás, errores de envío o cerrar y reabrir no las pierden.
 */
export default function InterestFlow({ open, lead, projectName, projectHref, brochureHref, onRequestClose, locale = 'es' }) {
  // Los textos cambian con el idioma; los `id` que viajan al backend (lead.typologies, fields.*.options) son los mismos.
  const copy = getLeadContent(locale);
  const [answers, setAnswers] = useState(() => initialAnswers(copy));
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [errorMessage, setErrorMessage] = useState('');
  const [sentConsents, setSentConsents] = useState({ project: false, raices: false });
  const [honeypot, setHoneypot] = useState('');
  const [preview, setPreview] = useState(null);
  const [shown, setShown] = useState({ current: null, prev: null });
  const [seenMedia, setSeenMedia] = useState([lead.steps[contact.leadsEndpoint ? 'typologies' : 'unavailable']]);
  // Sin endpoint no hay dónde guardar: se avisa al abrir, antes de que la persona complete nada.
  const unavailable = !contact.leadsEndpoint;

  const panelRef = useRef(null);
  const plateRef = useRef(null);
  const direction = useRef(1);
  const animating = useRef(false);
  const advanceTimer = useRef(0);
  const startedAt = useRef(0);
  const started = useRef(false);
  const submissionId = useRef('');
  const inFlight = useRef(false);
  const firstStep = useRef(true);
  const completedSteps = useRef(new Set());
  const reportedUnavailable = useRef(false);

  const stepId = status === 'sent' ? 'thanks' : STEPS[step];
  const flow = copy.flow;

  useEffect(() => {
    startedAt.current = Date.now();
    return () => clearTimeout(advanceTimer.current);
  }, []);

  // Sin endpoint no hay cuestionario: un aviso, una sola vez. El embudo no usa etapas "vistas".
  useEffect(() => {
    if (!open || !unavailable || reportedUnavailable.current) return;
    reportedUnavailable.current = true;
    trackInterestFormError(lead.project, 'unconfigured');
  }, [open, lead.project, unavailable]);
  const stepRef = useRef(stepId);
  useEffect(() => {
    stepRef.current = stepId;
  }, [stepId]);
  const wasOpen = useRef(open);
  useEffect(() => {
    if (wasOpen.current && !open && stepRef.current !== 'thanks' && !unavailable) trackInterestFormClosed(lead.project, stepRef.current);
    wasOpen.current = open;
  }, [open, lead.project, unavailable]);

  // Entrada horizontal de la etapa nueva: desde la derecha al avanzar, desde la izquierda al volver.
  useLayoutEffect(() => {
    if (firstStep.current) {
      firstStep.current = false;
      return;
    }
    const panel = panelRef.current;
    panel?.querySelector('[data-autofocus]')?.focus({ preventScroll: true });
    // Ya se puede volver a navegar: solo la salida bloquea, así un clic rápido nunca se pierde.
    animating.current = false;
    if (!panel || prefersReducedMotion()) return;
    const from = direction.current * 64;
    panel.animate(
      [
        { opacity: 0, transform: `translateX(${from}px)` },
        { opacity: 1, transform: 'translateX(0)' },
      ],
      { duration: 480, easing: EASE_OUT },
    );
  }, [stepId]);

  // Mobile: la franja fotográfica ocupa el alto que deja libre cada etapa y se pliega con el teclado.
  // Ese alto lo resuelve el layout (flex); acá solo se anima el cambio (FLIP) para que no salte.
  useEffect(() => {
    const plate = plateRef.current;
    if (!plate || typeof ResizeObserver === 'undefined') return undefined;
    const mobile = window.matchMedia('(max-width: 759px)');
    let last = plate.offsetHeight;
    let animation = null;
    const observer = new ResizeObserver(() => {
      if (animation) return;
      const height = plate.offsetHeight;
      if (!mobile.matches || prefersReducedMotion() || !last || !height || Math.abs(height - last) < 4) {
        last = height;
        return;
      }
      const frame = (value) => ({ flex: `0 0 ${value}px`, minHeight: '0px', maxHeight: 'none' });
      animation = plate.animate([frame(last), frame(height)], { duration: 420, easing: EASE_OUT });
      last = height;
      const done = () => {
        animation = null;
      };
      animation.onfinish = done;
      animation.oncancel = done;
    });
    observer.observe(plate);
    return () => {
      observer.disconnect();
      animation?.cancel();
    };
  }, []);

  const go = useCallback((target, dir) => {
    if (animating.current) return;
    direction.current = dir;
    const panel = panelRef.current;
    if (!panel || prefersReducedMotion()) {
      setStep(target);
      return;
    }
    animating.current = true;
    const exit = panel.animate(
      [
        { opacity: 1, transform: 'translateX(0)' },
        { opacity: 0, transform: `translateX(${-dir * 48}px)` },
      ],
      { duration: 240, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' },
    );
    exit.onfinish = () => setStep(target);
    // Red de seguridad: nunca dejar el flujo bloqueado si una animación no termina.
    setTimeout(() => {
      animating.current = false;
    }, 1200);
  }, []);

  const markStarted = () => {
    if (started.current) return;
    started.current = true;
    trackInterestFormStarted(lead.project);
  };

  const clearError = (key) => setErrors((current) => (current[key] ? { ...current, [key]: undefined } : current));
  const setAnswer = (key, value) => {
    markStarted();
    setAnswers((current) => ({ ...current, [key]: value }));
    clearError(key);
  };

  const toggleTypology = (option) => {
    markStarted();
    setAnswers((current) => {
      const has = current.typologies.includes(option.id);
      let next;
      if (has) next = current.typologies.filter((id) => id !== option.id);
      else if (option.exclusive) next = [option.id];
      else next = [...current.typologies.filter((id) => !lead.typologies.find((t) => t.id === id)?.exclusive), option.id];
      return { ...current, typologies: next };
    });
    clearError('typologies');
  };

  const complete = (id) => {
    if (completedSteps.current.has(id)) return;
    completedSteps.current.add(id);
    trackInterestStep(lead.project, id, 'completed');
  };

  // Precarga de la lámina: las imágenes que puede pedir esta etapa (en Tipologías, una por opción)
  // y la de la etapa siguiente, para que el fundido arranque con la imagen ya descargada.
  useEffect(() => {
    if (unavailable || typeof window === 'undefined') return undefined;
    const index = STEPS.indexOf(stepId);
    const keys = new Set();
    if (stepId === 'typologies') lead.typologies.forEach((option) => option.media && keys.add(option.media));
    const upcoming = index >= 0 ? (STEPS[index + 1] ?? 'thanks') : null;
    if (upcoming) keys.add(lead.steps[upcoming]);
    const timer = window.setTimeout(() => {
      keys.forEach((key) => {
        const item = lead.media[key];
        if (!item) return;
        const image = new window.Image();
        image.decoding = 'async';
        image.sizes = PLATE_SIZES;
        if (item.srcSet) image.srcset = item.srcSet;
        image.src = item.src;
      });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [stepId, lead, unavailable]);

  // Al abrir el detalle, que no quede tapado por el botón fijo de mobile.
  useEffect(() => {
    if (stepId !== 'heardFrom') return undefined;
    const option = copy.fields.heardFrom.options.find((item) => item.id === answers.heardFrom && item.detail);
    if (!option) return undefined;
    const frame = requestAnimationFrame(() => {
      panelRef.current?.querySelector('[name="heardFromDetail"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
    return () => cancelAnimationFrame(frame);
  }, [stepId, answers.heardFrom, copy.fields.heardFrom.options]);

  const setHeardFromDetail = (id, value) => {
    // Sin trim: un espacio al final o entre palabras tiene que verse mientras se escribe.
    setAnswers((current) => ({
      ...current,
      heardFromDetails: { ...current.heardFromDetails, [id]: value.slice(0, HEARD_FROM_DETAIL_MAX) },
    }));
  };

  /** Elección única: se marca y, tras una pausa corta para ver la selección, avanza sola.
   *  Recomendación y Otro no avanzan: dejan escribir el detalle, que es opcional. */
  const choose = (key, id) => {
    setAnswer(key, id);
    clearTimeout(advanceTimer.current);
    setPreview(null);
    const holds = key === 'heardFrom' && copy.fields.heardFrom.options.some((option) => option.id === id && option.detail);
    if (holds) return;
    advanceTimer.current = setTimeout(
      () => {
        complete(STEPS[step]);
        go(step + 1, 1);
      },
      prefersReducedMotion() ? 120 : 380,
    );
  };

  const focusField = (name) => {
    requestAnimationFrame(() => panelRef.current?.querySelector(`[name="${name}"]`)?.focus({ preventScroll: true }));
  };

  const next = () => {
    const id = STEPS[step];
    const all = validate(answers, copy);
    const own = { typologies: ['typologies'], name: ['name'], contact: ['email', 'phone'] }[id] ?? [];
    const stepErrors = Object.fromEntries(own.filter((key) => all[key]).map((key) => [key, all[key]]));
    if (Object.keys(stepErrors).length) {
      setErrors((current) => ({ ...current, ...stepErrors }));
      trackInterestFormError(lead.project, 'validation');
      focusField(Object.keys(stepErrors)[0]);
      return;
    }
    complete(id);
    setPreview(null);
    go(step + 1, 1);
  };

  const back = () => {
    clearTimeout(advanceTimer.current);
    if (step > 0) go(step - 1, -1);
  };

  async function submit() {
    if (inFlight.current) return; // doble clic / doble Enter
    if (honeypot) {
      setStatus('sent');
      return;
    }
    const all = validate(answers, copy);
    if (Object.keys(all).length) {
      setErrors(all);
      trackInterestFormError(lead.project, 'validation');
      go(firstStepWithError(all), -1);
      return;
    }
    if (unavailable) return;

    // El mismo ID viaja en cada reintento de este envío: el backend lo usa para no duplicar.
    if (!submissionId.current) submissionId.current = newSubmissionId();
    const { utm, referrerHost } = getAttribution();
    complete('consents');

    inFlight.current = true;
    setStatus('sending');
    try {
      const response = await fetch(contact.leadsEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          project: lead.project,
          submissionId: submissionId.current,
          // El nombre se normaliza recién al enviar (nunca mientras se escribe): sin espacios dobles ni en los bordes.
          name: answers.name.trim().replace(/\s+/g, ' '),
          email: answers.email.trim(),
          phone: answers.phone.trim(),
          typologies: answers.typologies,
          purpose: answers.purpose,
          heardFrom: answers.heardFrom,
          // Categoría y detalle van separados. El texto puede ser un nombre: no entra en ningún evento.
          heardFromDetail: heardFromDetailForPayload(answers.heardFrom, answers.heardFromDetails),
          comments: '',
          projectConsent: answers.projectConsent,
          raicesConsent: answers.raicesConsent,
          utm,
          referrerHost,
          website: honeypot,
          elapsedMs: elapsedSince(startedAt.current),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.ok !== true) {
        const reason = response.status === 429 ? 'rate' : response.status === 422 ? 'validation' : 'server';
        const error = new Error(reason);
        error.fields = data.fields;
        throw error;
      }
      trackInterestFormSubmitted(lead.project, submissionId.current);
      setSentConsents({ project: answers.projectConsent, raices: answers.raicesConsent });
      setStatus('sent');
    } catch (error) {
      const reason = error instanceof TypeError ? 'network' : error.message;
      trackInterestFormError(lead.project, reason);
      if (reason === 'validation' && error.fields) {
        const fieldErrors = Object.fromEntries(Object.keys(error.fields).map((key) => [key, copy.errors.summary]));
        setErrors(fieldErrors);
        setErrorMessage(copy.errors.summary);
        setStatus('error');
        go(firstStepWithError(fieldErrors), -1);
        return;
      }
      setErrorMessage(reason === 'rate' ? copy.errors.rate : copy.errors.generic);
      setStatus('error'); // las respuestas se conservan: «Registrar mi interés» reintenta
    } finally {
      inFlight.current = false;
    }
  }

  const onSubmit = (event) => {
    event.preventDefault();
    if (stepId === 'consents') submit();
    else next();
  };

  // Atajos tipo Typeform: la letra de la tarjeta la elige (solo con el foco fuera de un campo de texto).
  const onKeyDown = (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (status === 'sent' || unavailable) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return;
    const index = LETTERS.indexOf(event.key.toUpperCase());
    if (index < 0 || event.key.length !== 1) return;
    const id = STEPS[step];
    if (id === 'typologies' && lead.typologies[index]) toggleTypology(lead.typologies[index]);
    else if (id === 'purpose' && copy.fields.purpose.options[index]) choose('purpose', copy.fields.purpose.options[index].id);
    else if (id === 'heardFrom' && copy.fields.heardFrom.options[index]) choose('heardFrom', copy.fields.heardFrom.options[index].id);
    else return;
    event.preventDefault();
  };

  const total = STEPS.length;
  const current = status === 'sent' ? total : step + 1;
  const sending = status === 'sending';
  const view = unavailable ? 'unavailable' : stepId;
  const fieldProps = (name) =>
    errors[name] ? { 'aria-invalid': 'true', 'aria-describedby': `interest-error-${name}` } : {};
  const fieldError = (name) =>
    errors[name] ? (
      <p className="interest-field-error" id={`interest-error-${name}`} role="alert">
        {errors[name]}
      </p>
    ) : null;

  // Lámina: la imagen de la etapa; en Tipologías, la de la opción en foco o la última elegida.
  const lastTypology = lead.typologies.find((t) => t.id === answers.typologies.at(-1));
  const mediaKey = view === 'typologies' ? (preview ?? lastTypology?.media ?? lead.steps.typologies) : lead.steps[view];
  if (!seenMedia.includes(mediaKey)) setSeenMedia([...seenMedia, mediaKey]);
  // La imagen anterior queda debajo, opaca, mientras la nueva aparece: el fundido nunca deja ver el fondo.
  if (shown.current !== mediaKey) setShown({ current: mediaKey, prev: shown.current });
  const media = lead.media[mediaKey];

  const plate = (
    <aside className="interest-plate" ref={plateRef} aria-hidden="true">
      {seenMedia.map((key) => {
        const item = lead.media[key];
        return (
          <img
            key={key}
            className={`interest-plate-img ${key === mediaKey ? 'is-active' : key === shown.prev ? 'is-prev' : ''}`}
            src={item.src}
            srcSet={item.srcSet}
            sizes={PLATE_SIZES}
            alt=""
            decoding="async"
            style={{ objectPosition: item.position }}
          />
        );
      })}
      <img className="interest-plate-logo" src={lead.mark.light.src} width={lead.mark.light.width} height={lead.mark.light.height} alt="" />
      <p className="interest-plate-caption">
        <span key={mediaKey}>{media.caption}</span>
        <span>{lead.mark.address}</span>
      </p>
      {/* La lámina no muestra la leyenda secundaria (nota de render). El título y la dirección quedan. */}
    </aside>
  );

  const showBack = view !== 'unavailable' && status !== 'sent' && step > 0;
  const head = (
    <header className="interest-head">
      <button type="button" className="interest-back" onClick={back} disabled={sending || !showBack} aria-hidden={!showBack} tabIndex={showBack ? 0 : -1}>
        <svg viewBox="0 0 20 12" width="20" height="12" aria-hidden="true" focusable="false">
          <path d="M20 6H2M7 1 2 6l5 5" fill="none" stroke="currentColor" strokeWidth="1.1" />
        </svg>
        <span>{flow.back}</span>
      </button>
      {view === 'unavailable' ? (
        <span />
      ) : (
        <div
          className="interest-progress"
          role="progressbar"
          aria-label={flow.progress(current, total)}
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={current}
          aria-valuetext={flow.progress(current, total)}>
          <span className="interest-ticks" aria-hidden="true">
            {STEPS.map((id, index) => (
              <i key={id} className={index < current ? 'is-done' : ''} />
            ))}
          </span>
          <span className="interest-count" aria-hidden="true">
            {String(current).padStart(2, '0')}
            <em> / {String(total).padStart(2, '0')}</em>
          </span>
        </div>
      )}
      <button type="button" className="interest-close" onClick={onRequestClose} aria-label={flow.close}>
        <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true" focusable="false">
          <path d="M3 3l12 12M15 3 3 15" fill="none" stroke="currentColor" strokeWidth="1.1" />
        </svg>
      </button>
    </header>
  );

  const shell = (children) => (
    <div className="interest-flow" data-step={view} data-kind={KIND[view] ?? 'message'} onKeyDown={onKeyDown}>
      {plate}
      <div className="interest-main">
        {head}
        {children}
      </div>
    </div>
  );

  if (view === 'unavailable') {
    return shell(
      <div className="interest-stage">
        <div className="interest-panel" ref={panelRef}>
          <p className="interest-eyebrow">{flow.unavailable.kicker}</p>
          <h2 className="interest-title" tabIndex={-1} data-autofocus>
            {flow.unavailable.title}
          </h2>
          <p className="interest-hint">{flow.unavailable.body(projectName)}</p>
          <div className="interest-outro-actions">
            <WhatsAppLink source="lead-unavailable" className="button button-fill button-large" message={flow.unavailable.message(projectName)}>
              {flow.unavailable.cta}
            </WhatsAppLink>
            {brochureHref ? (
              <BrochureLink className="interest-link" href={brochureHref} project={lead.project}>
                {copy.brochure.cta} <span aria-hidden="true">→</span>
              </BrochureLink>
            ) : null}
          </div>
        </div>
      </div>,
    );
  }

  if (status === 'sent') {
    const first = answers.name.trim().split(/\s+/)[0] ?? '';
    const chosen = lead.typologies.filter((t) => answers.typologies.includes(t.id)).map((t) => t.label);
    const news = [
      sentConsents.project ? flow.thanks.summary.project(projectName) : null,
      sentConsents.raices ? flow.thanks.summary.raices : null,
    ].filter(Boolean);
    return shell(
      <div className="interest-stage">
        <div className="interest-panel interest-outro" ref={panelRef} role="status">
          <p className="interest-eyebrow">{flow.thanks.kicker}</p>
          <h2 className="interest-title" tabIndex={-1} data-autofocus>
            {flow.thanks.title(first)}
          </h2>
          <p className="interest-hint">{flow.thanks.body(projectName, sentConsents)}</p>
          <dl className="interest-summary">
            <div style={{ '--i': 0 }}>
              <dt>{flow.thanks.summary.interest}</dt>
              <dd>{chosen.join(' · ')}</dd>
            </div>
            <div style={{ '--i': 1 }}>
              <dt>{flow.thanks.summary.news}</dt>
              <dd>{news.length ? news.join(' · ') : flow.thanks.summary.none}</dd>
            </div>
          </dl>
          <div className="interest-outro-actions">
            <WhatsAppLink source="lead-confirmation" className="button button-fill button-large" message={copy.whatsapp.thanksMessage(projectName)}>
              {copy.whatsapp.thanksCta}
            </WhatsAppLink>
            <div className="interest-outro-links">
              {brochureHref ? (
                <BrochureLink className="interest-link" href={brochureHref} project={lead.project}>
                  {copy.brochure.cta} <span aria-hidden="true">→</span>
                </BrochureLink>
              ) : null}
              <button type="button" className="interest-link" onClick={onRequestClose}>
                {flow.thanks.backToProject(projectName)}
              </button>
            </div>
          </div>
        </div>
      </div>,
    );
  }

  const text = flow.steps[stepId];
  const title = typeof text.title === 'function' ? text.title(projectName) : text.title;
  const heardFromDetail =
    stepId === 'heardFrom' ? copy.fields.heardFrom.options.find((option) => option.id === answers.heardFrom && option.detail) : null;
  const isLast = stepId === 'consents';
  const answered = Boolean(answers[stepId]);
  const canSkip = OPTIONAL.has(stepId) && !answered;
  const showNext = !(AUTO_ADVANCE.has(stepId) && !answered);
  const hint = stepId === 'typologies' ? `${text.hint} ${lead.typologiesNote ?? ''}`.trim() : text.hint;

  return shell(
    <form className="interest-stage" onSubmit={onSubmit} noValidate>
      <div className="interest-panel" ref={panelRef} key={stepId}>
        <div className="interest-question">
          <p className="interest-eyebrow">{text.label}</p>
          <h2 className="interest-title" id="interest-title" tabIndex={-1} data-autofocus={KIND[stepId] === 'text' ? undefined : ''}>
            {title}
          </h2>
          <p className="interest-hint" id="interest-hint">
            {hint}
          </p>
        </div>

        <div className="interest-body">
          {stepId === 'typologies' ? (
            <div
              className="interest-rows"
              role="group"
              aria-labelledby="interest-title"
              aria-describedby="interest-hint"
              onPointerLeave={() => setPreview(null)}>
              {lead.typologies.map((option, index) => (
                <Row
                  key={option.id}
                  index={index}
                  role="checkbox"
                  label={option.label}
                  meta={option.meta}
                  selected={answers.typologies.includes(option.id)}
                  onSelect={() => toggleTypology(option)}
                  onPreview={() => setPreview(option.media)}
                />
              ))}
              {errors.typologies ? (
                <p className="interest-field-error" role="alert">
                  {errors.typologies}
                </p>
              ) : null}
            </div>
          ) : null}

          {stepId === 'purpose' || stepId === 'heardFrom' ? (
            <div className={`interest-rows ${stepId === 'heardFrom' ? 'interest-rows-pair' : ''}`} role="radiogroup" aria-labelledby="interest-title">
              {copy.fields[stepId].options.map((option, index) => (
                <Row
                  key={option.id}
                  index={index}
                  role="radio"
                  label={option.label}
                  selected={answers[stepId] === option.id}
                  onSelect={() => choose(stepId, option.id)}
                />
              ))}
            </div>
          ) : null}

          {stepId === 'heardFrom' && heardFromDetail ? (
            <div className="interest-detail" key={heardFromDetail.id}>
              <div className="interest-field interest-field-minor">
                <label htmlFor="interest-heard-from-detail">
                  {heardFromDetail.detail.label} <span>· {copy.fields.heardFrom.optional}</span>
                </label>
                <input
                  id="interest-heard-from-detail"
                  name="heardFromDetail"
                  type="text"
                  maxLength={HEARD_FROM_DETAIL_MAX}
                  autoComplete="off"
                  autoCapitalize="sentences"
                  enterKeyHint="next"
                  placeholder={heardFromDetail.detail.placeholder}
                  value={answers.heardFromDetails[heardFromDetail.id] ?? ''}
                  onChange={(event) => setHeardFromDetail(heardFromDetail.id, event.target.value)}
                  onFocus={(event) => event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' })}
                />
              </div>
            </div>
          ) : null}

          {stepId === 'name' ? (
            <div className={`interest-field ${errors.name ? 'is-invalid' : ''}`}>
              <label htmlFor="interest-name">{copy.fields.name.label}</label>
              <input
                id="interest-name"
                name="name"
                type="text"
                autoComplete={copy.fields.name.autoComplete}
                autoCapitalize="words"
                enterKeyHint="next"
                maxLength={MAX.name}
                value={answers.name}
                onChange={(e) => setAnswer('name', e.target.value)}
                data-autofocus
                {...fieldProps('name')}
              />
              {fieldError('name')}
            </div>
          ) : null}

          {stepId === 'contact' ? (
            <>
              <div className={`interest-field ${errors.email ? 'is-invalid' : ''}`}>
                <label htmlFor="interest-email">{copy.fields.email.label}</label>
                <input
                  id="interest-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  autoCapitalize="none"
                  enterKeyHint="next"
                  maxLength={MAX.email}
                  placeholder={copy.fields.email.placeholder}
                  value={answers.email}
                  onChange={(e) => setAnswer('email', e.target.value)}
                  data-autofocus
                  {...fieldProps('email')}
                />
                {fieldError('email')}
              </div>
              <div className={`interest-field interest-field-minor ${errors.phone ? 'is-invalid' : ''}`}>
                <label htmlFor="interest-phone">
                  {copy.fields.phone.label} <span>· {copy.fields.phone.hint}</span>
                </label>
                <input
                  id="interest-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  enterKeyHint="next"
                  maxLength={MAX.phone}
                  placeholder={copy.fields.phone.placeholder}
                  value={answers.phone}
                  onChange={(e) => setAnswer('phone', e.target.value)}
                  {...fieldProps('phone')}
                />
                {fieldError('phone')}
              </div>
            </>
          ) : null}

          {stepId === 'consents' ? (
            <>
              <div className="interest-rows" role="group" aria-labelledby="interest-title" aria-describedby="interest-hint">
                <Row
                  index={0}
                  role="checkbox"
                  markFirst
                  autoFocus
                  label={flow.consents.project.title(projectName)}
                  text={flow.consents.project.text}
                  selected={answers.projectConsent}
                  onSelect={() => setAnswer('projectConsent', !answers.projectConsent)}
                />
                <Row
                  index={1}
                  role="checkbox"
                  markFirst
                  label={flow.consents.raices.title}
                  text={flow.consents.raices.text}
                  selected={answers.raicesConsent}
                  onSelect={() => setAnswer('raicesConsent', !answers.raicesConsent)}
                />
              </div>
              <p className="interest-privacy">
                {copy.privacy.prefix}{' '}
                <Link href={copy.privacy.href} target="_blank" rel="noopener" lang={copy.privacy.lang}>
                  {copy.privacy.link}
                </Link>
                .
              </p>
              <div className="hp-field" aria-hidden="true">
                <label htmlFor="interest-website">{copy.fields.honeypot.label}</label>
                <input
                  id="interest-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>
              {status === 'error' ? (
                <div className="interest-alert" role="alert">
                  <p>{errorMessage}</p>
                  <WhatsAppLink source="lead-error" className="interest-link" showIcon={false} message={copy.whatsapp.thanksMessage(projectName)}>
                    {copy.whatsapp.alternative}
                  </WhatsAppLink>
                </div>
              ) : null}
            </>
          ) : null}
        </div>
      </div>

      <footer className="interest-foot">
        {showNext ? (
          <button type="submit" className="button button-fill button-large button-arrow interest-next" disabled={sending} aria-busy={sending}>
            {isLast ? (sending ? copy.sending : copy.submit) : flow.next}
            {isLast ? null : (
              <span className="button-arrow-icon" aria-hidden="true">
                →
              </span>
            )}
          </button>
        ) : null}
        {showNext && !isLast ? (
          <span className="interest-enter" aria-hidden="true">
            {flow.enterHint} ↵
          </span>
        ) : null}
        {canSkip ? (
          <button
            type="button"
            className="interest-skip"
            onClick={() => {
              clearTimeout(advanceTimer.current);
              complete(stepId);
              go(step + 1, 1);
            }}>
            {flow.skip}
          </button>
        ) : null}
      </footer>
    </form>,
  );
}
