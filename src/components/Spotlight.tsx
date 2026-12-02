import { useCallback, useEffect, useRef, useState } from 'react';
import type { Title } from '../data/catalog';
import Art from './Art';
import { T } from './Links';
import { IconInfo } from './Icons';

const AUTO_MS = 6000;

/**
 * Cover-flow stage: the active title is big in the middle, its neighbours
 * sit angled at the sides. It advances on its own, pauses on hover, and can
 * be driven with arrows, dots, swipe or the keyboard. Every title appears once.
 */
export default function Spotlight({ items, onOpen, label }: { items: Title[]; onOpen: (t: Title) => void; label: string }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const [cycle, setCycle] = useState(0); // restarts the progress bar
  const drag = useRef<{ x: number; moved: number } | null>(null);
  const n = items.length;

  const go = useCallback((i: number) => { setActive(((i % n) + n) % n); setCycle(c => c + 1); }, [n]);

  // only rotate while on screen, so the two spotlights don't spin out of view
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { setInView(e.isIntersecting); if (e.isIntersecting) setCycle(c => c + 1); }, { threshold: 0.5 });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (paused || !inView || reduce || n < 2) return;
    const id = window.setTimeout(() => go(active + 1), AUTO_MS);
    return () => clearTimeout(id);
  }, [active, paused, inView, go, n, cycle]);

  const offset = (i: number) => {
    let d = i - active;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  const t = items[active];
  return (
    <div
      ref={root}
      className="spot"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => { setPaused(false); setCycle(c => c + 1); }}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      onKeyDown={e => { if (e.key === 'ArrowRight') go(active + 1); if (e.key === 'ArrowLeft') go(active - 1); }}
    >
      <div
        className="spot-stage"
        onPointerDown={e => { drag.current = { x: e.clientX, moved: 0 }; }}
        onPointerMove={e => { if (drag.current) drag.current.moved = e.clientX - drag.current.x; }}
        onPointerUp={() => {
          const m = drag.current?.moved ?? 0;
          if (Math.abs(m) > 50) go(active + (m < 0 ? 1 : -1));
          window.setTimeout(() => { drag.current = null; });
        }}
      >
        {items.map((it, i) => {
          const d = offset(i), a = Math.abs(d);
          return (
            <button
              key={it.id}
              className={`spot-slide glow${d === 0 ? ' on' : ''}`}
              style={{
                transform: `translateX(calc(-50% + ${d} * var(--spot-step))) scale(${1 - Math.min(a, 2) * 0.16}) rotateY(${-Math.sign(d) * Math.min(a, 1) * 22}deg)`,
                opacity: a > 2 ? 0 : 1,
                zIndex: 10 - a,
                filter: d === 0 ? undefined : `brightness(${a > 1 ? 0.35 : 0.55})`,
                pointerEvents: a > 1 ? 'none' : undefined,
              }}
              aria-label={d === 0 ? `${it.title}: open details` : `Show ${it.title}`}
              tabIndex={a > 1 ? -1 : 0}
              onClick={() => {
                if (drag.current && Math.abs(drag.current.moved) > 8) return;
                if (d === 0) onOpen(it); else go(i);
              }}
            >
              <Art t={it} />
            </button>
          );
        })}
        <button className="spot-arrow l" aria-label="Previous" onClick={() => go(active - 1)}>‹</button>
        <button className="spot-arrow r" aria-label="Next" onClick={() => go(active + 1)}>›</button>
      </div>

      <div className="spot-info" key={t.id} aria-live="polite">
        <div className="spot-text">
          <div className="spot-kicker"><T>{t.kicker}</T>{t.flag && <span className="box">{t.flag.text}</span>}</div>
          <p><T>{t.blurb}</T></p>
          <div className="info-tags">{t.tags.map(x => <span key={x}>{x}</span>)}</div>
        </div>
        <button className="btn" onClick={() => onOpen(t)}><IconInfo />Details</button>
      </div>

      <div className="spot-dots" role="tablist" aria-label={label}>
        {items.map((it, i) => (
          <button key={it.id} role="tab" aria-selected={i === active} aria-label={it.title} className={i === active ? 'on' : ''} onClick={() => go(i)}>
            {i === active && <i key={cycle} className={paused || !inView ? 'paused' : ''} style={{ animationDuration: `${AUTO_MS}ms` }} />}
          </button>
        ))}
      </div>
    </div>
  );
}
