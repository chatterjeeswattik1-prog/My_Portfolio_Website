import { useCallback, useEffect, useRef, useState } from 'react';
import type { World, Zone } from '../drive/World';
import { STAGES, SLA_SECONDS, bestTime, saveTime, fmt, clock, stationInfo } from '../drive/mission';
import { byId } from '../data/catalog';
import DetailModal from '../components/DetailModal';
import { CvLink } from '../components/Links';
import { IconBack, IconReset, IconSound, IconMute, IconCheck, IconMail } from '../components/Icons';
import { isMuted, setMuted, audio, blip } from '../lib/sound';
import { profile } from '../content/profile';
import { L } from '../i18n';
import LangSwitch from '../components/LangSwitch';

const coarse = () => typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

interface Props { openId?: string; onOpenChange: (id?: string) => void; onExit: () => void }
type Pad = 'up' | 'down' | 'left' | 'right';

/** Two-tone pager beep. */
const page = () => { blip(1175, 0.09, 0.09); window.setTimeout(() => blip(880, 0.12, 0.09), 130); };

/**
 * The data-center tour as an on-call incident: production is down, six
 * systems are failing, and the SLA clock is running. Fix them in pager
 * order; each fix reveals something about me; the ending is a postmortem.
 */
export default function Drive({ openId, onOpenChange, onExit }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLCanvasElement>(null);
  const world = useRef<World | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [zone, setZone] = useState<Zone | null>(null);
  const [muted, setMutedState] = useState(isMuted());
  const [touched, setTouched] = useState<Set<string>>(new Set());

  // incident state
  const [stage, setStage] = useState(0);              // index of the active incident
  const [fixedAt, setFixedAt] = useState<number[]>([]); // seconds since the page, per fixed incident
  // fix progress: React only knows *whether* a fix runs; the bar itself is moved directly (no re-render per frame)
  const [fixing, setFixing] = useState(false);
  const fixBar = useRef<HTMLElement | null>(null);
  const fixPRef = useRef(0);
  const onFixProgress = useCallback((p: number) => {
    fixPRef.current = p;
    if (fixBar.current) fixBar.current.style.transform = `scaleX(${p})`;
    setFixing(p > 0 && p < 1);
  }, []);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [toast, setToast] = useState<number | null>(null); // stage index being paged
  const [resolved, setResolved] = useState<number | null>(null); // stage index just fixed (fact card)
  const [result, setResult] = useState<{ time: number; best: number; newBest: boolean } | null>(null);
  const stageRef = useRef(0);
  const elapsedRef = useRef(0);
  const openRef = useRef(onOpenChange);
  openRef.current = onOpenChange;

  const pageStage = useCallback((i: number) => {
    setToast(i);
    page();
    window.setTimeout(() => setToast(t => (t === i ? null : t)), 4200);
  }, []);

  const onFixed = useCallback((id: string) => {
    const i = stageRef.current;
    if (i >= STAGES.length || id !== STAGES[i].zoneId) return;
    const t = elapsedRef.current;
    setFixedAt(a => [...a, t]);
    setResolved(i);
    setFixing(false);
    const next = i + 1;
    stageRef.current = next;
    world.current?.setAlarm((STAGES.length - next) / STAGES.length);
    if (next >= STAGES.length) {
      setStage(next);
      setRunning(false);
      const newBest = saveTime(t);
      window.setTimeout(() => setResult({ time: t, best: bestTime() ?? t, newBest }), 1400);
      return;
    }
    window.setTimeout(() => { setStage(next); pageStage(next); }, 2600);
  }, [pageStage]);

  useEffect(() => {
    let w: World | null = null, cancelled = false;
    (async () => {
      try {
        const { World } = await import('../drive/World');
        if (cancelled || !host.current) return;
        w = new World(host.current, {
          onZone: setZone,
          onFirstDrive: () => { if (stageRef.current < STAGES.length) setRunning(true); },
          onOpen: id => openRef.current(id),
          onFixProgress,
          onFixed,
        });
        await w.init();
        if (cancelled) { w.dispose(); return; }
        world.current = w;
        STAGES.forEach(s => w!.setStation(s.zoneId, 'down'));
        w.setAlarm(1);
        w.start();
        w.attachMinimap(mapRef.current);
        setReady(true);
      } catch (e) {
        console.error(e);
        setFailed(true);
      }
    })();
    return () => { cancelled = true; w?.dispose(); world.current = null; };
  }, [onFixed]);

  useEffect(() => { world.current?.setTarget(STAGES[stage]?.zoneId ?? null); }, [stage, ready]);
  // the "what this says about me" card stays until the player drives away from that station
  useEffect(() => { setResolved(r => (r !== null && zone?.id !== STAGES[r].zoneId ? null : r)); }, [zone]);
  useEffect(() => { world.current?.setPaused(!!openId || !!result); }, [openId, result, ready]);
  useEffect(() => { if (ready) world.current?.attachMinimap(mapRef.current); }, [ready]);

  // incident clock (paused while a details window is open)
  useEffect(() => {
    if (!running || openId) return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      elapsedRef.current += (now - last) / 1000;
      last = now;
      setElapsed(elapsedRef.current);
    }, 100);
    return () => clearInterval(id);
  }, [running, openId]);

  // the first page goes out as soon as the player moves
  useEffect(() => { if (running && stageRef.current === 0 && fixedAt.length === 0) pageStage(0); }, [running, fixedAt.length, pageStage]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.code === 'Escape' && !openId) onExit(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openId, onExit]);

  const again = () => {
    stageRef.current = 0; elapsedRef.current = 0;
    setStage(0); setFixedAt([]); setElapsed(0); setResult(null); setRunning(false); setResolved(null); setToast(null); setFixing(false);
    STAGES.forEach(s => world.current?.setStation(s.zoneId, 'down'));
    world.current?.setAlarm(1);
    world.current?.respawn();
  };

  const toggleMute = () => { const m = !muted; setMuted(m); setMutedState(m); if (!m) world.current?.startAudio(); };
  const press = useCallback((k: Pad, on: boolean) => {
    world.current?.setTouch(k, on);
    if (on) { audio(); world.current?.startAudio(); }
    setTouched(prev => { const n = new Set(prev); if (on) n.add(k); else n.delete(k); return n; });
  }, []);
  const padBtn = (k: Pad, label: string, aria: string) => (
    <button
      className={touched.has(k) ? 'on' : ''} aria-label={aria}
      onPointerDown={e => { e.preventDefault(); try { (e.target as HTMLElement).setPointerCapture?.(e.pointerId); } catch { /* pointer already gone */ } press(k, true); }}
      onPointerUp={() => press(k, false)} onPointerCancel={() => press(k, false)} onContextMenu={e => e.preventDefault()}
    >{label}</button>
  );

  const current = openId ? byId(openId) : undefined;
  const active = STAGES[stage];
  const budget = SLA_SECONDS - elapsed;
  const breached = budget < 0;
  const onTarget = !!zone && !!active && zone.id === active.zoneId;
  const best = bestTime();
  const info = zone ? stationInfo(zone.id) : null;

  // what the bottom card shows: fixing in progress > just resolved > on another station
  let card: JSX.Element | null = null;
  if (onTarget && fixing) {
    card = (
      <div className="fixing">
        <div className="k">{L('Running fix', 'Fix läuft')} · {active.label}</div>
        <div className="cmd"><span className="ps">$</span> {active.cmd}</div>
        <div className="bar"><i ref={el => { fixBar.current = el; if (el) el.style.transform = `scaleX(${fixPRef.current})`; }} /></div>
      </div>
    );
  } else if (resolved !== null) {
    const s = STAGES[resolved];
    card = (
      <>
        <div className="pr-text">
          <div className="k"><span className="ok">✓ {s.ok}</span></div>
          <div className="t">{s.title}</div>
          <div className="f">{s.fact}</div>
          <ul className="pts">{s.points.map(pt => <li key={pt}>{pt}</li>)}</ul>
        </div>
        <button onClick={() => onOpenChange(s.zoneId)}>{L('Read more', 'Mehr dazu')}</button>
      </>
    );
  } else if (onTarget) {
    card = <div className="fixing"><div className="k">{L('On site', 'Vor Ort')} · {active.where}</div><div className="t">{L('Hold position to run the fix', 'Position halten, um den Fix auszuführen')}</div></div>;
  } else if (zone) {
    card = (
      <>
        <div className="pr-text">
          <div className="k">{zone.kicker}</div><div className="t">{zone.title}</div>
          {info && <><div className="f">{info.fact}</div>{info.points.length > 0 && <ul className="pts">{info.points.map(pt => <li key={pt}>{pt}</li>)}</ul>}</>}
        </div>
        <button onClick={() => world.current?.openActive()}>{L('Open', 'Öffnen')}{!coarse() && <kbd>Enter</kbd>}</button>
      </>
    );
  }

  return (
    <div className="drive">
      <div ref={host} style={{ position: 'absolute', inset: 0 }} />

      <div className={`drive-loader${ready ? ' done' : ''}`}>
        <div style={{ textAlign: 'center', padding: 20 }}>
          <div className="wordmark" style={{ fontSize: 22 }}><span className="mark">{profile.initials}</span>{profile.name}</div>
          {failed ? (
            <>
              <p style={{ color: 'var(--text-2)' }}>{L('3D isn’t available on this device.', '3D ist auf diesem Gerät nicht verfügbar.')}</p>
              <button className="btn primary" onClick={onExit}>{L('Back to the site', 'Zurück zur Website')}</button>
            </>
          ) : (
            <><div className="bar"><i /></div><p style={{ color: 'var(--muted)', fontSize: 13 }}>{L('Powering up Data Hall A…', 'Rechenzentrum A fährt hoch…')}</p></>
          )}
        </div>
      </div>

      {ready && (
        <>
          <div className="hud-top">
            <button className="hud-chip" onClick={onExit}><IconBack /><span className="hide-xs">{L('Back to the site', 'Zurück zur Website')}</span></button>
            <span className="hud-spacer" />
            <LangSwitch className="hud" />
            <button className="hud-chip" onClick={() => world.current?.reset()} aria-label={L('Flip the car back', 'Auto wieder aufrichten')}><IconReset /></button>
            <button className="hud-chip" onClick={toggleMute} aria-label={muted ? L('Unmute', 'Ton an') : L('Mute', 'Ton aus')}>{muted ? <IconMute /> : <IconSound />}</button>
          </div>

          {/* pager queue */}
          <div className={`pager${stage >= STAGES.length ? ' clear' : ''}`} aria-live="polite">
            <div className="pager-head">
              <span className="inc">INC-3107 · {stage >= STAGES.length ? L('Resolved', 'Behoben') : L('Production down', 'Produktion ausgefallen')}</span>
              <span className={`sla${breached ? ' breached' : budget < 60 ? ' low' : ''}`} title={L('SLA error budget left', 'Verbleibendes SLA-Budget')}>
                {stage >= STAGES.length ? `MTTR ${fmt(fixedAt[fixedAt.length - 1] ?? 0)}` : breached ? `${L('SLA breached', 'SLA verletzt')} +${clock(-budget)}` : `SLA ${clock(budget)}`}
              </span>
            </div>
            <ol>
              {STAGES.map((s, i) => (
                <li key={s.key} className={i < stage ? 'done' : i === stage ? 'now' : ''}>
                  <span className={`sev ${s.sev}`}>{i < stage ? <IconCheck /> : s.sev}</span>
                  <span className="what"><b>{s.label}</b><small>{i < stage ? `${L('fixed at', 'behoben bei')} ${clock(fixedAt[i] ?? 0)}` : s.where}</small></span>
                </li>
              ))}
            </ol>
            {best !== null && <div className="pager-best">{L('Best MTTR', 'Beste MTTR')} {fmt(best)}</div>}
          </div>

          <canvas ref={mapRef} className="minimap" width={220} height={220} aria-label={L('Minimap', 'Übersichtskarte')} />

          {/* the page that starts it all */}
          <div className={`brief${running || fixedAt.length > 0 ? ' hide' : ''}`}>
            <div className="k siren">03:07 · {L('You’re on call', 'Du hast Bereitschaft')}</div>
            <h2>{L('Production is down.', 'Die Produktion ist ausgefallen.')}</h2>
            {L(
              <p>Six systems are failing in Data Hall A. Drive the remote-hands RC car to each alert in the pager queue and <b>hold position</b> while the fix runs. Restore service before the <b className="c">3-minute SLA</b> runs out. Every fix shows you something I’ve built.</p>,
              <p>Sechs Systeme in Rechenzentrum A sind gestört. Fahre das ferngesteuerte Auto zu jeder Meldung im Pager und <b>halte die Position</b>, während der Fix läuft. Stelle den Dienst wieder her, bevor das <b className="c">3-Minuten-SLA</b> abläuft. Jeder Fix zeigt dir etwas, das ich gebaut habe.</p>,
            )}
            {coarse()
              ? <div className="keys">{L('Use the arrow buttons at the bottom · move to accept the page', 'Steuern mit den Pfeiltasten unten · losfahren, um den Einsatz anzunehmen')}</div>
              : <div className="keys"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> {L('or arrows', 'oder Pfeiltasten')} · <kbd>Space</kbd> {L('brake', 'Bremse')} · <kbd>Shift</kbd> Boost · {L('move to accept the page', 'losfahren, um den Einsatz anzunehmen')}</div>}
          </div>

          {toast !== null && STAGES[toast] && (
            <div className="page-toast" role="alert" key={toast}>
              <span className={`sev ${STAGES[toast].sev}`}>{STAGES[toast].sev}</span>
              <div><div className="k">PAGE · {toast + 1}/{STAGES.length}</div><div className="t">{STAGES[toast].alert}</div><div className="w">{L('Go to', 'Ziel')}: {STAGES[toast].where}</div></div>
            </div>
          )}

          <div className={`hud-prompt${card && !openId && !result ? ' show' : ''}`} role="status">{card}</div>

          <div className="touch-pad l">{padBtn('left', '◀', L('Steer left', 'Links lenken'))}{padBtn('right', '▶', L('Steer right', 'Rechts lenken'))}</div>
          <div className="touch-pad r">{padBtn('down', '▼', L('Reverse', 'Rückwärts'))}{padBtn('up', '▲', L('Accelerate', 'Gas geben'))}</div>
        </>
      )}

      {result && (
        <div className="finish" role="dialog" aria-modal="true" aria-label={L('Postmortem', 'Postmortem')}>
          <div className="finish-card">
            <div className="k">Postmortem · INC-3107 · {L('Resolved', 'Behoben')}</div>
            <h2>{result.time <= SLA_SECONDS ? L('Service restored within SLA.', 'Dienst innerhalb des SLA wiederhergestellt.') : L('Service restored.', 'Dienst wiederhergestellt.')}</h2>
            <div className="pm-stats">
              <div><span>{L('Time to recover', 'Zeit bis zur Behebung')}</span><b>{fmt(result.time)}</b>{result.newBest && <i className="pill">{L('New best', 'Bestzeit')}</i>}</div>
              <div><span>SLA (3:00)</span><b className={result.time <= SLA_SECONDS ? 'good' : 'bad'}>{result.time <= SLA_SECONDS ? L('Met', 'Eingehalten') : `${L('Breached by', 'Überschritten um')} ${clock(result.time - SLA_SECONDS)}`}</b></div>
              <div><span>{L('Incidents', 'Störungen')}</span><b>{STAGES.length} {L('fixed', 'behoben')}</b></div>
            </div>
            <h3>{L('Timeline', 'Zeitverlauf')}</h3>
            <ol className="timeline">
              {STAGES.map((s, i) => (
                <li key={s.key}>
                  <span className="tl-t">{clock(fixedAt[i] ?? 0)}</span>
                  <div><b>{s.title}</b> <code>{s.ok}</code><p>{s.fact}</p></div>
                </li>
              ))}
            </ol>
            <p className="finish-cta">{L('That’s what my on-call nights look like: calm, methodical, documented. Need someone like that on your team?', 'So sehen meine Bereitschaftsnächte aus: ruhig, methodisch, dokumentiert. Brauchen Sie so jemanden im Team?')}</p>
            <div className="finish-actions">
              <button className="btn primary" onClick={() => onOpenChange('contact:me')}><IconMail />{L('Contact me', 'Kontakt')}</button>
              <CvLink className="btn" label={L('Résumé', 'Lebenslauf')} icon />
              <button className="btn" onClick={again}>{L('Beat your MTTR', 'Nochmal, schneller')}</button>
              <button className="btn ghost" onClick={onExit}>{L('Back to the site', 'Zurück zur Website')}</button>
            </div>
          </div>
        </div>
      )}

      {current && <DetailModal t={current} onClose={() => onOpenChange(undefined)} />}
    </div>
  );
}
