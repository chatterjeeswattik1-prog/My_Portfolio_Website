// ---------------------------------------------------------------
// The CV, rendered from the same content files as the website, so the
// PDF can never drift from the site. Open #/cv (English) or
// ?lang=de#/cv (German); `npm run cv` prints both to public/assets/.
// ---------------------------------------------------------------
import { useEffect } from 'react';
import { profile } from '../content/profile';
import { experience } from '../content/experience';
import { projects } from '../content/projects';
import { skills } from '../content/skills';
import { certifications } from '../content/certifications';
import { portrait } from '../content/photos';
import { real, realLink, realList } from '../lib/content';
import { L, LANG } from '../i18n';
import '../styles/cv.css';

const SITE = 'https://[your-portfolio-domain]';

export default function Cv() {
  useEffect(() => {
    document.title = L('Swattik Chatterjee · CV', 'Swattik Chatterjee · Lebenslauf');
    document.documentElement.classList.add('cv-mode');
    return () => document.documentElement.classList.remove('cv-mode');
  }, []);

  const email = realLink(profile.links.email);
  const linkedin = real(profile.links.linkedin);
  const github = real(profile.links.github);
  const site = real(SITE);
  const rhcsa = certifications.find(c => c.short === 'RHCSA');

  return (
    <div className="cv" lang={LANG}>
      <header className="cv-head">
        <img src={portrait.src} alt="" />
        <div className="cv-id">
          <h1>{profile.name}</h1>
          <p className="cv-role">{profile.headline}</p>
          <p className="cv-sub">{profile.subHeadline}</p>
        </div>
        <ul className="cv-contact">
          <li>{profile.links.location}</li>
          {email && <li><a href={`mailto:${email}`}>{email}</a></li>}
          {profile.phone && <li>{profile.phone}</li>}
          {linkedin && <li><a href={linkedin}>LinkedIn</a></li>}
          {github && <li><a href={github}>GitHub</a></li>}
          {site && <li><a href={site}>{site.replace(/^https?:\/\//, '')}</a></li>}
        </ul>
      </header>

      <div className="cv-grid">
        <main>
          <section>
            <h2>{L('Profile', 'Profil')}</h2>
            <p className="cv-summary">{profile.cvSummary}</p>
          </section>

          <section>
            <h2>{L('Experience', 'Berufserfahrung')}</h2>
            {experience.map(x => (
              <article key={x.id} className="cv-job">
                <div className="cv-job-head">
                  <h3>{x.role} <span>· {x.company}</span></h3>
                  <span className="cv-when">{x.period}</span>
                </div>
                {x.results.length > 0 && <p className="cv-wins">{x.results.join(' · ')}</p>}
                {x.awards?.map(a => <p key={a} className="cv-award">★ {a}</p>)}
                <ul>{realList(x.responsibilities).map(r => <li key={r}>{r}</li>)}</ul>
                <p className="cv-tech">{realList(x.technologies).join(' · ')}</p>
              </article>
            ))}
          </section>

          <section>
            <h2>{L('Projects', 'Projekte')}</h2>
            {projects.map(p => (
              <article key={p.id} className="cv-proj">
                <h3>{p.title}</h3>
                <p className="cv-status">{p.status} · <span className="cv-stack">{p.technologies.slice(0, 5).join(', ')}</span></p>
                <ul>{p.highlights.map(h => <li key={h}>{h}</li>)}</ul>
              </article>
            ))}
          </section>
        </main>

        <aside>
          {rhcsa && (
            <section className="cv-cert">
              <h2>{L('Certification', 'Zertifizierung')}</h2>
              <p><b>{rhcsa.name} (RHCSA)</b></p>
              <p>{rhcsa.issuer} · {L('Exam', 'Prüfung')} {rhcsa.exam}</p>
              {rhcsa.score && <p className="cv-score">{L(`Perfect score: ${rhcsa.score}`, `Perfekte Punktzahl: ${rhcsa.score}`)}</p>}
            </section>
          )}

          <section>
            <h2>{L('Achievements', 'Erfolge')}</h2>
            <ul className="cv-list">{profile.achievements.map(a => <li key={a}>{a}</li>)}</ul>
          </section>

          <section>
            <h2>{L('Skills', 'Kenntnisse')}</h2>
            {skills.map(g => (
              <div key={g.title} className="cv-skill">
                <h4>{g.title}</h4>
                <p>{g.skills.map(s => s.name).join(', ')}</p>
              </div>
            ))}
          </section>

          <section>
            <h2>{L('Education', 'Ausbildung')}</h2>
            {profile.education.map(e => (
              <div key={e.title} className="cv-edu"><b>{e.title}</b><span>{[e.place, e.period].filter(Boolean).join(' · ')}</span></div>
            ))}
          </section>

          <section>
            <h2>{L('Languages', 'Sprachen')}</h2>
            <p>{profile.languages.map(l => l.name).join(' · ')}</p>
          </section>

          <section>
            <h2>{L('Interests', 'Interessen')}</h2>
            <ul className="cv-list">{realList(profile.interests).map(i => <li key={i}>{i}</li>)}</ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
