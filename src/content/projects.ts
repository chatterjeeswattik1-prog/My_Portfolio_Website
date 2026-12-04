// ---------------------------------------------------------------
// PROJECTS, in English and German. `status` per component keeps the
// portfolio honest: implemented (in production / built), lab or proposed.
// `highlights` are the 2–3 headline points shown on the card.
// The 3D tour uses the projects marked `tour` (max three; one must be
// the 'pipeline' project, which the game's redeploy stage needs).
// Links in [square brackets] are placeholders, hidden in production.
// ---------------------------------------------------------------
import { L } from '../i18n';

export type ComponentStatus = 'implemented' | 'lab' | 'proposed';

export interface Project {
  id: string;
  number: string;
  title: string;
  status: string;
  businessView: string;
  whyItMatters: string;
  /** Headline points for the card and the game. */
  highlights: string[];
  architecture: { label: string; status: ComponentStatus }[];
  technologies: string[];
  implementation: string[];
  challenges: string[];
  diagram: 'zerotrust' | 'reliability' | 'pipeline' | 'iot' | 'platform' | 'drone' | 'delivery' | 'homelab' | 'game';
  /** Shown as a rack in the 3D tour. */
  tour?: boolean;
  github?: string;
  docs?: string;
  /** A real photo shown on the card instead of the diagram. */
  photo?: string;
  /** Photo ids (content/photos.ts) shown in the project details. */
  photos?: string[];
  /** Internal software: no public links; the card says so instead. */
  internal?: string;
  /** Extra links (demo, Play Store, website...). */
  links?: { label: string; href: string }[];
}

const en: Project[] = [
  {
    id: 'twc',
    number: '01',
    title: 'Together We Can: Enterprise Platform',
    status: 'Internal enterprise software at Alcove Realty · 20+ modules shipped',
    internal: 'Internal enterprise software · sensitive, no public link',
    businessView:
      'The company’s own 50,000+ line enterprise platform. I architected and shipped more than 20 of its workflow and scoring modules, and wired it to WhatsApp, OpenAI and Anthropic.',
    whyItMatters:
      'This is software the whole organisation runs on every day, including the performance scoring that feeds MIS reports and appraisals.',
    highlights: [
      '20+ workflow and scoring modules, architected and shipped',
      'WhatsApp, OpenAI and Anthropic APIs integrated, with AI pipelines and MCP servers',
      'Organisation-wide performance scoring for MIS and appraisals',
    ],
    architecture: [
      { label: 'Flask and Python backend', status: 'implemented' },
      { label: 'React front end', status: 'implemented' },
      { label: 'Go services and Google Apps Script automations', status: 'implemented' },
      { label: 'MySQL, with optimised schemas and queries', status: 'implemented' },
      { label: 'WhatsApp, OpenAI and Anthropic API integrations', status: 'implemented' },
      { label: 'AI execution pipelines and MCP servers', status: 'implemented' },
      { label: 'Performance scoring with SQL, Excel and Power BI', status: 'implemented' },
      { label: 'Docker, Git and GitHub Actions across AWS, Azure and Google Cloud', status: 'implemented' },
    ],
    technologies: ['Flask', 'React', 'Python', 'Go', 'MySQL', 'Google Apps Script', 'OpenAI', 'Anthropic', 'WhatsApp API', 'MCP', 'Power BI'],
    implementation: [
      'Architected and shipped 20+ workflow and scoring modules on a 50,000+ line codebase',
      'Integrated WhatsApp, OpenAI and Anthropic APIs into everyday workflows',
      'Designed AI execution pipelines and MCP servers that connect AI models to enterprise systems',
      'Optimised MySQL schemas and queries',
      'Built organisation-wide employee performance scoring for MIS and appraisals',
      'Aligned the systems with Indian data-protection law and responsible-AI principles',
    ],
    challenges: [],
    diagram: 'platform',
    tour: true,
  },
  {
    id: 'rcadp',
    number: '02',
    title: 'Resilient Cloud App Platform (RCADP)',
    status: 'Personal project · open source',
    businessView:
      'A platform that breaks a live web application on purpose (CPU, memory and network failures) and walks through detecting and recovering from each one.',
    whyItMatters:
      'Outages should be rehearsed, not improvised. RCADP turns incident response into a repeatable drill you can watch happen, which is how production stays boring.',
    highlights: [
      'Breaks a live app on purpose: CPU, memory and network failures',
      'Detects each failure from live cgroup metrics',
      'Recovers automatically in Python through the Podman API',
    ],
    architecture: [
      { label: 'Nginx target container', status: 'lab' },
      { label: 'FastAPI control-panel container', status: 'lab' },
      { label: 'Podman REST API over a Unix socket', status: 'lab' },
      { label: 'Failure simulation (stress-ng, iptables)', status: 'lab' },
      { label: 'Live cgroup v2 metrics', status: 'lab' },
      { label: 'Automated recovery in Python', status: 'lab' },
      { label: 'Browser dashboard (JavaScript)', status: 'lab' },
    ],
    technologies: ['CentOS Stream 9', 'Podman', 'Python', 'FastAPI', 'Nginx', 'stress-ng', 'iptables', 'cgroup v2', 'JavaScript'],
    implementation: [
      'A containerised FastAPI app exposes JSON endpoints for metrics, failure simulation and recovery',
      'It drives the Podman REST API over podman.sock with httpx to run commands and inspect containers',
      'Two containers: an Nginx target to break, and a FastAPI control panel to fix it',
      'Python reads live cgroup metrics and runs the recovery commands through os and subprocess',
      'A browser dashboard runs the whole incident-and-recovery workflow end to end',
    ],
    challenges: [],
    diagram: 'reliability',
    tour: true,
    github: 'https://github.com/chatterjeeswattik1-prog/RCADP-Resilient-Cloud-Application-Demonstration-Platform-',
    links: [{ label: 'Live demo', href: 'https://rcadp-demonstration.vercel.app/' }],
  },
  {
    id: 'suryadut',
    number: '03',
    title: 'Suryadut: Solar Mine De-watering',
    status: 'Smart India Hackathon 2025 · Grand Finalist · Role: Lead Ideologist',
    businessView:
      'A solar-powered, floating mine-dewatering platform with a magnetic piston generator, monitored and controlled remotely over LoRa.',
    whyItMatters:
      'Mines burn diesel to pump water out around the clock. Suryadut cuts that diesel dependency by up to 50%, on an OPEX-first, pay-as-you-go model.',
    highlights: [
      'Cuts diesel dependency by up to 50%',
      'ESP32 + LoRa telemetry into Grafana for real-time monitoring and remote control',
      'Grand Finalist, Smart India Hackathon 2025 (AICTE, Ministry of Education)',
    ],
    architecture: [
      { label: 'Floating solar platform with a magnetic piston generator', status: 'lab' },
      { label: 'ESP32 controllers with flow and level sensors', status: 'lab' },
      { label: 'LoRa telemetry and MQTT', status: 'lab' },
      { label: 'Grafana dashboards: monitoring and predictive maintenance', status: 'lab' },
      { label: 'Next.js web app with remote pump control', status: 'lab' },
      { label: 'MySQL data store', status: 'lab' },
    ],
    technologies: ['ESP32', 'LoRa', 'MQTT', 'Grafana', 'Next.js', 'MySQL'],
    implementation: [
      'Led the idea and the system concept as Lead Ideologist',
      'ESP32 + LoRa telemetry from flow and level sensors, published over MQTT',
      'Grafana dashboards for real-time monitoring, predictive maintenance and remote control',
      'An OPEX-first, pay-as-you-go business model instead of a large up-front purchase',
      'Presented at the Grand Finale at GIET University, Gunupur, in November 2025',
    ],
    challenges: [],
    diagram: 'iot',
    photo: 'sih-prototype',
    photos: ['sih-prototype', 'sih-finale'],
    github: '[Suryadut GitHub URL]',
    links: [
      { label: 'Prototype', href: '[Suryadut prototype link]' },
      { label: 'Demo', href: '[Suryadut demo link]' },
    ],
  },
  {
    id: 'parashurama',
    number: '04',
    title: 'Parashurama: Counter-Drone Trainer',
    status: 'Smart India Hackathon 2026 · Ministry of Defence (PS SIH26247) · team Dhwanik_TH06',
    businessView:
      'An AI decision trainer for counter-drone operators: a coached academy for beginners, doctrine-graded drills and an enemy AI that builds drills around each trainee’s weak spots.',
    whyItMatters:
      'Counter-drone decisions happen in seconds. Parashurama trains them like a flight simulator, works fully offline, and gives commanders a live readiness board for their unit.',
    highlights: [
      'Enemy AI builds new drills around each trainee’s weaknesses',
      'Doctrine-graded drills with expert-ghost replays',
      'Works offline; a unit server feeds a commander readiness board',
    ],
    architecture: [
      { label: 'Coached academy for beginners', status: 'lab' },
      { label: 'Doctrine-graded drills', status: 'lab' },
      { label: 'Expert-ghost replays', status: 'lab' },
      { label: 'Adaptive enemy AI', status: 'lab' },
      { label: 'Offline-first PWA', status: 'lab' },
      { label: 'Unit server and commander readiness board', status: 'lab' },
    ],
    technologies: ['TypeScript', 'PWA', 'Offline-first', 'AI'],
    implementation: [
      'A coached academy takes beginners from zero to their first drills',
      'Drills are graded against doctrine, with expert-ghost replays to compare against',
      'An enemy AI generates new drills around each trainee’s weaknesses',
      'A TypeScript PWA that works fully offline',
      'A unit server collects results into a commander readiness board',
    ],
    challenges: [],
    diagram: 'drone',
    links: [{ label: 'Live demo', href: 'https://parashurama.vercel.app/' }],
  },
  {
    id: 'khaww',
    number: '05',
    title: 'Khaww: Digitising Kolkata’s Dabbawalas',
    status: 'My startup · Android app live on Google Play',
    businessView:
      'Route-optimised home-food delivery built on Kolkata’s dabbawala network, with vendor management, an Android app on Google Play and a partner app for the delivery side.',
    whyItMatters:
      'Taking a working, people-powered network online without breaking what already works: a product with real users, not a demo.',
    highlights: [
      'Android app live on Google Play',
      'Route-optimised delivery and vendor management',
      'Node.js partner app for the delivery network',
    ],
    architecture: [
      { label: 'Customer Android app (Google Play)', status: 'implemented' },
      { label: 'Partner app (Node.js)', status: 'implemented' },
      { label: 'Vendor management', status: 'implemented' },
      { label: 'Route optimisation', status: 'implemented' },
    ],
    technologies: ['React', 'Node.js', 'Android', 'Google Play'],
    implementation: [
      'Customer Android app published on Google Play',
      'A Node.js partner app for vendors and delivery partners',
      'Route-optimised delivery planning',
      'Vendor management for home kitchens',
    ],
    challenges: [],
    diagram: 'delivery',
    links: [
      { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.techaconsolutions.khaww&pcampaignid=web_share' },
    ],
  },
  {
    id: 'zero-trust',
    number: '06',
    title: 'Zero Trust Network Access',
    status: 'VPN, PEM-key access and private subnets in production at Alcove Realty; jump-host design built in my lab',
    businessView:
      'Nothing internal is exposed: services live on private subnets, logins use PEM keys instead of passwords, and every admin session goes through a VPN.',
    whyItMatters:
      'Most breaches spread sideways from a single foothold. Segmenting the network and forcing access through a VPN shrinks what an attacker can ever reach.',
    highlights: [
      'VPN and private subnets in production',
      'PEM-key authentication, no password logins',
      'Controlled exposure: only what must be public is public',
    ],
    architecture: [
      { label: 'VPN and private subnets (Alcove Realty)', status: 'implemented' },
      { label: 'PEM-key authentication', status: 'implemented' },
      { label: 'Caddy reverse proxy for internal services', status: 'implemented' },
      { label: 'WireGuard VPN gateway on a separate host', status: 'lab' },
      { label: 'Dedicated jump server', status: 'lab' },
      { label: 'SSH restricted to the jump server', status: 'lab' },
      { label: 'Default-deny firewall', status: 'lab' },
    ],
    technologies: ['VPN', 'PEM keys', 'Private subnets', 'Caddy', 'WireGuard', 'OpenSSH', 'firewalld'],
    implementation: [
      'Internal services moved onto private subnets behind a VPN (in production)',
      'Server access hardened with PEM-key authentication and controlled exposure (in production)',
      'A Caddy reverse proxy routes traffic securely to internal services (in production)',
      'Lab: a separate VPN gateway, with a jump server as the only SSH entry point',
    ],
    challenges: [],
    diagram: 'zerotrust',
  },
  {
    id: 'deploy-automation',
    number: '07',
    title: 'Deployment Automation & Recovery as Code',
    status: 'CI/CD, Terraform/Ansible recovery and AWS failover in production',
    businessView:
      'CI/CD pipelines that ship without downtime, and an infrastructure that can be rebuilt from code with Terraform, Ansible and Python, targeting a 15-minute recovery window.',
    whyItMatters:
      'Manual deployments and hand-built servers are slow and risky. When the whole estate is code, releasing is routine and recovery is a command, not a weekend.',
    highlights: [
      'Recovery rebuilt as code, targeting a 15-minute window',
      'CI/CD pipelines that minimise downtime and protect production',
      'Container images through Amazon ECR; failover on AWS',
    ],
    architecture: [
      { label: 'Terraform infrastructure on AWS EC2', status: 'implemented' },
      { label: 'Ansible configuration and Python automation', status: 'implemented' },
      { label: 'CI/CD with GitHub Actions', status: 'implemented' },
      { label: 'Amazon ECR for container images', status: 'implemented' },
      { label: 'Failover server and load balancer on AWS', status: 'implemented' },
      { label: 'Jenkins pipeline with health checks', status: 'lab' },
      { label: 'Blue-green deployment and automated rollback', status: 'proposed' },
    ],
    technologies: ['Terraform', 'Ansible', 'Python', 'GitHub Actions', 'Docker', 'Amazon ECR', 'AWS EC2', 'Jenkins'],
    implementation: [
      'Rebuilt infrastructure recovery with Terraform, Ansible and Python, targeting a 15-minute recovery window (in production)',
      'CI/CD pipelines that minimise downtime and protect production (in production)',
      'Containerised applications ship through Amazon ECR, with a failover server and load balancer on AWS (in production)',
      'This website’s own Jenkinsfile builds, tags and health-checks its image',
      'Blue-green releases and automated rollback are designed, not yet in production',
    ],
    challenges: [],
    diagram: 'pipeline',
    tour: true,
  },
  {
    id: 'homelab',
    number: '08',
    title: 'Home Lab: Self-hosted Infrastructure',
    status: 'Running at home · always growing',
    businessView:
      'My own private cloud: a Jellyfin media server and Nextcloud file storage, self-hosted on Linux with Docker and reachable remotely.',
    whyItMatters:
      'Where I try things before they go anywhere near production. Next up: virtualisation, monitoring and backups.',
    highlights: [
      'Private Jellyfin media server and Nextcloud cloud',
      'Self-hosted on Linux with Docker, with remote access',
      'Next: virtualisation, monitoring and backups',
    ],
    architecture: [
      { label: 'Linux host with Docker', status: 'lab' },
      { label: 'Jellyfin media server', status: 'lab' },
      { label: 'Nextcloud private cloud', status: 'lab' },
      { label: 'Secure remote access', status: 'lab' },
      { label: 'Virtualisation, monitoring and backups', status: 'proposed' },
    ],
    technologies: ['Linux', 'Docker', 'Jellyfin', 'Nextcloud'],
    implementation: [
      'Jellyfin and Nextcloud run as containers on a Linux host',
      'Remote access to both from anywhere',
      'Next: virtualisation, monitoring and backups',
    ],
    challenges: [],
    diagram: 'homelab',
  },
  {
    id: 'project-reality',
    number: '09',
    title: 'Project Realism: Browser Multiplayer Shooter',
    status: 'Personal project · open source',
    businessView:
      'A realism-focused tactical shooter that runs entirely in the browser: a 1.3 km city with around 800 enterable buildings, real ballistics, AI squads and up to 20 players per match.',
    whyItMatters:
      'A real-time system with hard performance budgets, built and operated end to end: profiling, a serverless lobby, peer-to-peer networking and an always-on Linux match server.',
    highlights: [
      'Up to 20 players per match over WebRTC, with a serverless lobby on Vercel and Upstash Redis',
      'Always-on dedicated match server: headless Chrome on CentOS Stream, no public IP needed',
      'Profiled and optimised: AI from about 230 ms to about 1 ms per frame',
    ],
    architecture: [
      { label: 'TypeScript + Three.js renderer with LOD and instancing', status: 'implemented' },
      { label: 'Rapier physics and real ballistics', status: 'implemented' },
      { label: 'Navmesh AI squads (recast-navigation)', status: 'implemented' },
      { label: 'Peer-to-peer multiplayer over WebRTC', status: 'implemented' },
      { label: 'Serverless lobby: Vercel + Upstash Redis', status: 'implemented' },
      { label: 'Dedicated match server on CentOS (headless Chrome)', status: 'implemented' },
      { label: 'All models built by script in Blender', status: 'implemented' },
    ],
    technologies: ['TypeScript', 'Three.js', 'Vite', 'Rapier', 'WebRTC', 'Vercel', 'Upstash Redis', 'CentOS Stream', 'Blender'],
    implementation: [
      'A 1.3 km procedurally built city with around 800 enterable buildings, streamed in chunks with levels of detail',
      'Rapier physics; the static city merged into about 80 colliders, which took a physics step from 50–450 ms down to normal',
      'AI squads on a navmesh; moving bots along their paths cut AI time from about 230 ms to about 1 ms per frame',
      'Matches run peer to peer over WebRTC; the lobby is a Vercel serverless API backed by Upstash Redis',
      'A dedicated server runs the match headless in Chrome on CentOS Stream, around the clock, with only outbound connections',
      'Every weapon, vehicle and prop is generated by Blender scripts from CC0 assets',
    ],
    challenges: [],
    diagram: 'game',
    github: 'https://github.com/chatterjeeswattik1-prog/Project-Reality',
  },
];

const de: Project[] = [
  {
    ...en[0],
    title: 'Together We Can: Unternehmensplattform',
    status: 'Interne Unternehmenssoftware bei Alcove Realty · über 20 Module ausgeliefert',
    internal: 'Interne Unternehmenssoftware · vertraulich, kein öffentlicher Link',
    businessView:
      'Die eigene Unternehmensplattform mit über 50.000 Codezeilen. Ich habe mehr als 20 ihrer Workflow- und Scoring-Module entworfen und ausgeliefert und sie an WhatsApp, OpenAI und Anthropic angebunden.',
    whyItMatters:
      'Mit dieser Software arbeitet das gesamte Unternehmen jeden Tag, einschließlich des Leistungs-Scorings für MIS-Berichte und Mitarbeitergespräche.',
    highlights: [
      'Über 20 Workflow- und Scoring-Module entworfen und ausgeliefert',
      'WhatsApp-, OpenAI- und Anthropic-APIs integriert, mit KI-Pipelines und MCP-Servern',
      'Unternehmensweites Leistungs-Scoring für MIS und Beurteilungen',
    ],
    architecture: [
      { label: 'Backend mit Flask und Python', status: 'implemented' },
      { label: 'Frontend mit React', status: 'implemented' },
      { label: 'Go-Services und Google-Apps-Script-Automatisierungen', status: 'implemented' },
      { label: 'MySQL mit optimierten Schemas und Abfragen', status: 'implemented' },
      { label: 'Integration von WhatsApp, OpenAI und Anthropic', status: 'implemented' },
      { label: 'KI-Ausführungspipelines und MCP-Server', status: 'implemented' },
      { label: 'Leistungs-Scoring mit SQL, Excel und Power BI', status: 'implemented' },
      { label: 'Docker, Git und GitHub Actions auf AWS, Azure und Google Cloud', status: 'implemented' },
    ],
    implementation: [
      'Über 20 Workflow- und Scoring-Module in einer Codebasis mit über 50.000 Zeilen entworfen und ausgeliefert',
      'WhatsApp-, OpenAI- und Anthropic-APIs in alltägliche Abläufe integriert',
      'KI-Ausführungspipelines und MCP-Server entworfen, die KI-Modelle mit Unternehmenssystemen verbinden',
      'MySQL-Schemas und -Abfragen optimiert',
      'Unternehmensweites Leistungs-Scoring für MIS und Mitarbeiterbeurteilungen gebaut',
      'Systeme an indischem Datenschutzrecht und Grundsätzen verantwortungsvoller KI ausgerichtet',
    ],
  },
  {
    ...en[1],
    status: 'Eigenes Projekt · Open Source',
    businessView:
      'Eine Plattform, die eine laufende Webanwendung absichtlich lahmlegt (CPU-, Speicher- und Netzwerkausfälle) und Schritt für Schritt zeigt, wie man jeden Ausfall erkennt und behebt.',
    whyItMatters:
      'Ausfälle sollte man üben, nicht improvisieren. RCADP macht Incident Response zu einer wiederholbaren Übung, die man live verfolgen kann. So bleiben Produktivsysteme langweilig.',
    highlights: [
      'Legt eine laufende App absichtlich lahm: CPU-, Speicher- und Netzwerkausfälle',
      'Erkennt jeden Ausfall anhand von Live-Metriken aus cgroups',
      'Stellt automatisch mit Python über die Podman-API wieder her',
    ],
    architecture: [
      { label: 'Nginx-Zielcontainer', status: 'lab' },
      { label: 'FastAPI-Steuercontainer', status: 'lab' },
      { label: 'Podman-REST-API über einen Unix-Socket', status: 'lab' },
      { label: 'Ausfallsimulation (stress-ng, iptables)', status: 'lab' },
      { label: 'Live-Metriken aus cgroup v2', status: 'lab' },
      { label: 'Automatische Wiederherstellung mit Python', status: 'lab' },
      { label: 'Browser-Dashboard (JavaScript)', status: 'lab' },
    ],
    implementation: [
      'Eine containerisierte FastAPI-App stellt JSON-Endpunkte für Metriken, Ausfallsimulation und Wiederherstellung bereit',
      'Sie steuert die Podman-REST-API über podman.sock mit httpx, führt Befehle aus und prüft Container',
      'Zwei Container: ein Nginx-Ziel, das ausfällt, und ein FastAPI-Steuerpult, das es repariert',
      'Python liest Live-Metriken aus cgroups und führt die Wiederherstellung über os und subprocess aus',
      'Ein Browser-Dashboard steuert den gesamten Ablauf von Ausfall bis Wiederherstellung',
    ],
    links: [{ label: 'Live-Demo', href: 'https://rcadp-demonstration.vercel.app/' }],
  },
  {
    ...en[2],
    title: 'Suryadut: Solare Grubenentwässerung',
    status: 'Smart India Hackathon 2025 · Grand Finalist · Rolle: Lead Ideologist',
    businessView:
      'Eine solarbetriebene, schwimmende Plattform zur Grubenentwässerung mit magnetischem Kolbengenerator, ferngesteuert und überwacht per LoRa.',
    whyItMatters:
      'Bergwerke verbrennen rund um die Uhr Diesel, um Wasser abzupumpen. Suryadut senkt diese Dieselabhängigkeit um bis zu 50 %, mit einem OPEX-orientierten Pay-as-you-go-Modell.',
    highlights: [
      'Senkt die Dieselabhängigkeit um bis zu 50 %',
      'ESP32- und LoRa-Telemetrie in Grafana: Echtzeit-Überwachung und Fernsteuerung',
      'Grand Finalist, Smart India Hackathon 2025 (AICTE, Bildungsministerium)',
    ],
    architecture: [
      { label: 'Schwimmende Solarplattform mit magnetischem Kolbengenerator', status: 'lab' },
      { label: 'ESP32-Steuerungen mit Durchfluss- und Füllstandssensoren', status: 'lab' },
      { label: 'LoRa-Telemetrie und MQTT', status: 'lab' },
      { label: 'Grafana: Überwachung und vorausschauende Wartung', status: 'lab' },
      { label: 'Next.js-Web-App mit Pumpen-Fernsteuerung', status: 'lab' },
      { label: 'MySQL-Datenspeicher', status: 'lab' },
    ],
    implementation: [
      'Idee und Systemkonzept als Lead Ideologist verantwortet',
      'ESP32- und LoRa-Telemetrie von Durchfluss- und Füllstandssensoren, veröffentlicht über MQTT',
      'Grafana-Dashboards für Echtzeit-Überwachung, vorausschauende Wartung und Fernsteuerung',
      'Ein OPEX-orientiertes Pay-as-you-go-Geschäftsmodell statt einer hohen Anfangsinvestition',
      'Präsentiert im Grand Finale an der GIET University, Gunupur, im November 2025',
    ],
    links: [
      { label: 'Prototyp', href: '[Suryadut prototype link]' },
      { label: 'Demo', href: '[Suryadut demo link]' },
    ],
  },
  {
    ...en[3],
    title: 'Parashurama: Trainer für Drohnenabwehr',
    status: 'Smart India Hackathon 2026 · Verteidigungsministerium (PS SIH26247) · Team Dhwanik_TH06',
    businessView:
      'Ein KI-Entscheidungstrainer für Drohnenabwehr: eine betreute Akademie für Einsteiger, nach Doktrin bewertete Übungen und eine gegnerische KI, die Übungen gezielt um die Schwächen jedes Trainees herum baut.',
    whyItMatters:
      'Entscheidungen in der Drohnenabwehr fallen in Sekunden. Parashurama trainiert sie wie ein Flugsimulator, funktioniert komplett offline und gibt Kommandeuren eine Live-Übersicht über die Einsatzbereitschaft ihrer Einheit.',
    highlights: [
      'Gegnerische KI baut neue Übungen um die Schwächen jedes Trainees',
      'Nach Doktrin bewertete Übungen mit Experten-Replays',
      'Funktioniert offline; ein Einheitsserver speist ein Bereitschafts-Board für Kommandeure',
    ],
    architecture: [
      { label: 'Betreute Akademie für Einsteiger', status: 'lab' },
      { label: 'Nach Doktrin bewertete Übungen', status: 'lab' },
      { label: 'Experten-Replays (Ghosts)', status: 'lab' },
      { label: 'Adaptive gegnerische KI', status: 'lab' },
      { label: 'Offline-fähige PWA', status: 'lab' },
      { label: 'Einheitsserver und Bereitschafts-Board', status: 'lab' },
    ],
    technologies: ['TypeScript', 'PWA', 'Offline-first', 'KI'],
    implementation: [
      'Eine betreute Akademie führt Einsteiger bis zu ihren ersten Übungen',
      'Übungen werden nach Doktrin bewertet, mit Experten-Replays zum Vergleich',
      'Eine gegnerische KI erzeugt neue Übungen rund um die Schwächen jedes Trainees',
      'Eine TypeScript-PWA, die komplett offline funktioniert',
      'Ein Einheitsserver sammelt die Ergebnisse in einem Bereitschafts-Board für Kommandeure',
    ],
    links: [{ label: 'Live-Demo', href: 'https://parashurama.vercel.app/' }],
  },
  {
    ...en[4],
    title: 'Khaww: Kolkatas Dabbawalas digital',
    status: 'Mein Startup · Android-App live bei Google Play',
    businessView:
      'Routenoptimierte Lieferung von Hausmannskost über Kolkatas Dabbawala-Netzwerk, mit Anbieterverwaltung, einer Android-App bei Google Play und einer Partner-App für die Lieferseite.',
    whyItMatters:
      'Ein funktionierendes, von Menschen getragenes Netzwerk digitalisieren, ohne zu zerstören, was schon funktioniert: ein Produkt mit echten Nutzern, keine Demo.',
    highlights: [
      'Android-App live bei Google Play',
      'Routenoptimierte Lieferung und Anbieterverwaltung',
      'Partner-App mit Node.js für das Liefernetz',
    ],
    architecture: [
      { label: 'Android-App für Kunden (Google Play)', status: 'implemented' },
      { label: 'Partner-App (Node.js)', status: 'implemented' },
      { label: 'Anbieterverwaltung', status: 'implemented' },
      { label: 'Routenoptimierung', status: 'implemented' },
    ],
    implementation: [
      'Android-App für Kunden bei Google Play veröffentlicht',
      'Eine Node.js-Partner-App für Anbieter und Lieferpartner',
      'Routenoptimierte Lieferplanung',
      'Anbieterverwaltung für Heimküchen',
    ],
    links: [
      { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.techaconsolutions.khaww&pcampaignid=web_share' },
    ],
  },
  {
    ...en[5],
    title: 'Zero-Trust-Netzwerkzugang',
    status: 'VPN, PEM-Schlüssel und private Subnetze produktiv bei Alcove Realty; Jump-Host-Design im eigenen Labor',
    businessView:
      'Nichts Internes ist offen erreichbar: Dienste liegen in privaten Subnetzen, Anmeldungen laufen über PEM-Schlüssel statt Passwörter, und jede Admin-Sitzung geht über ein VPN.',
    whyItMatters:
      'Die meisten Angriffe breiten sich von einem einzigen Einstiegspunkt seitlich aus. Netzwerksegmentierung und VPN-Pflicht begrenzen, was ein Angreifer überhaupt erreichen kann.',
    highlights: [
      'VPN und private Subnetze im Produktivbetrieb',
      'Anmeldung per PEM-Schlüssel, keine Passwort-Logins',
      'Kontrollierte Angriffsfläche: öffentlich ist nur, was öffentlich sein muss',
    ],
    architecture: [
      { label: 'VPN und private Subnetze (Alcove Realty)', status: 'implemented' },
      { label: 'Authentifizierung per PEM-Schlüssel', status: 'implemented' },
      { label: 'Caddy-Reverse-Proxy für interne Dienste', status: 'implemented' },
      { label: 'WireGuard-VPN-Gateway auf eigenem Host', status: 'lab' },
      { label: 'Eigener Jump-Server', status: 'lab' },
      { label: 'SSH nur über den Jump-Server', status: 'lab' },
      { label: 'Firewall mit Default-Deny', status: 'lab' },
    ],
    technologies: ['VPN', 'PEM-Schlüssel', 'Private Subnetze', 'Caddy', 'WireGuard', 'OpenSSH', 'firewalld'],
    implementation: [
      'Interne Dienste in private Subnetze hinter ein VPN verlegt (produktiv)',
      'Serverzugang mit PEM-Schlüsseln und kontrollierter Erreichbarkeit gehärtet (produktiv)',
      'Ein Caddy-Reverse-Proxy leitet Datenverkehr sicher an interne Dienste (produktiv)',
      'Labor: eigenes VPN-Gateway, ein Jump-Server als einziger SSH-Zugang',
    ],
  },
  {
    ...en[6],
    title: 'Deployment-Automatisierung & Recovery as Code',
    status: 'CI/CD, Wiederherstellung mit Terraform/Ansible und AWS-Failover im Produktivbetrieb',
    businessView:
      'CI/CD-Pipelines, die ohne Ausfall ausliefern, und eine Infrastruktur, die sich mit Terraform, Ansible und Python aus Code neu aufbauen lässt, mit einem Wiederherstellungsziel von 15 Minuten.',
    whyItMatters:
      'Manuelle Deployments und von Hand gebaute Server sind langsam und riskant. Wenn die gesamte Infrastruktur Code ist, wird ein Release Routine und eine Wiederherstellung ein Befehl statt eines Wochenendes.',
    highlights: [
      'Wiederherstellung als Code neu aufgebaut, Ziel: 15 Minuten',
      'CI/CD-Pipelines, die Ausfälle minimieren und die Produktion schützen',
      'Container-Images über Amazon ECR; Failover auf AWS',
    ],
    architecture: [
      { label: 'Terraform-Infrastruktur auf AWS EC2', status: 'implemented' },
      { label: 'Konfiguration mit Ansible, Automatisierung mit Python', status: 'implemented' },
      { label: 'CI/CD mit GitHub Actions', status: 'implemented' },
      { label: 'Amazon ECR für Container-Images', status: 'implemented' },
      { label: 'Failover-Server und Load Balancer auf AWS', status: 'implemented' },
      { label: 'Jenkins-Pipeline mit Health Checks', status: 'lab' },
      { label: 'Blue-Green-Deployment und automatischer Rollback', status: 'proposed' },
    ],
    implementation: [
      'Wiederherstellung der Infrastruktur mit Terraform, Ansible und Python neu aufgebaut, Ziel: 15 Minuten (produktiv)',
      'CI/CD-Pipelines, die Ausfälle minimieren und die Produktion schützen (produktiv)',
      'Container-Anwendungen über Amazon ECR, mit Failover-Server und Load Balancer auf AWS (produktiv)',
      'Das Jenkinsfile dieser Website baut, taggt und prüft ihr eigenes Image',
      'Blue-Green-Releases und automatischer Rollback sind entworfen, aber noch nicht produktiv',
    ],
  },
  {
    ...en[7],
    title: 'Home Lab: Selbst gehostete Infrastruktur',
    status: 'Läuft zu Hause · wächst ständig',
    businessView:
      'Meine eigene private Cloud: ein Jellyfin-Medienserver und Nextcloud-Dateispeicher, selbst gehostet auf Linux mit Docker und von unterwegs erreichbar.',
    whyItMatters:
      'Hier probiere ich Dinge aus, bevor sie in die Nähe von Produktivsystemen kommen. Als Nächstes: Virtualisierung, Monitoring und Backups.',
    highlights: [
      'Privater Jellyfin-Medienserver und Nextcloud-Cloud',
      'Selbst gehostet auf Linux mit Docker, mit Fernzugriff',
      'Als Nächstes: Virtualisierung, Monitoring und Backups',
    ],
    architecture: [
      { label: 'Linux-Host mit Docker', status: 'lab' },
      { label: 'Jellyfin-Medienserver', status: 'lab' },
      { label: 'Nextcloud als private Cloud', status: 'lab' },
      { label: 'Sicherer Fernzugriff', status: 'lab' },
      { label: 'Virtualisierung, Monitoring und Backups', status: 'proposed' },
    ],
    implementation: [
      'Jellyfin und Nextcloud laufen als Container auf einem Linux-Host',
      'Fernzugriff auf beide von überall',
      'Als Nächstes: Virtualisierung, Monitoring und Backups',
    ],
  },
  {
    ...en[8],
    title: 'Project Realism: Multiplayer-Shooter im Browser',
    status: 'Eigenes Projekt · Open Source',
    businessView:
      'Ein realistischer Taktik-Shooter, der komplett im Browser läuft: eine 1,3 km große Stadt mit rund 800 begehbaren Gebäuden, echter Ballistik, KI-Trupps und bis zu 20 Spielern pro Match.',
    whyItMatters:
      'Ein Echtzeitsystem mit harten Performance-Budgets, von Anfang bis Ende gebaut und betrieben: Profiling, eine Serverless-Lobby, Peer-to-Peer-Netzwerk und ein dauerhaft laufender Linux-Match-Server.',
    highlights: [
      'Bis zu 20 Spieler pro Match über WebRTC, mit Serverless-Lobby auf Vercel und Upstash Redis',
      'Dauerhaft laufender Match-Server: Headless Chrome auf CentOS Stream, ohne öffentliche IP',
      'Profiliert und optimiert: KI von etwa 230 ms auf etwa 1 ms pro Frame',
    ],
    architecture: [
      { label: 'TypeScript- und Three.js-Renderer mit LOD und Instancing', status: 'implemented' },
      { label: 'Rapier-Physik und echte Ballistik', status: 'implemented' },
      { label: 'KI-Trupps auf Navmesh (recast-navigation)', status: 'implemented' },
      { label: 'Peer-to-Peer-Multiplayer über WebRTC', status: 'implemented' },
      { label: 'Serverless-Lobby: Vercel + Upstash Redis', status: 'implemented' },
      { label: 'Dedizierter Match-Server auf CentOS (Headless Chrome)', status: 'implemented' },
      { label: 'Alle Modelle per Skript in Blender erzeugt', status: 'implemented' },
    ],
    implementation: [
      'Eine prozedural gebaute, 1,3 km große Stadt mit rund 800 begehbaren Gebäuden, in Chunks mit Detailstufen gestreamt',
      'Rapier-Physik; die statische Stadt zu etwa 80 Collidern zusammengeführt, statt 50–450 ms pro Physikschritt',
      'KI-Trupps auf einem Navmesh; Bots folgen ihren Pfaden direkt, KI-Zeit von etwa 230 ms auf etwa 1 ms pro Frame',
      'Matches laufen Peer-to-Peer über WebRTC; die Lobby ist eine Vercel-Serverless-API mit Upstash Redis',
      'Ein dedizierter Server betreibt das Match rund um die Uhr headless in Chrome auf CentOS Stream, nur mit ausgehenden Verbindungen',
      'Alle Waffen, Fahrzeuge und Requisiten werden per Blender-Skript aus CC0-Assets erzeugt',
    ],
  },
];

export const projects = L(en, de);
/** The three projects shown as racks in the 3D tour. */
export const tourProjects = projects.filter(p => p.tour).slice(0, 3);
