import { PROFILES, type ProfileId } from '../data/catalog';
import Avatar from '../components/Avatar';
import LangSwitch from '../components/LangSwitch';
import { profile } from '../content/profile';
import { L } from '../i18n';

/** "Who's viewing?" as a data-center access-badge reader: pick a badge to enter. */
export default function Profiles({ onPick }: { onPick: (id: ProfileId) => void }) {
  return (
    <main className="profiles badges-page" id="main">
      <div className="profiles-top">
        <span className="wordmark"><span className="mark" aria-hidden>{profile.initials}</span>{profile.name}</span>
        <LangSwitch />
      </div>
      <div>
        <div className="reader" aria-hidden><i /><span>{L('BADGE READER · DATA HALL A', 'AUSWEISLESER · RECHENZENTRUM A')}</span></div>
        <h1>{L('Who’s viewing?', 'Wer schaut zu?')}</h1>
        <p className="sub">{L('Tap your access badge. The rack reconfigures itself for you.', 'Tippe auf deinen Zugangsausweis. Das Rack stellt sich auf dich ein.')}</p>
        <div className="badges">
          {PROFILES.map((p, i) => (
            <button key={p.id} className="badge" onClick={() => onPick(p.id)} style={{ ['--hue' as string]: p.hue, animationDelay: `${0.08 * i}s` } as React.CSSProperties}>
              <span className="badge-slot" aria-hidden />
              <span className="badge-head"><span>SC SYSTEMS</span><span>{L('ACCESS', 'ZUGANG')}</span></span>
              <Avatar hue={p.hue} face={p.face} />
              <span className="badge-name">{p.name}</span>
              <span className="badge-hint">{p.hint}</span>
              <span className="badge-code" aria-hidden />
              <span className="badge-id" aria-hidden>ID {String(4021 + i * 137).padStart(5, '0')}</span>
            </button>
          ))}
        </div>
        <p className="lang-note">{L('Auch auf Deutsch verfügbar: oben rechts auf DE tippen.', 'Also available in English: tap EN at the top right.')}</p>
      </div>
    </main>
  );
}
