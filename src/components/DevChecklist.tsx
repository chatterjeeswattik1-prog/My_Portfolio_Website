import { profile } from '../content/profile';
import { experience } from '../content/experience';
import { projects } from '../content/projects';

import { CV_READY } from './Links';

/** Dev-only: lists every [placeholder] still left in src/content. Never rendered in production. */
function collect(obj: unknown, path: string, out: { path: string; value: string }[]) {
  if (typeof obj === 'string') { if (/\[.*\]/.test(obj)) out.push({ path, value: obj }); return; }
  if (Array.isArray(obj)) { obj.forEach((v, i) => collect(v, `${path}[${i}]`, out)); return; }
  if (obj && typeof obj === 'object') Object.entries(obj).forEach(([k, v]) => collect(v, path ? `${path}.${k}` : k, out));
}

export default function DevChecklist() {
  const out: { path: string; value: string }[] = [];
  collect(profile, 'profile', out);
  experience.forEach(x => collect(x, `experience.${x.id}`, out));
  projects.forEach(p => collect(p, `projects.${p.id}`, out));
  const todo = [...out.map(o => ({ k: o.path, v: o.value })), ...(CV_READY ? [] : [{ k: 'Links.tsx CV_READY', v: 'add your CV PDF' }])];
  if (!todo.length) return null;
  return (
    <details className="devcheck">
      <summary>⚠ {todo.length} placeholders left (dev only)</summary>
      <ul>
        {todo.map(t => <li key={t.k}><code>{t.k}</code><br />{t.v}</li>)}
      </ul>
    </details>
  );
}

