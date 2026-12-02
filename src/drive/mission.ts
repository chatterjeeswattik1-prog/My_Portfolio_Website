// ---------------------------------------------------------------
// The data-center tour is an on-call incident: production is down
// and the player is paged. Each incident sits at a station in the
// hall; fixing it reveals a headline fact and three short points
// about my work. English and German.
// ---------------------------------------------------------------
import { profile } from '../content/profile';
import { experience } from '../content/experience';
import { projects } from '../content/projects';
import { certifications } from '../content/certifications';
import { realLink } from '../lib/content';
import { skillGroupTitles } from '../data/catalog';
import { L } from '../i18n';

export interface Stage {
  key: string;
  /** Short verb for the queue. */
  label: string;
  zoneId: string;
  /** Severity shown on the pager. */
  sev: 'P1' | 'P2';
  /** The alert text that pages the player. */
  alert: string;
  /** Where to go, in words. */
  where: string;
  /** Command shown while the fix runs (kept in English: it's a terminal). */
  cmd: string;
  /** Output line once it's fixed. */
  ok: string;
  /** What the player learns about me: a title, one headline, three points. */
  title: string;
  fact: string;
  points: string[];
}

const job = experience[0];
const prev = experience[1];
const pipeline = projects.find(p => p.diagram === 'pipeline') ?? projects[projects.length - 1];
const rhcsa = certifications.find(c => c.short === 'RHCSA');
const email = realLink(profile.links.email);

export const STAGES: Stage[] = [
  {
    key: 'ack', zoneId: 'about:me', sev: 'P1',
    label: L('Acknowledge', 'Bestätigen'),
    alert: L('Production is down. Customers are seeing errors.', 'Produktion ausgefallen. Kunden sehen Fehlermeldungen.'),
    where: L('NOC desk', 'Leitstand (NOC)'),
    cmd: 'pager ack INC-3107 --assign on-call', ok: 'acknowledged · war room open',
    title: profile.name,
    fact: L('The engineer on call tonight, and the one who keeps production boring.', 'Der Engineer in Bereitschaft, und der, der Produktion langweilig hält.'),
    points: L(
      [`${profile.headline}, ${profile.links.location}`, 'RHCSA-certified · runs AWS and Linux in production', 'Speaks English and German'],
      [`${profile.headline}, ${profile.links.location}`, 'RHCSA-zertifiziert · betreibt AWS und Linux produktiv', 'Spricht Deutsch und Englisch'],
    ),
  },
  {
    key: 'restart', zoneId: `experience:${job.id}`, sev: 'P1',
    label: L('Restart app', 'App neu starten'),
    alert: L(`${job.company} app platform not responding`, `${job.company}: App-Plattform reagiert nicht`),
    where: L(`${job.company} rack`, `${job.company}-Rack`),
    cmd: 'systemctl restart app.service && curl -f /healthz', ok: 'active (running) · 200 OK',
    title: `${job.company} · ${job.role}`,
    fact: L('I run this company’s infrastructure, and it has had zero downtime to date.', 'Ich betreibe die Infrastruktur dieses Unternehmens, bisher ohne eine Minute Ausfall.'),
    points: L(
      ['Moved everything from Windows Server to Linux in one day, with zero downtime', 'Recovered from a catastrophic failure with zero data loss', 'Built a failover server and load balancer on AWS'],
      ['Alles an einem Tag von Windows Server auf Linux migriert, ohne Ausfall', 'Einen Totalausfall ohne jeden Datenverlust behoben', 'Failover-Server und Load Balancer auf AWS aufgebaut'],
    ),
  },
  {
    key: 'tls', zoneId: 'cert:rhcsa', sev: 'P1',
    label: L('Rotate certs', 'Zertifikate erneuern'),
    alert: L('TLS certificate expired on the edge', 'TLS-Zertifikat am Edge abgelaufen'),
    where: L('Secure cage (HSM)', 'Sicherheitskäfig (HSM)'),
    cmd: 'certbot renew --deploy-hook "nginx -s reload"', ok: 'certificate valid · 90 days',
    title: L('Security, certified', 'Sicherheit, zertifiziert'),
    fact: rhcsa ? L(`${rhcsa.name} (RHCSA).`, `${rhcsa.name} (RHCSA).`) : profile.headline,
    points: L(
      ['Put every internal service behind a VPN and private subnets', 'Removed every plain-text password from a legacy environment', 'Routes internal traffic through a Caddy reverse proxy'],
      ['Alle internen Dienste hinter VPN und private Subnetze gelegt', 'Sämtliche Klartext-Passwörter aus einer Altumgebung entfernt', 'Leitet internen Datenverkehr über einen Caddy-Reverse-Proxy'],
    ),
  },
  {
    key: 'test', zoneId: skillGroupTitles[0]?.id ?? '', sev: 'P2',
    label: L('Run checks', 'Tests ausführen'),
    alert: L('Health checks failing after the restart', 'Health Checks schlagen nach dem Neustart fehl'),
    where: L('Test bench', 'Testbank'),
    cmd: './smoke-tests.sh --env production', ok: '24 passed · 0 failed',
    title: L('The toolkit behind the fix', 'Das Werkzeug hinter dem Fix'),
    fact: L('Linux, AWS and Python, used in production, not just in tutorials.', 'Linux, AWS und Python, im Produktivbetrieb eingesetzt, nicht nur im Tutorial.'),
    points: L(
      ['Linux & RHEL · Bash · monitoring and log analysis', 'AWS EC2 & ECR · Docker · Git · MySQL', 'Python automation and FastAPI backends'],
      ['Linux & RHEL · Bash · Monitoring und Log-Analyse', 'AWS EC2 & ECR · Docker · Git · MySQL', 'Automatisierung mit Python und FastAPI-Backends'],
    ),
  },
  {
    key: 'redeploy', zoneId: `project:${pipeline.id}`, sev: 'P2',
    label: L('Redeploy', 'Neu ausrollen'),
    alert: L('Last release is bad. Roll forward a good build.', 'Letztes Release ist fehlerhaft. Funktionierenden Build ausrollen.'),
    where: L(`${pipeline.title} rack`, `Rack: ${pipeline.title}`),
    cmd: 'jenkins build deploy --tag last-good --healthcheck', ok: 'deployed · health check passing',
    title: pipeline.title,
    fact: pipeline.businessView,
    points: L(
      ['Container images shipped through Amazon ECR in production', 'Failover and load balancing on AWS keep releases safe', 'Jenkins pipeline with health checks; blue-green designed next'],
      ['Container-Images werden produktiv über Amazon ECR ausgeliefert', 'Failover und Load Balancing auf AWS sichern jedes Release ab', 'Jenkins-Pipeline mit Health Checks; Blue-Green als nächster Schritt'],
    ),
  },
  {
    key: 'uplink', zoneId: 'contact:me', sev: 'P1',
    label: L('Restore uplink', 'Uplink wiederherstellen'),
    alert: L('Core uplink flapping. Traffic dropping.', 'Core-Uplink instabil. Datenverkehr bricht ein.'),
    where: L('Core network (NE corner)', 'Kernnetz (Nordost-Ecke)'),
    cmd: 'ip link set uplink0 up && ping -c3 gateway', ok: 'uplink stable · traffic restored',
    title: L('Service restored', 'Dienst wiederhergestellt'),
    fact: `${profile.availability}.${email ? ` ${email}` : ''}`,
    points: L(
      [prev ? `Before Alcove: ${prev.role} at ${prev.company}` : profile.headline, 'Smart India Hackathon 2025 national finalist', 'Speaks English and German'],
      [prev ? `Davor: ${prev.role} bei ${prev.company}` : profile.headline, 'Nationaler Finalist beim Smart India Hackathon 2025', 'Spricht Deutsch und Englisch'],
    ),
  },
];

/** The error budget: fix everything inside this and the SLA holds. */
export const SLA_SECONDS = 180;
/** How long the car must hold position for a fix to complete. */
export const FIX_SECONDS = 1.8;

const KEY = 'drive-best';
export const bestTime = (): number | null => { try { const v = Number(localStorage.getItem(KEY)); return v > 0 ? v : null; } catch { return null; } };
export function saveTime(sec: number) {
  const best = bestTime();
  if (best === null || sec < best) { try { localStorage.setItem(KEY, String(sec)); } catch { /* ignore */ } return true; }
  return false;
}
export const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}.${Math.floor((sec % 1) * 10)}`;
export const clock = (sec: number) => `${Math.floor(Math.max(sec, 0) / 60)}:${String(Math.floor(Math.max(sec, 0) % 60)).padStart(2, '0')}`;
