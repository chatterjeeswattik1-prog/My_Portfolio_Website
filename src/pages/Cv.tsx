// ---------------------------------------------------------------
// The CV, in the original CV's format (US Letter, single column,
// Calibri, blue section rules), rendered from the same content files
// as the website so the PDF can never drift from the site.
// Open #/cv (English) or ?lang=de#/cv (German); `npm run cv` prints both.
// ---------------------------------------------------------------
import { Fragment, useEffect, type ReactNode } from 'react';
import { profile } from '../content/profile';
import { experience } from '../content/experience';
import { projects, type Project } from '../content/projects';
import { skills } from '../content/skills';
import { certifications } from '../content/certifications';
import { realLink, realList } from '../lib/content';
import { L, LANG } from '../i18n';
import '../styles/cv.css';

/** Hackathon entries get the event as their heading, like the original CV. */
const HACKATHONS: Record<string, { event: string; role: string }> = {
  suryadut: {
    event: L('Smart India Hackathon 2025 – Grand Finalist (AICTE, Ministry of Education)', 'Smart India Hackathon 2025 – Grand Finalist (AICTE, Bildungsministerium)'),
    role: L('Role: Lead Ideologist · GIET University, Gunupur, November 2025', 'Rolle: Lead Ideologist · GIET University, Gunupur, November 2025'),
  },
  parashurama: {
    event: L('Smart India Hackathon 2026 – Ministry of Defence (PS SIH26247)', 'Smart India Hackathon 2026 – Verteidigungsministerium (PS SIH26247)'),
    role: L('Team Dhwanik_TH06', 'Team Dhwanik_TH06'),
  },
};

/** Projects left off the CV because the Experience section already covers them. */
const CV_SKIP = new Set(['zero-trust', 'deploy-automation']);

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="cv-sec"><h2>{title}</h2>{children}</section>
);

/** "Title | GitHub | Demo" with the links that are filled in. */
function links(p: Project) {
  const all = [
    ...(realLink(p.github) ? [{ label: 'GitHub', href: p.github! }] : []),
    ...(realLink(p.docs) ? [{ label: L('Docs', 'Doku'), href: p.docs! }] : []),
    ...(p.links ?? []).filter(l => realLink(l.href)),
  ];
  return all.map(l => <Fragment key={l.label}><span className="sep">|</span><a href={l.href}>{l.label}</a></Fragment>);
}

export default function Cv() {
  useEffect(() => {
    document.title = L('Swattik Chatterjee · CV', 'Swattik Chatterjee · Lebenslauf');
    document.documentElement.classList.add('cv-mode');
    return () => document.documentElement.classList.remove('cv-mode');
  }, []);

  const email = realLink(profile.links.email);
  const linkedin = realLink(profile.links.linkedin);
  const github = realLink(profile.links.github);
  const rhcsa = certifications.find(c => c.short === 'RHCSA');
  // zero-trust and deploy-automation are Alcove work, already in the Experience bullets
  const own = projects.filter(p => !HACKATHONS[p.id] && !CV_SKIP.has(p.id));
  const hack = projects.filter(p => HACKATHONS[p.id]);
  const contact = [
    profile.phone,
    email && <a key="e" href={`mailto:${email}`}>{email}</a>,
    linkedin && <a key="l" href={linkedin}>LinkedIn</a>,
    github && <a key="g" href={github}>GitHub</a>,
  ].filter(Boolean);
  const otherWins = profile.achievements.filter(a => !/Hackathon|RHCSA/i.test(a));

  return (
    <div className="cv" lang={LANG}>
      <header className="cv-head">
        <h1>{profile.name}</h1>
        <p>{contact.map((c, i) => <Fragment key={i}>{i > 0 && <span className="sep">|</span>}{c}</Fragment>)}</p>
      </header>

      <Section title={L('Professional Summary', 'Profil')}>
        <p className="cv-para">{profile.cvSummary}</p>
      </Section>

      <Section title={L('Experience', 'Berufserfahrung')}>
        {experience.map(x => {
          // the headline achievements first, then the day-to-day work (minus repeats)
          const bullets = [...realList(x.improvements).slice(0, 2), ...realList(x.responsibilities), ...(x.awards ?? []).map(a => L(`Received the ${a}.`, `Ausgezeichnet mit dem ${a}.`))];
          return (
            <div key={x.id} className="cv-item">
              <p className="cv-title">{x.role} – {x.company}</p>
              <p className="cv-meta">{profile.links.location}<span className="sep">|</span>{x.period}</p>
              <ul>{bullets.map(b => <li key={b}>{b.replace(/\.?$/, '.')}</li>)}</ul>
            </div>
          );
        })}
      </Section>

      <Section title={L('Technical Skills', 'Technische Kenntnisse')}>
        {skills.map(g => <p key={g.title} className="cv-skill"><b>{g.title}:</b> {g.skills.map(s => s.name).join(', ')}</p>)}
      </Section>

      <Section title={L('Education', 'Ausbildung')}>
        {profile.education.map(e => (
          <div key={e.title} className="cv-item tight">
            <p className="cv-title">{e.title}</p>
            <p className="cv-meta">{e.place}{e.period && <><span className="sep">|</span>{e.period}</>}</p>
          </div>
        ))}
      </Section>

      {rhcsa && (
        <Section title={L('Certifications', 'Zertifizierungen')}>
          <p className="cv-title">{rhcsa.name} (RHCSA)<span className="cv-light"> – {L(`perfect score ${rhcsa.score}`, `perfekte Punktzahl ${rhcsa.score}`)} · {L('Exam', 'Prüfung')} {rhcsa.exam}</span></p>
        </Section>
      )}

      <Section title={L('Projects', 'Projekte')}>
        {own.map(p => (
          <div key={p.id} className="cv-item">
            <p className="cv-title">{p.title}{links(p)}</p>
            <p className="cv-tech">{L('Technologies', 'Technologien')}: {p.technologies.join(', ')}</p>
            <ul>{p.highlights.map(h => <li key={h}>{h.replace(/\.?$/, '.')}</li>)}</ul>
          </div>
        ))}
      </Section>

      <Section title={L('Hackathon Projects & Achievements', 'Hackathon-Projekte & Erfolge')}>
        {hack.map(p => (
          <div key={p.id} className="cv-item">
            <p className="cv-title">{HACKATHONS[p.id].event}</p>
            <p className="cv-meta">{L('Project', 'Projekt')}: {p.title}{links(p)}</p>
            <p className="cv-tech">{HACKATHONS[p.id].role}</p>
            <ul>{p.highlights.filter(h => !/Hackathon/i.test(h)).map(h => <li key={h}>{h.replace(/\.?$/, '.')}</li>)}</ul>
          </div>
        ))}
        {otherWins.length > 0 && (
          <div className="cv-item">
            <p className="cv-title">{L('Other achievements', 'Weitere Erfolge')}</p>
            <ul>{otherWins.map(a => <li key={a}>{a}</li>)}</ul>
          </div>
        )}
      </Section>

      <Section title={L('Languages & Soft Skills', 'Sprachen & Soft Skills')}>
        <p className="cv-para"><b>{L('Languages', 'Sprachen')}:</b> {profile.languages.map(l => l.name).join(', ')}<span className="sep">|</span>{profile.softSkills.join(' • ')}</p>
      </Section>

      <Section title={L('Professional Interests', 'Berufliche Interessen')}>
        <p className="cv-para">{realList(profile.interests).join(' • ')}</p>
      </Section>
    </div>
  );
}
