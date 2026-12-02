// ---------------------------------------------------------------
// PROJECTS, in English and German. `status` per component keeps the
// portfolio honest: implemented (in production / built), lab or proposed.
// The 3D tour uses the first three projects.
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
  architecture: { label: string; status: ComponentStatus }[];
  technologies: string[];
  implementation: string[];
  challenges: string[];
  diagram: 'zerotrust' | 'reliability' | 'pipeline' | 'iot';
  github?: string;
  docs?: string;
}

const en: Project[] = [
  {
    id: 'rcadp',
    number: '01',
    title: 'Resilient Cloud App Platform (RCADP)',
    status: 'Personal project · open source',
    businessView:
      'A platform that breaks a live web application on purpose (CPU, memory and network failures) and walks through detecting and recovering from each one.',
    whyItMatters:
      'Outages should be rehearsed, not improvised. RCADP turns incident response into a repeatable drill you can watch happen, which is how production stays boring.',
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
    github: '[RCADP GitHub URL]',
  },
  {
    id: 'zero-trust',
    number: '02',
    title: 'Zero Trust Network Access',
    status: 'VPN and private subnets in production at Alcove Realty; jump-host design built in my lab',
    businessView:
      'Nothing internal is exposed: services live on private subnets, and every admin session goes through a VPN.',
    whyItMatters:
      'Most breaches spread sideways from a single foothold. Segmenting the network and forcing access through a VPN shrinks what an attacker can ever reach.',
    architecture: [
      { label: 'VPN and private subnets (Alcove Realty)', status: 'implemented' },
      { label: 'Caddy reverse proxy for internal services', status: 'implemented' },
      { label: 'WireGuard VPN gateway on a separate host', status: 'lab' },
      { label: 'Dedicated jump server', status: 'lab' },
      { label: 'SSH restricted to the jump server', status: 'lab' },
      { label: 'Default-deny firewall', status: 'lab' },
      { label: 'Database reachable only from the app server', status: 'lab' },
    ],
    technologies: ['VPN', 'Private subnets', 'Caddy', 'WireGuard', 'OpenSSH', 'firewalld', 'RHEL'],
    implementation: [
      'Internal services moved onto private subnets behind a VPN (in production)',
      'A Caddy reverse proxy routes traffic securely to internal services (in production)',
      'Lab: a separate VPN gateway, with a jump server as the only SSH entry point',
      'Lab: app and database servers accept SSH only from the jump server, and the database only from the app',
    ],
    challenges: [],
    diagram: 'zerotrust',
  },
  {
    id: 'deploy-automation',
    number: '03',
    title: 'Deployment Automation',
    status: 'Container registry and AWS failover in production; full pipeline in my lab',
    businessView:
      'Deployments that are consistent, repeatable and easy to roll back, so releasing is routine instead of risky.',
    whyItMatters:
      'Manual deployments are slow and error-prone. A pipeline with health checks and a rollback path takes the fear out of shipping.',
    architecture: [
      { label: 'Git version control', status: 'implemented' },
      { label: 'Amazon ECR for container images', status: 'implemented' },
      { label: 'Failover server and load balancer on AWS', status: 'implemented' },
      { label: 'Jenkins build pipeline', status: 'lab' },
      { label: 'Container deployment with health checks', status: 'lab' },
      { label: 'Blue-green deployment', status: 'proposed' },
      { label: 'Automated rollback', status: 'proposed' },
    ],
    technologies: ['Git', 'Docker', 'Amazon ECR', 'AWS EC2', 'Jenkins', 'Nginx'],
    implementation: [
      'Containerised applications ship through Amazon ECR (in production)',
      'A failover server and load balancer keep them up on AWS (in production)',
      'Jenkins builds, tags and health-checks images; this website’s own Jenkinsfile does exactly this',
      'Blue-green releases and automated rollback are designed, not yet in production',
    ],
    challenges: [],
    diagram: 'pipeline',
  },
  {
    id: 'suryadut',
    number: '04',
    title: 'Suryadut: Solar De-watering System',
    status: 'Smart India Hackathon 2025 · National finalist · Role: IoT Systems Engineer',
    businessView:
      'An IoT system for solar-powered de-watering in mines: field sensors and hardware modules feed a live web dashboard for monitoring and remote control.',
    whyItMatters:
      'Built with a team under hackathon pressure and taken all the way to the national finals of Smart India Hackathon 2025.',
    architecture: [
      { label: 'IoT sensors and hardware modules', status: 'lab' },
      { label: 'Central control system', status: 'lab' },
      { label: 'Live web dashboard (JavaScript)', status: 'lab' },
      { label: 'Remote control of the pumps', status: 'lab' },
      { label: 'Security measures and safety guardrails', status: 'lab' },
    ],
    technologies: ['IoT sensors', 'Hardware modules', 'JavaScript', 'Web dashboard'],
    implementation: [
      'Integrated IoT hardware modules with a centralised system',
      'Built a JavaScript web dashboard for live monitoring and remote control',
      'Added efficiency optimisations, security measures and safety guardrails for field use',
      'Shaped the system design, development and the final demonstration',
    ],
    challenges: [],
    diagram: 'iot',
    github: '[Suryadut project link]',
  },
];

const de: Project[] = [
  {
    ...en[0],
    title: 'Resilient Cloud App Platform (RCADP)',
    status: 'Eigenes Projekt · Open Source',
    businessView:
      'Eine Plattform, die eine laufende Webanwendung absichtlich lahmlegt (CPU-, Speicher- und Netzwerkausfälle) und Schritt für Schritt zeigt, wie man jeden Ausfall erkennt und behebt.',
    whyItMatters:
      'Ausfälle sollte man üben, nicht improvisieren. RCADP macht Incident Response zu einer wiederholbaren Übung, die man live verfolgen kann. So bleiben Produktivsysteme langweilig.',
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
  },
  {
    ...en[1],
    title: 'Zero-Trust-Netzwerkzugang',
    status: 'VPN und private Subnetze im Produktivbetrieb bei Alcove Realty; Jump-Host-Design im eigenen Labor',
    businessView:
      'Nichts Internes ist offen erreichbar: Dienste liegen in privaten Subnetzen, und jede Admin-Sitzung läuft über ein VPN.',
    whyItMatters:
      'Die meisten Angriffe breiten sich von einem einzigen Einstiegspunkt seitlich aus. Netzwerksegmentierung und VPN-Pflicht begrenzen, was ein Angreifer überhaupt erreichen kann.',
    architecture: [
      { label: 'VPN und private Subnetze (Alcove Realty)', status: 'implemented' },
      { label: 'Caddy-Reverse-Proxy für interne Dienste', status: 'implemented' },
      { label: 'WireGuard-VPN-Gateway auf eigenem Host', status: 'lab' },
      { label: 'Eigener Jump-Server', status: 'lab' },
      { label: 'SSH nur über den Jump-Server', status: 'lab' },
      { label: 'Firewall mit Default-Deny', status: 'lab' },
      { label: 'Datenbank nur vom App-Server erreichbar', status: 'lab' },
    ],
    technologies: ['VPN', 'Private Subnetze', 'Caddy', 'WireGuard', 'OpenSSH', 'firewalld', 'RHEL'],
    implementation: [
      'Interne Dienste in private Subnetze hinter ein VPN verlegt (produktiv)',
      'Ein Caddy-Reverse-Proxy leitet Datenverkehr sicher an interne Dienste (produktiv)',
      'Labor: eigenes VPN-Gateway, ein Jump-Server als einziger SSH-Zugang',
      'Labor: App- und Datenbankserver akzeptieren SSH nur vom Jump-Server, die Datenbank nur Verbindungen von der App',
    ],
  },
  {
    ...en[2],
    title: 'Deployment-Automatisierung',
    status: 'Container-Registry und AWS-Failover im Produktivbetrieb; vollständige Pipeline im eigenen Labor',
    businessView:
      'Deployments, die einheitlich, wiederholbar und leicht rückgängig zu machen sind, damit ein Release Routine ist und kein Risiko.',
    whyItMatters:
      'Manuelle Deployments sind langsam und fehleranfällig. Eine Pipeline mit Health Checks und Rollback nimmt dem Ausliefern den Schrecken.',
    architecture: [
      { label: 'Versionskontrolle mit Git', status: 'implemented' },
      { label: 'Amazon ECR für Container-Images', status: 'implemented' },
      { label: 'Failover-Server und Load Balancer auf AWS', status: 'implemented' },
      { label: 'Jenkins-Build-Pipeline', status: 'lab' },
      { label: 'Container-Deployment mit Health Checks', status: 'lab' },
      { label: 'Blue-Green-Deployment', status: 'proposed' },
      { label: 'Automatischer Rollback', status: 'proposed' },
    ],
    implementation: [
      'Container-Anwendungen werden über Amazon ECR ausgeliefert (produktiv)',
      'Ein Failover-Server und ein Load Balancer halten sie auf AWS verfügbar (produktiv)',
      'Jenkins baut, taggt und prüft Images; das Jenkinsfile dieser Website macht genau das',
      'Blue-Green-Releases und automatischer Rollback sind entworfen, aber noch nicht produktiv',
    ],
  },
  {
    ...en[3],
    title: 'Suryadut: Solarbetriebene Entwässerung',
    status: 'Smart India Hackathon 2025 · Nationaler Finalist · Rolle: IoT Systems Engineer',
    businessView:
      'Ein IoT-System für die solarbetriebene Entwässerung in Bergwerken: Sensoren und Hardwaremodule im Feld liefern Daten an ein Live-Dashboard zur Überwachung und Fernsteuerung.',
    whyItMatters:
      'Im Team unter Hackathon-Druck gebaut und bis ins nationale Finale des Smart India Hackathon 2025 gebracht.',
    architecture: [
      { label: 'IoT-Sensoren und Hardwaremodule', status: 'lab' },
      { label: 'Zentrales Steuersystem', status: 'lab' },
      { label: 'Live-Web-Dashboard (JavaScript)', status: 'lab' },
      { label: 'Fernsteuerung der Pumpen', status: 'lab' },
      { label: 'Sicherheitsmaßnahmen und Schutzgrenzen', status: 'lab' },
    ],
    technologies: ['IoT-Sensoren', 'Hardwaremodule', 'JavaScript', 'Web-Dashboard'],
    implementation: [
      'IoT-Hardwaremodule in ein zentrales System integriert',
      'Ein JavaScript-Dashboard für Live-Überwachung und Fernsteuerung gebaut',
      'Effizienzoptimierungen, Sicherheitsmaßnahmen und Schutzgrenzen für den Feldeinsatz umgesetzt',
      'Systemdesign, Entwicklung und die Abschlusspräsentation mitgestaltet',
    ],
  },
];

export const projects = L(en, de);
