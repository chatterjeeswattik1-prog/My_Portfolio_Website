// ---------------------------------------------------------------
// PROJECTS: `status` keeps the portfolio honest.
// Mark each component as implemented (built / in production), lab or proposed.
// The 3D tour uses the first three projects.
// ---------------------------------------------------------------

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

export const projects: Project[] = [
  {
    id: 'rcadp',
    number: '01',
    title: 'Resilient Cloud App Platform (RCADP)',
    status: 'Personal project · open source',
    businessView:
      'A platform that breaks a live web application on purpose (CPU, memory and network failures) and walks through detecting and recovering from each one.',
    whyItMatters:
      'Outages should be rehearsed, not improvised. RCADP turns incident response into a repeatable, observable drill, which is how production stays boring.',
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
      'Containerised FastAPI app exposing JSON endpoints for metrics, failure simulation and recovery (/api/metrics, /api/simulate/*, /api/recovery/*)',
      'Talks to the Podman REST API over podman.sock with httpx to run commands and inspect containers',
      'Two-container architecture: an Nginx target and a FastAPI control panel',
      'Reads real-time cgroup metrics and runs recovery commands with Python’s os and subprocess',
      'A browser dashboard drives the whole incident-and-recovery workflow',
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
      'Locking down infrastructure access: internal services sit on private subnets, and every admin session goes through a VPN.',
    whyItMatters:
      'Most breaches spread sideways from a single foothold. Segmenting the network and forcing access through a VPN shrinks what an attacker can reach.',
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
      'Lab: a separate VPN gateway, with the jump server as the only SSH entry point',
      'Lab: app and database servers accept SSH only from the jump server; the database port only from the app',
    ],
    challenges: [],
    diagram: 'zerotrust',
  },
  {
    id: 'deploy-automation',
    number: '03',
    title: 'Deployment Automation',
    status: 'Container registry in production; full pipeline and blue-green in progress',
    businessView:
      'Making application deployment consistent, repeatable and easy to roll back.',
    whyItMatters:
      'Manual deployments are slow and error-prone. A pipeline with health checks and a rollback path makes releases routine, not risky.',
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
      'Containerised applications shipped through Amazon ECR (in production)',
      'Failover server and load balancer on AWS (in production)',
      'Jenkins builds, tags and health-checks images (this website’s own Jenkinsfile does exactly this)',
      'Blue-green switch and automated rollback designed, not yet in production',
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
      'Built with a team under hackathon pressure and taken to the national finals of Smart India Hackathon 2025, hardware category.',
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
      'Contributed to system design, development and the final demonstration',
    ],
    challenges: [],
    diagram: 'iot',
    github: '[Suryadut project link]',
  },
];
