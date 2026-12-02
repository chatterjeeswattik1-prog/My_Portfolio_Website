import { PROFILES, type ProfileId } from '../data/catalog';
import Avatar from '../components/Avatar';
import { profile } from '../content/profile';

/** "Who's viewing?" as a data-center access-badge reader: pick a badge to enter. */
export default function Profiles({ onPick }: { onPick: (id: ProfileId) => void }) {
  return (
    <main className="profiles badges-page" id="main">
      <div className="profiles-top">
        <span className="wordmark"><span className="mark" aria-hidden>{profile.initials}</span>{profile.name}</span>
      </div>
      <div>
        <div className="reader" aria-hidden><i /><span>BADGE READER · DATA HALL A</span></div>
        <h1>Who's viewing?</h1>
        <p className="sub">Tap your access badge. The rack reconfigures itself for you.</p>
        <div className="badges">
          {PROFILES.map((p, i) => (
            <button key={p.id} className="badge" onClick={() => onPick(p.id)} style={{ ['--hue' as string]: p.hue, animationDelay: `${0.08 * i}s` } as React.CSSProperties}>
              <span className="badge-slot" aria-hidden />
              <span className="badge-head"><span>SC SYSTEMS</span><span>ACCESS</span></span>
              <Avatar hue={p.hue} face={p.face} />
              <span className="badge-name">{p.name}</span>
              <span className="badge-hint">{p.hint}</span>
              <span className="badge-code" aria-hidden />
              <span className="badge-id" aria-hidden>ID {String(4021 + i * 137).padStart(5, '0')}</span>
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
