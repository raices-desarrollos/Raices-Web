/**
 * Redirección de /{alias}/precios. El destino está fijo en el build; de la visita solo se
 * copian los parámetros `utm_*` y el hash. No es una redirección abierta.
 */

/** @param {string} destination @param {string} search @param {string} hash */
export function withIncomingUtms(destination, search, hash) {
  const url = new URL(destination);
  new URLSearchParams(search).forEach((value, key) => {
    if (/^utm_/i.test(key)) url.searchParams.set(key, value);
  });
  if (hash) url.hash = hash;
  return url.toString();
}

/**
 * Script de `<head>`: corre antes del primer pintado (el sitio es un export estático, sin
 * redirect de servidor). Marca `window.__ceiboPricesRedirected` para que el componente de
 * respaldo no emita `prices_opened` dos veces.
 *
 * @param {{ path: string, destination: string, project: string }[]} entries
 */
export function pricesRedirectHeadScript(entries) {
  const map = {};
  for (const entry of entries) {
    map[entry.path] = { destination: entry.destination, project: entry.project };
  }
  const debug =
    process.env.NODE_ENV !== 'production'
      ? `console.debug('[analytics]','prices_opened',{project:entry.project});`
      : '';
  return `(function(){try{var map=${JSON.stringify(map)};var path=location.pathname.replace(/index\\.html$/,'').replace(/\\/+$/,'')||'/';var entry=map[path];if(!entry)return;var url=new URL(entry.destination);new URLSearchParams(location.search).forEach(function(v,k){if(/^utm_/i.test(k))url.searchParams.set(k,v)});if(location.hash)url.hash=location.hash;window.__ceiboPricesRedirected=1;try{if(typeof window.__raicesTrack==='function')window.__raicesTrack('prices_opened',{project:entry.project});${debug}}catch(e){}location.replace(url.toString());}catch(e){}})();`;
}
