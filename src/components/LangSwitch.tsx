import { LANG, setLang, type Lang } from '../i18n';

/** EN | DE toggle. Switching reloads the page in the other language. */
export default function LangSwitch({ className = '' }: { className?: string }) {
  const opt = (l: Lang, label: string, title: string) => (
    <button type="button" className={l === LANG ? 'on' : ''} aria-pressed={l === LANG} lang={l} title={title} onClick={() => setLang(l)}>{label}</button>
  );
  return (
    <div className={`lang-switch ${className}`} role="group" aria-label="Language / Sprache">
      {opt('en', 'EN', 'English')}
      {opt('de', 'DE', 'Deutsch')}
    </div>
  );
}
