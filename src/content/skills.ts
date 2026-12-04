// ---------------------------------------------------------------
// SKILLS, in English and German (from the CV, December 2026).
//   pro   = used in professional work (Alcove Realty, Marvex Solutions)
//   lab   = personal projects, lab work and hackathons
//   learn = currently learning
// The first ten "pro" skills become the boxes in the 3D tour.
// ---------------------------------------------------------------
import { L } from '../i18n';

export type Level = 'pro' | 'lab' | 'learn';

export const levelLabel: Record<Level, string> = L(
  { pro: 'Professional experience', lab: 'Personal lab experience', learn: 'Currently learning' },
  { pro: 'Berufserfahrung', lab: 'Eigene Laborprojekte', learn: 'Lerne ich gerade' },
);

export interface SkillGroup {
  title: string;
  skills: { name: string; level: Level }[];
}

const en: SkillGroup[] = [
  {
    title: 'Linux & Systems Administration',
    skills: [
      { name: 'Linux', level: 'pro' },
      { name: 'Red Hat Enterprise Linux', level: 'pro' },
      { name: 'CentOS Stream', level: 'lab' },
      { name: 'Ubuntu', level: 'lab' },
      { name: 'Bash scripting', level: 'pro' },
      { name: 'systemd', level: 'pro' },
      { name: 'User & permission management', level: 'pro' },
      { name: 'Monitoring & log analysis', level: 'pro' },
      { name: 'Cron scheduling', level: 'lab' },
      { name: 'KVM virtualisation', level: 'lab' },
      { name: 'cgroup v2', level: 'lab' },
      { name: 'Self-hosting (Jellyfin, Nextcloud)', level: 'lab' },
    ],
  },
  {
    title: 'Cloud & Infrastructure',
    skills: [
      { name: 'AWS EC2', level: 'pro' },
      { name: 'Terraform', level: 'pro' },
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
      { name: 'Ansible', level: 'pro' },
      { name: 'CI/CD pipelines', level: 'pro' },
      { name: 'GitHub Actions', level: 'pro' },
      { name: 'Docker', level: 'pro' },
      { name: 'Git', level: 'pro' },
      { name: 'Python automation', level: 'pro' },
      { name: 'Podman', level: 'lab' },
      { name: 'Jenkins', level: 'lab' },
      { name: 'stress-ng', level: 'lab' },
    ],
  },
  {
    title: 'AI & Integrations',
    skills: [
      { name: 'AI execution pipelines', level: 'pro' },
      { name: 'MCP servers', level: 'pro' },
      { name: 'OpenAI API', level: 'pro' },
      { name: 'Anthropic API', level: 'pro' },
      { name: 'WhatsApp API', level: 'pro' },
      { name: 'Google Apps Script', level: 'pro' },
      { name: 'Power BI & Excel', level: 'pro' },
      { name: 'Responsible-AI practice', level: 'pro' },
    ],
  },
  {
    title: 'Security',
    skills: [
      { name: 'VPN & private subnets', level: 'pro' },
      { name: 'WireGuard', level: 'pro' },
      { name: 'OpenSSH', level: 'pro' },
      { name: 'PEM-key authentication', level: 'pro' },
      { name: 'Server hardening', level: 'pro' },
      { name: 'Access control', level: 'pro' },
      { name: 'Indian data-protection compliance', level: 'pro' },
      { name: 'iptables', level: 'lab' },
      { name: 'Firewall configuration', level: 'pro' },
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
      { name: 'Flask', level: 'pro' },
      { name: 'React', level: 'pro' },
      { name: 'Go', level: 'pro' },
      { name: 'Google Apps Script', level: 'pro' },
      { name: 'TypeScript', level: 'lab' },
      { name: 'Node.js', level: 'lab' },
      { name: 'Next.js', level: 'lab' },
      { name: 'FastAPI', level: 'lab' },
      { name: 'REST APIs', level: 'lab' },
      { name: 'PostgreSQL', level: 'lab' },
      { name: 'JavaScript', level: 'lab' },
    ],
  },
  {
    title: 'IoT & Hardware',
    skills: [
      { name: 'ESP32', level: 'lab' },
      { name: 'LoRa', level: 'lab' },
      { name: 'MQTT', level: 'lab' },
      { name: 'Grafana', level: 'lab' },
    ],
  },
];

const DE_NAMES: Record<string, string> = {
  'Bash scripting': 'Bash-Skripting',
  'User & permission management': 'Benutzer- & Rechteverwaltung',
  'Monitoring & log analysis': 'Monitoring & Log-Analyse',
  'Cron scheduling': 'Cron-Jobs',
  'KVM virtualisation': 'KVM-Virtualisierung',
  'Load balancing & failover': 'Load Balancing & Failover',
  'Python automation': 'Automatisierung mit Python',
  'Self-hosting (Jellyfin, Nextcloud)': 'Self-Hosting (Jellyfin, Nextcloud)',
  'CI/CD pipelines': 'CI/CD-Pipelines',
  'AI execution pipelines': 'KI-Ausführungspipelines',
  'MCP servers': 'MCP-Server',
  'OpenAI API': 'OpenAI-API',
  'Anthropic API': 'Anthropic-API',
  'WhatsApp API': 'WhatsApp-API',
  'Responsible-AI practice': 'Verantwortungsvolle KI',
  'PEM-key authentication': 'Authentifizierung per PEM-Schlüssel',
  'Indian data-protection compliance': 'Indisches Datenschutzrecht (Compliance)',
  'VPN & private subnets': 'VPN & private Subnetze',
  'Server hardening': 'Server-Härtung',
  'Firewall configuration': 'Firewall-Konfiguration',
  'Access control': 'Zugriffskontrolle',
  'SQL injection & DDoS prevention': 'Schutz vor SQL-Injection & DDoS',
  'Ethical hacking fundamentals': 'Grundlagen Ethical Hacking',
  'REST APIs': 'REST-APIs',
};
const DE_GROUPS: Record<string, string> = {
  'Linux & Systems Administration': 'Linux & Systemadministration',
  'Cloud & Infrastructure': 'Cloud & Infrastruktur',
  'DevOps & Automation': 'DevOps & Automatisierung',
  Security: 'Sicherheit',
  'AI & Integrations': 'KI & Integrationen',
  'IoT & Hardware': 'IoT & Hardware',
  'Programming & Backend': 'Programmierung & Backend',
};
const de: SkillGroup[] = en.map(g => ({
  title: DE_GROUPS[g.title] ?? g.title,
  skills: g.skills.map(s => ({ ...s, name: DE_NAMES[s.name] ?? s.name })),
}));

export const skills = L(en, de);

export const coreStrengths = ['Linux', 'AWS', 'Terraform & Ansible', 'Python', 'AI Integration', 'System Reliability', 'Infrastructure Security'];
