// ---------------------------------------------------------------
// PROFILE, in English and German. Edit both when you change a fact.
// Anything wrapped in [square brackets] is a placeholder: it shows
// highlighted in `npm run dev` and is hidden in production builds.
// ---------------------------------------------------------------
import { L } from '../i18n';

const links = {
  cv: '/assets/Swattik_Chatterjee_CV.pdf',
  github: 'https://github.com/[your-github]',
  linkedin: 'https://www.linkedin.com/in/[your-linkedin]',
  email: 'chatterjeeswattik1@gmail.com',
  /** Public repo for this website. */
  source: 'https://github.com/[your-github]/devops-workspace',
};

const en = {
  name: 'Swattik Chatterjee',
  shortName: 'Swattik',
  initials: 'SC',
  headline: 'DevOps & Cloud Engineer',
  subHeadline: 'Linux | AWS | Python Automation | Backend APIs | Reliability',
  /** The big hero statement: two lines, the second in the accent gradient. */
  heroLine: ['Zero downtime.', 'Zero drama.'],
  heroSub:
    'I’m the DevOps engineer who moved a company’s entire system from Windows Server to Linux in a single day without a second of downtime, and has kept it running ever since. RHCSA-certified, running AWS in production, and I automate everything else in Python.',
  availability: 'Open to DevOps, Cloud & Python backend roles',
  tagline: 'Zero downtime to date. Zero data lost. One-day migrations. That’s the standard I hold production to.',
  intro:
    'Computer Science undergraduate (graduating 2027) who already runs production. As DevOps Administrator at Alcove Realty I own the company’s infrastructure end to end, from AWS and Linux to security and recovery. I also build backend services and REST APIs in Python with FastAPI.',
  valueProposition:
    'I build, secure and automate the infrastructure business applications run on, and I recover it calmly when something breaks.',
  focus: 'Focused on Linux infrastructure, AWS, Python automation and backend engineering.',
  achievements: ['Smart India Hackathon 2025 · National finalist (hardware category)'],
  /** Spoken languages, shown with the certification. */
  languages: [
    { name: 'English', native: 'English' },
    { name: 'German', native: 'Deutsch' },
  ],
  principles: [
    { title: 'Least privilege by default', text: 'Every host, port and credential gets the smallest access that still works. VPNs and private subnets before public endpoints.' },
    { title: 'Automate the second time', text: 'Do it by hand once to understand it. The second time, it becomes a Python script, a cron job or a pipeline stage.' },
    { title: 'Design for the bad night', text: 'Failover, load balancing, point-in-time recovery and a rollback path, so a failure becomes a log line instead of an incident.' },
  ],
  interests: [
    'Python development and backend engineering',
    'REST APIs with FastAPI',
    'Linux automation with Python',
    'Cloud infrastructure and DevOps',
    'Open-source contributions',
    'Competitive hackathons',
  ],
  careerDirection:
    'Growing from systems administration into DevOps, cloud and backend engineering: owning the full path from code to a secure, observable, recoverable production service.',
  education: [
    { title: 'B.Tech, Computer Science and Engineering', place: 'Techno International Newtown, Kolkata', period: 'Expected 2027' },
    { title: 'Higher Secondary (XII)', place: 'Hariyana Vidya Mandir, Salt Lake', period: '' },
  ],
  objectives: [
    { text: 'Earn RHCSA', done: true },
    { text: 'Run production infrastructure in a DevOps role', done: true },
    { text: 'Smart India Hackathon national finals', done: true },
    { text: 'Graduate B.Tech CSE (2027)', done: false },
  ],
  links: { ...links, location: 'Kolkata, India' },
};

const de: typeof en = {
  ...en,
  headline: 'DevOps- & Cloud-Engineer',
  subHeadline: 'Linux | AWS | Automatisierung mit Python | Backend-APIs | Zuverlässigkeit',
  heroLine: ['Null Ausfallzeit.', 'Null Drama.'],
  heroSub:
    'Ich bin der DevOps-Engineer, der das gesamte System eines Unternehmens an einem einzigen Tag von Windows Server auf Linux umgezogen hat, ohne eine Sekunde Ausfallzeit, und es seitdem stabil betreibt. RHCSA-zertifiziert, AWS im Produktivbetrieb, und alles andere automatisiere ich mit Python.',
  availability: 'Offen für Rollen in DevOps, Cloud & Python-Backend',
  tagline: 'Bisher null Ausfallzeit. Null Datenverlust. Migrationen an einem Tag. Das ist mein Standard für Produktivsysteme.',
  intro:
    'Informatikstudent (Abschluss 2027), der bereits Produktivsysteme verantwortet. Als DevOps Administrator bei Alcove Realty betreue ich die gesamte Infrastruktur des Unternehmens, von AWS und Linux bis zu Sicherheit und Wiederherstellung. Außerdem entwickle ich Backend-Services und REST-APIs mit Python und FastAPI.',
  valueProposition:
    'Ich baue, sichere und automatisiere die Infrastruktur, auf der Geschäftsanwendungen laufen, und stelle sie ruhig wieder her, wenn etwas ausfällt.',
  focus: 'Schwerpunkte: Linux-Infrastruktur, AWS, Automatisierung mit Python und Backend-Entwicklung.',
  achievements: ['Smart India Hackathon 2025 · Nationaler Finalist (Kategorie Hardware)'],
  languages: [
    { name: 'Englisch', native: 'English' },
    { name: 'Deutsch', native: 'Deutsch' },
  ],
  principles: [
    { title: 'Minimale Rechte als Standard', text: 'Jeder Host, jeder Port und jedes Passwort bekommt nur den Zugriff, der wirklich nötig ist. VPN und private Subnetze statt öffentlicher Endpunkte.' },
    { title: 'Beim zweiten Mal automatisieren', text: 'Einmal von Hand, um es zu verstehen. Beim zweiten Mal wird daraus ein Python-Skript, ein Cronjob oder ein Pipeline-Schritt.' },
    { title: 'Für die schlechte Nacht planen', text: 'Failover, Load Balancing, Point-in-Time-Recovery und ein Rollback-Pfad, damit ein Ausfall eine Logzeile bleibt und kein Vorfall wird.' },
  ],
  interests: [
    'Python-Entwicklung und Backend-Engineering',
    'REST-APIs mit FastAPI',
    'Linux-Automatisierung mit Python',
    'Cloud-Infrastruktur und DevOps',
    'Open-Source-Beiträge',
    'Hackathons',
  ],
  careerDirection:
    'Vom Systemadministrator zum DevOps-, Cloud- und Backend-Engineer: den gesamten Weg vom Code bis zum sicheren, beobachtbaren und wiederherstellbaren Produktivdienst verantworten.',
  education: [
    { title: 'B.Tech Informatik (Computer Science and Engineering)', place: 'Techno International Newtown, Kolkata', period: 'Abschluss voraussichtlich 2027' },
    { title: 'Higher Secondary (Klasse XII)', place: 'Hariyana Vidya Mandir, Salt Lake', period: '' },
  ],
  objectives: [
    { text: 'RHCSA erworben', done: true },
    { text: 'Produktive Infrastruktur in einer DevOps-Rolle verantworten', done: true },
    { text: 'Finale des Smart India Hackathon', done: true },
    { text: 'B.Tech-Abschluss in Informatik (2027)', done: false },
  ],
  links: { ...links, location: 'Kolkata, Indien' },
};

export const profile = L(en, de);

export { isPlaceholder } from '../lib/content';
