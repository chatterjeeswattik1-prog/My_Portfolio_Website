// ---------------------------------------------------------------
// EXPERIENCE: from the CV (December 2026).
// Anything in [square brackets] is a placeholder and is hidden in production.
// ---------------------------------------------------------------

export interface Experience {
  id: string;
  company: string;
  role: string;
  period: string;
  current: boolean;
  summary: string;
  responsibilities: string[];
  technologies: string[];
  /** Paired with `improvements` by index: shown as "incidents & fixes". */
  problems: string[];
  improvements: string[];
  results: string[]; // measurable results / highlights
  businessValue: string;
}

export const experience: Experience[] = [
  {
    id: 'alcove',
    company: 'Alcove Realty',
    role: 'DevOps Administrator',
    period: 'Apr 2026 – Present',
    current: true,
    summary:
      'Running, securing and modernising the company’s infrastructure: moved it from Windows Server to Linux and AWS, and built it for zero downtime.',
    responsibilities: [
      'Architected a system with zero downtime to date',
      'Migrated infrastructure to AWS EC2 with point-in-time recovery',
      'Implemented a failover server and load balancer on AWS',
      'Managed Amazon ECR for containerised deployments',
      'Deployed a VPN and private subnets for internal services',
      'Configured a Caddy reverse proxy for internal services',
      'Implemented industry-standard security across the infrastructure',
      'Modernised legacy systems: Git, database indexing, no plain-text passwords',
    ],
    technologies: ['Linux', 'AWS EC2', 'Amazon ECR', 'Load balancer', 'Caddy', 'VPN', 'Docker', 'Git', 'MySQL', 'Python'],
    problems: [
      'Catastrophic system failure',
      'Business running on a legacy Windows Server',
      'Legacy environment: no version control, slow queries, plain-text passwords',
    ],
    improvements: [
      'Recovered the whole system without any data loss',
      'Migrated everything to Linux within one day, with zero downtime',
      'Adopted Git, indexed the databases and removed every plain-text password',
    ],
    results: [
      'Zero downtime to date',
      'Windows Server → Linux migration in one day, with zero downtime',
      'Full recovery from a catastrophic failure with zero data loss',
    ],
    businessValue:
      'Keeps the company’s business applications available, secure and recoverable, so teams can rely on them every day.',
  },
  {
    id: 'marvel',
    company: 'Marvel Solutions',
    role: '[Job title]',
    period: 'Apr 2025 – Mar 2026',
    current: false,
    summary:
      'Designed infrastructure from the ground up for maximum uptime at the lowest possible cost, and advised other organisations on their IT infrastructure.',
    responsibilities: [
      'Architected infrastructure from scratch for maximum uptime at minimum cost',
      'Provided IT infrastructure consultancy to other organisations',
      'Provisioned, deployed and managed cloud infrastructure on Google Cloud',
      'Deployed an ASP.NET application on Windows Server in Azure',
    ],
    technologies: ['Google Cloud Platform', 'Microsoft Azure', 'Windows Server', 'ASP.NET', 'Linux'],
    problems: [],
    improvements: [],
    results: [],
    businessValue:
      'Gave clients reliable, cost-efficient infrastructure across Google Cloud and Azure.',
  },
];
