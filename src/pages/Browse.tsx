import { useEffect, useRef, useState, type ReactNode } from 'react';
import { PROFILES, profileById, byId, projectTitles, experienceTitles, type ProfileId, type SectionKey } from '../data/catalog';
import { profile } from '../content/profile';
import { experience } from '../content/experience';
import { projects } from '../content/projects';
import { skills, type Level } from '../content/skills';
import { certifications, certStatusLabel } from '../content/certifications';
import { real, realList, realLink } from '../lib/content';
import { usePagePolish } from '../lib/fx';
import Console from '../components/Console';
import Avatar from '../components/Avatar';
import Diagram from '../components/Diagram';
import DetailModal from '../components/DetailModal';
import Unit, { Leds, Tape } from '../components/rack/Unit';
import { Lcd, Bays, Vent, Handle, Power, Screws } from '../components/rack/Hardware';
import { CvLink, ExtLink, CV_READY, T } from '../components/Links';
import { IconCube, IconMail, IconLinkedin, IconGithub, IconArrow, IconDownload, IconCheck } from '../components/Icons';

interface Props {
  profileId: ProfileId;
  onSwitchProfile: (id?: ProfileId) => void;
  openId?: string;
  onOpenChange: (id?: string) => void;
  onDrive: () => void;
}

const GROUPS: Record<SectionKey, { title: string; note: string }> = {
  experience: { title: 'Experience', note: "Where I've worked and what I'm responsible for" },
  projects: { title: 'Projects', note: "Things I've designed and built" },
  skills: { title: 'Skills', note: 'What I work with, and how I have used it' },
  certs: { title: 'Certifications', note: 'Industry certifications' },
  about: { title: 'About me', note: 'Who I am and how I work' },
};
const LEVELS: { id: Level; label: string }[] = [
  { id: 'pro', label: 'Used at work' },
  { id: 'lab', label: 'Built with it in my own lab' },
  { id: 'learn', label: 'Learning it now' },
];
const hVar = (h: number) => ({ ['--h' as string]: h } as React.CSSProperties);
const issuer = (short: string) => (/^RH/i.test(short) ? 'Red Hat' : /^AWS/i.test(short) ? 'Amazon Web Services' : 'Certification');

/** 1U cable manager: separates groups and carries the section title. */
const GroupBar = ({ label, note }: { label: string; note: string }) => (
  <div className="groupbar" data-reveal>
    <span className="ear l" aria-hidden /><div className="gb-face"><span className="gb-brush" aria-hidden /><h2>{label}</h2><span className="gb-note">{note}</span><span className="gb-brush" aria-hidden /></div><span className="ear r" aria-hidden />
  </div>
);

const Blank = () => <div className="blank" aria-hidden><span className="ear l" /><div className="blank-face" /><span className="ear r" /></div>;

export default function Browse({ profileId, onSwitchProfile, openId, onOpenChange, onDrive }: Props) {
  const me = profileById(profileId) ?? PROFILES[0];
  const [solid, setSolid] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  usePagePolish();

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => { if (!menuRef.current?.contains(e.target as Node)) setMenu(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [menu]);

  const current = openId ? byId(openId) : undefined;
  const contact = () => onOpenChange('contact:me');
  const jump = (key: string) => document.getElementById(`grp-${key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const [lineA, lineB] = profile.heroLine;
  const email = realLink(profile.links.email);
  const certified = certifications.filter(c => c.status === 'certified').map(c => c.short);
  const allSkills = skills.flatMap(g => g.skills);
  const count = (l: Level) => allSkills.filter(s => s.level === l).length;

  const groups: Record<SectionKey, () => ReactNode> = {
    experience: () => (
      <div id="grp-experience" key="experience">
        <GroupBar label={GROUPS.experience.title} note={GROUPS.experience.note} />
        {experience.map((x, i) => {
          const tech = realList(x.technologies);
          return (
            <Unit key={x.id} u={4} pos="" label={`${x.company}, ${real(x.role) ?? 'role'}`} className="card-unit xp"
              face={<>
                <Handle side="l" /><Handle side="r" />
                <Vent className="top" /><Vent className="bottom" />
                <div className="xp-when bezel">
                  <div className="bezel-top"><Tape>Node-{String(i + 1).padStart(2, '0')}</Tape><Power on={x.current} /></div>
                  <Lcd tone={x.current ? 'green' : 'blue'} lines={[x.current ? '● ACTIVE' : '○ ARCHIVED', real(x.period) ? <T>{x.period}</T> : x.current ? 'CURRENT ROLE' : 'PREVIOUS ROLE']} />
                  <Bays n={4} active={x.current} />
                  <span className={`state ${x.current ? 'on' : ''}`}><Leds leds={[{ c: x.current ? 'green' : 'blue', blink: x.current ? 'slow' : undefined }]} />{x.current ? 'Current role' : 'Previous role'}</span>
                </div>
                <div className="xp-body">
                  <h3>{x.company}</h3>
                  {real(x.role) && <div className="xp-role"><T>{x.role}</T></div>}
                  <p><T>{x.summary}</T></p>
                  {x.results.length > 0 && <ul className="xp-wins" aria-label="Highlights">{x.results.map(r => <li key={r}><Leds leds={[{ c: 'green' }]} />{r}</li>)}</ul>}
                  <ul className="xp-points">{realList(x.responsibilities).slice(0, 4).map(r => <li key={r}><T>{r}</T></li>)}</ul>
                </div>
                <div className="xp-side">
                  {tech.length > 0 && <><span className="side-k">Tools</span><div className="chips">{tech.map(s => <span key={s}>{s}</span>)}</div></>}
                  <button className="link-btn" onClick={() => onOpenChange(experienceTitles[i].id)}>More about this role <IconArrow /></button>
                </div>
              </>}
            />
          );
        })}
      </div>
    ),
    projects: () => (
      <div id="grp-projects" key="projects">
        <GroupBar label={GROUPS.projects.title} note={GROUPS.projects.note} />
        {projects.map((p, i) => {
          const built = p.architecture.filter(a => a.status === 'implemented').length;
          const live = built > 0;
          const liveLabel = built === p.architecture.length ? 'Running in production' : 'Partly in production';
          return (
            <Unit key={p.id} u={4} pos="" label={p.title} className="card-unit pj"
              face={<>
                <Handle side="l" /><Handle side="r" />
                <Vent className="top" /><Vent className="bottom" />
                <div className="pj-bezel">
                  <div className="bezel-top"><Tape>SVC-{p.number}</Tape><Leds leds={[{ c: live ? 'green' : 'blue', blink: 'slow' }, { c: 'amber', blink: 'activity' }, { c: 'green' }]} /></div>
                  <button className="pj-screen" onClick={() => onOpenChange(projectTitles[i].id)} aria-label={`${p.title}: see how it works`}>
                    <Diagram kind={p.diagram} compact />
                  </button>
                  <div className="bezel-foot"><Lcd tone={live ? 'green' : 'blue'} lines={[live ? 'PROD · HEALTHY' : 'LAB · VERIFIED']} /><Power on /></div>
                </div>
                <div className="pj-body">
                  <span className={`state ${live ? 'on' : 'lab'}`}><Leds leds={[{ c: live ? 'green' : 'blue', blink: 'slow' }]} />{live ? liveLabel : 'Built and tested in my lab'}</span>
                  <h3>{p.title}</h3>
                  <p className="pj-what">{p.businessView}</p>
                  <p className="pj-why">{p.whyItMatters}</p>
                  <div className="pj-foot">
                    <div className="chips">{p.technologies.slice(0, 5).map(s => <span key={s}>{s}</span>)}</div>
                    <button className="link-btn" onClick={() => onOpenChange(projectTitles[i].id)}>See how it works <IconArrow /></button>
                  </div>
                </div>
              </>}
            />
          );
        })}
      </div>
    ),
    skills: () => (
      <div id="grp-skills" key="skills">
        <GroupBar label={GROUPS.skills.title} note={GROUPS.skills.note} />
        <Unit u={6} pos="" label="Skills" className="card-unit sk"
          face={<>
            <Handle side="l" /><Handle side="r" />
            <div className="sk-top">
              <Lcd lines={[`${count('pro')} PROD · ${count('lab')} LAB · ${count('learn')} LEARNING`]} />
              <p className="sk-summary"><b>{count('pro')}</b> skills I've used at work · <b>{count('lab')}</b> I've built with in my own lab · <b>{count('learn')}</b> I'm learning now</p>
              <ul className="sk-legend" aria-label="Legend">{LEVELS.map(l => <li key={l.id}><i className={`sk-dot ${l.id}`} />{l.label}</li>)}</ul>
            </div>
            <div className="sk-board">
              {skills.map((g, gi) => (
                <div className="sk-module" key={g.title}>
                  <span className="eject l" aria-hidden /><span className="eject r" aria-hidden />
                  <div className="sk-head"><Tape>Slot {gi + 1}</Tape><h3>{g.title}</h3><Leds leds={[{ c: g.skills.some(s => s.level === 'pro') ? 'green' : 'blue', blink: 'slow' }]} /></div>
                  <ul>{g.skills.map(s => <li key={s.name} className={`sk-chip ${s.level}`} title={LEVELS.find(l => l.id === s.level)?.label}><i className={`sk-dot ${s.level}`} />{s.name}</li>)}</ul>
                </div>
              ))}
            </div>
          </>}
        />
      </div>
    ),
    certs: () => (
      <div id="grp-certs" key="certs">
        <GroupBar label={GROUPS.certs.title} note={GROUPS.certs.note} />
        <Unit u={4} pos="" label="Certifications" className="card-unit ct"
          face={
            <div className="ct-row">
              {certifications.map(c => (
                <button key={c.short} className={`cert-card ${c.status}`} onClick={() => onOpenChange(`cert:${c.short.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`)}>
                  <Screws />
                  <span className="cert-seal" aria-hidden>{c.status === 'certified' ? <IconCheck /> : <span className="keyhole" />}</span>
                  <span className="cert-issuer">{issuer(c.short)}</span>
                  <span className="cert-short">{c.short}</span>
                  <span className="cert-name">{c.name}</span>
                  <span className="cert-foot">
                    <span className={`cert-status ${c.status}`}><Leds leds={[{ c: c.status === 'certified' ? 'green' : c.status === 'in-progress' ? 'amber' : 'off', blink: c.status === 'in-progress' ? 'slow' : undefined }]} />{c.status === 'certified' ? 'Earned' : certStatusLabel[c.status]}</span>
                    <Lcd tone={c.status === 'certified' ? 'green' : c.status === 'in-progress' ? 'amber' : 'blue'} lines={[c.status === 'certified' ? 'KEY VALID' : c.status === 'in-progress' ? 'ENROLLING' : 'STANDBY']} />
                  </span>
                </button>
              ))}
            </div>
          }
        />
      </div>
    ),
    about: () => (
      <div id="grp-about" key="about">
        <GroupBar label={GROUPS.about.title} note={GROUPS.about.note} />
        <Unit u={4} pos="" label="About me" className="card-unit ab"
          face={<>
            <Handle side="l" /><Handle side="r" />
            <div className="ab-monitor">
              <div className="ab-screen">
                <div className="ab-lead">
                  <span className="ab-prompt">~/about-me</span>
                  <p>{profile.intro}</p>
                  <p className="ab-sub">{profile.valueProposition} {profile.careerDirection}</p>
                  <div className="ab-facts">
                    <div><span className="side-k">Education</span>{profile.education.map(e => <p key={e.title}><b>{e.title}</b><br />{[e.place, e.period].filter(Boolean).join(' · ')}</p>)}</div>
                    <div><span className="side-k">Achievements</span>{profile.achievements.map(a => <p key={a}><b>{a}</b></p>)}</div>
                  </div>
                </div>
                <div className="ab-principles">
                  {profile.principles.map((p, i) => <div key={p.title}><span className="p-n">0{i + 1}</span><h3>{p.title}</h3><p>{p.text}</p></div>)}
                </div>
              </div>
              <div className="ab-tray" aria-hidden><span className="keys" /><span className="pad" /></div>
            </div>
          </>}
        />
      </div>
    ),
  };

  return (
    <div className="page-in dc">
      <div className="hall" aria-hidden><div className="hall-rack l" /><div className="hall-rack r" /></div>

      <header className={`nav${solid ? ' solid' : ''}`}>
        <a className="wordmark" href="#/" onClick={e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
          <span className="mark" aria-hidden>{profile.initials}</span>{profile.name}
        </a>
        <ul className="nav-links">
          {me.sections.map(k => <li key={k}><button onClick={() => jump(k)}>{GROUPS[k].title}</button></li>)}
        </ul>
        <div className="nav-right">
          <button className="nav-tour" onClick={onDrive}><IconCube />Interactive tour</button>
          <button className="btn small" onClick={contact}>Contact</button>
          <div className="nav-profile-wrap" ref={menuRef}>
            <button className="nav-profile" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(m => !m)} aria-label={`Viewing as ${me.name}. Switch`}>
              <Avatar hue={me.hue} face={me.face} /><span className="caret" aria-hidden>▾</span>
            </button>
            {menu && (
              <div className="menu" role="menu">
                {PROFILES.filter(p => p.id !== me.id).map(p => (
                  <button key={p.id} role="menuitem" onClick={() => { setMenu(false); onSwitchProfile(p.id); }}><Avatar hue={p.hue} face={p.face} />{p.name}</button>
                ))}
                <hr />
                <button role="menuitem" onClick={() => { setMenu(false); onSwitchProfile(); }}>Change who's viewing</button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main id="main" className="rack-wrap">
        <div className="rack">
          <div className="rack-cap"><span className="cap-plate">SC SYSTEMS</span><span className="cap-id">{profile.name.toUpperCase()} · {profile.links.location.toUpperCase()}</span><Leds leds={[{ c: 'green' }, { c: 'green', blink: 'slow' }]} /></div>
          <div className="rack-body">
            <span className="rail l" aria-hidden /><span className="rail r" aria-hidden />

            {/* the controller: identity and the live deploy console */}
            <section className="unit hero-unit" style={hVar(8)} aria-label="Introduction">
              <div className="unit-row">
                <span className="ear l" aria-hidden />
                <div className="face hero-face">
                  <div className="hero-l hero-copy">
                    <div className="hero-plate"><Tape>{profile.headline}</Tape><Leds leds={[{ c: 'green' }, { c: 'green', blink: 'activity' }, { c: 'blue', blink: 'slow' }]} /><span className="f-dim">{me.kicker}</span></div>
                    <h1>{lineA} <span className="grad">{lineB}</span></h1>
                    <p className="lede">{me.lede}</p>
                    <div className="hero-meta">
                      <span className="live">{profile.availability}</span>
                      <span>{profile.links.location}</span>
                      {certified.length > 0 && <span>{certified.join(' · ')} certified</span>}
                      {profile.achievements.map(a => <span key={a} className="award">{a.split(' · ')[0]} finalist</span>)}
                    </div>
                    <div className="hero-cta">
                      <button className="btn primary" onClick={contact}><IconMail />Get in touch</button>
                      <CvLink className="btn" label="Résumé" icon />
                      <button className="btn" onClick={onDrive}><IconCube />Interactive tour</button>
                    </div>
                  </div>
                  <div className="lcd-wrap">
                    <div className="lcd"><Console /></div>
                    <p className="lcd-caption"><Leds leds={[{ c: 'green', blink: 'slow' }]} />Live: this website deploying itself through the automated pipeline I built.</p>
                  </div>
                </div>
                <span className="ear r" aria-hidden />
              </div>
            </section>

            {me.sections.map(k => groups[k]())}

            <Blank />

            <section className="unit uplink" style={hVar(3)} aria-label="Contact" id="grp-contact" data-reveal>
              <div className="unit-row">
                <span className="ear l" aria-hidden />
                <div className="face">
                  <Handle side="l" /><Handle side="r" />
                  <span className="f-main">
                    <span className="up-head"><Tape>Contact · Uplink</Tape><Lcd lines={['LINK UP · ACCEPTING CONNECTIONS']} /></span>
                    <span className="up-title">Let's work together</span>
                    <span className="f-dim">{profile.availability}. Email is the fastest way to reach me.</span>
                  </span>
                  <span className="uplinks">
                    <button className="uport" onClick={contact}><Leds leds={[{ c: 'green', blink: 'activity' }]} /><IconMail />Email me</button>
                    <ExtLink href={profile.links.linkedin} className="uport" label="LinkedIn"><Leds leds={[{ c: 'green', blink: 'activity' }]} /><IconLinkedin />LinkedIn</ExtLink>
                    <ExtLink href={profile.links.github} className="uport" label="GitHub"><Leds leds={[{ c: 'green', blink: 'activity' }]} /><IconGithub />GitHub</ExtLink>
                    {CV_READY && <a className="uport" href={profile.links.cv} download><Leds leds={[{ c: 'green' }]} /><IconDownload />Résumé</a>}
                  </span>
                </div>
                <span className="ear r" aria-hidden />
              </div>
            </section>

            <div className="unit pdu" style={hVar(1)} aria-hidden>
              <div className="unit-row">
                <span className="ear l" />
                <div className="face"><span className="outlets">{Array.from({ length: 8 }, (_, i) => <i key={i} />)}</span><Leds leds={[{ c: 'green' }, { c: 'green' }]} /></div>
                <span className="ear r" />
              </div>
            </div>
          </div>
          <div className="rack-feet" aria-hidden><i /><i /></div>
        </div>
      </main>

      <footer className="footer">
        <div className="links">
          {email && <a className="icon-btn" href={`mailto:${email}`} aria-label="Email"><IconMail /></a>}
          <ExtLink href={profile.links.linkedin} className="icon-btn" label="LinkedIn"><IconLinkedin /></ExtLink>
          <ExtLink href={profile.links.github} className="icon-btn" label="GitHub"><IconGithub /></ExtLink>
        </div>
        <p>© {new Date().getFullYear()} {profile.name} · {profile.links.location}</p>
        <p>Built with React and Three.js · deployed by Jenkins → Docker → Nginx · build <code>{__BUILD_SHA__}</code></p>
      </footer>

      {current && <DetailModal t={current} onClose={() => onOpenChange(undefined)} />}
    </div>
  );
}
