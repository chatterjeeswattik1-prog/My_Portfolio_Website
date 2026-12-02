import { useId, useState, type ReactNode } from 'react';

export type LedColor = 'green' | 'amber' | 'blue' | 'red' | 'off';
export interface Led { c: LedColor; blink?: 'slow' | 'fast' | 'activity'; title?: string }

export function Leds({ leds }: { leds: Led[] }) {
  return (
    <span className="leds" aria-hidden>
      {leds.map((l, i) => <i key={i} className={`led ${l.c}${l.blink ? ` ${l.blink}` : ''}`} style={{ animationDelay: `${(i * 0.37) % 1.3}s` }} title={l.title} />)}
    </span>
  );
}

/** White label-maker tape, the kind stuck on real equipment. */
export const Tape = ({ children }: { children: ReactNode }) => <span className="tape">{children}</span>;

interface Props {
  /** Height in rack units. */
  u: number;
  /** Rack position shown on the ear, e.g. "U38". */
  pos: string;
  /** Faceplate contents. */
  face: ReactNode;
  /** Optional slide-out drawer. When present the faceplate toggles it. */
  drawer?: ReactNode;
  /** When there is no drawer: what clicking the faceplate does. */
  onActivate?: () => void;
  label: string;
  id?: string;
  className?: string;
  defaultOpen?: boolean;
}

/**
 * One rack-mounted device: ears with screws, a brushed faceplate and, if it has
 * one, a drawer that slides out with the details.
 */
export default function Unit({ u, pos, face, drawer, onActivate, label, id, className = '', defaultOpen = false }: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const did = `d${useId().replace(/:/g, '')}`;
  const style = { ['--h' as string]: u } as React.CSSProperties;

  const faceEl = drawer ? (
    <button className="face" aria-expanded={open} aria-controls={did} aria-label={`${label}: ${open ? 'close' : 'open'} drawer`} onClick={() => setOpen(o => !o)}>
      {face}
      <span className="pull" aria-hidden>{open ? 'Close' : 'Open'}<b /></span>
    </button>
  ) : onActivate ? (
    <button className="face" aria-label={label} onClick={onActivate}>{face}</button>
  ) : (
    <div className="face">{face}</div>
  );

  return (
    <section id={id} className={`unit${open ? ' open' : ''} ${className}`} style={style} aria-label={label} data-reveal>
      <div className="unit-row">
        <span className="ear l" aria-hidden>{pos && <span className="u-pos">{pos}</span>}</span>
        {faceEl}
        <span className="ear r" aria-hidden />
      </div>
      {drawer && (
        <div className={`drawer${open ? ' open' : ''}`} id={did}>
          <div><div className="tray">{drawer}</div></div>
        </div>
      )}
    </section>
  );
}
