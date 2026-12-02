import type { ReactNode } from 'react';
import { profile } from '../content/profile';
import { isPlaceholder, SHOW_PLACEHOLDERS } from '../lib/content';
import { IconDownload } from './Icons';

/** Set to true once you place your CV at public/assets/ (see profile.links.cv). */
export const CV_READY = true;

export function CvLink({ className = 'btn', label = 'Download CV', icon = false, children }: { className?: string; label?: string; icon?: boolean; children?: ReactNode }) {
  if (!CV_READY) return null;
  return <a className={className} href={profile.links.cv} download>{children ?? <>{icon && <IconDownload className="ico" />}{label}</>}</a>;
}

/**
 * External link. While the URL is still a [placeholder] it renders disabled in dev
 * and not at all in production.
 */
export function ExtLink({ href, className = 'btn', label, children }: { href?: string; className?: string; label?: string; children: ReactNode }) {
  const missing = !href || isPlaceholder(href);
  if (missing && !SHOW_PLACEHOLDERS) return null;
  return (
    <a
      className={className}
      href={missing ? '#' : href}
      target={missing ? undefined : '_blank'}
      rel="noopener noreferrer"
      aria-label={label}
      aria-disabled={missing ? 'true' : undefined}
      title={missing ? `${label ?? 'Link'}: add the URL in src/content/profile.ts` : label}
      onClick={missing ? e => e.preventDefault() : undefined}
    >
      {children}
    </a>
  );
}

/** Renders text; anything inside [brackets] is highlighted as a placeholder to fill in (dev only). */
export function T({ children }: { children: string }) {
  const parts = children.split(/(\[[^\]]+\])/g);
  return (
    <>
      {parts.map((p, i) => (p.startsWith('[') && p.endsWith(']') ? <span key={i} className="placeholder">{p.slice(1, -1)}</span> : p))}
    </>
  );
}
