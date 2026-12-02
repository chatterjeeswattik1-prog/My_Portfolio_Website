// ---------------------------------------------------------------
// Language: English or German.
// The language is chosen once when the page loads (from ?lang=de|en,
// then the saved choice, then English), and every content file picks
// its strings with L(en, de). Switching saves the choice and reloads,
// so the catalog, the 3D tour and its textures are all rebuilt in the
// new language. Share a German link with ?lang=de.
// ---------------------------------------------------------------
export type Lang = 'en' | 'de';

function detect(): Lang {
  try {
    const q = new URLSearchParams(window.location.search).get('lang');
    if (q === 'en' || q === 'de') { localStorage.setItem('lang', q); return q; }
    const saved = localStorage.getItem('lang');
    if (saved === 'en' || saved === 'de') return saved;
  } catch { /* storage blocked */ }
  return 'en';
}

export const LANG: Lang = typeof window === 'undefined' ? 'en' : detect();
export const isDE = LANG === 'de';

/** Pick the string (or object) for the current language. */
export function L<T>(en: T, de: T): T { return isDE ? de : en; }

export function setLang(lang: Lang) {
  if (lang === LANG) return;
  try { localStorage.setItem('lang', lang); } catch { /* ignore */ }
  const url = new URL(window.location.href);
  url.searchParams.delete('lang');
  window.history.replaceState(null, '', url.toString());
  window.location.reload();
}

if (typeof document !== 'undefined') document.documentElement.lang = LANG;
