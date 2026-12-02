import type { Title } from '../data/catalog';
import Diagram from './Diagram';
import { T } from './Links';

/**
 * Card artwork: a muted dark surface with a faint tint, a status chip,
 * and (for projects) the live architecture diagram. Deliberately quiet.
 */
export default function Art({ t, showTitle = true, diagram = true }: { t: Title; showTitle?: boolean; diagram?: boolean }) {
  const h = t.hue;
  const bg = `radial-gradient(90% 80% at 85% 10%, hsl(${h} 45% 22% / .9) 0%, transparent 65%),
    linear-gradient(165deg, hsl(${h} 22% 13%) 0%, hsl(${h} 18% 7%) 100%)`;
  return (
    <>
      <div className="art-bg" style={{ background: bg }} />
      <div className="art-grid" />
      {diagram && t.diagram && <div className="art-diagram" aria-hidden><Diagram kind={t.diagram} compact /></div>}
      {showTitle && t.points && t.points.length > 0 && (
        <ul className="art-points" aria-hidden>{t.points.map(p => <li key={p}><T>{p}</T></li>)}</ul>
      )}
      {showTitle && (
        <>
          {t.kicker && <div className="art-kicker"><T>{t.kicker}</T></div>}
          {t.flag && <div className={`art-flag${t.flag.mint ? ' mint' : ''}`}>{t.flag.text}</div>}
          <div className="art-title">
            <T>{t.title}</T>
            {t.kind === 'experience' && t.tags.length > 0 && <span className="art-sub">{t.tags.join(' · ')}</span>}
          </div>
        </>
      )}
      {t.progress && <div className={`art-progress ${t.progress}`}><i style={t.progress === 'done' ? { width: '100%' } : undefined} /></div>}
    </>
  );
}
