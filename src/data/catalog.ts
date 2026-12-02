// ---------------------------------------------------------------
// Turns the content files into "titles" (cards) and per-profile rows.
// Edit your facts in src/content/*; edit ordering and copy here.
// ---------------------------------------------------------------
import { profile } from '../content/profile';
import { experience } from '../content/experience';
import { projects } from '../content/projects';
import { skills, type Level } from '../content/skills';
import { certifications, certStatusLabel } from '../content/certifications';
import { real, realList } from '../lib/content';

export type Kind = 'project' | 'experience' | 'skill' | 'skillgroup' | 'cert' | 'principle' | 'roadmap' | 'contact' | 'drive' | 'about';
export type IconName = 'shield' | 'heart' | 'branch' | 'server' | 'cube' | 'zap' | 'gear' | 'doc' | 'mail' | 'play' | 'pin';

export interface Title {
  id: string;            // "<kind>:<slug>", also used in URLs
  kind: Kind;
  ref: string;           // slug into the content file
  title: string;
  kicker: string;
  blurb: string;
  tags: string[];
  hue: number;
  icon: IconName;
  flag?: { text: string; mint?: boolean };
  level?: Level;
  progress?: 'done' | 'going';
  diagram?: import('../content/projects').Project['diagram'];
  glyph?: string;
  points?: string[];
}

const projectIcon: Record<string, IconName> = { 'zero-trust': 'shield', rcadp: 'heart', 'deploy-automation': 'branch', suryadut: 'zap' };
const projectHue: Record<string, number> = { 'zero-trust': 205, rcadp: 220, 'deploy-automation': 180, suryadut: 40 };

export const projectTitles: Title[] = projects.map(p => {
  const kinds = new Set(p.architecture.map(a => a.status));
  return {
    id: `project:${p.id}`, kind: 'project', ref: p.id, title: p.title,
    kicker: `Project ${p.number}`, blurb: p.businessView, tags: p.technologies.slice(0, 4),
    hue: projectHue[p.id] ?? 190, icon: projectIcon[p.id] ?? 'cube', diagram: p.diagram,
    flag: kinds.has('implemented') ? { text: 'In production', mint: true } : { text: 'Lab build' },
  };
});

export const experienceTitles: Title[] = experience.map((x, i) => ({
  id: `experience:${x.id}`, kind: 'experience', ref: x.id, title: x.company,
  kicker: real(x.role) ?? 'Role', blurb: x.summary, tags: x.technologies.filter(t => real(t)).slice(0, 4),
  hue: i === 0 ? 190 : 215, icon: i === 0 ? 'server' : 'gear',
  flag: x.current ? { text: 'Current', mint: true } : undefined,
  points: realList(x.responsibilities).slice(0, 4),
}));

const skillIcon = (group: string): IconName =>
  /linux/i.test(group) ? 'server' : /devops/i.test(group) ? 'branch' : /cloud/i.test(group) ? 'zap' : /program/i.test(group) ? 'doc' : 'cube';

const allSkills = skills.flatMap(g => g.skills.map(s => ({ ...s, group: g.title })));
const levelRank: Record<Level, number> = { pro: 0, lab: 1, learn: 2 };

/** A terminal-style glyph per skill so the Top 10 posters don't all look alike. */
const GLYPHS: Record<string, string> = {
  linux: '$ uname', 'red hat enterprise linux': '$ dnf', ubuntu: '$ apt', ssh: '$ ssh', systemd: '$ systemctl',
  git: '$ git', docker: '$ docker', python: '>>> py', flask: '@app', sql: 'SELECT', mysql: '$ mysql',
  firewalld: '$ firewall-cmd', jenkins: '$ jenkins', aws: '$ aws', ansible: '$ ansible',
};
const glyph = (name: string) => GLYPHS[name.toLowerCase()] ?? `$ ${name.toLowerCase().split(/\s+/)[0]}`;

/** Ten skills, strongest evidence first, preserving your order within each level. */
export const topSkillTitles: Title[] = [...allSkills]
  .sort((a, b) => levelRank[a.level] - levelRank[b.level])
  .slice(0, 10)
  .map((s, i) => ({
    id: `skill:${slug(s.name)}`, kind: 'skill', ref: s.name, title: s.name, kicker: '', glyph: glyph(s.name),
    blurb: '', tags: [s.group], hue: 165 + i * 7, icon: skillIcon(s.group), level: s.level,
  }));

export const skillGroupTitles: Title[] = skills.map((g, i) => ({
  id: `skillgroup:${slug(g.title)}`, kind: 'skillgroup', ref: g.title, title: g.title,
  kicker: `${g.skills.length} skills`, blurb: g.skills.map(s => s.name).join(', '),
  tags: g.skills.slice(0, 4).map(s => s.name), hue: [150, 190, 230, 30, 290][i % 5], icon: skillIcon(g.title),
}));

export const certTitles: Title[] = certifications.map(c => ({
  id: `cert:${slug(c.short)}`, kind: 'cert', ref: c.short, title: c.short, kicker: certStatusLabel[c.status],
  blurb: c.name, tags: [c.name], hue: c.status === 'certified' ? 0 : c.status === 'in-progress' ? 40 : 30,
  icon: 'shield', glyph: c.short.startsWith('AWS') ? 'aws' : c.short === 'RHCE' ? 'ansible' : 'rhel', flag: c.status === 'certified' ? { text: 'Certified', mint: true } : undefined,
  progress: c.status === 'certified' ? 'done' : 'going',
}));

export const principleTitles: Title[] = profile.principles.map((p, i) => ({
  id: `principle:${i}`, kind: 'principle', ref: String(i), title: p.title, kicker: `Principle 0${i + 1}`,
  blurb: p.text, tags: ['How I work'], hue: [190, 330, 50][i % 3], icon: (['shield', 'zap', 'heart'] as IconName[])[i % 3],
}));

export const roadmapTitles: Title[] = profile.objectives
  .filter(o => !o.done)
  .map((o, i) => ({
    id: `roadmap:${i}`, kind: 'roadmap', ref: String(i), title: o.text, kicker: 'Continue',
    blurb: profile.careerDirection, tags: ['Roadmap'], hue: [40, 200, 280][i % 3], icon: 'pin', progress: 'going',
  }));

export const driveTitle: Title = {
  id: 'drive:world', kind: 'drive', ref: 'world', title: 'Data center tour', kicker: 'Interactive',
  blurb: 'Drive a remote-hands RC car through my data hall. Carry a release through six pipeline stages, each one a real part of my career, and finish at the core network.',
  tags: ['3D', 'Physics', 'Three.js'], hue: 190, icon: 'play',
};

export const aboutTitle: Title = {
  id: 'about:me', kind: 'about', ref: 'me', title: 'About Me', kicker: 'About',
  blurb: profile.intro, tags: realList(profile.interests).slice(0, 3), hue: 280, icon: 'doc',
};

export const contactTitle: Title = {
  id: 'contact:me', kind: 'contact', ref: 'me', title: 'Get in touch', kicker: 'Contact',
  blurb: profile.availability, tags: [profile.links.location], hue: 165, icon: 'mail',
};

export const ALL: Title[] = [
  ...projectTitles, ...experienceTitles, ...topSkillTitles, ...skillGroupTitles, ...certTitles,
  ...principleTitles, ...roadmapTitles, driveTitle, aboutTitle, contactTitle,
];
export const byId = (id: string) => ALL.find(t => t.id === id);

// ------------------------------ rows ------------------------------
export interface Row { key: string; title: string; items: Title[]; variant?: 'top10' }

/** The two cover-flow spotlights at the top. Each title appears once. */
export const SPOTLIGHTS = [
  { key: 'experience', title: 'Experience', items: experienceTitles },
  { key: 'projects', title: 'Projects', items: projectTitles },
];

// ------------------------------ profiles ------------------------------
export type ProfileId = 'recruiter' | 'engineer' | 'explorer' | 'curious';
export type SectionKey = 'experience' | 'projects' | 'skills' | 'certs' | 'about';

export interface ProfileDef {
  id: ProfileId; name: string; hint: string; hue: number; face: 0 | 1 | 2 | 3;
  /** Small line above the headline. */
  kicker: string;
  /** Paragraph under the headline. */
  lede: string;
  /** Title opened by "More info". */
  moreInfo: string;
  /** Order of the sections under the billboard. */
  sections: SectionKey[];
}

export const PROFILES: ProfileDef[] = [
  {
    id: 'recruiter', name: 'Recruiter', hint: 'Experience first', hue: 168, face: 0,
    kicker: 'Hiring for DevOps & Cloud', lede: profile.heroSub, moreInfo: `experience:${experience[0]?.id}`,
    sections: ['experience', 'skills', 'certs', 'projects', 'about'],
  },
  {
    id: 'engineer', name: 'Engineer', hint: 'Architecture & stack', hue: 205, face: 1,
    kicker: 'Case studies',
    lede: 'Zero trust networking, recovery engineering and a CI/CD pipeline. Every component is labelled built, lab or planned, so you know exactly what ran where.',
    moreInfo: `project:${projects.find(p => p.diagram === 'pipeline')?.id ?? projects[0]?.id}`,
    sections: ['projects', 'skills', 'experience', 'certs', 'about'],
  },
  {
    id: 'explorer', name: 'Explorer', hint: 'Drive the data center', hue: 24, face: 2,
    kicker: 'Interactive', lede: driveTitle.blurb, moreInfo: 'drive:world',
    sections: ['projects', 'experience', 'skills', 'certs', 'about'],
  },
  {
    id: 'curious', name: 'Just browsing', hint: 'The person behind it', hue: 285, face: 3,
    kicker: 'About me', lede: profile.intro, moreInfo: 'about:me',
    sections: ['about', 'projects', 'experience', 'skills', 'certs'],
  },
];
export const profileById = (id?: string | null) => PROFILES.find(p => p.id === id);

function slug(s: string) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''); }
