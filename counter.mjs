// Anonymous aggregate of actual game starts and selected language/character. No user identifiers.
import {cast} from "./core.mjs";
const characterIds = new Set(cast.map(a=>a.id));
// Opt in only after the server is deployed and tested.
export const counterLabels = Object.freeze({
  cs: 'Zahájené hry', en: 'Games started', de: 'Gestartete Spiele', es: 'Partidas iniciadas'
});

export function createPlayCounter({
  endpoint = '',
  origin = globalThis.location?.origin ?? '',
  allowedOrigins = ['https://benaa.github.io'],
  fetchImpl = globalThis.fetch,
  onCount = () => {},
  timeoutMs = 4500
} = {}) {
  const valid = (() => {
    try {
      return !!endpoint && allowedOrigins.includes(origin) &&
        new URL(endpoint, origin).protocol === 'https:' &&
        typeof fetchImpl === 'function';
    } catch { return false; }
  })();
  const url = valid ? new URL(endpoint, origin).href : '';
  let lastCount = null, pending = null;
  const publish = n => {
    if (!Number.isSafeInteger(n) || n < 0) return null;
    // Ignore stale GET responses if a POST has already returned a larger count.
    if (lastCount === null || n >= lastCount) {
      lastCount = n;
      onCount(n);
    }
    return lastCount;
  };
  async function request(method, selection) {
    if (!valid) return null;
    // The form contains exactly the two approved categories, no extra attributes.
    if (method === 'POST' && (!selection || !Object.hasOwn(counterLabels, selection.language) ||
        !characterIds.has(selection.character))) return null;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetchImpl(url, {
        method, signal: controller.signal, credentials: 'omit',
        cache: 'no-store', referrerPolicy: 'no-referrer', redirect: 'error',
        headers: { Accept: 'application/json' },
        ...(method==='POST'?{body:new URLSearchParams({language:selection.language,character:selection.character})}:{})
      });
      if (!response.ok) return null;
      const data = await response.json();
      return publish(data.started);
    } catch { return null; }
    finally { clearTimeout(timer); }
  }
  return {
    enabled: valid,
    get count() { return lastCount; },
    refresh() { return request('GET'); },
    // Call once from the actual new-game start handler (not from film, load, or localization).
    // If duplicate calls happen while the previous write is in flight, coalesce them.
    // Never automatically retry a POST: the server may have committed before a connection failed.
    recordStart(selection) {
      if (!pending) pending = request('POST', selection).finally(() => { pending = null; });
      return pending;
    }
  };
}
