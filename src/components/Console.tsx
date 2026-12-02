import { useEffect, useState, type ReactNode } from 'react';
import { profile } from '../content/profile';
import { certifications } from '../content/certifications';
import { L } from '../i18n';

type Line =
  | { kind: 'cmd'; text: string }
  | { kind: 'out'; node: ReactNode }
  | { kind: 'stage'; name: string; detail: string };

/**
 * A terminal that "deploys" the portfolio. The stages are this site's real
 * pipeline (GitHub → Jenkins → Docker → Nginx); the facts come from src/content.
 */
const certified = certifications.filter(c => c.status === 'certified').map(c => c.short).join(', ');
const SCRIPT: Line[] = [
  { kind: 'cmd', text: 'whoami' },
  { kind: 'out', node: <><b>{profile.name}</b> · {profile.headline}</> },
  { kind: 'out', node: <span className="c-dim">{profile.links.location}{certified ? ` · ${certified} ${L('certified', 'zertifiziert')}` : ''}</span> },
  { kind: 'cmd', text: './deploy.sh portfolio --env production' },
  { kind: 'stage', name: 'checkout', detail: 'github webhook' },
  { kind: 'stage', name: 'build', detail: 'jenkins · docker image' },
  { kind: 'stage', name: 'verify', detail: 'container health check' },
  { kind: 'stage', name: 'release', detail: 'nginx · zero downtime' },
  { kind: 'out', node: <span className="c-live">● live · {profile.availability.toLowerCase()}</span> },
];

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

export default function Console() {
  const [shown, setShown] = useState<Line[]>([]);
  const [typing, setTyping] = useState('');
  const [running, setRunning] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setShown(SCRIPT); setDone(true); return; }
    let alive = true;
    (async () => {
      await sleep(700);
      for (const line of SCRIPT) {
        if (!alive) return;
        if (line.kind === 'cmd') {
          for (let i = 1; i <= line.text.length; i++) {
            if (!alive) return;
            setTyping(line.text.slice(0, i));
            await sleep(32 + Math.random() * 40);
          }
          await sleep(260);
          setTyping('');
          setShown(s => [...s, line]);
        } else if (line.kind === 'stage') {
          setRunning(line.name);
          await sleep(520 + Math.random() * 380);
          setRunning(null);
          setShown(s => [...s, line]);
        } else {
          await sleep(140);
          setShown(s => [...s, line]);
        }
      }
      setDone(true);
    })();
    return () => { alive = false; };
  }, []);

  return (
    <div className="console glow" aria-label="Terminal showing a deployment of this portfolio" role="img">
      <div className="console-bar">
        <span className="dots" aria-hidden><i /><i /><i /></span>
        <span className="console-title">~/portfolio — deploy</span>
        <span className={`console-state${done ? ' ok' : ''}`}>{done ? 'healthy' : 'running'}</span>
      </div>
      <div className="console-body">
        {shown.map((l, i) =>
          l.kind === 'cmd' ? <div key={i} className="ln"><span className="ps">$</span> {l.text}</div>
          : l.kind === 'stage' ? <div key={i} className="ln stage"><span className="ok">✓</span><span className="st-name">{l.name}</span><span className="c-dim">{l.detail}</span></div>
          : <div key={i} className="ln out">{l.node}</div>,
        )}
        {running && <div className="ln stage"><span className="spin" aria-hidden /><span className="st-name">{running}</span><span className="c-dim">…</span></div>}
        {!running && <div className="ln"><span className="ps">$</span> {typing}<span className="caret" /></div>}
      </div>
    </div>
  );
}
