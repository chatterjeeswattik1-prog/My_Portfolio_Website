import { useId } from 'react';

/** Geometric profile avatars, one face per profile. */
export default function Avatar({ hue, face, className = '' }: { hue: number; face: 0 | 1 | 2 | 3; className?: string }) {
  const id = `av${useId().replace(/:/g, '')}`;
  const ink = `hsl(${hue} 60% 12%)`;
  return (
    <span className={`avatar ${className}`} aria-hidden>
      <svg viewBox="0 0 100 100">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={`hsl(${hue} 85% 62%)`} />
            <stop offset="1" stopColor={`hsl(${(hue + 40) % 360} 80% 42%)`} />
          </linearGradient>
        </defs>
        <rect width="100" height="100" fill={`url(#${id})`} />
        <circle cx="86" cy="12" r="30" fill="#fff" opacity=".12" />
        {face === 0 && (<>
          <rect x="26" y="38" width="12" height="16" rx="6" fill={ink} />
          <rect x="62" y="38" width="12" height="16" rx="6" fill={ink} />
          <path d="M34 68 Q50 80 66 68" stroke={ink} strokeWidth="6" fill="none" strokeLinecap="round" />
        </>)}
        {face === 1 && (<>
          <rect x="22" y="40" width="22" height="10" rx="3" fill={ink} />
          <rect x="56" y="40" width="22" height="10" rx="3" fill={ink} />
          <rect x="44" y="43" width="12" height="4" fill={ink} />
          <path d="M38 70 L62 70" stroke={ink} strokeWidth="6" strokeLinecap="round" />
        </>)}
        {face === 2 && (<>
          <circle cx="34" cy="45" r="8" fill={ink} />
          <circle cx="66" cy="45" r="8" fill={ink} />
          <circle cx="36" cy="43" r="2.5" fill="#fff" />
          <circle cx="68" cy="43" r="2.5" fill="#fff" />
          <ellipse cx="50" cy="71" rx="9" ry="7" fill={ink} />
        </>)}
        {face === 3 && (<>
          <path d="M24 46 Q32 36 40 46" stroke={ink} strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M60 46 Q68 36 76 46" stroke={ink} strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M32 64 Q50 84 68 64 Z" fill={ink} />
        </>)}
      </svg>
    </span>
  );
}
