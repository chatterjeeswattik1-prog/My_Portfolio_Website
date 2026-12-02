import { useEffect, useRef, useState, type ReactNode } from 'react';
import { skills, levelLabel, type Level } from '../content/skills';
import { certifications, certStatusLabel } from '../content/certifications';
import { topSkillTitles, certTitles, type Title } from '../data/catalog';
import SectionHead from './SectionHead';

const LEVELS: { id: Level; label: string }[] = [
  { id: 'pro', label: 'Used in production' },
  { id: 'lab', label: 'Built in my lab' },
  { id: 'learn', label: 'Currently learning' },
];

/** Horizontal rail with arrows that only appear when there's more to see. Every item appears once. */
function Rail({ children, label }: { children: ReactNode; label: string }) {
  const rail = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ l: true, r: true });
  const update = () => {
    const el = rail.current;
    if (el) setEdge({ l: el.scrollLeft < 4, r: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  };
  useEffect(() => {
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  const page = (d: 1 | -1) => rail.current?.scrollBy({ left: d * rail.current.clientWidth * 0.8, behavior: 'smooth' });
  return (
    <div className="nf-rail-wrap">
      <button className="nf-arrow l" aria-label={`Scroll ${label} left`} disabled={edge.l} onClick={() => page(-1)}>‹</button>
      <div className="nf-rail" ref={rail} onScroll={update}>{children}</div>
      <button className="nf-arrow r" aria-label={`Scroll ${label} right`} disabled={edge.r} onClick={() => page(1)}>›</button>
    </div>
  );
}

const tint = (h: number) => ({
  background: `radial-gradient(120% 80% at 80% 0%, hsl(${h} 40% 24% / .9), transparent 60%), linear-gradient(170deg, hsl(${h} 20% 14%), hsl(${h} 18% 7%))`,
});

/** Netflix-style "Top 10" row, then the full matrix in a drawer. */
export function SkillsSection({ onOpen }: { onOpen: (t: Title) => void }) {
  const total = skills.reduce((n, g) => n + g.skills.length, 0);
  return (
    <section className="section nf-row" id="row-skills" aria-label="Skills">
      <SectionHead index="03" title="Top 10 skills" note="Ranked by evidence: production first, then lab work." />
      <div data-reveal>
        <Rail label="skills">
          {topSkillTitles.map((t, i) => (
            <button key={t.id} className="t10" onClick={() => onOpen(t)} aria-label={`#${i + 1} ${t.title}`}>
              <span className="t10-n" aria-hidden>{i + 1}</span>
              <span className="t10-poster" style={tint(t.hue)}>
                {t.level && <span className={`t10-level ${t.level}`}>{levelLabel[t.level].replace(' experience', '')}</span>}
                <span className="t10-name">{t.title}</span>
                <span className="t10-group">{t.tags[0]}</span>
              </span>
            </button>
          ))}
        </Rail>
        <details className="all-skills">
          <summary>See all {total} skills</summary>
          <div className="all-skills-body">
            <ul className="legend" aria-label="Legend">
              {LEVELS.map(l => <li key={l.id}><i className={`lv ${l.id}`} />{l.label}</li>)}
            </ul>
            <div className="matrix">
              {skills.map(g => (
                <div className="matrix-col" key={g.title}>
                  <h3>{g.title}</h3>
                  <ul>{g.skills.map(s => <li key={s.name}><i className={`lv ${s.level}`} title={LEVELS.find(l => l.id === s.level)?.label} />{s.name}</li>)}</ul>
                </div>
              ))}
            </div>
          </div>
        </details>
      </div>
    </section>
  );
}

/** Certifications as 16:9 title cards; only an earned cert gets a full progress bar. */
export function Certifications({ onOpen }: { onOpen: (t: Title) => void }) {
  return (
    <section className="section nf-row" id="row-certs" aria-label="Certifications">
      <SectionHead index="04" title="Certifications" />
      <div data-reveal>
        <Rail label="certifications">
          {certTitles.map(t => {
            const c = certifications.find(x => x.short === t.ref)!;
            return (
              <button key={t.id} className="nf-card" onClick={() => onOpen(t)} aria-label={c.name}>
                <span className="nf-card-art" style={tint(c.status === 'certified' ? 172 : 215)}>
                  <span className={`nf-chip${c.status === 'certified' ? ' ok' : ''}`}>{certStatusLabel[c.status]}</span>
                  <span className="nf-card-title">{c.short}</span>
                  <span className="nf-card-sub">{c.name}</span>
                  {c.status === 'certified' && <span className="nf-bar" aria-hidden><i /></span>}
                </span>
              </button>
            );
          })}
        </Rail>
      </div>
    </section>
  );
}
