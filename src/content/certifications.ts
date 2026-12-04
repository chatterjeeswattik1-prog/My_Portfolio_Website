// Certifications earned. Only completed certifications are listed.
import { L } from '../i18n';

export interface Certification {
  name: string;
  short: string;
  issuer: string;
  status: 'certified' | 'in-progress' | 'preparing';
  /** Exam code. */
  exam?: string;
  /** Exam score, e.g. '300/300'. */
  score?: string;
  /** Public verification link (the Credly badge). */
  verify?: string;
  note?: string;
}

export const certifications: Certification[] = [
  {
    name: 'Red Hat Certified System Administrator',
    short: 'RHCSA',
    issuer: 'Red Hat',
    status: 'certified',
    exam: 'EX200',
    score: '300/300',
    verify: 'https://www.credly.com/badges/451c5567-ef72-4f82-a2da-80fc35c0ebf8/public_url',
  },
];

export const certStatusLabel = L(
  { certified: 'Certified', 'in-progress': 'In progress', preparing: 'Preparing' },
  { certified: 'Zertifiziert', 'in-progress': 'In Arbeit', preparing: 'In Vorbereitung' },
);

/** How the RHCSA is earned: facts about the exam format (no statistics). */
export const rhcsaPitch = {
  claim: L(
    'A perfect 300 out of 300 on a live, hands-on exam on real Linux systems, with no multiple choice. Every task done right, and still working after a reboot.',
    'Perfekte 300 von 300 Punkten in einer praktischen Prüfung an echten Linux-Systemen, ganz ohne Multiple Choice. Jede Aufgabe richtig gelöst, und auch nach einem Neustart noch funktionsfähig.',
  ),
  why: L(
    [
      { big: '300/300', text: 'a perfect score: not a single point dropped, on any task, on any system.' },
      { big: '100%', text: 'hands-on and timed. Every task is performed on a live system, and you can’t pass by memorising answers.' },
      { big: 'In prod', text: 'the same skills I use to run production Linux at Alcove Realty.' },
    ],
    [
      { big: '300/300', text: 'die perfekte Punktzahl: kein einziger Punkt verloren, bei keiner Aufgabe, auf keinem System.' },
      { big: '100%', text: 'praktisch und mit Zeitlimit. Jede Aufgabe wird an einem echten System gelöst; auswendig gelernte Antworten helfen nicht.' },
      { big: 'Produktiv', text: 'dieselben Fähigkeiten, mit denen ich bei Alcove Realty produktive Linux-Systeme betreibe.' },
    ],
  ),
  proves: L(
    ['Storage & LVM', 'SELinux', 'Firewalls & networking', 'systemd services', 'Users & permissions', 'Containers with Podman', 'Shell scripting', 'Boot & troubleshooting'],
    ['Storage & LVM', 'SELinux', 'Firewalls & Netzwerk', 'systemd-Dienste', 'Benutzer & Rechte', 'Container mit Podman', 'Shell-Skripte', 'Bootvorgang & Fehlersuche'],
  ),
};
