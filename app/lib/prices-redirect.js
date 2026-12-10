/**
 * Redirección de enlaces comerciales cortos. El destino está fijo en el build; de la visita
 * solo se copian los parámetros `utm_*` y el hash. No es una redirección abierta.
 */

/** @param {string} destination @param {string} search @param {string} [hash] @param {string} [base] */
export function withIncomingUtms(destination, search, hash, base) {
  const url = new URL(destination, base);
  new URLSearchParams(search).forEach((value, key) => {
    if (/^utm_/i.test(key)) url.searchParams.set(key, value);
  });
  if (hash) url.hash = hash;
  return url.toString();
}

/**
 * Script de `<head>`: corre antes del primer pintado (export estático, sin redirect de servidor).
 * Marca `entry.flag` para que el componente de respaldo no emita el evento otra vez.
 * Si ya hay consentimiento, espera como máximo ~280 ms a que el beacon salga y navega igual.
 * Sin consentimiento, navega enseguida y no mide: no se bloquea al visitante.
 *
 * `dedupeKey` (solo brochure): si el clic de esta misma visita ya midió la apertura,
 * la pestaña nueva redirige sin emitir el evento otra vez.
 *
 * @param {{ path: string, destination: string, project: string, event: string, flag: string, dedupeKey?: string, dedupeMs?: number }[]} entries
 */
export function commercialRedirectHeadScript(entries) {
  const map = {};
  for (const entry of entries) {
    map[entry.path] = {
      destination: entry.destination,
      project: entry.project,
      event: entry.event,
      flag: entry.flag,
      ...(entry.dedupeKey ? { dedupeKey: entry.dedupeKey, dedupeMs: entry.dedupeMs || 5000 } : {}),
    };
  }
  return `(function(){try{var map=${JSON.stringify(map)};var path=location.pathname.replace(/index\\.html$/,'').replace(/\\/+$/,'')||'/';var entry=map[path];if(!entry)return;var url=new URL(entry.destination,location.origin);new URLSearchParams(location.search).forEach(function(v,k){if(/^utm_/i.test(k))url.searchParams.set(k,v)});if(location.hash)url.hash=location.hash;window[entry.flag]=1;var called=false;function go(){if(called)return;called=true;location.replace(url.toString());}var skip=false;if(entry.dedupeKey){try{var at=Number(localStorage.getItem(entry.dedupeKey))||0;if(at&&Date.now()-at<(entry.dedupeMs||5000)){skip=true;localStorage.removeItem(entry.dedupeKey);}}catch(e){}}try{if(!skip&&typeof window.__raicesTrack==='function')window.__raicesTrack(entry.event,{project:entry.project},{eventCallback:go,eventTimeout:200});else go();}catch(e){go();}setTimeout(go,320);}catch(e){}})();`;
}
