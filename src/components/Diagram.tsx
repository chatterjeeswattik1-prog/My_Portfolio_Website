import { useId } from 'react';
import type { Project } from '../content/projects';

type Kind = Project['diagram'];

/** Colours come from CSS tokens so diagrams follow the light/dark theme. */
const C = {
  text: 'var(--text)', muted: 'var(--muted)', accent: 'var(--accent)',
  built: 'var(--built)', lab: 'var(--lab)', planned: 'var(--planned)', danger: 'var(--danger)', line: 'var(--line-2)',
};
const MONO = 'Geist Mono, JetBrains Mono, monospace';

function Node({ x, y, w = 92, h = 40, label, sub, color = C.text, dashed = false }: { x: number; y: number; w?: number; h?: number; label: string; sub?: string; color?: string; dashed?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="9" className="dg-node" style={{ stroke: color }} strokeWidth="1.4" strokeDasharray={dashed ? '5 4' : undefined} />
      <text x={x + w / 2} y={y + (sub ? 17 : 24)} textAnchor="middle" fontSize="12.5" fontWeight="600" style={{ fill: color }} fontFamily="Geist, Inter, sans-serif">{label}</text>
      {sub && <text x={x + w / 2} y={y + 31} textAnchor="middle" fontSize="9.5" className="dg-text" fontFamily={MONO}>{sub}</text>}
    </g>
  );
}

function Arrow({ d, head, color = C.line, animated = true, dashed = false }: { d: string; head: string; color?: string; animated?: boolean; dashed?: boolean }) {
  return (
    <g>
      <path d={d} fill="none" style={{ stroke: color }} strokeWidth="1.6" markerEnd={`url(#${head})`} strokeDasharray={dashed ? '5 4' : undefined} />
      {animated && (
        <circle r="2.8" style={{ fill: C.accent }}>
          <animateMotion dur="2.4s" repeatCount="indefinite" path={d} />
        </circle>
      )}
    </g>
  );
}

const Defs = ({ id }: { id: string }) => (
  <defs>
    <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" className="dg-head" />
    </marker>
  </defs>
);

export default function Diagram({ kind, compact = false }: { kind: Kind; compact?: boolean }) {
  const head = `ah${useId().replace(/:/g, '')}`;
  const style = { width: '100%', height: compact ? 130 : 'auto', display: 'block', overflow: 'visible' } as const;

  if (kind === 'zerotrust') {
    return (
      <svg viewBox="0 0 560 210" style={style} role="img" aria-label="Zero trust network: admin to VPN gateway to jump server to app and database servers">
        <Defs id={head} />
        <rect x="150" y="14" width="396" height="184" rx="14" className="dg-zone" strokeDasharray="4 4" />
        <text x="162" y="32" fontSize="10" className="dg-text" fontFamily={MONO}>private network · default deny</text>
        <Node x={14} y={86} label="Admin" sub="laptop" color={C.muted} />
        <Node x={168} y={86} label="VPN Gateway" sub="WireGuard" color={C.lab} />
        <Node x={306} y={86} label="Jump Server" sub="SSH only" color={C.lab} />
        <Node x={444} y={44} label="App Server" sub="Flask" />
        <Node x={444} y={136} label="DB Server" sub="MySQL" />
        <Arrow head={head} d="M106 106 L166 106" />
        <Arrow head={head} d="M260 106 L304 106" />
        <Arrow head={head} d="M398 100 L442 66" />
        <Arrow head={head} d="M398 112 L442 154" />
        <Arrow head={head} d="M490 84 L490 134" color={C.built} animated={false} />
        <text x="497" y="113" fontSize="9" style={{ fill: C.built }} fontFamily={MONO}>3306</text>
      </svg>
    );
  }

  if (kind === 'reliability') {
    const bars = [30, 52, 75, 96, 100, 60, 34, 28];
    return (
      <svg viewBox="0 0 560 210" style={style} role="img" aria-label="Resource pressure rising until the OOM killer acts, then systemd restarts the service">
        <Defs id={head} />
        <text x="16" y="24" fontSize="10" className="dg-text" fontFamily={MONO}>memory pressure →</text>
        {bars.map((b, i) => (
          <rect key={i} x={20 + i * 34} y={180 - b * 1.4} width="22" height={b * 1.4} rx="4"
            style={{ fill: b >= 96 ? C.danger : i > 4 ? C.built : C.lab }} opacity={0.85}>
            {!compact && <animate attributeName="opacity" values=".45;.95;.45" dur="2s" begin={`${i * 0.15}s`} repeatCount="indefinite" />}
          </rect>
        ))}
        <line x1="16" y1="40" x2="290" y2="40" style={{ stroke: C.danger }} strokeDasharray="4 4" />
        <text x="18" y="36" fontSize="9" style={{ fill: C.danger }} fontFamily={MONO}>limit</text>
        <Node x={318} y={30} w={110} label="OOM killer" sub="oom_score" color={C.danger} />
        <Node x={318} y={120} w={110} label="systemd" sub="Restart=on-failure" color={C.built} />
        <Node x={450} y={75} w={96} label="Service" sub="active (running)" />
        <Arrow head={head} d="M373 72 L373 118" />
        <Arrow head={head} d="M430 140 L470 118" />
        <Arrow head={head} d="M290 60 L316 52" color={C.danger} animated={false} />
      </svg>
    );
  }

  if (kind === 'iot') {
    return (
      <svg viewBox="0 0 560 210" style={style} role="img" aria-label="Suryadut: floating solar platform with ESP32 sensors sends LoRa telemetry over MQTT to Grafana and a Next.js app with remote pump control">
        <Defs id={head} />
        <rect x="10" y="14" width="196" height="184" rx="14" className="dg-zone" strokeDasharray="4 4" />
        <text x="22" y="32" fontSize="10" className="dg-text" fontFamily={MONO}>mine pit · floating platform</text>
        <Node x={24} y={46} w={168} label="Solar + piston gen." sub="up to 50% less diesel" color={C.built} />
        <Node x={24} y={98} w={168} label="ESP32" sub="flow · level sensors" color={C.lab} />
        <Node x={24} y={150} w={168} label="Pump" sub="remote on / off" color={C.lab} />
        <Node x={236} y={86} w={118} label="LoRa → MQTT" sub="long-range telemetry" />
        <Node x={396} y={30} w={150} label="Grafana" sub="live · predictive maint." color={C.built} />
        <Node x={396} y={86} w={150} label="Next.js app" sub="remote control" color={C.built} />
        <Node x={396} y={142} w={150} label="MySQL" sub="history" color={C.muted} />
        <Arrow head={head} d="M192 118 L234 108" />
        <Arrow head={head} d="M354 98 L394 56" />
        <Arrow head={head} d="M354 106 L394 106" />
        <Arrow head={head} d="M354 114 L394 156" />
        <Arrow head={head} d="M396 122 C300 200 220 200 194 172" color={C.built} />
      </svg>
    );
  }

  if (kind === 'platform') {
    return (
      <svg viewBox="0 0 560 210" style={style} role="img" aria-label="Together We Can: React front end and WhatsApp feed a Flask and Go backend with MySQL; AI pipelines and MCP servers connect OpenAI and Anthropic models; scoring feeds Power BI">
        <Defs id={head} />
        <Node x={10} y={30} w={110} label="React" sub="20+ modules" color={C.built} />
        <Node x={10} y={140} w={110} label="WhatsApp" sub="API" color={C.built} />
        <rect x="150" y="14" width="190" height="184" rx="14" className="dg-zone" strokeDasharray="4 4" />
        <text x="162" y="32" fontSize="10" className="dg-text" fontFamily={MONO}>50,000+ lines</text>
        <Node x={166} y={44} w={158} label="Flask · Go" sub="workflows · scoring" />
        <Node x={166} y={100} w={158} label="MCP servers" sub="AI execution pipelines" color={C.lab} />
        <Node x={166} y={152} w={158} label="MySQL" sub="optimised queries" color={C.muted} />
        <Node x={378} y={30} w={168} label="OpenAI · Anthropic" sub="AI models" color={C.lab} />
        <Node x={378} y={140} w={168} label="Power BI · MIS" sub="performance scoring" color={C.built} />
        <Arrow head={head} d="M120 50 L164 62" />
        <Arrow head={head} d="M120 160 L164 128" />
        <Arrow head={head} d="M324 118 L376 56" />
        <Arrow head={head} d="M324 172 L376 162" />
        <Arrow head={head} d="M245 84 L245 98" color={C.line} animated={false} />
      </svg>
    );
  }

  if (kind === 'drone') {
    return (
      <svg viewBox="0 0 560 210" style={style} role="img" aria-label="Parashurama: academy and drills graded against doctrine; an enemy AI targets each trainee's weak spots; results sync to a unit server and a commander readiness board; works offline">
        <Defs id={head} />
        <rect x="10" y="14" width="318" height="184" rx="14" className="dg-zone" strokeDasharray="4 4" />
        <text x="22" y="32" fontSize="10" className="dg-text" fontFamily={MONO}>offline PWA · trainee device</text>
        <Node x={24} y={46} w={130} label="Academy" sub="coached basics" color={C.built} />
        <Node x={184} y={46} w={130} label="Drills" sub="doctrine-graded" color={C.built} />
        <Node x={24} y={140} w={130} label="Ghost replay" sub="expert run" color={C.muted} />
        <Node x={184} y={140} w={130} label="Enemy AI" sub="hits weak spots" color={C.danger} />
        <Node x={370} y={46} w={176} label="Unit server" sub="sync when online" />
        <Node x={370} y={140} w={176} label="Readiness board" sub="commander view" color={C.lab} />
        <Arrow head={head} d="M154 66 L182 66" />
        <Arrow head={head} d="M249 138 L249 88" color={C.danger} />
        <Arrow head={head} d="M184 160 L156 160" color={C.muted} animated={false} />
        <Arrow head={head} d="M314 66 L368 66" dashed />
        <Arrow head={head} d="M458 88 L458 138" />
      </svg>
    );
  }

  if (kind === 'delivery') {
    return (
      <svg viewBox="0 0 560 210" style={style} role="img" aria-label="Khaww: home kitchens and customers connect through a Node.js backend that optimises routes for dabbawala delivery partners">
        <Defs id={head} />
        <Node x={10} y={30} w={130} label="Home kitchens" sub="vendor mgmt" color={C.lab} />
        <Node x={10} y={140} w={130} label="Customer app" sub="Google Play" color={C.built} />
        <Node x={196} y={86} w={150} label="Node.js backend" sub="orders · vendors" />
        <Node x={396} y={30} w={150} label="Route optimiser" sub="shortest rounds" color={C.lab} />
        <Node x={396} y={140} w={150} label="Partner app" sub="dabbawalas" color={C.built} />
        <Arrow head={head} d="M140 50 L194 98" />
        <Arrow head={head} d="M140 160 L194 116" />
        <Arrow head={head} d="M346 98 L394 56" />
        <Arrow head={head} d="M471 72 L471 138" />
        <path d="M30 200 Q140 186 230 196 T420 192 T546 200" fill="none" style={{ stroke: C.line }} strokeDasharray="3 5" strokeWidth="1.4" />
      </svg>
    );
  }

  if (kind === 'game') {
    return (
      <svg viewBox="0 0 560 210" style={style} role="img" aria-label="Project Realism: browsers join through a Vercel lobby backed by Upstash Redis, then play peer to peer over WebRTC with an always-on dedicated match server on CentOS">
        <Defs id={head} />
        <Node x={10} y={20} w={130} label="Player browser" sub="Three.js · Rapier" color={C.built} />
        <Node x={10} y={142} w={130} label="Player browser" sub="up to 20 / match" color={C.built} />
        <Node x={206} y={20} w={150} label="Vercel lobby" sub="serverless API" color={C.built} />
        <Node x={206} y={142} w={150} label="WebRTC" sub="peer to peer" color={C.built} />
        <Node x={420} y={20} w={126} label="Upstash Redis" sub="match list" color={C.built} />
        <Node x={406} y={142} w={140} label="Match server" sub="CentOS · headless" color={C.built} />
        <Arrow head={head} d="M140 40 L204 40" />
        <Arrow head={head} d="M356 40 L418 40" />
        <Arrow head={head} d="M140 162 L204 162" />
        <Arrow head={head} d="M356 162 L404 162" />
        <Arrow head={head} d="M281 62 L281 140" dashed />
        <Arrow head={head} d="M476 140 L380 62" color={C.muted} animated={false} dashed />
      </svg>
    );
  }

  if (kind === 'homelab') {
    return (
      <svg viewBox="0 0 560 210" style={style} role="img" aria-label="Home lab: remote devices reach a Linux host running Docker with Jellyfin and Nextcloud; virtualisation, monitoring and backups are next">
        <Defs id={head} />
        <Node x={10} y={84} w={120} label="Phone · laptop" sub="anywhere" color={C.muted} />
        <rect x="170" y="14" width="230" height="184" rx="14" className="dg-zone" strokeDasharray="4 4" />
        <text x="182" y="32" fontSize="10" className="dg-text" fontFamily={MONO}>linux host · docker</text>
        <Node x={186} y={50} w={198} label="Jellyfin" sub="media server" color={C.built} />
        <Node x={186} y={120} w={198} label="Nextcloud" sub="private cloud" color={C.built} />
        <Node x={436} y={30} w={110} label="VMs" sub="next" color={C.planned} dashed />
        <Node x={436} y={86} w={110} label="Monitoring" sub="next" color={C.planned} dashed />
        <Node x={436} y={142} w={110} label="Backups" sub="next" color={C.planned} dashed />
        <Arrow head={head} d="M130 100 L184 72" />
        <Arrow head={head} d="M130 108 L184 138" />
        <Arrow head={head} d="M400 106 L434 106" color={C.planned} animated={false} dashed />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 560 210" style={style} role="img" aria-label="Delivery pipeline: Git to CI/CD to Docker to Amazon ECR to deploy with health check; recovery as code with Terraform, Ansible and Python, targeting 15 minutes">
      <Defs id={head} />
      <text x="10" y="26" fontSize="10" className="dg-text" fontFamily={MONO}>ship · zero downtime</text>
      <Node x={10} y={36} w={84} label="Git" sub="commit" color={C.built} />
      <Node x={116} y={36} w={84} label="CI/CD" sub="build · test" color={C.built} />
      <Node x={222} y={36} w={84} label="Docker" sub="image" color={C.built} />
      <Node x={328} y={36} w={84} label="Amazon ECR" sub="registry" color={C.built} />
      <Node x={434} y={36} w={110} label="Deploy" sub="health check" color={C.built} />
      <Arrow head={head} d="M94 56 L114 56" />
      <Arrow head={head} d="M200 56 L220 56" />
      <Arrow head={head} d="M306 56 L326 56" />
      <Arrow head={head} d="M412 56 L432 56" />
      <text x="10" y="128" fontSize="10" className="dg-text" fontFamily={MONO}>recover · target 15 min</text>
      <Node x={10} y={138} w={120} label="Terraform" sub="AWS EC2" color={C.lab} />
      <Node x={152} y={138} w={120} label="Ansible" sub="configure" color={C.lab} />
      <Node x={294} y={138} w={120} label="Python" sub="verify" color={C.lab} />
      <Node x={436} y={138} w={108} label="Restored" sub="≤ 15 min target" color={C.built} />
      <Arrow head={head} d="M130 158 L150 158" />
      <Arrow head={head} d="M272 158 L292 158" />
      <Arrow head={head} d="M414 158 L434 158" />
    </svg>
  );
}
