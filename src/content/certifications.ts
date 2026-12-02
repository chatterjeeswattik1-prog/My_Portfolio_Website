// Certifications earned. Only completed certifications are listed.
import { L } from '../i18n';

export interface Certification {
  name: string;
  short: string;
  issuer: string;
  status: 'certified' | 'in-progress' | 'preparing';
  note?: string;
}

export const certifications: Certification[] = [
  { name: 'Red Hat Certified System Administrator', short: 'RHCSA', issuer: 'Red Hat', status: 'certified' },
];

export const certStatusLabel = L(
  { certified: 'Certified', 'in-progress': 'In progress', preparing: 'Preparing' },
  { certified: 'Zertifiziert', 'in-progress': 'In Arbeit', preparing: 'In Vorbereitung' },
);
