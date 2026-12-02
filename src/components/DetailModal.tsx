import { useEffect, useRef, type ReactNode } from 'react';
import type { Title } from '../data/catalog';
import { profile } from '../content/profile';
import { experience } from '../content/experience';
import { projects, type ComponentStatus } from '../content/projects';
import { skills, levelLabel } from '../content/skills';
import { certifications, certStatusLabel } from '../content/certifications';
import { real, realList, realLink } from '../lib/content';
import Art from './Art';
import Diagram from './Diagram';
import { CvLink, ExtLink, T } from './Links';
import { IconClose, IconPlay, IconGithub, IconLinkedin, IconMail, IconPin } from './Icons';

const statusLabel: Record<ComponentStatus, string> = { implemented: 'Built', lab: 'Lab', proposed: 'Planned' };

interface Props { t: Title; onClose: () => void; onPlay?: (t: Title) => void; playLabel?: string }

export default function DetailModal({ t, onClose, onPlay, playLabel = 'Drive there' }: Props) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    box.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = overflow; prev?.focus?.(); };
  }, [onClose]);

  const body = renderBody(t);
  return (
    <div className="modal-back" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={t.title} tabIndex={-1} ref={box}>
        <button className="icon-btn modal-close" onClick={onClose} aria-label="Close"><IconClose /></button>
        <div className="modal-hero">
          <Art t={t} showTitle={false} />
          <div className="modal-hero-copy">
            <div className="hero-kicker"><T>{body.kicker}</T></div>
            <h2><T>{t.title}</T></h2>
            <div className="hero-cta">
              {onPlay && <button className="btn primary" onClick={() => onPlay(t)}><IconPlay />{t.kind === 'drive' ? 'Start driving' : playLabel}</button>}
              {body.cta}
            </div>
          </div>
        </div>
        <div className="modal-body">
          <div>
            {body.meta && <div className="hero-meta" style={{ marginTop: 0 }}>{body.meta}</div>}
            {body.main}
          </div>
          <div className="side-meta">{body.side}</div>
          {body.sections}
        </div>
      </div>
    </div>
  );
}

interface Body { kicker: string; meta?: ReactNode; main: ReactNode; side?: ReactNode; sections?: ReactNode; cta?: ReactNode }

const Steps = ({ title, items, note }: { title: string; items: { t: string; d?: string }[]; note?: string }) =>
  items.length ? (
    <section className="modal-section">
      <h3>{title}{note && <small>{note}</small>}</h3>
      <ol className="episodes">
        {items.map((x, i) => (
          <li key={i}><span className="n">{i + 1}</span><div><div className="t"><T>{x.t}</T></div>{x.d && <div className="d"><T>{x.d}</T></div>}</div></li>
        ))}
      </ol>
    </section>
  ) : null;

const Side = ({ rows }: { rows: [string, ReactNode][] }) => <>{rows.filter(([, v]) => v).map(([k, v]) => <div key={k}>{k}: <b>{v}</b></div>)}</>;

function ContactLinks() {
  const email = realLink(profile.links.email);
  return (
    <div className="contact-list">
      {email && <a href={`mailto:${email}`}><IconMail />{email}</a>}
      <ExtLink href={profile.links.linkedin} className="" label="LinkedIn"><IconLinkedin />LinkedIn</ExtLink>
      <ExtLink href={profile.links.github} className="" label="GitHub"><IconGithub />GitHub</ExtLink>
      <div><IconPin />{profile.links.location}</div>
    </div>
  );
}

function renderBody(t: Title): Body {
  switch (t.kind) {
    case 'project': {
      const p = projects.find(x => x.id === t.ref)!;
      const challenges = realList(p.challenges);
      return {
        kicker: `Project ${p.number}`,
        meta: <><span className="live">{p.architecture.some(a => a.status === 'implemented') ? 'Partly in production' : 'Lab build'}</span><span className="box">{p.architecture.length} components</span><span>{p.technologies.length} technologies</span></>,
        main: <><p className="lead">{p.businessView}</p><p>{p.whyItMatters}</p></>,
        side: <Side rows={[['Stack', p.technologies.join(', ')], ['Status', p.status]]} />,
        cta: <ExtLink href={p.github} label="GitHub repository"><IconGithub />Source</ExtLink>,
        sections: <>
          <section className="modal-section"><h3>Architecture</h3><div className="diagram-box"><Diagram kind={p.diagram} /></div></section>
          <section className="modal-section">
            <h3>Components<small>Built · Lab · Planned</small></h3>
            <ul className="status-list">{p.architecture.map(a => <li key={a.label}>{a.label}<span className={`st ${a.status}`}>{statusLabel[a.status]}</span></li>)}</ul>
          </section>
          <Steps title="Implementation" items={p.implementation.map(s => ({ t: s }))} />
          {challenges.length > 0 && <Steps title="Challenges" items={challenges.map(s => ({ t: s }))} />}
        </>,
      };
    }
    case 'experience': {
      const x = experience.find(e => e.id === t.ref)!;
      const fixes = realList(x.problems).map((pr, i) => ({ t: pr, d: real(x.improvements[i]) }));
      return {
        kicker: real(x.role) ?? 'Role',
        meta: <>{x.current && <span className="live">Current role</span>}{real(x.period) && <span><T>{x.period}</T></span>}</>,
        main: <><p className="lead"><T>{x.summary}</T></p><p><T>{x.businessValue}</T></p></>,
        side: <Side rows={[['Company', x.company], ['Stack', realList(x.technologies).join(', ')]]} />,
        sections: <>
          <Steps title="Responsibilities" items={realList(x.responsibilities).map(s => ({ t: s }))} />
          {fixes.length > 0 && <Steps title="Incidents & fixes" items={fixes} />}
          {x.results.length > 0 && <Steps title="Results" items={x.results.map(s => ({ t: s }))} />}
        </>,
      };
    }
    case 'skill': {
      const group = skills.find(g => g.skills.some(s => s.name === t.ref))!;
      const s = group.skills.find(s => s.name === t.ref)!;
      return {
        kicker: group.title,
        meta: <span className={`level-chip ${s.level}`}>{levelLabel[s.level]}</span>,
        main: <p className="lead">{evidence(s.level, s.name)}</p>,
        sections: <section className="modal-section"><h3>Related skills</h3><SkillGrid names={group.skills.filter(o => o.name !== s.name)} /></section>,
      };
    }
    case 'skillgroup': {
      const g = skills.find(x => x.title === t.ref)!;
      return {
        kicker: `${g.skills.length} skills`,
        main: <p className="lead">Each skill is labelled by evidence: used at work, built in my lab, or currently learning.</p>,
        sections: <section className="modal-section"><h3>Skills</h3><SkillGrid names={g.skills} /></section>,
      };
    }
    case 'cert': {
      const c = certifications.find(x => x.short === t.ref)!;
      return {
        kicker: certStatusLabel[c.status],
        meta: <span className={c.status === 'certified' ? 'live' : ''}>{certStatusLabel[c.status]}</span>,
        main: <p className="lead">{c.name}</p>,
        sections: <section className="modal-section"><h3>All certifications</h3>
          <ul className="status-list">{certifications.map(o => <li key={o.short}>{o.name}<span className={`st ${o.status === 'certified' ? 'implemented' : o.status === 'in-progress' ? 'lab' : 'proposed'}`}>{certStatusLabel[o.status]}</span></li>)}</ul>
        </section>,
      };
    }
    case 'principle': {
      const p = profile.principles[Number(t.ref)];
      return {
        kicker: t.kicker, main: <p className="lead">{p.text}</p>,
        sections: <Steps title="All principles" items={profile.principles.map(x => ({ t: x.title, d: x.text }))} />,
      };
    }
    case 'roadmap':
      return {
        kicker: 'Roadmap', main: <><p className="lead">{t.title}</p><p>{profile.careerDirection}</p></>,
        sections: <section className="modal-section"><h3>Roadmap</h3>
          <ul className="status-list">{profile.objectives.map(o => <li key={o.text}>{o.text}<span className={`st ${o.done ? 'implemented' : 'lab'}`}>{o.done ? 'Done' : 'In progress'}</span></li>)}</ul>
        </section>,
      };
    case 'about': {
      const edu = profile.education.filter(e => real(e.title));
      return {
        kicker: profile.headline,
        meta: <><span className="live">{profile.availability}</span><span>{profile.links.location}</span></>,
        main: <><p className="lead">{profile.intro}</p><p>{profile.valueProposition} {profile.focus}</p><p>{profile.careerDirection}</p></>,
        side: <Side rows={[['Interests', realList(profile.interests).join(', ')], ['Strengths', profile.subHeadline.replace(/\|/g, '·')]]} />,
        cta: <CvLink className="btn" label="Résumé" icon />,
        sections: <>
          <Steps title="How I work" items={profile.principles.map(x => ({ t: x.title, d: x.text }))} />
          {edu.length > 0 && <Steps title="Education" items={edu.map(e => ({ t: e.title, d: [e.place, e.period].filter(Boolean).join(' · ') }))} />}
          {profile.achievements.length > 0 && <Steps title="Achievements" items={profile.achievements.map(a => ({ t: a }))} />}
        </>,
      };
    }
    case 'contact':
      return {
        kicker: 'Contact', meta: <span className="live">{profile.availability}</span>,
        main: <><p className="lead">{profile.tagline}</p><ContactLinks /></>,
        cta: <CvLink className="btn" label="Résumé" icon />,
      };
    case 'drive':
      return {
        kicker: 'Interactive',
        meta: <><span className="box">WebGL</span><span>Keyboard or on-screen touch buttons</span></>,
        main: <p className="lead">{t.blurb}</p>,
        side: <Side rows={[['Controls', 'WASD / arrows, Space to brake, R to reset'], ['Built with', 'Three.js, cannon-es']]} />,
      };
  }
}

function SkillGrid({ names }: { names: { name: string; level: keyof typeof levelLabel }[] }) {
  return <div className="skill-grid">{names.map(s => <span key={s.name}>{s.name}<i className={`level-chip ${s.level}`}>{s.level === 'pro' ? 'Work' : s.level === 'lab' ? 'Lab' : 'Learning'}</i></span>)}</div>;
}

function evidence(level: keyof typeof levelLabel, name: string) {
  if (level === 'pro') return `I've used ${name} in my professional work, on production systems.`;
  if (level === 'lab') return `I've built with ${name} in my own lab projects, documented and labelled as lab work.`;
  return `${name} is on my current learning track. I'm not claiming production experience with it yet.`;
}
