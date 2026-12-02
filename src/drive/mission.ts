// ---------------------------------------------------------------
// The data-center tour is an on-call incident: production is down
// and the player is paged. Each incident sits at a station in the
// hall; fixing it reveals one fact about me. Facts come from
// src/content, so they stay in sync with the site.
// ---------------------------------------------------------------
import { profile } from '../content/profile';
import { experience } from '../content/experience';
import { projects } from '../content/projects';
import { skills } from '../content/skills';
import { certifications, certStatusLabel } from '../content/certifications';
import { real, realLink } from '../lib/content';
import { skillGroupTitles } from '../data/catalog';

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
  /** Command shown while the fix runs. */
  cmd: string;
  /** Output line once it's fixed. */
  ok: string;
  /** What the player learns about me. */
  title: string;
  fact: string;
}

const job = experience[0];
const pipeline = projects.find(p => p.diagram === 'pipeline') ?? projects[projects.length - 1];
const proSkills = skills.flatMap(g => g.skills).filter(s => s.level === 'pro').map(s => s.name);
const email = realLink(profile.links.email);

export const STAGES: Stage[] = [
  {
    key: 'ack', label: 'Acknowledge', zoneId: 'about:me', sev: 'P1',
    alert: 'Production is down. Customers are seeing errors.', where: 'NOC desk',
    cmd: 'pager ack INC-3107 --assign on-call', ok: 'acknowledged · war room open',
    title: profile.name, fact: profile.tagline,
  },
  {
    key: 'restart', label: 'Restart app', zoneId: `experience:${job.id}`, sev: 'P1',
    alert: `${job.company} app platform not responding`, where: `${job.company} rack`,
    cmd: 'systemctl restart app.service && curl -f /healthz', ok: 'active (running) · 200 OK',
    title: `${job.company} · ${real(job.role) ?? 'Current role'}`, fact: job.summary,
  },
  {
    key: 'tls', label: 'Rotate certs', zoneId: 'cert:rhcsa', sev: 'P1',
    alert: 'TLS certificate expired on the edge', where: 'Secure cage (HSM)',
    cmd: 'certbot renew --deploy-hook "nginx -s reload"', ok: 'certificate valid · 90 days',
    title: 'Certifications', fact: certifications.map(c => `${c.short}: ${certStatusLabel[c.status].toLowerCase()}`).join(' · '),
  },
  {
    key: 'test', label: 'Run checks', zoneId: skillGroupTitles[0]?.id ?? '', sev: 'P2',
    alert: 'Health checks failing after the restart', where: 'Test bench',
    cmd: './smoke-tests.sh --env production', ok: '24 passed · 0 failed',
    title: 'Skills I used to fix it', fact: `Used at work: ${proSkills.slice(0, 7).join(', ')}.`,
  },
  {
    key: 'redeploy', label: 'Redeploy', zoneId: `project:${pipeline.id}`, sev: 'P2',
    alert: 'Last release is bad. Roll forward a good build.', where: `${pipeline.title} rack`,
    cmd: 'jenkins build deploy --tag last-good --healthcheck', ok: 'deployed · health check passing',
    title: pipeline.title, fact: pipeline.businessView,
  },
  {
    key: 'uplink', label: 'Restore uplink', zoneId: 'contact:me', sev: 'P1',
    alert: 'Core uplink flapping. Traffic dropping.', where: 'Core network (NE corner)',
    cmd: 'ip link set uplink0 up && ping -c3 gateway', ok: 'uplink stable · traffic restored',
    title: 'Service restored', fact: `${profile.availability}.${email ? ` ${email}` : ''}`,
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
