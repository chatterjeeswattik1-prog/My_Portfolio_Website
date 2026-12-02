import { photoById, photosForAchievement, type Photo } from '../content/photos';
import { useEffect, useRef, type ReactNode } from 'react';
import type { Title } from '../data/catalog';
import { profile } from '../content/profile';
import { experience } from '../content/experience';
import { projects, type ComponentStatus } from '../content/projects';
import { skills, levelLabel } from '../content/skills';
import { certifications, certStatusLabel, rhcsaPitch } from '../content/certifications';
import { real, realList, realLink } from '../lib/content';
import { L } from '../i18n';
import Art from './Art';
import Diagram from './Diagram';
import { CvLink, ExtLink, T } from './Links';
import { IconClose, IconPlay, IconGithub, IconLinkedin, IconMail, IconPin } from './Icons';

const statusLabel: Record<ComponentStatus, string> = L(
  { implemented: 'Built', lab: 'Lab', proposed: 'Planned' },
  { implemented: 'Produktiv', lab: 'Labor', proposed: 'Geplant' },
);

interface Props { t: Title; onClose: () => void; onPlay?: (t: Title) => void; playLabel?: string }

export default function DetailModal({ t, onClose, onPlay, playLabel = L('Drive there', 'Hinfahren') }: Props) {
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
        <button className="icon-btn modal-close" onClick={onClose} aria-label={L('Close', 'Schließen')}><IconClose /></button>
        <div className={`modal-hero${t.diagram ? '' : ' compact'}`}>
          <Art t={t} showTitle={false} />
          <div className="modal-hero-copy">
            <div className="hero-kicker"><T>{body.kicker}</T></div>
            <h2><T>{t.title}</T></h2>
            {body.facts && body.facts.length > 0 && (
              <ul className="hero-facts">{body.facts.map(f => <li key={f}><i />{f}</li>)}</ul>
            )}
            <div className="hero-cta">
              {onPlay && <button className="btn primary" onClick={() => onPlay(t)}><IconPlay />{t.kind === 'drive' ? L('Start driving', 'Losfahren') : playLabel}</button>}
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

/** Photos as a simple grid; each opens full size in a new tab. */
function Photos({ title, list }: { title: string; list: (Photo | undefined)[] }) {
  const ps = list.filter((p): p is Photo => !!p);
  if (!ps.length) return null;
  return (
    <section className="modal-section"><h3>{title}</h3>
      <div className="modal-photos">{ps.map(p => (
        <a key={p.id} href={p.src} target="_blank" rel="noopener noreferrer"><img src={p.src} alt={p.caption} loading="lazy" style={{ objectPosition: p.focus }} /><span><b>{p.title}</b>{p.caption}</span></a>
      ))}</div>
    </section>
  );
}

interface Body { kicker: string; facts?: string[]; meta?: ReactNode; main: ReactNode; side?: ReactNode; sections?: ReactNode; cta?: ReactNode }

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

const resume = L('Résumé', 'Lebenslauf');

function renderBody(t: Title): Body {
  switch (t.kind) {
    case 'project': {
      const p = projects.find(x => x.id === t.ref)!;
      const challenges = realList(p.challenges);
      const built = p.architecture.filter(a => a.status === 'implemented').length;
      return {
        kicker: `${L('Project', 'Projekt')} ${p.number}`,
        meta: <><span className="live">{built === p.architecture.length ? L('In production', 'Produktiv') : built > 0 ? L('Partly in production', 'Teilweise produktiv') : L('Lab build', 'Laborprojekt')}</span><span className="box">{p.architecture.length} {L('components', 'Komponenten')}</span><span>{p.technologies.length} {L('technologies', 'Technologien')}</span></>,
        main: <><p className="lead">{p.businessView}</p><p>{p.whyItMatters}</p></>,
        side: <Side rows={[[L('Stack', 'Technik'), p.technologies.join(', ')], [L('Status', 'Status'), p.status]]} />,
        facts: p.highlights,
        cta: <>
          <ExtLink href={p.github} label={L('Source code', 'Quellcode')}><IconGithub />{L('Source', 'Quellcode')}</ExtLink>
          <ExtLink href={p.docs} label={L('Docs', 'Doku')}>{L('Docs', 'Doku')}</ExtLink>
          {p.links?.map(l => <ExtLink key={l.label} href={l.href} label={l.label}>{l.label}</ExtLink>)}
        </>,
        sections: <>
          <Photos title={L('In photos', 'In Bildern')} list={(p.photos ?? []).map(photoById)} />
          <section className="modal-section"><h3>{L('Architecture', 'Architektur')}</h3><div className="diagram-box"><Diagram kind={p.diagram} /></div></section>
          <section className="modal-section">
            <h3>{L('Components', 'Komponenten')}<small>{statusLabel.implemented} · {statusLabel.lab} · {statusLabel.proposed}</small></h3>
            <ul className="status-list">{p.architecture.map(a => <li key={a.label}>{a.label}<span className={`st ${a.status}`}>{statusLabel[a.status]}</span></li>)}</ul>
          </section>
          <Steps title={L('How it works', 'So funktioniert es')} items={p.implementation.map(s => ({ t: s }))} />
          {challenges.length > 0 && <Steps title={L('Challenges', 'Herausforderungen')} items={challenges.map(s => ({ t: s }))} />}
        </>,
      };
    }
    case 'experience': {
      const x = experience.find(e => e.id === t.ref)!;
      const fixes = realList(x.problems).map((pr, i) => ({ t: pr, d: real(x.improvements[i]) }));
      return {
        kicker: [real(x.role), real(x.period)].filter(Boolean).join(' · '),
        facts: [...(x.awards?.map(a => a.split(',')[0]) ?? []), ...x.results],
        meta: <>{x.current && <span className="live">{L('Current role', 'Aktuelle Rolle')}</span>}{real(x.period) && <span><T>{x.period}</T></span>}</>,
        main: <><p className="lead"><T>{x.summary}</T></p><p><T>{x.businessValue}</T></p></>,
        side: <Side rows={[[L('Company', 'Unternehmen'), x.company], [L('Stack', 'Technik'), realList(x.technologies).join(', ')]]} />,
        sections: <>
          <Photos title={L('Recognition', 'Auszeichnung')} list={x.awardPhoto ? [photoById(x.awardPhoto)] : []} />
          {fixes.length > 0 && <Steps title={L('Problems I solved', 'Probleme, die ich gelöst habe')} items={fixes} />}
          <Steps title={L('What I did', 'Was ich gemacht habe')} items={realList(x.responsibilities).map(s => ({ t: s }))} />
        </>,
      };
    }
    case 'skill': {
      const group = skills.find(g => g.skills.some(s => s.name === t.ref))!;
      const s = group.skills.find(s => s.name === t.ref)!;
      return {
        kicker: group.title,
        facts: [levelLabel[s.level]],
        main: <p className="lead">{evidence(s.level, s.name)}</p>,
        sections: <section className="modal-section"><h3>{L('Related skills', 'Verwandte Skills')}</h3><SkillGrid names={group.skills.filter(o => o.name !== s.name)} /></section>,
      };
    }
    case 'skillgroup': {
      const g = skills.find(x => x.title === t.ref)!;
      const pro = g.skills.filter(s => s.level === 'pro').length;
      return {
        kicker: `${g.skills.length} ${L('skills', 'Skills')}`,
        facts: [L(`${pro} used at work`, `${pro} im Beruf eingesetzt`)],
        main: <p className="lead">{L('Each skill is labelled by evidence: used at work, built in my lab, or currently learning.', 'Jeder Skill ist nach Nachweis gekennzeichnet: im Beruf eingesetzt, im eigenen Labor genutzt oder gerade im Lernen.')}</p>,
        sections: <section className="modal-section"><h3>{L('Skills', 'Skills')}</h3><SkillGrid names={g.skills} /></section>,
      };
    }
    case 'cert': {
      const c = certifications.find(x => x.short === t.ref) ?? certifications[0];
      return {
        kicker: `${c.issuer} · ${certStatusLabel[c.status]}`,
        facts: [...(c.score ? [L(`Perfect score: ${c.score}`, `Perfekte Punktzahl: ${c.score}`)] : []), L('100% hands-on exam', '100 % praktische Prüfung'), ...(c.exam ? [`${L('Exam', 'Prüfung')} ${c.exam}`] : [])],
        main: <p className="lead">{rhcsaPitch.claim}</p>,
        cta: <ExtLink href={c.verify} label={L('Verify with Red Hat', 'Bei Red Hat prüfen')}>{L('Verify with Red Hat', 'Bei Red Hat prüfen')}</ExtLink>,
        sections: <>
          <Steps title={L('Why it matters', 'Warum sie zählt')} items={rhcsaPitch.why.map(w => ({ t: w.big, d: w.text }))} />
          <section className="modal-section"><h3>{L('What it proves I can do', 'Was sie belegt')}</h3>
            <div className="skill-grid">{rhcsaPitch.proves.map(x => <span key={x}>{x}</span>)}</div>
          </section>
        </>,
      };
    }
    case 'principle': {
      const p = profile.principles[Number(t.ref)];
      return {
        kicker: t.kicker, main: <p className="lead">{p.text}</p>,
        sections: <Steps title={L('How I work', 'Wie ich arbeite')} items={profile.principles.map(x => ({ t: x.title, d: x.text }))} />,
      };
    }
    case 'roadmap':
      return {
        kicker: L('Roadmap', 'Ziele'), main: <><p className="lead">{t.title}</p><p>{profile.careerDirection}</p></>,
        sections: <section className="modal-section"><h3>{L('Milestones', 'Meilensteine')}</h3>
          <ul className="status-list">{profile.objectives.map(o => <li key={o.text}>{o.text}<span className={`st ${o.done ? 'implemented' : 'lab'}`}>{o.done ? L('Done', 'Erreicht') : L('Next', 'Als Nächstes')}</span></li>)}</ul>
        </section>,
      };
    case 'about': {
      const edu = profile.education.filter(e => real(e.title));
      return {
        kicker: profile.headline,
        facts: ['RHCSA 300/300', 'Core Team AI Award 2026', L('SIH 2025 Grand Finalist', 'SIH 2025 Grand Finalist'), profile.languages.map(l => l.name).join(' · ')],
        meta: <><span className="live">{profile.availability}</span><span>{profile.links.location}</span></>,
        main: <><p className="lead">{profile.intro}</p><p>{profile.valueProposition} {profile.focus}</p><p>{profile.careerDirection}</p></>,
        side: <Side rows={[[L('Interests', 'Interessen'), realList(profile.interests).join(', ')], [L('Languages', 'Sprachen'), profile.languages.map(l => l.name).join(', ')]]} />,
        cta: <CvLink className="btn" label={resume} icon />,
        sections: <>
          <Steps title={L('How I work', 'Wie ich arbeite')} items={profile.principles.map(x => ({ t: x.title, d: x.text }))} />
          {edu.length > 0 && <Steps title={L('Education', 'Ausbildung')} items={edu.map(e => ({ t: e.title, d: [e.place, e.period].filter(Boolean).join(' · ') }))} />}
          {profile.achievements.length > 0 && <Steps title={L('Achievements', 'Erfolge')} items={profile.achievements.map(a => ({ t: a }))} />}
          <Photos title={L('In photos', 'In Bildern')} list={profile.achievements.flatMap(photosForAchievement)} />
        </>,
      };
    }
    case 'contact':
      return {
        kicker: L('Contact', 'Kontakt'),
        facts: [profile.availability, L('English or German', 'Deutsch oder Englisch')],
        meta: <span className="live">{profile.availability}</span>,
        main: <><p className="lead">{profile.tagline}</p><ContactLinks /></>,
        cta: <CvLink className="btn" label={resume} icon />,
      };
    case 'drive':
      return {
        kicker: L('Interactive', 'Interaktiv'),
        facts: [L('On-call incident game', 'Bereitschafts-Spiel'), L('About 2 minutes', 'Etwa 2 Minuten')],
        main: <p className="lead">{t.blurb}</p>,
        side: <Side rows={[[L('Controls', 'Steuerung'), L('WASD / arrows or the on-screen buttons', 'WASD / Pfeiltasten oder die Tasten am Bildschirm')], [L('Built with', 'Gebaut mit'), 'Three.js, cannon-es']]} />,
      };
  }
}

function SkillGrid({ names }: { names: { name: string; level: keyof typeof levelLabel }[] }) {
  const short = { pro: L('Work', 'Beruf'), lab: L('Lab', 'Labor'), learn: L('Learning', 'Lernen') };
  return <div className="skill-grid">{names.map(s => <span key={s.name}>{s.name}<i className={`level-chip ${s.level}`}>{short[s.level]}</i></span>)}</div>;
}

function evidence(level: keyof typeof levelLabel, name: string) {
  if (level === 'pro') return L(`I’ve used ${name} in my professional work, on production systems.`, `${name} habe ich beruflich eingesetzt, auf Produktivsystemen.`);
  if (level === 'lab') return L(`I’ve built with ${name} in my own projects, and I label it as lab work.`, `Mit ${name} habe ich in eigenen Projekten gearbeitet; das kennzeichne ich als Laborerfahrung.`);
  return L(`${name} is what I’m learning right now. I’m not claiming production experience with it yet.`, `${name} lerne ich gerade. Produktiverfahrung beanspruche ich dafür noch nicht.`);
}
