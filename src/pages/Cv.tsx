// ---------------------------------------------------------------
// The CV (US Letter, Calibri/Carlito, blue headings over a thin rule),
// laid out from content/cv.ts. Open #/cv (English) or ?lang=de#/cv
// (German); `npm run cv` prints both to public/assets/.
// ---------------------------------------------------------------
import { Fragment, useEffect, type ReactNode } from 'react';
import { profile } from '../content/profile';
import { cv, type CvLink } from '../content/cv';
import { L, LANG } from '../i18n';
import '../styles/cv.css';

const Section = ({ title, pageBreak, children }: { title: string; pageBreak?: boolean; children: ReactNode }) => (
  <section className={`cv-sec${pageBreak ? ' page-break' : ''}`}><h2>{title}</h2>{children}</section>
);

/** Renders **bold** spans inside a line. */
const rich = (s: string) => s.split(/\*\*(.+?)\*\*/).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part));

const Sep = () => <span className="sep">|</span>;

const linkList = (links: CvLink[]) => links.map((l, i) => <Fragment key={l.href}>{i > 0 && <Sep />}<a href={l.href}>{l.label}</a></Fragment>);

/** Links on their own line, as in the reference CV. */
function Links({ links }: { links?: CvLink[] }) {
  if (!links?.length) return null;
  return <p className="cv-links">{linkList(links)}</p>;
}
/** " | Link" at the end of a title line. */
const InlineLinks = ({ links }: { links?: CvLink[] }) => (links?.length ? <span className="cv-light"><Sep />{linkList(links)}</span> : null);

const Bullets = ({ items }: { items: string[] }) => <ul>{items.map(b => <li key={b}>{rich(b)}</li>)}</ul>;

export default function Cv() {
  useEffect(() => {
    document.title = L('Swattik Chatterjee · CV', 'Swattik Chatterjee · Lebenslauf');
    document.documentElement.classList.add('cv-mode');
    return () => document.documentElement.classList.remove('cv-mode');
  }, []);

  const h = cv.h;
  const email = profile.links.email;

  return (
    <div className="cv" lang={LANG}>
      <header className="cv-head">
        <h1>{profile.name}</h1>
        <p className="cv-sub">{cv.subtitle}</p>
        <p>{cv.location}<Sep />{profile.phone}<Sep /><a href={`mailto:${email}`}>{email}</a></p>
        <Links links={cv.headerLinks} />
      </header>

      <Section title={h.summary}><p>{cv.summary}</p></Section>

      <Section title={h.experience}>
        {cv.jobs.map(j => (
          <div key={j.company} className="cv-item">
            <p className="cv-title">{j.role} – {j.company}</p>
            <p className="cv-meta">{j.place}<Sep />{j.period}</p>
            <Bullets items={j.bullets} />
          </div>
        ))}
      </Section>

      <Section title={h.skills}>
        {cv.skills.map(([group, items]) => <p key={group} className="cv-skill"><b>{group}:</b> {items}</p>)}
      </Section>

      <Section title={h.education}>
        {profile.education.map(e => (
          <div key={e.title} className="cv-item">
            <p className="cv-title">{e.title}</p>
            <p className="cv-meta">{e.place}{e.period && <><Sep />{e.period}</>}</p>
          </div>
        ))}
      </Section>

      <Section title={h.certifications}>
        <p><b>{cv.cert.name}</b> – {cv.cert.detail} · <a href={cv.cert.verify.href}>{cv.cert.verify.label}</a></p>
      </Section>

      <Section title={h.projects} pageBreak>
        {cv.projects.map(p => (
          <div key={p.title} className="cv-item">
            <p className="cv-title">{p.title}{p.inline && <InlineLinks links={p.links} />}</p>
            <p className="cv-meta"><b>{h.technologies}:</b> {p.technologies}</p>
            <Bullets items={p.bullets} />
            {p.note && <p><b>{p.note.label}:</b> {p.note.text}</p>}
            {!p.inline && <Links links={p.links} />}
          </div>
        ))}
      </Section>

      <Section title={h.hackathons}>
        {cv.hackathons.map(x => (
          <div key={x.event} className="cv-item">
            <p className="cv-title">{x.event}</p>
            <p className="cv-meta">{h.projectLabel}: {x.project}{x.inline && <InlineLinks links={x.links} />}</p>
            <p className="cv-meta">{x.role}</p>
            <Bullets items={x.bullets} />
            {!x.inline && <Links links={x.links} />}
          </div>
        ))}
        <div className="cv-item">
          <p className="cv-title">{h.other}</p>
          <Bullets items={cv.other} />
        </div>
      </Section>

      <Section title={h.languages}>
        <p><b>{h.languagesLabel}:</b> {cv.languages}<Sep />{cv.softSkills}</p>
      </Section>

      <Section title={h.interests}><p>{cv.interests}</p></Section>
    </div>
  );
}
