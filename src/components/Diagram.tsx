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
      <svg viewBox="0 0 560 210" style={style} role="img" aria-label="IoT system: field sensors and pump controller feed a central system and a live web dashboard with remote control">
        <Defs id={head} />
        <rect x="10" y="14" width="196" height="184" rx="14" className="dg-zone" strokeDasharray="4 4" />
        <text x="22" y="32" fontSize="10" className="dg-text" fontFamily={MONO}>field · solar de-watering</text>
        <Node x={24} y={46} w={168} label="Water-level sensors" sub="IoT modules" color={C.lab} />
        <Node x={24} y={98} w={168} label="Solar pump" sub="hardware module" color={C.lab} />
        <Node x={24} y={150} w={168} label="Safety guardrails" sub="limits · cut-offs" color={C.danger} />
        <Node x={244} y={86} w={118} label="Central system" sub="control + data" />
        <Node x={404} y={40} w={142} label="Web dashboard" sub="live monitoring" color={C.built} />
        <Node x={404} y={132} w={142} label="Remote control" sub="operator" color={C.built} />
        <Arrow head={head} d="M192 66 L242 100" />
        <Arrow head={head} d="M192 118 L242 112" />
        <Arrow head={head} d="M362 98 L402 64" />
        <Arrow head={head} d="M402 152 L362 118" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 560 210" style={style} role="img" aria-label="Deployment pipeline: GitHub to Jenkins to Docker to ECR to deploy with health check; blue-green and rollback proposed">
      <Defs id={head} />
      <Node x={10} y={40} w={84} label="GitHub" sub="webhook" color={C.built} />
      <Node x={116} y={40} w={84} label="Jenkins" sub="build/test" color={C.built} />
      <Node x={222} y={40} w={84} label="Docker" sub="image" color={C.built} />
      <Node x={328} y={40} w={84} label="Amazon ECR" sub="registry" color={C.lab} />
      <Node x={434} y={40} w={110} label="Deploy" sub="health check" color={C.lab} />
      <Arrow head={head} d="M94 60 L114 60" />
      <Arrow head={head} d="M200 60 L220 60" />
      <Arrow head={head} d="M306 60 L326 60" />
      <Arrow head={head} d="M412 60 L432 60" />
      <Node x={350} y={140} w={92} label="Blue" sub="planned" color={C.planned} dashed />
      <Node x={452} y={140} w={92} label="Green" sub="planned" color={C.planned} dashed />
      <Arrow head={head} d="M489 82 L400 138" color={C.planned} animated={false} dashed />
      <Arrow head={head} d="M489 82 L498 138" color={C.planned} animated={false} dashed />
      <Node x={150} y={140} w={130} label="Rollback" sub="previous image tag" color={C.planned} dashed />
      <Arrow head={head} d="M348 160 L282 160" color={C.planned} animated={false} dashed />
    </svg>
  );
}
