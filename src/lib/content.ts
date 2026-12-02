// ---------------------------------------------------------------
// Placeholder handling.
// Anything in [square brackets] in src/content is a placeholder.
//   - `npm run dev`  -> placeholders are shown, highlighted in amber,
//                       and a checklist in the corner lists them.
//   - production     -> placeholders are hidden, so visitors never
//                       see "[Job title]" on the live site.
// ---------------------------------------------------------------

export const SHOW_PLACEHOLDERS = import.meta.env.DEV;

export const isPlaceholder = (v?: string | null) => !v || /\[.*\]/.test(v);

/** The value if it's real (or we're in dev), otherwise undefined. */
export const real = (v?: string | null): string | undefined =>
  v && (SHOW_PLACEHOLDERS || !isPlaceholder(v)) ? v : undefined;

/** Keep only real items (all items in dev). */
export const realList = (list: string[]) => list.filter(v => real(v) !== undefined);

/** A link is usable only once it's been filled in, even in dev. */
export const realLink = (v?: string | null) => (v && !isPlaceholder(v) ? v : undefined);
