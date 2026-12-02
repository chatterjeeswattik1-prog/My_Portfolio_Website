import { useEffect, useState } from 'react';
import { profile } from '../content/profile';
import { L } from '../i18n';

const ROWS = 9;
const LEDS = 7;
const BOOT = ['POWER ON', 'POST OK', 'RAID OK', 'LINK UP', 'READY'];

/**
 * Power-on ident, about 2.4 s: rack units light up top to bottom, LEDs cascade
 * green, the SC mark comes up and a POST line confirms the boot.
 * Only `transform` and `opacity` animate, so it stays at 60 fps.
 */
export default function Intro({ onDone }: { onDone: () => void }) {
  const [out, setOut] = useState(false);
  const [go, setGo] = useState(false);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { onDone(); return; }
    let t1 = 0, t2 = 0, alive = true;
    const fontReady = document.fonts?.load('800 200px Geist') ?? Promise.resolve();
    Promise.race([fontReady, new Promise(r => setTimeout(r, 1200))]).catch(() => {}).then(() => {
      if (!alive) return;
      requestAnimationFrame(() => setGo(true));
      t1 = window.setTimeout(() => setOut(true), 2050);
      t2 = window.setTimeout(onDone, 2450);
    });
    return () => { alive = false; clearTimeout(t1); clearTimeout(t2); };
  }, [onDone]);

  const skip = () => { setOut(true); window.setTimeout(onDone, 250); };

  return (
    <div className={`intro power${go ? ' go' : ''}${out ? ' out' : ''}`} onClick={skip} role="presentation">
      <div className="intro-stage">
        <div className="boot-rack" aria-hidden>
          {Array.from({ length: ROWS }, (_, r) => (
            <div key={r} className="boot-u" style={{ animationDelay: `${r * 0.07}s` }}>
              {Array.from({ length: LEDS }, (_, l) => (
                <i key={l} className={(r + l) % 5 === 0 ? 'b' : (r * 3 + l) % 7 === 0 ? 'a' : ''} style={{ animationDelay: `${0.25 + r * 0.07 + l * 0.04}s` }} />
              ))}
              <span className="boot-slot" />
            </div>
          ))}
        </div>
        <div className="intro-mono" aria-label={profile.name}>
          {profile.initials.split('').map((c, i) => <span key={i} style={{ animationDelay: `${0.75 + i * 0.12}s` }}>{c}</span>)}
        </div>
      </div>
      <div className="boot-line" aria-hidden>
        {BOOT.map((w, i) => <span key={w} style={{ animationDelay: `${0.5 + i * 0.22}s` }}>{w}</span>)}
      </div>
      <div className="intro-tag">{profile.name} · {profile.headline}</div>
      <button className="intro-skip" onClick={e => { e.stopPropagation(); skip(); }}>{L('Skip', 'Überspringen')}</button>
    </div>
  );
}
