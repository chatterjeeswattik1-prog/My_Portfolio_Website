import { useEffect, useRef, useState, type ReactNode } from 'react';
import { PROFILES, profileById, byId, projectTitles, experienceTitles, type ProfileId, type SectionKey } from '../data/catalog';
import { profile } from '../content/profile';
import { experience } from '../content/experience';
import { projects } from '../content/projects';
import { skills, type Level } from '../content/skills';
import { certifications, rhcsaPitch } from '../content/certifications';
import { real, realList, realLink } from '../lib/content';
import { usePagePolish } from '../lib/fx';
import { L } from '../i18n';
import Console from '../components/Console';
import Avatar from '../components/Avatar';
import Diagram from '../components/Diagram';
import DetailModal from '../components/DetailModal';
import LangSwitch from '../components/LangSwitch';
import Lightbox from '../components/Lightbox';
import { photoById, photosForAchievement, portrait, type Photo } from '../content/photos';
import Unit, { Leds, Tape } from '../components/rack/Unit';
import { Lcd, Bays, Vent, Handle, Power, Screws } from '../components/rack/Hardware';
import { CvLink, ExtLink, CV_READY, T } from '../components/Links';
import { IconCube, IconMail, IconLinkedin, IconGithub, IconArrow, IconDownload, IconCheck, IconMenu, IconClose, IconStar } from '../components/Icons';

interface Props {
  profileId: ProfileId;
  onSwitchProfile: (id?: ProfileId) => void;
  openId?: string;
  onOpenChange: (id?: string) => void;
  onDrive: () => void;
}

const GROUPS: Record<SectionKey, { title: string; note: string }> = {
  experience: { title: L('Experience', 'Erfahrung'), note: L('Where I’ve made an impact', 'Wo ich etwas bewegt habe') },
  projects: { title: L('Projects', 'Projekte'), note: L('Things I’ve designed and built', 'Was ich entworfen und gebaut habe') },
  skills: { title: L('Skills', 'Skills'), note: L('What I work with, and where I’ve used it', 'Womit ich arbeite und wo ich es eingesetzt habe') },
  certs: { title: L('Certification', 'Zertifizierung'), note: L('Red Hat Certified System Administrator · perfect score', 'Red Hat Certified System Administrator · perfekte Punktzahl') },
  about: { title: L('About me', 'Über mich'), note: L('Who I am and how I work', 'Wer ich bin und wie ich arbeite') },
};
const LEVELS: { id: Level; label: string }[] = [
  { id: 'pro', label: L('Used at work', 'Im Beruf eingesetzt') },
  { id: 'lab', label: L('Built with it in my own lab', 'In eigenen Projekten genutzt') },
  { id: 'learn', label: L('Learning it now', 'Lerne ich gerade') },
];
/** The impact numbers, straight from the CV: production results, then recognition. */
const IMPACT = [
  {
    label: L('In production · Alcove Realty', 'Im Produktivbetrieb · Alcove Realty'),
    tiles: [
      { big: '0', unit: L('min', 'Min.'), text: L('of downtime to date', 'Ausfallzeit bisher'), tone: 'green' as const },
      { big: '1', unit: L('day', 'Tag'), text: L('to move the whole system from Windows Server to Linux, with zero downtime', 'für den kompletten Umzug von Windows Server auf Linux, ohne Ausfall'), tone: 'green' as const },
      { big: '0', unit: L('bytes', 'Bytes'), text: L('of data lost recovering from a catastrophic system failure', 'Datenverlust bei der Wiederherstellung nach einem Totalausfall'), tone: 'green' as const },
      { big: '20+', unit: L('modules', 'Module'), text: L('shipped on a 50,000+ line enterprise platform', 'ausgeliefert auf einer Unternehmensplattform mit über 50.000 Zeilen'), tone: 'green' as const },
    ],
  },
  {
    label: L('Recognition', 'Auszeichnungen'),
    tiles: [
      { big: '300', unit: '/300', text: L('on the RHCSA, Red Hat’s hands-on exam: a perfect score', 'in der RHCSA, der praktischen Red-Hat-Prüfung: die perfekte Punktzahl'), tone: 'amber' as const },
      { photo: 'ai-award', big: 'AI', unit: L('award', 'Award'), text: L('Core Team AI Award 2026, for driving AI adoption across Alcove Realty', 'Core Team AI Award 2026 für die Einführung von KI bei Alcove Realty'), tone: 'amber' as const },
      { photo: 'sih-prototype', big: 'SIH', unit: '2025', text: L('Grand Finalist, Smart India Hackathon (AICTE, Ministry of Education)', 'Grand Finalist, Smart India Hackathon (AICTE, Bildungsministerium)'), tone: 'amber' as const },
      { photo: 'incubes-team', big: '₹40', unit: 'lakh', text: L('valuation: startup incubated at the InCubES 2025 Investor Summit', 'Bewertung: Startup beim InCubES 2025 Investor Summit inkubiert'), tone: 'amber' as const },
    ],
  },
];
/** Hackathon builds get a different status line than lab projects. */
const HACKATHON = new Set(['suryadut', 'parashurama']);
const hVar = (h: number) => ({ ['--h' as string]: h } as React.CSSProperties);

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
  const [sheet, setSheet] = useState(false);
  const [photo, setPhoto] = useState<Photo | null>(null);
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
    const close = (e: Event) => { if (!menuRef.current?.contains(e.target as Node)) setMenu(false); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [menu]);
  useEffect(() => {
    document.body.style.overflow = sheet ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [sheet]);

  const current = openId ? byId(openId) : undefined;
  const contact = () => { setSheet(false); onOpenChange('contact:me'); };
  const jump = (key: string) => { setSheet(false); document.getElementById(`grp-${key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const [lineA, lineB] = profile.heroLine;
  const email = realLink(profile.links.email);
  const rhcsa = certifications.find(c => c.short === 'RHCSA');
  const allSkills = skills.flatMap(g => g.skills);
  const count = (l: Level) => allSkills.filter(s => s.level === l).length;
  const resume = L('Résumé', 'Lebenslauf');

  const groups: Record<SectionKey, () => ReactNode> = {
    experience: () => (
      <div id="grp-experience" key="experience">
        <GroupBar label={GROUPS.experience.title} note={GROUPS.experience.note} />
        {experience.map((x, i) => {
          const tech = realList(x.technologies);
          return (
            <Unit key={x.id} u={4} pos="" label={`${x.company}, ${x.role}`} className="card-unit xp"
              face={<>
                <Handle side="l" /><Handle side="r" />
                <Vent className="top" /><Vent className="bottom" />
                <div className="xp-when bezel">
                  <div className="bezel-top"><Tape>Node-{String(i + 1).padStart(2, '0')}</Tape><Power on={x.current} /></div>
                  <Lcd tone={x.current ? 'green' : 'blue'} lines={[x.current ? L('● ACTIVE', '● AKTIV') : L('○ COMPLETED', '○ ABGESCHLOSSEN'), <T key="p">{x.period}</T>]} />
                  <Bays n={4} active={x.current} />
                  <span className={`state ${x.current ? 'on' : ''}`}><Leds leds={[{ c: x.current ? 'green' : 'blue', blink: x.current ? 'slow' : undefined }]} />{x.current ? L('Current role', 'Aktuelle Rolle') : L('Previous role', 'Vorherige Rolle')}</span>
                  {x.awards?.map(a => {
                    const ph = x.awardPhoto ? photoById(x.awardPhoto) : undefined;
                    return ph
                      ? <button key={a} className="xp-award has-photo" onClick={() => setPhoto(ph)} aria-label={`${a}: ${L('view photo', 'Foto ansehen')}`}><img src={ph.src} alt="" loading="lazy" style={{ objectPosition: ph.focus }} /><span><IconStar />{a}</span></button>
                      : <span key={a} className="xp-award"><IconStar />{a}</span>;
                  })}
                </div>
                <div className="xp-body">
                  <h3>{x.company}</h3>
                  {real(x.role) && <div className="xp-role"><T>{x.role}</T></div>}
                  <p><T>{x.summary}</T></p>
                  {x.results.length > 0 && <ul className="xp-wins" aria-label={L('Impact', 'Wirkung')}>{x.results.map(r => <li key={r}><Leds leds={[{ c: 'green' }]} />{r}</li>)}</ul>}
                  <ul className="xp-points">{realList(x.responsibilities).slice(0, 4).map(r => <li key={r}><T>{r}</T></li>)}</ul>
                </div>
                <div className="xp-side">
                  {tech.length > 0 && <><span className="side-k">{L('Tools', 'Werkzeuge')}</span><div className="chips">{tech.map(s => <span key={s}>{s}</span>)}</div></>}
                  <button className="link-btn" onClick={() => onOpenChange(experienceTitles[i].id)}>{L('More about this role', 'Mehr zu dieser Rolle')} <IconArrow /></button>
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
        <p className="swipe-hint" aria-hidden>{L('Swipe for more →', 'Wischen für mehr →')}</p>
        <div className="pj-list">
        {projects.map((p, i) => {
          const ph = p.photo ? photoById(p.photo) : undefined;
          const built = p.architecture.filter(a => a.status === 'implemented').length;
          const live = built > 0;
          const liveLabel = built === p.architecture.length ? L('Running in production', 'Im Produktivbetrieb') : L('Partly in production', 'Teilweise produktiv');
          return (
            <Unit key={p.id} u={4} pos="" label={p.title} className="card-unit pj"
              face={<>
                <Handle side="l" /><Handle side="r" />
                <Vent className="top" /><Vent className="bottom" />
                <div className="pj-bezel">
                  <div className="bezel-top"><Tape>SVC-{p.number}</Tape><Leds leds={[{ c: live ? 'green' : 'blue', blink: 'slow' }, { c: 'amber', blink: 'activity' }, { c: 'green' }]} /></div>
                  <button className="pj-screen" onClick={() => onOpenChange(projectTitles[i].id)} aria-label={`${p.title}: ${L('see how it works', 'so funktioniert es')}`}>
                    {ph ? <img className="pj-photo" src={ph.src} alt={ph.caption} loading="lazy" style={{ objectPosition: ph.focus }} /> : <Diagram kind={p.diagram} compact />}
                  </button>
                  <div className="bezel-foot"><Lcd tone={live ? 'green' : 'blue'} lines={[live ? L('PROD · HEALTHY', 'PRODUKTIV · OK') : L('LAB · VERIFIED', 'LABOR · GEPRÜFT')]} /><Power on /></div>
                </div>
                <div className="pj-body">
                  <span className={`state ${live ? 'on' : 'lab'}`}><Leds leds={[{ c: live ? 'green' : 'blue', blink: 'slow' }]} />{live ? liveLabel : HACKATHON.has(p.id) ? L('Hackathon prototype', 'Hackathon-Prototyp') : L('Built and running in my lab', 'Im eigenen Labor gebaut und in Betrieb')}</span>
                  <h3>{p.title}</h3>
                  <p className="pj-status">{p.status}</p>
                  <p className="pj-what">{p.businessView}</p>
                  <ul className="pj-hl">{p.highlights.map(h => <li key={h}><Leds leds={[{ c: live ? 'green' : 'blue' }]} />{h}</li>)}</ul>
                  {p.photos && p.photos.some(id => id !== p.photo) && (
                    <div className="photo-strip">{p.photos.filter(id => id !== p.photo).map(photoById).filter((x): x is Photo => !!x).map(ph => (
                      <button key={ph.id} onClick={() => setPhoto(ph)} aria-label={`${ph.title}: ${L('view photo', 'Foto ansehen')}`}><img src={ph.src} alt="" loading="lazy" style={{ objectPosition: ph.focus }} /><span>{ph.title}</span></button>
                    ))}</div>
                  )}
                  <div className="pj-foot">
                    <div className="chips">{p.technologies.slice(0, 6).map(s => <span key={s}>{s}</span>)}</div>
                    <div className="pj-links">
                      {p.internal && <span className="link-btn is-internal" title={p.internal}>{p.internal}</span>}
                      <ExtLink href={p.github} className="link-btn" label="GitHub"><IconGithub />GitHub</ExtLink>
                      <ExtLink href={p.docs} className="link-btn" label={L('Docs', 'Doku')}>{L('Docs', 'Doku')}</ExtLink>
                      {p.links?.map(l => <ExtLink key={l.label} href={l.href} className="link-btn" label={l.label}>{l.label}</ExtLink>)}
                      <button className="link-btn" onClick={() => onOpenChange(projectTitles[i].id)}>{L('See how it works', 'So funktioniert es')} <IconArrow /></button>
                    </div>
                  </div>
                </div>
              </>}
            />
          );
        })}
        </div>
      </div>
    ),
    skills: () => (
      <div id="grp-skills" key="skills">
        <GroupBar label={GROUPS.skills.title} note={GROUPS.skills.note} />
        <Unit u={6} pos="" label={GROUPS.skills.title} className="card-unit sk"
          face={<>
            <Handle side="l" /><Handle side="r" />
            <div className="sk-top">
              <Lcd lines={[`${count('pro')} ${L('PROD', 'BERUF')} · ${count('lab')} ${L('LAB', 'LABOR')} · ${count('learn')} ${L('LEARNING', 'LERNEN')}`]} />
              <p className="sk-summary">{L(
                <><b>{count('pro')}</b> skills I’ve used at work · <b>{count('lab')}</b> I’ve built with in my own lab · <b>{count('learn')}</b> I’m learning now</>,
                <><b>{count('pro')}</b> Skills im Beruf eingesetzt · <b>{count('lab')}</b> in eigenen Projekten genutzt · <b>{count('learn')}</b> lerne ich gerade</>,
              )}</p>
              <ul className="sk-legend" aria-label={L('Legend', 'Legende')}>{LEVELS.map(l => <li key={l.id}><i className={`sk-dot ${l.id}`} />{l.label}</li>)}</ul>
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
        {certifications.map(c => (
          <Unit key={c.short} u={6} pos="" label={c.name} className="card-unit rh"
            face={<>
              <Handle side="l" /><Handle side="r" />
              <Vent className="top" /><Vent className="bottom" />
              <div className="rh-badge">
                <Screws />
                <span className="rh-seal" aria-hidden>
                  <span className="rh-ring" />
                  <span className="rh-core"><IconCheck /><b>{c.short}</b>{c.score && <small>{c.score}</small>}</span>
                </span>
                <span className="rh-issuer">{c.issuer} · {L('Certified', 'Zertifiziert')}</span>
                <Lcd lines={[c.score ? `${L('SCORE', 'PUNKTE')} ${c.score}` : L('KEY VALID', 'SCHLÜSSEL GÜLTIG'), c.exam ? `${L('EXAM', 'PRÜFUNG')} ${c.exam} · ${L('PASS', 'BESTANDEN')}` : '']} />
                <ExtLink href={c.verify} className="btn rh-verify" label={L('Verify on Credly', 'Bei Credly prüfen')}><IconCheck />{L('Verify on Credly', 'Bei Credly prüfen')}</ExtLink>
              </div>
              <div className="rh-body">
                <span className="state on"><Leds leds={[{ c: 'green', blink: 'slow' }]} />{c.score ? L(`Earned with a perfect score · ${c.score}`, `Mit perfekter Punktzahl bestanden · ${c.score}`) : L('Earned', 'Bestanden')}</span>
                <h3>{c.name}</h3>
                <p className="rh-claim">{rhcsaPitch.claim}</p>
                <div className="rh-why">
                  {rhcsaPitch.why.map(w => <div key={w.big}><b>{w.big}</b><span>{w.text}</span></div>)}
                </div>
                <div className="rh-proves">
                  <span className="side-k">{L('What it proves I can do', 'Was sie belegt')}</span>
                  <div className="chips">{rhcsaPitch.proves.map(x => <span key={x}>{x}</span>)}</div>
                </div>
              </div>
            </>}
          />
        ))}
      </div>
    ),
    about: () => (
      <div id="grp-about" key="about">
        <GroupBar label={GROUPS.about.title} note={GROUPS.about.note} />
        <Unit u={4} pos="" label={GROUPS.about.title} className="card-unit ab"
          face={<>
            <Handle side="l" /><Handle side="r" />
            <div className="ab-monitor">
              <div className="ab-screen">
                <div className="ab-lead">
                  <div className="ab-who"><img src={portrait.src} alt={portrait.alt} loading="lazy" /><div><span className="ab-prompt">~/{L('about-me', 'ueber-mich')}</span><b>{profile.name}</b><span>{profile.headline}</span></div></div>
                  <p>{profile.intro}</p>
                  <p className="ab-sub">{profile.valueProposition} {profile.careerDirection}</p>
                  <div className="ab-facts">
                    <div><span className="side-k">{L('Education', 'Ausbildung')}</span>{profile.education.map(e => <p key={e.title}><b>{e.title}</b><br />{[e.place, e.period].filter(Boolean).join(' · ')}</p>)}</div>
                    <div><span className="side-k">{L('Achievements', 'Erfolge')}</span>{profile.achievements.map(a => {
                      const phs = photosForAchievement(a);
                      return <div key={a} className="ach"><p><b>{a}</b></p>{phs.length > 0 && <div className="ach-photos">{phs.map(ph => <button key={ph.id} onClick={() => setPhoto(ph)} aria-label={`${ph.title}: ${L('view photo', 'Foto ansehen')}`}><img src={ph.src} alt="" loading="lazy" style={{ objectPosition: ph.focus }} /></button>)}</div>}</div>;
                    })}</div>
                    <div><span className="side-k">{L('Languages', 'Sprachen')}</span><p><b>{profile.languages.map(l => l.name).join(' · ')}</b></p></div>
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

      <header className={`nav${solid || sheet ? ' solid' : ''}`}>
        <button className="nav-burger" aria-label={sheet ? L('Close menu', 'Menü schließen') : L('Open menu', 'Menü öffnen')} aria-expanded={sheet} onClick={() => setSheet(s => !s)}>{sheet ? <IconClose /> : <IconMenu />}</button>
        <a className="wordmark" href="#/" onClick={e => { e.preventDefault(); setSheet(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
          <span className="mark" aria-hidden>{profile.initials}</span><span className="wm-name">{profile.name}</span>
        </a>
        <ul className="nav-links">
          {me.sections.map(k => <li key={k}><button onClick={() => jump(k)}>{GROUPS[k].title}</button></li>)}
        </ul>
        <div className="nav-right">
          <LangSwitch className="nav-lang" />
          <button className="nav-tour" onClick={onDrive}><IconCube />{L('Interactive tour', 'Interaktive Tour')}</button>
          <button className="btn small" onClick={contact}>{L('Contact', 'Kontakt')}</button>
          <div className="nav-profile-wrap" ref={menuRef}>
            <button className="nav-profile" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(m => !m)} aria-label={`${L('Viewing as', 'Ansicht als')} ${me.name}`}>
              <Avatar hue={me.hue} face={me.face} /><span className="caret" aria-hidden>▾</span>
            </button>
            {menu && (
              <div className="menu" role="menu">
                {PROFILES.filter(p => p.id !== me.id).map(p => (
                  <button key={p.id} role="menuitem" onClick={() => { setMenu(false); onSwitchProfile(p.id); }}><Avatar hue={p.hue} face={p.face} />{p.name}</button>
                ))}
                <hr />
                <button role="menuitem" onClick={() => { setMenu(false); onSwitchProfile(); }}>{L('Change who’s viewing', 'Ansicht wechseln')}</button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* mobile menu sheet */}
      <div className={`nav-sheet${sheet ? ' open' : ''}`} aria-hidden={!sheet}>
        <nav aria-label={L('Sections', 'Bereiche')}>
          {me.sections.map(k => <button key={k} tabIndex={sheet ? 0 : -1} onClick={() => jump(k)}>{GROUPS[k].title}<IconArrow /></button>)}
          <button tabIndex={sheet ? 0 : -1} onClick={contact}>{L('Contact', 'Kontakt')}<IconArrow /></button>
        </nav>
        <div className="sheet-actions">
          <button className="btn primary" tabIndex={sheet ? 0 : -1} onClick={() => { setSheet(false); onDrive(); }}><IconCube />{L('Play the interactive tour', 'Interaktive Tour spielen')}</button>
          <CvLink className="btn" label={resume} icon />
          <div className="sheet-lang"><span>{L('Language', 'Sprache')}</span><LangSwitch /></div>
          <button className="btn ghost" tabIndex={sheet ? 0 : -1} onClick={() => { setSheet(false); onSwitchProfile(); }}>{L('Change who’s viewing', 'Ansicht wechseln')}</button>
        </div>
      </div>

      <main id="main" className="rack-wrap">
        <div className="rack">
          <div className="rack-cap"><span className="cap-plate">SC SYSTEMS</span><span className="cap-id">{profile.name.toUpperCase()} · {profile.links.location.toUpperCase()}</span><Leds leds={[{ c: 'green' }, { c: 'green', blink: 'slow' }]} /></div>
          <div className="rack-body">
            <span className="rail l" aria-hidden /><span className="rail r" aria-hidden />

            {/* the controller: identity and the live deploy console */}
            <section className="unit hero-unit" style={hVar(8)} aria-label={L('Introduction', 'Einleitung')}>
              <div className="unit-row">
                <span className="ear l" aria-hidden />
                <div className="face hero-face">
                  <div className="hero-l hero-copy">
                    <div className="hero-id">
                      <span className="hero-photo"><img src={portrait.src} alt={portrait.alt} /><i aria-hidden /></span>
                      <div><b>{profile.name}</b><span>{profile.headline} · {profile.links.location}</span></div>
                    </div>
                    <div className="hero-plate"><Tape>{profile.headline}</Tape><Leds leds={[{ c: 'green' }, { c: 'green', blink: 'activity' }, { c: 'blue', blink: 'slow' }]} /><span className="f-dim">{me.kicker}</span></div>
                    <h1>{lineA} <span className="grad">{lineB}</span></h1>
                    <p className="lede lede-long">{me.lede}</p>
                    <p className="lede lede-short">{profile.tagline}</p>
                    <div className="hero-meta">
                      <span className="live">{profile.availability}</span>
                      <span>{profile.links.location}</span>
                      {rhcsa && <span className="award">RHCSA {rhcsa.score ?? L('certified', 'zertifiziert')}</span>}
                      <span className="award">Core Team AI Award 2026</span>
                      <span className="award">{L('SIH 2025 Grand Finalist', 'SIH 2025 Grand Finalist')}</span>
                      <span>{L('English & Deutsch', 'Deutsch & Englisch')}</span>
                    </div>
                    <div className="hero-cta">
                      <button className="btn primary" onClick={contact}><IconMail />{L('Get in touch', 'Kontakt aufnehmen')}</button>
                      <CvLink className="btn" label={resume} icon />
                      <button className="btn" onClick={onDrive}><IconCube />{L('Interactive tour', 'Interaktive Tour')}</button>
                    </div>
                  </div>
                  <div className="lcd-wrap">
                    <div className="lcd"><Console /></div>
                    <p className="lcd-caption"><Leds leds={[{ c: 'green', blink: 'slow' }]} />{L('Live: this website deploying itself through the automated pipeline I built.', 'Live: diese Website rollt sich selbst über die von mir gebaute Pipeline aus.')}</p>
                  </div>
                </div>
                <span className="ear r" aria-hidden />
              </div>
            </section>

            {/* proof in production: the impact numbers */}
            <section className="unit card-unit impact" style={hVar(3)} aria-label={L('Proof in production', 'Belege aus dem Betrieb')} data-reveal>
              <div className="unit-row">
                <span className="ear l" aria-hidden />
                <div className="face">
                  <Handle side="l" /><Handle side="r" />
                  <div className="impact-head"><Tape>{L('Proof in production', 'Belege aus dem Betrieb')}</Tape><span className="f-dim">{L('Results and recognition, from my CV', 'Ergebnisse und Auszeichnungen, laut Lebenslauf')}</span></div>
                  {IMPACT.map(row => (
                    <div key={row.label} className="impact-row">
                      <span className="side-k">{row.label}</span>
                      <div className="impact-grid">
                        {row.tiles.map(m => {
                          const ph = 'photo' in m && m.photo ? photoById(m.photo) : undefined;
                          return (
                            <div key={m.text} className={`impact-tile ${m.tone}${ph ? ' has-photo' : ''}`}>
                              <span className="impact-num"><b>{m.big}</b><small>{m.unit}</small></span>
                              <span className="impact-text">{m.text}</span>
                              {ph && <button className="impact-photo" onClick={() => setPhoto(ph)} aria-label={`${ph.title}: ${L('view photo', 'Foto ansehen')}`}><img src={ph.src} alt="" loading="lazy" style={{ objectPosition: ph.focus }} /><span>{L('View photo', 'Foto ansehen')}</span></button>}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
                <span className="ear r" aria-hidden />
              </div>
            </section>

            {me.sections.map(k => groups[k]())}

            <Blank />

            <section className="unit uplink" style={hVar(3)} aria-label={L('Contact', 'Kontakt')} id="grp-contact" data-reveal>
              <div className="unit-row">
                <span className="ear l" aria-hidden />
                <div className="face">
                  <Handle side="l" /><Handle side="r" />
                  <span className="f-main">
                    <span className="up-head"><Tape>{L('Contact · Uplink', 'Kontakt · Uplink')}</Tape><Lcd lines={[L('LINK UP · ACCEPTING CONNECTIONS', 'VERBUNDEN · BEREIT')]} /></span>
                    <span className="up-title">{L('Let’s keep your production boring.', 'Lassen Sie uns Ihre Produktion langweilig halten.')}</span>
                    <span className="f-dim">{profile.availability}. {L('Email is the fastest way to reach me, in English or German.', 'Am schnellsten per E-Mail, auf Deutsch oder Englisch.')}</span>
                  </span>
                  <span className="uplinks">
                    <button className="uport" onClick={contact}><Leds leds={[{ c: 'green', blink: 'activity' }]} /><IconMail />{L('Email me', 'E-Mail')}</button>
                    <ExtLink href={profile.links.linkedin} className="uport" label="LinkedIn"><Leds leds={[{ c: 'green', blink: 'activity' }]} /><IconLinkedin />LinkedIn</ExtLink>
                    <ExtLink href={profile.links.github} className="uport" label="GitHub"><Leds leds={[{ c: 'green', blink: 'activity' }]} /><IconGithub />GitHub</ExtLink>
                    {CV_READY && <a className="uport" href={profile.links.cv} download><Leds leds={[{ c: 'green' }]} /><IconDownload />{L('CV · English', 'Lebenslauf · Englisch')}</a>}
                    {CV_READY && <a className="uport" href={profile.links.cvDe} download><Leds leds={[{ c: 'green' }]} /><IconDownload />{L('CV · Deutsch', 'Lebenslauf · Deutsch')}</a>}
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
          <LangSwitch />
        </div>
        <p>© {new Date().getFullYear()} {profile.name} · {profile.links.location}</p>
        <p>{L('Built with React and Three.js · deployed by Jenkins → Docker → Nginx', 'Gebaut mit React und Three.js · ausgerollt über Jenkins → Docker → Nginx')} · build <code>{__BUILD_SHA__}</code></p>
      </footer>

      {current && <DetailModal t={current} onClose={() => onOpenChange(undefined)} />}
      {photo && <Lightbox photo={photo} onClose={() => setPhoto(null)} />}
    </div>
  );
}
