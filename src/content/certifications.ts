export interface Certification {
  name: string;
  short: string;
  status: 'certified' | 'in-progress' | 'preparing';
  note?: string;
}

export const certifications: Certification[] = [
  { name: 'Red Hat Certified System Administrator', short: 'RHCSA', status: 'certified' },
  { name: 'Red Hat Certified Engineer', short: 'RHCE', status: 'in-progress' },
  { name: 'AWS Solutions Architect – Associate', short: 'AWS SAA', status: 'preparing' },
];

export const certStatusLabel = {
  certified: 'Certified',
  'in-progress': 'In progress',
  preparing: 'Preparing',
} as const;
