// ---------------------------------------------------------------
// EXPERIENCE, in English and German (from the CV, December 2026).
// `results` are the headline impact numbers shown as green badges.
// ---------------------------------------------------------------
import { L } from '../i18n';

export interface Experience {
  id: string;
  company: string;
  role: string;
  period: string;
  current: boolean;
  summary: string;
  responsibilities: string[];
  technologies: string[];
  /** Paired with `improvements` by index: shown as "incidents & fixes". */
  problems: string[];
  improvements: string[];
  results: string[];
  businessValue: string;
}

const en: Experience[] = [
  {
    id: 'alcove',
    company: 'Alcove Realty',
    role: 'DevOps Administrator',
    period: 'Apr 2026 – Present',
    current: true,
    summary:
      'I own the company’s infrastructure end to end. I moved it off Windows Server onto Linux and AWS, made it resilient and locked it down, and it hasn’t gone down once.',
    responsibilities: [
      'Designed the architecture behind zero downtime to date',
      'Moved infrastructure to AWS EC2 with point-in-time recovery',
      'Built a failover server and load balancer on AWS',
      'Ship containerised apps through Amazon ECR',
      'Put internal services behind a VPN and private subnets',
      'Route internal traffic through a Caddy reverse proxy',
      'Rolled out industry-standard security across the estate',
      'Modernised legacy systems: Git, indexed databases, no plain-text passwords',
    ],
    technologies: ['Linux', 'AWS EC2', 'Amazon ECR', 'Load balancer', 'Caddy', 'VPN', 'Docker', 'Git', 'MySQL', 'Python'],
    problems: [
      'A catastrophic system failure',
      'The business ran on a legacy Windows Server',
      'No version control, slow queries and plain-text passwords',
    ],
    improvements: [
      'Recovered the entire system with zero data loss',
      'Migrated everything to Linux in one day, with zero downtime',
      'Introduced Git, indexed the databases and removed every plain-text password',
    ],
    results: [
      'Zero downtime to date',
      'Windows Server → Linux in one day, zero downtime',
      'Catastrophic failure recovered, zero data lost',
    ],
    businessValue:
      'The whole business runs on these systems every day. My job is to make sure that is never a risk.',
  },
  {
    id: 'marvex',
    company: 'Marvex Solutions',
    role: 'Infrastructure Architect',
    period: 'Apr 2025 – Mar 2026',
    current: false,
    summary:
      'Designed infrastructure from the ground up for maximum uptime at the lowest possible cost, across Google Cloud and Azure, and advised other organisations on theirs.',
    responsibilities: [
      'Architected infrastructure from scratch: maximum uptime, minimum cost',
      'Advised other organisations on their IT infrastructure',
      'Provisioned, deployed and ran cloud infrastructure on Google Cloud',
      'Deployed an ASP.NET application on Windows Server in Azure',
    ],
    technologies: ['Google Cloud Platform', 'Microsoft Azure', 'Windows Server', 'ASP.NET', 'Linux'],
    problems: [],
    improvements: [],
    results: [
      'Designed from scratch for maximum uptime',
      'Multi-cloud: Google Cloud and Azure',
    ],
    businessValue:
      'Gave the business, and the clients it advised, infrastructure that stays up without overspending.',
  },
];

const de: Experience[] = [
  {
    ...en[0],
    role: 'DevOps Administrator',
    period: 'Apr. 2026 – heute',
    summary:
      'Ich verantworte die gesamte Infrastruktur des Unternehmens. Ich habe sie von Windows Server auf Linux und AWS umgezogen, ausfallsicher gemacht und abgesichert, und sie ist seitdem kein einziges Mal ausgefallen.',
    responsibilities: [
      'Architektur entworfen, die bisher null Ausfallzeit hatte',
      'Infrastruktur auf AWS EC2 mit Point-in-Time-Recovery migriert',
      'Failover-Server und Load Balancer auf AWS aufgebaut',
      'Container-Anwendungen über Amazon ECR ausgeliefert',
      'Interne Dienste hinter VPN und private Subnetze gelegt',
      'Internen Datenverkehr über einen Caddy-Reverse-Proxy geleitet',
      'Branchenübliche Sicherheitsstandards in der gesamten Infrastruktur eingeführt',
      'Altsysteme modernisiert: Git, indizierte Datenbanken, keine Klartext-Passwörter',
    ],
    problems: [
      'Ein katastrophaler Systemausfall',
      'Das Geschäft lief auf einem veralteten Windows Server',
      'Keine Versionskontrolle, langsame Abfragen und Klartext-Passwörter',
    ],
    improvements: [
      'Das gesamte System ohne jeden Datenverlust wiederhergestellt',
      'Alles an einem Tag auf Linux migriert, ohne Ausfallzeit',
      'Git eingeführt, Datenbanken indiziert und alle Klartext-Passwörter entfernt',
    ],
    results: [
      'Bisher null Ausfallzeit',
      'Windows Server → Linux an einem Tag, ohne Ausfall',
      'Totalausfall behoben, null Datenverlust',
    ],
    businessValue:
      'Das gesamte Unternehmen arbeitet jeden Tag mit diesen Systemen. Meine Aufgabe ist, dass das nie ein Risiko wird.',
  },
  {
    ...en[1],
    role: 'Infrastructure Architect',
    period: 'Apr. 2025 – März 2026',
    summary:
      'Infrastruktur von Grund auf für maximale Verfügbarkeit bei minimalen Kosten entworfen, auf Google Cloud und Azure, und andere Unternehmen bei ihrer IT-Infrastruktur beraten.',
    responsibilities: [
      'Infrastruktur von Grund auf entworfen: maximale Verfügbarkeit, minimale Kosten',
      'Andere Unternehmen zu ihrer IT-Infrastruktur beraten',
      'Cloud-Infrastruktur auf Google Cloud bereitgestellt und betrieben',
      'Eine ASP.NET-Anwendung auf Windows Server in Azure bereitgestellt',
    ],
    results: [
      'Von Grund auf für maximale Verfügbarkeit entworfen',
      'Multi-Cloud: Google Cloud und Azure',
    ],
    businessValue:
      'Dem Unternehmen und seinen Kunden eine Infrastruktur gegeben, die zuverlässig läuft, ohne zu viel zu kosten.',
  },
];

export const experience = L(en, de);
