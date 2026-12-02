// ---------------------------------------------------------------
// SKILLS: from the CV (December 2026). Each skill carries an evidence
// level so lab or learning skills are never presented as production work.
//   pro   = used in professional work (Alcove Realty, Marvel Solutions)
//   lab   = personal projects, lab work and hackathons
//   learn = currently learning
// The first ten "pro" skills appear in the 3D tour's skill boxes.
// ---------------------------------------------------------------

export type Level = 'pro' | 'lab' | 'learn';

export const levelLabel: Record<Level, string> = {
  pro: 'Professional experience',
  lab: 'Personal lab experience',
  learn: 'Currently learning',
};

export interface SkillGroup {
  title: string;
  skills: { name: string; level: Level }[];
}

export const skills: SkillGroup[] = [
  {
    title: 'Linux & Systems Administration',
    skills: [
      { name: 'Linux', level: 'pro' },
      { name: 'Red Hat Enterprise Linux', level: 'pro' },
      { name: 'Bash scripting', level: 'pro' },
      { name: 'User & permission management', level: 'pro' },
      { name: 'Monitoring & log analysis', level: 'pro' },
      { name: 'Cron scheduling', level: 'lab' },
      { name: 'KVM virtualisation', level: 'lab' },
      { name: 'cgroup v2', level: 'lab' },
    ],
  },
  {
    title: 'Cloud & Infrastructure',
    skills: [
      { name: 'AWS EC2', level: 'pro' },
      { name: 'Amazon ECR', level: 'pro' },
      { name: 'Load balancing & failover', level: 'pro' },
      { name: 'Google Cloud Platform', level: 'pro' },
      { name: 'Microsoft Azure', level: 'pro' },
      { name: 'Windows Server', level: 'pro' },
      { name: 'Caddy', level: 'pro' },
      { name: 'Nginx', level: 'lab' },
    ],
  },
  {
    title: 'DevOps & Automation',
    skills: [
      { name: 'Git', level: 'pro' },
      { name: 'Docker', level: 'pro' },
      { name: 'Python automation (os, subprocess)', level: 'lab' },
      { name: 'Podman', level: 'lab' },
      { name: 'Jenkins', level: 'lab' },
      { name: 'stress-ng', level: 'lab' },
      { name: 'Ansible', level: 'lab' },
    ],
  },
  {
    title: 'Security',
    skills: [
      { name: 'VPN & private subnets', level: 'pro' },
      { name: 'Server hardening', level: 'pro' },
      { name: 'Access control', level: 'pro' },
      { name: 'iptables', level: 'lab' },
      { name: 'SQL injection & DDoS prevention', level: 'lab' },
      { name: 'Ethical hacking fundamentals', level: 'learn' },
    ],
  },
  {
    title: 'Programming & Backend',
    skills: [
      { name: 'Python', level: 'pro' },
      { name: 'SQL', level: 'pro' },
      { name: 'MySQL', level: 'pro' },
      { name: 'FastAPI', level: 'lab' },
      { name: 'REST APIs', level: 'lab' },
      { name: 'PostgreSQL', level: 'lab' },
      { name: 'Django / Flask', level: 'lab' },
      { name: 'JavaScript', level: 'lab' },
      { name: 'HTML & CSS', level: 'lab' },
    ],
  },
];

export const coreStrengths = [
  'Linux',
  'AWS',
  'Python',
  'System Reliability',
  'Infrastructure Security',
  'Backend APIs',
];
