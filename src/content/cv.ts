// ---------------------------------------------------------------
// CV TEXT, in English and German. The CV (#/cv, `npm run cv`) is laid
// out from this file. Its wording is longer and more formal than the
// website cards, so it lives here; links still come from profile.ts
// and projects.ts so they stay in one place.
// **double asterisks** mark bold text inside a line.
// ---------------------------------------------------------------
import { L } from '../i18n';

export interface CvLink { label: string; href: string }
export interface CvJob { role: string; company: string; place: string; period: string; bullets: string[] }
export interface CvProject {
  title: string;
  technologies: string;
  bullets: string[];
  /** A bold-labelled line after the bullets (e.g. confidentiality). */
  note?: { label: string; text: string };
  links?: CvLink[];
  /** Show the links at the end of the title line instead of on their own line. */
  inline?: boolean;
}
export interface CvHackathon { event: string; project: string; role: string; bullets: string[]; links?: CvLink[]; inline?: boolean }

const LINKS = {
  linkedin: 'https://www.linkedin.com/in/swattik-chatterjee-80a454360/',
  portfolio: 'https://swattik-chatterjee.vercel.app/',
  github: 'https://github.com/chatterjeeswattik1-prog',
  credly: 'https://www.credly.com/badges/451c5567-ef72-4f82-a2da-80fc35c0ebf8/public_url',
  rcadpRepo: 'https://github.com/chatterjeeswattik1-prog/RCADP-Resilient-Cloud-Application-Demonstration-Platform-',
  rcadpDemo: 'https://www.linkedin.com/posts/swattik-chatterjee-80a454360_python-fastapi-linux-activity-7437203746566205441-yuqE',
  khawwPlay: 'https://play.google.com/store/apps/details?id=com.techaconsolutions.khaww&pcampaignid=web_share',
  parashurama: 'https://parashurama.vercel.app/',
};

const en = {
  subtitle: 'DevOps & Cloud Infrastructure | Linux Systems Administration | Automation',
  location: 'Kolkata, West Bengal, India',
  headerLinks: [
    { label: 'LinkedIn', href: LINKS.linkedin },
    { label: 'Portfolio', href: LINKS.portfolio },
    { label: 'GitHub', href: LINKS.github },
    { label: 'RHCSA Certification', href: LINKS.credly },
  ],
  h: {
    summary: 'Professional Summary', experience: 'Experience', skills: 'Technical Skills', education: 'Education',
    certifications: 'Certifications', projects: 'Projects', hackathons: 'Hackathon Projects & Achievements',
    languages: 'Languages & Soft Skills', interests: 'Professional Interests',
    technologies: 'Technologies', projectLabel: 'Project', other: 'Other achievements', languagesLabel: 'Languages',
  },
  summary:
    'DevOps & Cloud Engineer with hands-on experience managing production infrastructure end to end at Alcove Realty: administering Linux and Windows servers, automating deployments and improving system reliability. Zero downtime to date, a Windows Server → Linux migration in one day with zero downtime, and recovery rebuilt as code with Terraform, Ansible and Python, targeting a 15-minute window. Experienced in AWS EC2, Docker, Podman, Jenkins, CI/CD, database operations and infrastructure security. RHCSA with a perfect 300/300. Builds the AI pipelines and MCP servers that connect AI models to the business, recognised with the Core Team AI Award 2026. Smart India Hackathon 2025 Grand Finalist and startup founder. Computer Science undergraduate (graduating 2027); works in English and German.',
  jobs: [
    {
      role: 'DevOps Administrator', company: 'Alcove Realty', place: 'Kolkata, India', period: 'Apr 2026 – Present',
      bullets: [
        'Manage production application infrastructure, server administration, deployments and operational troubleshooting.',
        'Recovered the entire production application environment with zero data loss.',
        'Migrated the application infrastructure from Windows Server to Linux in one day, with zero downtime during the migration.',
        'Rebuilt infrastructure recovery with Linux, AWS EC2, Terraform, Ansible and Python, targeting a 15-minute recovery window; designed specifically as deployment automation and Recovery as Code for the Together We Can platform.',
        'Built CI/CD pipelines and container deployment workflows using Docker, Jenkins, GitHub Actions and Amazon ECR that minimise downtime and protect production.',
        'Designed AI execution pipelines and MCP servers that connect AI models to enterprise systems, integrating OpenAI, Anthropic and WhatsApp APIs into business workflows.',
        'Architected and shipped 20+ workflow and scoring modules on Together We Can, a 50,000+ line enterprise platform.',
        'Hardened access with VPN connectivity, PEM-key authentication and controlled server exposure, on a cost-conscious footprint.',
        'Scaled systems across AWS, Azure and Google Cloud with Docker, Git and GitHub Actions.',
        'Built a failover server and load balancer on AWS to improve application availability; containerised apps ship through Amazon ECR.',
        'Built organisation-wide employee performance scoring workflows for MIS reporting and appraisals with SQL, Excel and Power BI.',
        'Aligned systems with Indian data-protection law, cybersecurity practice and responsible-AI principles.',
        'Optimised MySQL schemas and queries; introduced Git-based version control and removed every plain-text password from application workflows.',
        'Received the **Core Team AI Award 2026**, for driving AI adoption across the organisation and contributions to AI-driven business solutions.',
      ],
    },
    {
      role: 'Infrastructure Architect', company: 'Marvex Solutions', place: 'Kolkata, India', period: 'Apr 2025 – Mar 2026',
      bullets: [
        'Architected infrastructure from scratch, with an emphasis on reliability, deployment and operational requirements: maximum uptime, minimum cost.',
        'Advised organisations on infrastructure architecture and practical IT implementation.',
        'Provisioned, deployed and ran cloud infrastructure on Google Cloud Platform.',
        'Deployed and configured an ASP.NET application on Windows Server environments hosted on Microsoft Azure.',
      ],
    },
  ] as CvJob[],
  skills: [
    ['Linux & Systems Administration', 'Linux, Red Hat Enterprise Linux, CentOS Stream, Ubuntu, Bash scripting, systemd, User & permission management, Monitoring & log analysis, Cron scheduling, KVM virtualisation, cgroup v2, Windows Server, Self-hosting (Jellyfin, Nextcloud)'],
    ['Cloud & Infrastructure', 'AWS EC2, Terraform, Amazon ECR, Load balancing & failover, Google Cloud Platform, Microsoft Azure, Windows Server, Caddy, Nginx'],
    ['DevOps & Automation', 'Ansible, CI/CD pipelines, GitHub Actions, Docker, Git, Python automation, Podman, Jenkins, stress-ng'],
    ['AI & Integrations', 'AI execution pipelines, MCP servers, OpenAI API, Anthropic API, WhatsApp API, Google Apps Script, Power BI & Excel, Responsible-AI practice'],
    ['Security', 'VPN & private subnets, WireGuard, OpenSSH, PEM-key authentication, Server hardening, Access control, Indian data-protection compliance, iptables, firewall configuration, SQL injection & DDoS prevention, Ethical hacking fundamentals'],
    ['Programming & Backend', 'Python, SQL, MySQL, Flask, React, Go, Google Apps Script, TypeScript, Node.js, Next.js, FastAPI, REST APIs, PostgreSQL, JavaScript'],
    ['IoT & Hardware / Monitoring', 'ESP32, LoRa, MQTT, Grafana'],
  ] as [string, string][],
  cert: { name: 'Red Hat Certified System Administrator (RHCSA)', detail: 'perfect score 300/300 · Exam EX200', verify: { label: 'Verify Credential', href: LINKS.credly } },
  projects: [
    {
      title: 'Together We Can: Enterprise Platform (Internal Business Platform | Alcove Realty)',
      technologies: 'Flask, React, Python, Go, MySQL, Google Apps Script, OpenAI, Anthropic, WhatsApp API, MCP, Power BI, Terraform, Ansible, Docker, AWS EC2, Amazon ECR',
      bullets: [
        '20+ workflow and scoring modules, architected and shipped across a 50,000+ line enterprise application.',
        'WhatsApp, OpenAI and Anthropic APIs integrated, with AI pipelines and MCP servers.',
        'Organisation-wide performance scoring for MIS reporting and appraisals.',
        'Deployment automation and Recovery as Code designed specifically for this platform with Terraform, Ansible and Python; CI/CD and container image delivery workflows alongside AWS infrastructure and failover; automated recovery targeting a 15-minute window.',
      ],
      note: { label: 'Confidentiality', text: 'an internal business platform of Alcove Realty; a public application link or live demonstration cannot be shared due to internal company use and access restrictions.' },
    },
    {
      title: 'Resilient Cloud App Platform (RCADP) – Reliability, Capacity and Availability Demonstration Platform',
      technologies: 'CentOS Stream 9, Podman, Python, FastAPI, Nginx, stress-ng, iptables, cgroup v2, JavaScript',
      bullets: [
        'Fault-simulation and recovery platform that breaks a live app on purpose: CPU, memory and network failures via stress-ng and Linux resource controls.',
        'Detects each failure from live cgroup v2 metrics and monitors resource utilisation.',
        'Recovers automatically in Python through the Podman API, demonstrating container management, failure detection, resource isolation and recovery workflows.',
      ],
      links: [{ label: 'Repository', href: LINKS.rcadpRepo }, { label: 'Demonstration', href: LINKS.rcadpDemo }],
    },
    {
      title: 'Khaww: Digitising Kolkata’s Dabbawalas',
      technologies: 'React, Node.js, Android, Google Play',
      bullets: [
        'Delivery and vendor-management platform focused on local delivery operations; Android app live on Google Play.',
        'Route-optimised delivery workflows and vendor management functionality.',
        'Node.js partner app for the delivery network.',
      ],
      links: [{ label: 'Google Play', href: LINKS.khawwPlay }],
      inline: true,
    },
    {
      title: 'Zero Trust Network Access – Infrastructure Security Implementation',
      technologies: 'VPN, PEM keys, Private subnets, Caddy, WireGuard, OpenSSH, firewalld / Linux firewalling',
      bullets: [
        'VPN-based private access to infrastructure in production; PEM-key authentication, no password logins.',
        'Key-based SSH authentication and restricted direct server exposure; only what must be public is public.',
        'Controlled network access and firewall rules to reduce the publicly exposed attack surface; Zero Trust principles applied to administration and remote access.',
      ],
    },
    {
      title: 'Deployment Automation & Recovery as Code',
      technologies: 'Terraform, Ansible, Python, GitHub Actions, Docker, Amazon ECR, AWS EC2, Jenkins',
      bullets: [
        'Recovery rebuilt as code, targeting a 15-minute window.',
        'CI/CD pipelines that minimise downtime and protect production.',
        'Container images through Amazon ECR; failover on AWS.',
      ],
    },
    {
      title: 'Home Lab: Linux Self-Hosted Infrastructure',
      technologies: 'Linux, Docker, Jellyfin, Nextcloud, KVM',
      bullets: [
        'Private Jellyfin media server and Nextcloud cloud, self-hosted on Linux with Docker, with remote access.',
        'Containerised services; practised virtualisation, storage management, service administration and network configuration.',
        'Next: virtualisation, monitoring and backups.',
      ],
    },
  ] as CvProject[],
  hackathons: [
    {
      event: 'Smart India Hackathon 2025 – Grand Finalist (AICTE, Ministry of Education)',
      project: 'Suryadut: Solar Mine De-watering',
      role: 'Role: Lead Ideologist · GIET University, Gunupur, November 2025',
      bullets: ['Cuts diesel dependency by up to 50%.', 'ESP32 + LoRa telemetry into Grafana (MQTT) for real-time monitoring and remote control.'],
    },
    {
      event: 'Smart India Hackathon 2026 – Ministry of Defence (PS SIH26247)',
      project: 'Parashurama: Counter-Drone Trainer',
      role: 'Team Dhwanik_TH06',
      bullets: ['Enemy AI builds new drills around each trainee’s weaknesses.', 'Doctrine-graded drills with expert-ghost replays.', 'Works offline; a unit server feeds a commander readiness board.'],
      links: [{ label: 'Demonstration', href: LINKS.parashurama }],
      inline: true,
    },
  ] as CvHackathon[],
  other: ['Core Team AI Award · Alcove Realty, 2026', 'Startup incubated at an INR 40 lakh valuation · InCubES 2025 Investor Summit'],
  languages: 'English, German',
  softSkills: 'Team Leadership & Collaboration • Project Ownership & Accountability • Technical Communication • Analytical Problem Solving • Adaptability in Fast-Paced Environments • Cross-functional Coordination • Research & Development',
  interests: 'Connecting AI models to real business systems (MCP) • Python development and backend engineering • Self-hosting and home-lab infrastructure • Building products as a founder • Linux automation with Python • Cloud infrastructure and DevOps • Open-source contributions • Competitive hackathons',
};

const de: typeof en = {
  subtitle: 'DevOps & Cloud-Infrastruktur | Linux-Systemadministration | Automatisierung',
  location: 'Kolkata, Westbengalen, Indien',
  headerLinks: [
    { label: 'LinkedIn', href: LINKS.linkedin },
    { label: 'Portfolio', href: LINKS.portfolio },
    { label: 'GitHub', href: LINKS.github },
    { label: 'RHCSA-Zertifikat', href: LINKS.credly },
  ],
  h: {
    summary: 'Profil', experience: 'Berufserfahrung', skills: 'Technische Kenntnisse', education: 'Ausbildung',
    certifications: 'Zertifizierungen', projects: 'Projekte', hackathons: 'Hackathon-Projekte & Erfolge',
    languages: 'Sprachen & Soft Skills', interests: 'Berufliche Interessen',
    technologies: 'Technologien', projectLabel: 'Projekt', other: 'Weitere Erfolge', languagesLabel: 'Sprachen',
  },
  summary:
    'DevOps- & Cloud-Engineer mit praktischer Erfahrung im durchgängigen Betrieb von Produktionsinfrastruktur bei Alcove Realty: Administration von Linux- und Windows-Servern, Automatisierung von Deployments und Verbesserung der Systemzuverlässigkeit. Bisher null Ausfallzeit, eine Migration von Windows Server auf Linux an einem Tag ohne Ausfall und eine als Code neu aufgebaute Wiederherstellung mit Terraform, Ansible und Python (Ziel: 15 Minuten). Erfahren mit AWS EC2, Docker, Podman, Jenkins, CI/CD, Datenbankbetrieb und Infrastruktursicherheit. RHCSA mit perfekten 300/300 Punkten. Baut die KI-Pipelines und MCP-Server, die KI-Modelle mit dem Geschäft verbinden, ausgezeichnet mit dem Core Team AI Award 2026. Grand Finalist des Smart India Hackathon 2025 und Startup-Gründer. Informatikstudent (Abschluss 2027); arbeitet auf Deutsch und Englisch.',
  jobs: [
    {
      role: 'DevOps Administrator', company: 'Alcove Realty', place: 'Kolkata, Indien', period: 'Apr. 2026 – heute',
      bullets: [
        'Verantwortlich für Produktionsinfrastruktur, Serveradministration, Deployments und operative Fehlerbehebung.',
        'Die gesamte Produktionsumgebung ohne Datenverlust wiederhergestellt.',
        'Die Anwendungsinfrastruktur an einem Tag von Windows Server auf Linux migriert, ohne Ausfallzeit während der Migration.',
        'Die Wiederherstellung mit Linux, AWS EC2, Terraform, Ansible und Python neu aufgebaut, mit einem Ziel von 15 Minuten; gezielt als Deployment-Automatisierung und Recovery as Code für die Plattform Together We Can entworfen.',
        'CI/CD-Pipelines und Container-Deployments mit Docker, Jenkins, GitHub Actions und Amazon ECR aufgebaut, die Ausfallzeiten minimieren und die Produktion schützen.',
        'KI-Ausführungspipelines und MCP-Server entworfen, die KI-Modelle mit Unternehmenssystemen verbinden, und die APIs von OpenAI, Anthropic und WhatsApp in Geschäftsprozesse integriert.',
        'Über 20 Workflow- und Scoring-Module für Together We Can entworfen und ausgeliefert, eine Unternehmensplattform mit über 50.000 Codezeilen.',
        'Zugänge mit VPN, PEM-Schlüssel-Authentifizierung und kontrollierter Serverexposition gehärtet, bei geringen Kosten.',
        'Systeme mit Docker, Git und GitHub Actions über AWS, Azure und Google Cloud skaliert.',
        'Einen Failover-Server und Load Balancer auf AWS für höhere Verfügbarkeit aufgebaut; containerisierte Anwendungen laufen über Amazon ECR.',
        'Unternehmensweites Leistungs-Scoring für MIS-Berichte und Mitarbeiterbeurteilungen mit SQL, Excel und Power BI aufgebaut.',
        'Systeme an indisches Datenschutzrecht, Cybersicherheitspraxis und Grundsätze verantwortungsvoller KI angepasst.',
        'MySQL-Schemata und -Abfragen optimiert; Git-basierte Versionskontrolle eingeführt und alle Klartext-Passwörter aus den Anwendungsabläufen entfernt.',
        'Ausgezeichnet mit dem **Core Team AI Award 2026** für die Einführung von KI im gesamten Unternehmen und Beiträge zu KI-gestützten Geschäftslösungen.',
      ],
    },
    {
      role: 'Infrastructure Architect', company: 'Marvex Solutions', place: 'Kolkata, Indien', period: 'Apr. 2025 – März 2026',
      bullets: [
        'Infrastruktur von Grund auf entworfen, mit Fokus auf Zuverlässigkeit, Deployment und Betrieb: maximale Verfügbarkeit, minimale Kosten.',
        'Organisationen zu Infrastrukturarchitektur und praktischer IT-Umsetzung beraten.',
        'Cloud-Infrastruktur auf der Google Cloud Platform bereitgestellt, ausgerollt und betrieben.',
        'Eine ASP.NET-Anwendung auf Windows-Server-Umgebungen in Microsoft Azure ausgerollt und konfiguriert.',
      ],
    },
  ],
  skills: [
    ['Linux & Systemadministration', 'Linux, Red Hat Enterprise Linux, CentOS Stream, Ubuntu, Bash-Skripting, systemd, Benutzer- & Rechteverwaltung, Monitoring & Log-Analyse, Cron-Jobs, KVM-Virtualisierung, cgroup v2, Windows Server, Self-Hosting (Jellyfin, Nextcloud)'],
    ['Cloud & Infrastruktur', 'AWS EC2, Terraform, Amazon ECR, Load Balancing & Failover, Google Cloud Platform, Microsoft Azure, Windows Server, Caddy, Nginx'],
    ['DevOps & Automatisierung', 'Ansible, CI/CD-Pipelines, GitHub Actions, Docker, Git, Automatisierung mit Python, Podman, Jenkins, stress-ng'],
    ['KI & Integrationen', 'KI-Ausführungspipelines, MCP-Server, OpenAI-API, Anthropic-API, WhatsApp-API, Google Apps Script, Power BI & Excel, Verantwortungsvolle KI'],
    ['Sicherheit', 'VPN & private Subnetze, WireGuard, OpenSSH, Authentifizierung per PEM-Schlüssel, Server-Härtung, Zugriffskontrolle, Indisches Datenschutzrecht (Compliance), iptables, Firewall-Konfiguration, Schutz vor SQL-Injection & DDoS, Grundlagen Ethical Hacking'],
    ['Programmierung & Backend', 'Python, SQL, MySQL, Flask, React, Go, Google Apps Script, TypeScript, Node.js, Next.js, FastAPI, REST-APIs, PostgreSQL, JavaScript'],
    ['IoT, Hardware & Monitoring', 'ESP32, LoRa, MQTT, Grafana'],
  ],
  cert: { name: 'Red Hat Certified System Administrator (RHCSA)', detail: 'perfekte Punktzahl 300/300 · Prüfung EX200', verify: { label: 'Zertifikat prüfen', href: LINKS.credly } },
  projects: [
    {
      ...en.projects[0],
      title: 'Together We Can: Unternehmensplattform (interne Geschäftsplattform | Alcove Realty)',
      bullets: [
        'Über 20 Workflow- und Scoring-Module entworfen und ausgeliefert, in einer Unternehmensanwendung mit über 50.000 Codezeilen.',
        'WhatsApp-, OpenAI- und Anthropic-APIs integriert, mit KI-Pipelines und MCP-Servern.',
        'Unternehmensweites Leistungs-Scoring für MIS-Berichte und Beurteilungen.',
        'Deployment-Automatisierung und Recovery as Code gezielt für diese Plattform mit Terraform, Ansible und Python entworfen; CI/CD und Container-Image-Auslieferung zusammen mit AWS-Infrastruktur und Failover; automatische Wiederherstellung mit einem Ziel von 15 Minuten.',
      ],
      note: { label: 'Vertraulichkeit', text: 'eine interne Geschäftsplattform von Alcove Realty; ein öffentlicher Link oder eine Live-Demo kann wegen interner Nutzung und Zugriffsbeschränkungen nicht geteilt werden.' },
    },
    {
      ...en.projects[1],
      title: 'Resilient Cloud App Platform (RCADP) – Plattform zur Demonstration von Zuverlässigkeit, Kapazität und Verfügbarkeit',
      bullets: [
        'Plattform für Fehlersimulation und Wiederherstellung, die eine laufende App absichtlich stört: CPU-, Speicher- und Netzwerkausfälle über stress-ng und Linux-Ressourcensteuerung.',
        'Erkennt jeden Ausfall anhand von Live-Metriken aus cgroup v2 und überwacht die Ressourcennutzung.',
        'Stellt automatisch mit Python über die Podman-API wieder her und zeigt Container-Management, Fehlererkennung, Ressourcenisolierung und Wiederherstellungsabläufe.',
      ],
      links: [{ label: 'Repository', href: LINKS.rcadpRepo }, { label: 'Demonstration', href: LINKS.rcadpDemo }],
    },
    {
      ...en.projects[2],
      title: 'Khaww: Kolkatas Dabbawalas digital',
      bullets: [
        'Liefer- und Anbieterverwaltungsplattform für lokale Lieferungen; Android-App live bei Google Play.',
        'Routenoptimierte Lieferabläufe und Anbieterverwaltung.',
        'Node.js-Partner-App für das Liefernetz.',
      ],
    },
    {
      ...en.projects[3],
      title: 'Zero-Trust-Netzwerkzugang – Umsetzung von Infrastruktursicherheit',
      technologies: 'VPN, PEM-Schlüssel, Private Subnetze, Caddy, WireGuard, OpenSSH, firewalld / Linux-Firewall',
      bullets: [
        'Privater Zugang zur Produktionsinfrastruktur über VPN; Anmeldung per PEM-Schlüssel, keine Passwort-Logins.',
        'Schlüsselbasierte SSH-Authentifizierung und eingeschränkte direkte Serverexposition; öffentlich ist nur, was öffentlich sein muss.',
        'Kontrollierter Netzwerkzugang und Firewall-Regeln verkleinern die öffentliche Angriffsfläche; Zero-Trust-Prinzipien für Administration und Fernzugriff.',
      ],
    },
    {
      ...en.projects[4],
      title: 'Deployment-Automatisierung & Recovery as Code',
      bullets: [
        'Wiederherstellung als Code neu aufgebaut, Ziel: 15 Minuten.',
        'CI/CD-Pipelines, die Ausfallzeiten minimieren und die Produktion schützen.',
        'Container-Images über Amazon ECR; Failover auf AWS.',
      ],
    },
    {
      ...en.projects[5],
      title: 'Home Lab: Selbst gehostete Linux-Infrastruktur',
      bullets: [
        'Privater Jellyfin-Medienserver und Nextcloud-Cloud, selbst gehostet auf Linux mit Docker, mit Fernzugriff.',
        'Containerisierte Dienste; Praxis in Virtualisierung, Speicherverwaltung, Dienstadministration und Netzwerkkonfiguration.',
        'Als Nächstes: Virtualisierung, Monitoring und Backups.',
      ],
    },
  ],
  hackathons: [
    {
      event: 'Smart India Hackathon 2025 – Grand Finalist (AICTE, Bildungsministerium)',
      project: 'Suryadut: Solare Grubenentwässerung',
      role: 'Rolle: Lead Ideologist · GIET University, Gunupur, November 2025',
      bullets: ['Senkt die Dieselabhängigkeit um bis zu 50 %.', 'ESP32- und LoRa-Telemetrie in Grafana (MQTT) für Echtzeit-Überwachung und Fernsteuerung.'],
    },
    {
      event: 'Smart India Hackathon 2026 – Verteidigungsministerium (PS SIH26247)',
      project: 'Parashurama: Trainer für Drohnenabwehr',
      role: 'Team Dhwanik_TH06',
      bullets: ['Gegnerische KI baut neue Übungen um die Schwächen jedes Trainees.', 'Nach Doktrin bewertete Übungen mit Experten-Replays.', 'Funktioniert offline; ein Einheitsserver speist ein Bereitschafts-Board für Kommandeure.'],
      links: [{ label: 'Demonstration', href: LINKS.parashurama }],
      inline: true,
    },
  ],
  other: ['Core Team AI Award · Alcove Realty, 2026', 'Startup mit einer Bewertung von 40 Lakh INR inkubiert · InCubES 2025 Investor Summit'],
  languages: 'Englisch, Deutsch',
  softSkills: 'Teamführung & Zusammenarbeit • Projektverantwortung • Technische Kommunikation • Analytisches Problemlösen • Anpassungsfähigkeit in schnellen Umgebungen • Bereichsübergreifende Koordination • Forschung & Entwicklung',
  interests: 'KI-Modelle mit Geschäftssystemen verbinden (MCP) • Python- und Backend-Entwicklung • Self-Hosting und Home-Lab-Infrastruktur • Produkte als Gründer aufbauen • Linux-Automatisierung mit Python • Cloud-Infrastruktur und DevOps • Open-Source-Beiträge • Hackathons',
};

export const cv = L(en, de);
