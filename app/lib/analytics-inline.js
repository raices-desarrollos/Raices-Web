/**
 * Script de `<head>`. Corre antes de hidratar para que `/ceibo/precios` y `/ceibo/brochure`
 * puedan emitir su evento (si ya hay consentimiento) y redirigir. No usa `Function#toString`:
 * el bundler no debe reescribir este texto. Las listas salen de `analytics-policy.js`.
 */
import { analyticsConfig, ALLOW, PROJECT_MAP, TYPOLOGY_MAP, STEP_MAP, STEP_NUMBER } from './analytics-policy.js';

const INLINE_CONFIG = {
  measurementId: analyticsConfig.measurementId,
  consentKey: analyticsConfig.consentKey,
  productionHosts: analyticsConfig.productionHosts,
  allowNonProduction: analyticsConfig.allowNonProduction,
  debug: analyticsConfig.debug,
  basePath: analyticsConfig.basePath,
  allow: ALLOW,
  projectMap: PROJECT_MAP,
  typologyMap: TYPOLOGY_MAP,
  stepMap: STEP_MAP,
  stepNumber: STEP_NUMBER,
  utmKeys: ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'],
};

export function analyticsBootstrapScript(overrides = {}) {
  const config = JSON.stringify({ ...INLINE_CONFIG, ...overrides }).replace(/</g, '\\u003c');
  return `!(function(config){
    var loaded = false;
    try {
      var existing = localStorage.getItem(config.consentKey);
      if (existing === 'granted' || existing === 'denied') document.documentElement.setAttribute('data-analytics-consent', existing);
    } catch (e) {}
    // ?ga_debug=1 solo habilita DebugView en esta pestaña. Se saca de la URL antes de
    // cargar gtag: si no, el primer collect usa location.href y manda ga_debug dentro de dl.
    try {
      var debugParams = new URLSearchParams(location.search);
      if (debugParams.get('ga_debug') === '1') {
        sessionStorage.setItem('raices-ga-debug', '1');
        debugParams.delete('ga_debug');
        var debugSearch = debugParams.toString();
        history.replaceState(history.state, '', location.pathname + (debugSearch ? '?' + debugSearch : '') + (location.hash || ''));
      }
    } catch (e) {}
    function looksPersonal(value) {
      var text = String(value || '');
      if (/[^\\s@]+@[^\\s@]+\\.[^\\s@]+/.test(text)) return true;
      var digits = text.replace(/\\D/g, '');
      return digits.length >= 8 && /\\+?\\d[\\d\\s().-]{6,}\\d/.test(text);
    }
    function pick(list, value) {
      var text = String(value || '').replace(/^\\s+|\\s+$/g, '');
      return list.indexOf(text) >= 0 ? text : '';
    }
    function mapProject(value) {
      var key = String(value || '').replace(/^\\s+|\\s+$/g, '').toLowerCase().replace(/\\s+/g, '_');
      return config.projectMap[key] || config.projectMap[key.replace(/_/g, '-')] || '';
    }
    function cleanText(value, max) {
      var text = String(value || '').replace(/[\\u0000-\\u001f\\u007f]/g, '').replace(/^\\s+|\\s+$/g, '');
      if (text.length > max) text = text.slice(0, max);
      if (!text || looksPersonal(text)) return '';
      return text;
    }
    function normalizePath(pathname) {
      var path = String(pathname || '/').split('?')[0].split('#')[0].replace(/\\/index\\.html$/, '').replace(/\\/+$/, '');
      var base = config.basePath || '';
      if (base && (path === base || path.indexOf(base + '/') === 0)) path = path.slice(base.length);
      return path || '/';
    }
    function isRedirect(pathname) {
      return /^\\/[^/]+\\/(precios|brochure|interes)$/.test(normalizePath(pathname));
    }
    function pageContext(pathname) {
      var path = normalizePath(pathname);
      var language = path === '/en' || path.indexOf('/en/') === 0 ? 'en' : 'es';
      var pageType = 'other';
      var project = 'institutional';
      var parts = path.split('/');
      if (path === '/' || path === '/en') pageType = 'home';
      else if (path === '/proyectos' || path === '/en/projects') pageType = 'projects';
      else if (/^\\/proyectos\\/[^/]+$/.test(path) || /^\\/en\\/projects\\/[^/]+$/.test(path)) {
        pageType = 'project';
        project = mapProject(parts[parts.length - 1]) || 'institutional';
      } else if (path === '/nosotros' || path === '/en/about') pageType = 'about';
      else if (path === '/contacto' || path === '/en/contact') pageType = 'contact';
      else if (path === '/unidades' || path === '/en/units') pageType = 'units';
      else if (path === '/formas-de-pago' || path === '/en/payment-plan') pageType = 'payment';
      else if (path === '/como-comprar' || path === '/en/how-to-buy') pageType = 'how_to_buy';
      else if (path === '/expensas' || path === '/en/building-expenses') pageType = 'expenses';
      else if (path === '/mercado-saavedra' || path === '/en/saavedra') pageType = 'market';
      else if (path === '/preguntas-frecuentes' || path === '/en/faq') pageType = 'faq';
      else if (path === '/privacidad' || path === '/en/privacy') pageType = 'privacy';
      else if (/^\\/[^/]+\\/registro$/.test(path) || /^\\/en\\/[^/]+\\/register$/.test(path)) {
        pageType = 'interest';
        project = mapProject(language === 'en' ? parts[2] : parts[1]) || 'ceibo_vidal';
      } else if (/^\\/[^/]+\\/brochure$/.test(path)) {
        pageType = 'brochure';
        project = mapProject(parts[1]) || 'ceibo_vidal';
      } else if (/^\\/[^/]+\\/precios$/.test(path)) {
        pageType = 'prices';
        project = mapProject(parts[1]) || 'ceibo_vidal';
      } else if (/^\\/[^/]+\\/interes$/.test(path)) {
        pageType = 'interest';
        project = mapProject(parts[1]) || 'ceibo_vidal';
      }
      return { language: language, page_type: pageType, project: project, page_path: path };
    }
    function sanitizeUtm(value) {
      var text = cleanText(value, 80);
      if (!text || !/^[a-zA-Z0-9._~+-]{1,80}$/.test(text)) return '';
      return text;
    }
    function publicLocation(href) {
      try {
        var url = new URL(href);
        if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
        var keep = new URLSearchParams();
        for (var i = 0; i < config.utmKeys.length; i++) {
          var key = config.utmKeys[i];
          var value = sanitizeUtm(url.searchParams.get(key));
          if (value) keep.set(key, value);
        }
        var query = keep.toString();
        return url.origin + url.pathname + (query ? '?' + query : '');
      } catch (e) {
        return '';
      }
    }
    function publicReferrer(referrer) {
      if (!referrer) return '';
      try {
        var url = new URL(referrer);
        if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
        if (looksPersonal(url.pathname)) return url.origin;
        return url.origin + url.pathname;
      } catch (e) {
        return '';
      }
    }
    function hostAllowed() {
      if (!config.measurementId) return false;
      var host = location.hostname;
      if (config.productionHosts.indexOf(host) >= 0) return true;
      return !!config.allowNonProduction;
    }
    function readConsent() {
      try {
        var value = localStorage.getItem(config.consentKey);
        return value === 'granted' || value === 'denied' ? value : '';
      } catch (e) {
        return '';
      }
    }
    function writeConsent(value) {
      try { localStorage.setItem(config.consentKey, value); } catch (e) {}
    }
    function buildSafeEvent(name, params) {
      if (config.allow.event.indexOf(name) < 0) return null;
      var source = params || {};
      var out = {};
      var project = mapProject(source.project);
      if (project) out.project = project;
      var formType = pick(config.allow.form_type, source.form_type);
      if (formType) out.form_type = formType;
      var stepKey = String(source.step_name || source.step || '').replace(/^\\s+|\\s+$/g, '').toLowerCase();
      var stepName = config.stepMap[stepKey] || '';
      if (stepName && config.allow.step_name.indexOf(stepName) >= 0) {
        out.step_name = stepName;
        out.step_number = config.stepNumber[stepName];
      }
      var typology = config.typologyMap[String(source.typology || '').replace(/^\\s+|\\s+$/g, '').toLowerCase()] || '';
      if (typology && config.allow.typology.indexOf(typology) >= 0) out.typology = typology;
      var cta = pick(config.allow.cta_location, source.cta_location || source.source);
      if (cta) out.cta_location = cta;
      var language = pick(config.allow.language, source.language);
      if (language) out.language = language;
      var pageType = pick(config.allow.page_type, source.page_type);
      if (pageType) out.page_type = pageType;
      if (String(name).slice(-6) === '_error') {
        var reason = pick(config.allow.reason, source.reason);
        if (reason) out.reason = reason;
      }
      var pagePath = cleanText(source.page_path, 180);
      if (pagePath.charAt(0) === '/' && pagePath.indexOf('?') < 0 && pagePath.indexOf('#') < 0) out.page_path = pagePath;
      var pageLocation = cleanText(source.page_location, 300);
      if (pageLocation.indexOf('https://') === 0 || pageLocation.indexOf('http://') === 0) out.page_location = pageLocation;
      var pageTitle = cleanText(source.page_title, 120);
      if (pageTitle) out.page_title = pageTitle;
      var pageReferrer = cleanText(source.page_referrer, 300);
      if (pageReferrer.indexOf('https://') === 0 || pageReferrer.indexOf('http://') === 0) out.page_referrer = pageReferrer;
      return { name: name, params: out };
    }
    function enrich(name, params) {
      var ctx = pageContext(location.pathname);
      var next = {};
      var key;
      for (key in (params || {})) if (Object.prototype.hasOwnProperty.call(params, key)) next[key] = params[key];
      if (!next.language) next.language = ctx.language;
      if (!next.page_type) next.page_type = ctx.page_type;
      if (!next.project) next.project = ctx.project;
      // En todos los eventos: gtag usa page_location como dl. Sin esto, un hit que no es
      // page_view (precios, carpeta, lead) manda la query cruda, incluido mensaje o un email.
      var safeLocation = publicLocation(location.href);
      if (safeLocation && !next.page_location) next.page_location = safeLocation;
      if (name === 'page_view') {
        if (safeLocation) next.page_location = safeLocation;
        next.page_path = ctx.page_path;
        if (document.title) next.page_title = document.title;
        if (document.referrer) next.page_referrer = publicReferrer(document.referrer);
      }
      return next;
    }
    function gtag(){ window.dataLayer.push(arguments); }
    function debugEnabled() {
      try { return sessionStorage.getItem('raices-ga-debug') === '1'; } catch (e) { return false; }
    }
    function load() {
      if (loaded || !hostAllowed() || readConsent() !== 'granted') return;
      loaded = true;
      window.dataLayer = window.dataLayer || [];
      window.gtag = window.gtag || gtag;
      window.gtag('consent', 'default', {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'granted',
        functionality_storage: 'denied',
        personalization_storage: 'denied',
        security_storage: 'granted',
        wait_for_update: 0
      });
      window.gtag('set', 'ads_data_redaction', true);
      window.gtag('set', 'url_passthrough', false);
      window.gtag('js', new Date());
      var debug = debugEnabled();
      var options = {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        cookie_flags: location.protocol === 'https:' ? 'SameSite=Lax;Secure' : 'SameSite=Lax'
      };
      // El config no alcanza: con send_page_view:false, gtag no copia debug_mode a los
      // eventos manuales y DebugView no recibe _dbg. También se agrega en cada evento.
      if (debug) {
        options.debug_mode = true;
        window.gtag('set', { debug_mode: true });
      }
      window.gtag('config', config.measurementId, options);
      var script = document.createElement('script');
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(config.measurementId);
      document.head.appendChild(script);
    }
    function deleteGaCookies() {
      var host = location.hostname;
      var parts = host.split('.');
      var domains = ['', host];
      if (parts.length > 1) domains.push('.' + parts.slice(-2).join('.'));
      document.cookie.split(';').forEach(function (cookie) {
        var name = cookie.split('=')[0].replace(/^\\s+|\\s+$/g, '');
        if (name !== '_ga' && name.indexOf('_ga_') !== 0 && name !== '_gid') return;
        domains.forEach(function (domain) {
          document.cookie = name + '=; Max-Age=0; path=/' + (domain ? '; domain=' + domain : '');
        });
      });
    }
    function track(name, params, transport) {
      var callback = transport && typeof transport.eventCallback === 'function' ? transport.eventCallback : null;
      var timeout = transport && transport.eventTimeout ? transport.eventTimeout : 200;
      var finished = false;
      function done() {
        if (finished) return;
        finished = true;
        if (callback) { try { callback(); } catch (e) {} }
      }
      if (name === 'page_view' && isRedirect(location.pathname)) { done(); return; }
      var safe = buildSafeEvent(name, enrich(name, params));
      var allowed = !!(safe && readConsent() === 'granted' && hostAllowed());
      if (window.__RAICES_ANALYTICS_INSPECT && safe) {
        window.__raicesAnalyticsLog = window.__raicesAnalyticsLog || [];
        window.__raicesAnalyticsLog.push({ name: safe.name, params: safe.params, sent: allowed });
      }
      if (config.debug && safe) { try { console.debug('[analytics]', safe.name, safe.params, allowed ? 'sent' : 'blocked'); } catch (e) {} }
      if (!allowed) { done(); return; }
      load();
      var payload = {};
      var key;
      for (key in safe.params) if (Object.prototype.hasOwnProperty.call(safe.params, key)) payload[key] = safe.params[key];
      payload.transport_type = 'beacon';
      // Fuera del filtro de parámetros: no es un dato del negocio y un visitante normal no lo lleva.
      if (debugEnabled()) payload.debug_mode = true;
      if (callback) {
        payload.event_callback = done;
        payload.event_timeout = timeout;
        window.setTimeout(done, timeout + 80);
      }
      window.gtag('event', safe.name, payload);
    }
    window.__raicesReadConsent = readConsent;
    window.__raicesLoadAnalytics = load;
    window.__raicesGrantAnalytics = function () { writeConsent('granted'); load(); };
    window.__raicesRevokeAnalytics = function () {
      var had = loaded;
      writeConsent('denied');
      if (had && window.gtag) {
        window.gtag('consent', 'update', {
          analytics_storage: 'denied',
          ad_storage: 'denied',
          ad_user_data: 'denied',
          ad_personalization: 'denied'
        });
      }
      deleteGaCookies();
    };
    window.__raicesTrack = track;
    window.__raicesPageContext = pageContext;
    load();
  })(${config});`;
}
