import type { ReactNode } from 'react';
import { Leds } from './Unit';

/** Small backlit LCD with green text, like the status panel on a server. */
export const Lcd = ({ lines, tone = 'green' }: { lines: ReactNode[]; tone?: 'green' | 'amber' | 'blue' }) => (
  <span className={`lcd-panel ${tone}`}>{lines.map((l, i) => <span key={i}>{l}</span>)}</span>
);

/** Hot-swap drive bays with activity LEDs. */
export const Bays = ({ n = 4, active = true }: { n?: number; active?: boolean }) => (
  <span className="hw-bays" aria-hidden>
    {Array.from({ length: n }, (_, i) => (
      <i key={i}><Leds leds={[{ c: active ? 'green' : 'off', blink: active ? 'activity' : undefined }]} /></i>
    ))}
  </span>
);

/** Perforated vent strip. */
export const Vent = ({ className = '' }: { className?: string }) => <span className={`hw-vent ${className}`} aria-hidden />;

/** Vertical pull handle at the edge of a faceplate. */
export const Handle = ({ side }: { side: 'l' | 'r' }) => <span className={`hw-handle ${side}`} aria-hidden />;

/** Round power button with a ring LED. */
export const Power = ({ on = true }: { on?: boolean }) => <span className={`hw-power${on ? ' on' : ''}`} aria-hidden />;

/** Four corner screws for a plate. */
export const Screws = () => <span className="hw-screws" aria-hidden><i /><i /><i /><i /></span>;
