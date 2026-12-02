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
  /** Awards won in this role. */
  awards?: string[];
  /** Photo id (content/photos.ts) shown with the award. */
  awardPhoto?: string;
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
      'I own the company’s infrastructure end to end, and increasingly its AI. I moved it off Windows Server onto Linux and AWS, rebuilt recovery as code, wired AI into the business, and it hasn’t gone down once.',
    responsibilities: [
      'Rebuilt infrastructure recovery with Linux, AWS EC2, Terraform, Ansible and Python, targeting a 15-minute recovery window',
      'Built CI/CD pipelines that minimise downtime and protect production',
      'Designed AI execution pipelines and MCP servers that connect AI models to enterprise systems',
      'Architected and shipped 20+ workflow and scoring modules on Together We Can, a 50,000+ line enterprise platform',
      'Hardened access with VPN, PEM-key authentication and controlled server exposure, on a cost-conscious footprint',
      'Integrated WhatsApp, OpenAI and Anthropic APIs; scaled systems across AWS, Azure and Google Cloud with Docker, Git and GitHub Actions',
      'Built a failover server and load balancer on AWS; containerised apps ship through Amazon ECR',
      'Built organisation-wide employee performance scoring for MIS and appraisals with SQL, Excel and Power BI',
      'Aligned systems with Indian data-protection law, cybersecurity practice and responsible-AI principles',
      'Optimised MySQL schemas and queries; introduced Git and removed every plain-text password',
    ],
    technologies: ['Linux', 'AWS EC2', 'Terraform', 'Ansible', 'Python', 'GitHub Actions', 'Docker', 'Amazon ECR', 'MySQL', 'Flask', 'React', 'Go', 'MCP', 'OpenAI', 'Anthropic', 'Power BI', 'VPN', 'Caddy'],
    problems: [
      'A catastrophic system failure',
      'The business ran on a legacy Windows Server',
      'Recovering the estate depended on manual, hand-built servers',
      'No version control, slow queries and plain-text passwords',
    ],
    improvements: [
      'Recovered the entire system with zero data loss',
      'Migrated everything to Linux in one day, with zero downtime',
      'Rebuilt recovery as code with Terraform, Ansible and Python, targeting a 15-minute recovery window',
      'Introduced Git, optimised the MySQL schemas and queries, and removed every plain-text password',
    ],
    results: [
      'Zero downtime to date',
      'Windows Server → Linux in one day, zero downtime',
      'Catastrophic failure recovered, zero data lost',
      'Recovery as code, targeting 15 minutes',
    ],
    awards: ['Core Team AI Award 2026, for driving AI adoption across the organisation'],
    awardPhoto: 'ai-award',
    businessValue:
      'The whole business runs on these systems every day, from the servers to the AI tools in people’s workflows. My job is to make sure that is never a risk.',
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
      'Ich verantworte die gesamte Infrastruktur des Unternehmens, und zunehmend auch seine KI. Ich habe sie von Windows Server auf Linux und AWS umgezogen, die Wiederherstellung als Code neu aufgebaut und KI in die Abläufe gebracht, und sie ist seitdem kein einziges Mal ausgefallen.',
    responsibilities: [
      'Wiederherstellung der Infrastruktur mit Linux, AWS EC2, Terraform, Ansible und Python neu aufgebaut, mit einem Ziel von 15 Minuten',
      'CI/CD-Pipelines gebaut, die Ausfälle minimieren und die Produktion schützen',
      'KI-Ausführungspipelines und MCP-Server entworfen, die KI-Modelle mit Unternehmenssystemen verbinden',
      'Über 20 Workflow- und Scoring-Module für Together We Can entworfen und ausgeliefert, eine Unternehmensplattform mit über 50.000 Codezeilen',
      'Zugriff mit VPN, PEM-Schlüsseln und kontrollierter Erreichbarkeit gehärtet, bei schlankem Kostenrahmen',
      'WhatsApp-, OpenAI- und Anthropic-APIs integriert; Systeme auf AWS, Azure und Google Cloud mit Docker, Git und GitHub Actions skaliert',
      'Failover-Server und Load Balancer auf AWS aufgebaut; Container-Anwendungen laufen über Amazon ECR',
      'Unternehmensweites Leistungs-Scoring für MIS und Mitarbeiterbeurteilungen mit SQL, Excel und Power BI gebaut',
      'Systeme an indischem Datenschutzrecht, Cybersecurity-Praxis und Grundsätzen verantwortungsvoller KI ausgerichtet',
      'MySQL-Schemas und -Abfragen optimiert; Git eingeführt und alle Klartext-Passwörter entfernt',
    ],
    problems: [
      'Ein katastrophaler Systemausfall',
      'Das Geschäft lief auf einem veralteten Windows Server',
      'Die Wiederherstellung hing an manuell aufgebauten Servern',
      'Keine Versionskontrolle, langsame Abfragen und Klartext-Passwörter',
    ],
    improvements: [
      'Das gesamte System ohne jeden Datenverlust wiederhergestellt',
      'Alles an einem Tag auf Linux migriert, ohne Ausfallzeit',
      'Wiederherstellung als Code mit Terraform, Ansible und Python neu aufgebaut, Ziel: 15 Minuten',
      'Git eingeführt, MySQL-Schemas und -Abfragen optimiert und alle Klartext-Passwörter entfernt',
    ],
    results: [
      'Bisher null Ausfallzeit',
      'Windows Server → Linux an einem Tag, ohne Ausfall',
      'Totalausfall behoben, null Datenverlust',
      'Recovery as Code, Ziel: 15 Minuten',
    ],
    awards: ['Core Team AI Award 2026, für die Einführung von KI im gesamten Unternehmen'],
    businessValue:
      'Das gesamte Unternehmen arbeitet jeden Tag mit diesen Systemen, von den Servern bis zu den KI-Werkzeugen im Arbeitsalltag. Meine Aufgabe ist, dass das nie ein Risiko wird.',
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
