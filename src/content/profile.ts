// ---------------------------------------------------------------
// PROFILE, in English and German. Edit both when you change a fact.
// Anything wrapped in [square brackets] is a placeholder: it shows
// highlighted in `npm run dev` and is hidden in production builds.
// ---------------------------------------------------------------
import { L } from '../i18n';

const links = {
  /** CV PDFs, generated from these content files with `npm run cv`. */
  cv: '/assets/Swattik_Chatterjee_CV_EN.pdf',
  cvDe: '/assets/Swattik_Chatterjee_Lebenslauf_DE.pdf',
  github: 'https://github.com/chatterjeeswattik1-prog',
  linkedin: 'https://www.linkedin.com/in/swattik-chatterjee-80a454360/',
  email: 'chatterjeeswattik1@gmail.com',
  /** Public repo for this website. */
  source: 'https://github.com/chatterjeeswattik1-prog/My_Portfolio_Website',
};

const en = {
  name: 'Swattik Chatterjee',
  shortName: 'Swattik',
  initials: 'SC',
  headline: 'DevOps & Cloud Engineer',
  /** Shown on the CV only, never on the website. */
  phone: '+91 9748756258',
  subHeadline: 'Linux | AWS | Terraform & Ansible | Python | AI Integration | Reliability',
  /** The big hero statement: two lines, the second in the accent gradient. */
  heroLine: ['Zero downtime.', 'Zero drama.'],
  heroSub:
    'I’m the DevOps engineer who moved a company’s entire system from Windows Server to Linux in a single day without a second of downtime, and has kept it running ever since. RHCSA with a perfect 300/300, recovery rebuilt as code with Terraform and Ansible, and AI wired into the business, which earned me the company’s Core Team AI Award.',
  availability: 'Open to DevOps, Cloud & Python backend roles',
  tagline: 'Zero downtime to date. Zero data lost. A perfect 300/300 RHCSA. That’s the standard I hold production to.',
  intro:
    'Computer Science undergraduate (graduating 2027) who already runs production. As DevOps Administrator at Alcove Realty I own the company’s infrastructure end to end, from AWS and Linux to security and recovery, and I build the AI pipelines and MCP servers that connect AI models to the business. Outside work I founded a startup, reached the Grand Finale of Smart India Hackathon 2025 and run my own home lab.',
  cvSummary:
    'DevOps & Cloud Engineer who owns production infrastructure end to end at Alcove Realty: zero downtime to date, a Windows Server → Linux migration in one day with zero downtime, and recovery rebuilt as code with Terraform, Ansible and Python, targeting a 15-minute window. RHCSA with a perfect 300/300. Builds the AI pipelines and MCP servers that connect AI models to the business, recognised with the Core Team AI Award 2026. Smart India Hackathon 2025 Grand Finalist and startup founder. Computer Science undergraduate (graduating 2027); works in English and German.',
  valueProposition:
    'I build, secure and automate the infrastructure business applications run on, and I recover it calmly when something breaks.',
  focus: 'Focused on Linux infrastructure, AWS, Python automation and backend engineering.',
  achievements: [
    'RHCSA · perfect score, 300/300',
    'Core Team AI Award · Alcove Realty, 2026',
    'Smart India Hackathon 2025 · Grand Finalist (AICTE, Ministry of Education) · Suryadut',
    'Startup incubated at an INR 40 lakh valuation · InCubES 2025 Investor Summit',
  ],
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
  softSkills: ['Team Leadership & Collaboration', 'Project Ownership & Accountability', 'Technical Communication', 'Analytical Problem Solving', 'Adaptability in Fast-Paced Environments', 'Cross-functional Coordination', 'Research & Development'],
  interests: [
    'Connecting AI models to real business systems (MCP)',
    'Python development and backend engineering',
    'Self-hosting and home-lab infrastructure',
    'Building products as a founder',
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
    { text: 'Earn RHCSA, with a perfect 300/300', done: true },
    { text: 'Run production infrastructure in a DevOps role', done: true },
    { text: 'Smart India Hackathon 2025 Grand Finale', done: true },
    { text: 'Launch a startup', done: true },
    { text: 'Graduate B.Tech CSE (2027)', done: false },
  ],
  links: { ...links, location: 'Kolkata, India' },
};

const de: typeof en = {
  ...en,
  headline: 'DevOps- & Cloud-Engineer',
  subHeadline: 'Linux | AWS | Terraform & Ansible | Python | KI-Integration | Zuverlässigkeit',
  heroLine: ['Null Ausfallzeit.', 'Null Drama.'],
  heroSub:
    'Ich bin der DevOps-Engineer, der das gesamte System eines Unternehmens an einem einzigen Tag von Windows Server auf Linux umgezogen hat, ohne eine Sekunde Ausfallzeit, und es seitdem stabil betreibt. RHCSA mit perfekten 300/300 Punkten, Wiederherstellung als Code mit Terraform und Ansible, und KI in den Geschäftsabläufen, wofür ich den Core Team AI Award des Unternehmens erhalten habe.',
  availability: 'Offen für Rollen in DevOps, Cloud & Python-Backend',
  tagline: 'Bisher null Ausfallzeit. Null Datenverlust. RHCSA mit perfekten 300/300. Das ist mein Standard für Produktivsysteme.',
  intro:
    'Informatikstudent (Abschluss 2027), der bereits Produktivsysteme verantwortet. Als DevOps Administrator bei Alcove Realty betreue ich die gesamte Infrastruktur des Unternehmens, von AWS und Linux bis zu Sicherheit und Wiederherstellung, und baue die KI-Pipelines und MCP-Server, die KI-Modelle mit dem Geschäft verbinden. Außerdem habe ich ein Startup gegründet, das Grand Finale des Smart India Hackathon 2025 erreicht und betreibe mein eigenes Home Lab.',
  cvSummary:
    'DevOps- & Cloud-Engineer, der bei Alcove Realty die gesamte Produktionsinfrastruktur verantwortet: bisher null Ausfallzeit, eine Migration von Windows Server auf Linux an einem Tag ohne Ausfall und eine als Code neu aufgebaute Wiederherstellung mit Terraform, Ansible und Python (Ziel: 15 Minuten). RHCSA mit perfekten 300/300 Punkten. Baut die KI-Pipelines und MCP-Server, die KI-Modelle mit dem Geschäft verbinden, ausgezeichnet mit dem Core Team AI Award 2026. Grand Finalist des Smart India Hackathon 2025 und Startup-Gründer. Informatikstudent (Abschluss 2027); arbeitet auf Deutsch und Englisch.',
  valueProposition:
    'Ich baue, sichere und automatisiere die Infrastruktur, auf der Geschäftsanwendungen laufen, und stelle sie ruhig wieder her, wenn etwas ausfällt.',
  focus: 'Schwerpunkte: Linux-Infrastruktur, AWS, Automatisierung mit Python und Backend-Entwicklung.',
  achievements: [
    'RHCSA · perfekte Punktzahl, 300/300',
    'Core Team AI Award · Alcove Realty, 2026',
    'Smart India Hackathon 2025 · Grand Finalist (AICTE, Bildungsministerium) · Suryadut',
    'Startup mit einer Bewertung von 40 Lakh INR inkubiert · InCubES 2025 Investor Summit',
  ],
  languages: [
    { name: 'Englisch', native: 'English' },
    { name: 'Deutsch', native: 'Deutsch' },
  ],
  principles: [
    { title: 'Minimale Rechte als Standard', text: 'Jeder Host, jeder Port und jedes Passwort bekommt nur den Zugriff, der wirklich nötig ist. VPN und private Subnetze statt öffentlicher Endpunkte.' },
    { title: 'Beim zweiten Mal automatisieren', text: 'Einmal von Hand, um es zu verstehen. Beim zweiten Mal wird daraus ein Python-Skript, ein Cronjob oder ein Pipeline-Schritt.' },
    { title: 'Für die schlechte Nacht planen', text: 'Failover, Load Balancing, Point-in-Time-Recovery und ein Rollback-Pfad, damit ein Ausfall eine Logzeile bleibt und kein Vorfall wird.' },
  ],
  softSkills: ['Teamführung & Zusammenarbeit', 'Projektverantwortung', 'Technische Kommunikation', 'Analytisches Problemlösen', 'Anpassungsfähigkeit in schnellen Umgebungen', 'Bereichsübergreifende Koordination', 'Forschung & Entwicklung'],
  interests: [
    'KI-Modelle mit echten Geschäftssystemen verbinden (MCP)',
    'Python-Entwicklung und Backend-Engineering',
    'Self-Hosting und Home-Lab-Infrastruktur',
    'Produkte als Gründer aufbauen',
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
    { text: 'RHCSA erworben, mit perfekten 300/300', done: true },
    { text: 'Produktive Infrastruktur in einer DevOps-Rolle verantworten', done: true },
    { text: 'Grand Finale des Smart India Hackathon 2025', done: true },
    { text: 'Ein Startup gründen', done: true },
    { text: 'B.Tech-Abschluss in Informatik (2027)', done: false },
  ],
  links: { ...links, location: 'Kolkata, Indien' },
};

export const profile = L(en, de);

export { isPlaceholder } from '../lib/content';
