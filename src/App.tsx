import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { profileById, type ProfileId } from './data/catalog';
import Intro from './pages/Intro';
import Profiles from './pages/Profiles';
import Browse from './pages/Browse';
import DevChecklist from './components/DevChecklist';
import { blip } from './lib/sound';
import { L } from './i18n';

// Three.js + physics are only downloaded when someone opens the 3D tour.
const Drive = lazy(() => import('./pages/Drive'));
const Cv = lazy(() => import('./pages/Cv'));

/**
 * Routes (hash-based, so any static host works):
 *   #/                               intro (once per session), then "Who's viewing?"
 *   #/browse/<profile>[/<title-id>]  the portfolio for that profile, optionally with details open
 *   #/drive[/@<title-id>]            the 3D tour
 *   #/open/<title-id>                older links: opens with the last-used profile
 */
type Route =
  | { view: 'profiles' }
  | { view: 'browse'; profile: ProfileId; open?: string }
  | { view: 'drive'; open?: string }
  | { view: 'cv' };

const lastProfile = (): ProfileId => {
  try { const p = profileById(localStorage.getItem('profile')); return p && p.id !== 'explorer' ? p.id : 'recruiter'; } catch { return 'recruiter'; }
};

function parse(): Route {
  const [, view, a, b] = decodeURIComponent(window.location.hash).split('/');
  if (view === 'browse' && profileById(a)) return { view: 'browse', profile: a as ProfileId, open: b };
  if (view === 'open') return { view: 'browse', profile: lastProfile(), open: a };
  if (view === 'cv') return { view: 'cv' };
  if (view === 'drive') return { view: 'drive', open: a?.startsWith('@') ? a.slice(1) : undefined };
  return { view: 'profiles' };
}

function href(r: Route) {
  if (r.view === 'browse') return `#/browse/${r.profile}${r.open ? `/${r.open}` : ''}`;
  if (r.view === 'drive') return `#/drive${r.open ? `/@${r.open}` : ''}`;
  if (r.view === 'cv') return '#/cv';
  return '#/';
}

const seenIntro = () => { try { return sessionStorage.getItem('intro') === '1'; } catch { return false; } };

export default function App() {
  const [route, setRoute] = useState<Route>(parse);
  const [intro, setIntro] = useState(() => route.view === 'profiles' && !seenIntro());

  useEffect(() => {
    const onHash = () => setRoute(parse());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  /** push = new history entry (the back button returns); otherwise replace (opening details). */
  const go = useCallback((r: Route, push = true) => {
    const h = href(r);
    if (window.location.hash !== h) {
      if (push) window.history.pushState(null, '', h); else window.history.replaceState(null, '', h);
    }
    setRoute(r);
  }, []);

  const pick = useCallback((id?: ProfileId) => {
    window.scrollTo({ top: 0 });
    if (!id) { go({ view: 'profiles' }); return; }
    blip(440, 0.12, 0.08);
    try { localStorage.setItem('profile', id); } catch { /* ignore */ }
    go(id === 'explorer' ? { view: 'drive' } : { view: 'browse', profile: id });
  }, [go]);

  const endIntro = useCallback(() => {
    try { sessionStorage.setItem('intro', '1'); } catch { /* ignore */ }
    setIntro(false);
  }, []);

  useEffect(() => {
    const names: Record<Route['view'], string> = { profiles: L('Who’s viewing?', 'Wer schaut zu?'), browse: L('DevOps & Cloud Engineer', 'DevOps- & Cloud-Engineer'), drive: L('On-call tour', 'Bereitschafts-Tour'), cv: L('CV', 'Lebenslauf') };
    document.title = `Swattik Chatterjee · ${names[route.view]}`;
  }, [route.view]);

  return (
    <>
      {intro && <Intro onDone={endIntro} />}
      {!intro && route.view === 'profiles' && <Profiles onPick={pick} />}
      {route.view === 'browse' && (
        <Browse
          key={route.profile}
          profileId={route.profile}
          onSwitchProfile={pick}
          openId={route.open}
          onOpenChange={id => go({ ...route, open: id }, false)}
          onDrive={() => { window.scrollTo({ top: 0 }); go({ view: 'drive' }); }}
        />
      )}
      {route.view === 'cv' && <Suspense fallback={null}><Cv /></Suspense>}
      {route.view === 'drive' && (
        <Suspense fallback={<div className="drive-loader"><div className="bar"><i /></div></div>}>
          <Drive
            openId={route.open}
            onOpenChange={id => go({ view: 'drive', open: id }, false)}
            onExit={() => go({ view: 'browse', profile: lastProfile() })}
          />
        </Suspense>
      )}
      {import.meta.env.DEV && <DevChecklist />}
    </>
  );
}
