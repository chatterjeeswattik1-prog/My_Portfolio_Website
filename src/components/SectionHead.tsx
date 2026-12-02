import type { ReactNode } from 'react';

/** Numbered section header: `01` index, title, optional note and right-hand slot. */
export default function SectionHead({ index, title, note, children }: { index: string; title: string; note?: string; children?: ReactNode }) {
  return (
    <div className="section-head" data-reveal>
      <div>
        <span className="section-index">{index}</span>
        <h2>{title}</h2>
        {note && <p className="section-note">{note}</p>}
      </div>
      {children}
    </div>
  );
}
