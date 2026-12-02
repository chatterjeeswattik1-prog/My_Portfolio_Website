// ---------------------------------------------------------------
// PROFILE: edit this file to update your personal details.
// Anything wrapped in [square brackets] is a placeholder: it shows
// highlighted in `npm run dev` and is hidden in production builds.
// ---------------------------------------------------------------

export const profile = {
  name: 'Swattik Chatterjee',
  shortName: 'Swattik',
  initials: 'SC',
  headline: 'DevOps & Cloud Engineer',
  subHeadline: 'Linux | AWS | Python Automation | Backend APIs | Reliability',
  /** Big hero statement. Keep it short and concrete. */
  heroLine: ['I keep production', 'boring.'],
  heroSub:
    'DevOps Administrator in Kolkata and RHCSA-certified Python developer. I migrated a company’s entire system from Windows Server to Linux in one day with zero downtime, and I build the Python tooling that keeps it running.',
  availability: 'Open to DevOps, Cloud & Python backend roles',
  tagline: 'I build, secure and automate the systems that keep businesses running, with zero downtime to date.',
  intro:
    'Computer Science undergraduate (graduating 2027) and RHCSA-certified engineer. By day I run production infrastructure as DevOps Administrator at Alcove Realty; I also build backend applications and REST APIs in Python with FastAPI, and automate Linux with Python and Bash.',
  valueProposition:
    'I build, secure and automate the infrastructure that keeps business applications running, and recover it calmly when it breaks.',
  focus:
    'Focused on Linux infrastructure, AWS, Python automation and backend engineering.',
  /** Notable achievements, shown in the hero and About. */
  achievements: [
    'Smart India Hackathon 2025 · National finalist (hardware category)',
  ],
  /** How you work: shown in the About section. */
  principles: [
    { title: 'Least privilege by default', text: 'Every host, port and credential gets the smallest access that still works. VPNs and private subnets before public endpoints.' },
    { title: 'Automate the second time', text: 'Do it by hand once to understand it. The second time, it becomes a Python script, a cron job or a pipeline stage.' },
    { title: 'Design for the bad night', text: 'Failover, load balancing, point-in-time recovery and a rollback path, so a failure becomes a log line instead of an incident.' },
  ],
  interests: [
    'Python development and backend engineering',
    'REST APIs with FastAPI',
    'Linux automation with Python',
    'Cloud infrastructure and DevOps',
    'Open-source contributions',
    'Competitive hackathons',
  ],
  careerDirection:
    'Growing from systems administration into DevOps, cloud and backend engineering: owning the full path from code to a secure, observable, recoverable production service.',
  education: [
    { title: 'B.Tech, Computer Science and Engineering', place: 'Techno International Newtown, Kolkata', period: 'Expected 2027' },
    { title: 'Higher Secondary (XII)', place: 'Hariyana Vidya Mandir, Salt Lake', period: '' },
  ],
  objectives: [
    { text: 'Earn RHCSA', done: true },
    { text: 'Run production infrastructure in a DevOps role', done: true },
    { text: 'Smart India Hackathon national finals', done: true },
    { text: 'Complete RHCE', done: false },
    { text: 'AWS Solutions Architect – Associate', done: false },
    { text: 'Graduate B.Tech CSE (2027)', done: false },
  ],
  links: {
    cv: '/assets/Swattik_Chatterjee_CV.pdf',
    github: 'https://github.com/[your-github]',
    linkedin: 'https://www.linkedin.com/in/[your-linkedin]',
    email: 'chatterjeeswattik1@gmail.com',
    location: 'Kolkata, India',
    /** Public repo for this website, shown in "How this site ships". */
    source: 'https://github.com/[your-github]/devops-workspace',
  },
};

export { isPlaceholder } from '../lib/content';
