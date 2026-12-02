// ---------------------------------------------------------------
// The data-center tour is an on-call incident: production is down
// and the player is paged. Each incident sits at a station in the
// hall; fixing it reveals a headline fact and three short points
// about my work. English and German.
// ---------------------------------------------------------------
import { profile } from '../content/profile';
import { experience } from '../content/experience';
import { projects } from '../content/projects';
import { certifications, rhcsaPitch } from '../content/certifications';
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
const score = certifications.find(c => c.short === 'RHCSA')?.score;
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
      [`${profile.headline}, ${profile.links.location}`, `RHCSA ${score ?? ''} · Core Team AI Award 2026`, 'Speaks English and German'],
      [`${profile.headline}, ${profile.links.location}`, `RHCSA ${score ?? ''} · Core Team AI Award 2026`, 'Spricht Deutsch und Englisch'],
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
      ['Windows Server → Linux in one day, with zero downtime', 'Recovery rebuilt as code with Terraform and Ansible, targeting 15 minutes', 'Core Team AI Award 2026, for driving AI adoption company-wide'],
      ['Windows Server → Linux an einem Tag, ohne Ausfall', 'Wiederherstellung als Code mit Terraform und Ansible, Ziel: 15 Minuten', 'Core Team AI Award 2026 für die Einführung von KI im ganzen Unternehmen'],
    ),
  },
  {
    key: 'tls', zoneId: 'cert:rhcsa', sev: 'P1',
    label: L('Rotate certs', 'Zertifikate erneuern'),
    alert: L('TLS certificate expired on the edge', 'TLS-Zertifikat am Edge abgelaufen'),
    where: L('Secure cage (HSM)', 'Sicherheitskäfig (HSM)'),
    cmd: 'certbot renew --deploy-hook "nginx -s reload"', ok: 'certificate valid · 90 days',
    title: L('Security, certified', 'Sicherheit, zertifiziert'),
    fact: rhcsa ? L(`RHCSA with a perfect ${rhcsa.score ?? ''}: a live, hands-on exam on real Linux systems, with no multiple choice.`, `RHCSA mit perfekten ${rhcsa.score ?? ''}: eine praktische Prüfung an echten Linux-Systemen, ohne Multiple Choice.`) : profile.headline,
    points: L(
      ['VPN, PEM-key logins and private subnets in production', 'Removed every plain-text password from a legacy environment', 'Systems aligned with Indian data-protection law and responsible AI'],
      ['VPN, PEM-Schlüssel und private Subnetze im Produktivbetrieb', 'Sämtliche Klartext-Passwörter aus einer Altumgebung entfernt', 'Systeme an indischem Datenschutzrecht und verantwortungsvoller KI ausgerichtet'],
    ),
  },
  {
    key: 'test', zoneId: skillGroupTitles[0]?.id ?? '', sev: 'P2',
    label: L('Run checks', 'Tests ausführen'),
    alert: L('Health checks failing after the restart', 'Health Checks schlagen nach dem Neustart fehl'),
    where: L('Test bench', 'Testbank'),
    cmd: './smoke-tests.sh --env production', ok: '24 passed · 0 failed',
    title: L('The toolkit behind the fix', 'Das Werkzeug hinter dem Fix'),
    fact: L('Linux, AWS, Terraform and Python, used in production, not just in tutorials.', 'Linux, AWS, Terraform und Python, im Produktivbetrieb eingesetzt, nicht nur im Tutorial.'),
    points: L(
      ['Linux & RHEL · Terraform · Ansible · GitHub Actions', 'AWS, Azure & Google Cloud · Docker · MySQL', 'Python, Flask, React, Go · OpenAI & Anthropic APIs · MCP'],
      ['Linux & RHEL · Terraform · Ansible · GitHub Actions', 'AWS, Azure & Google Cloud · Docker · MySQL', 'Python, Flask, React, Go · OpenAI- & Anthropic-APIs · MCP'],
    ),
  },
  {
    key: 'redeploy', zoneId: `project:${pipeline.id}`, sev: 'P2',
    label: L('Redeploy', 'Neu ausrollen'),
    alert: L('Last release is bad. Roll forward a good build.', 'Letztes Release ist fehlerhaft. Funktionierenden Build ausrollen.'),
    where: L(`${pipeline.title} rack`, `Rack: ${pipeline.title}`),
    cmd: 'gh workflow run deploy --ref last-good && curl -f /healthz', ok: 'deployed · health check passing',
    title: pipeline.title,
    fact: pipeline.businessView,
    points: pipeline.highlights,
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
      [prev ? `Before Alcove: ${prev.role} at ${prev.company}` : profile.headline, 'Smart India Hackathon 2025 Grand Finalist · founder of a startup', 'Speaks English and German'],
      [prev ? `Davor: ${prev.role} bei ${prev.company}` : profile.headline, 'Grand Finalist Smart India Hackathon 2025 · Gründer eines Startups', 'Spricht Deutsch und Englisch'],
    ),
  },
];

/** What any station's card shows when you drive onto it: a headline and up to three points. */
export function stationInfo(zoneId: string): { fact: string; points: string[] } | null {
  const st = STAGES.find(s => s.zoneId === zoneId);
  if (st) return { fact: st.fact, points: st.points };
  const [kind, ref] = zoneId.split(':');
  if (kind === 'project') {
    const p = projects.find(x => x.id === ref);
    return p ? { fact: p.status, points: p.highlights.slice(0, 3) } : null;
  }
  if (kind === 'experience') {
    const x = experience.find(e => e.id === ref);
    return x ? { fact: `${x.role} · ${x.period}`, points: [...(x.awards ?? []), ...x.results].slice(0, 3) } : null;
  }
  if (kind === 'cert') return { fact: rhcsaPitch.claim, points: rhcsaPitch.proves.slice(0, 3) };
  return null;
}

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
