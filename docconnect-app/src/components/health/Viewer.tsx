import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Download, Maximize, RotateCw, Tag, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useDialog } from '../../hooks/useDialog';
import { useLang } from '../../hooks/usePrefs';

export interface Shot { url: string; name: string; /** What to save when it is not the picture itself. */ save?: string }
export interface Mark { x: number; y: number; text: string }
interface ViewerProps { shots: Shot[]; start?: number; credit?: string; marks?: Mark[]; onMark?: (at: { x: number; y: number }) => void; onClose: () => void }

const FLAT = { z: 1, x: 0, y: 0, turn: 0, fit: 1 };
const MAX = 8;
const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));

/** A picture or a page, full screen: pinch, wheel or buttons to come closer,
 *  drag to move, turn it, step through the others, save it. */
const Viewer = ({ shots, start = 0, credit, marks = [], onMark, onClose }: ViewerProps) => {
  const { t, n } = useLang();
  const ref = useDialog<HTMLDivElement>(onClose);
  const stage = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const swipe = useRef(0);
  const [at, setAt] = useState(start);
  const [v, setV] = useState(FLAT);
  const [marking, setMarking] = useState(false);
  const shot = shots[at];
  const go = (by: number) => { setAt((i) => clamp(i + by, 0, shots.length - 1)); setV(FLAT); };

  /** Zooms about a point, so what is under the finger stays under it. */
  const zoom = useCallback((k: number, px?: number, py?: number) => {
    const box = stage.current?.getBoundingClientRect();
    if (!box) return;
    const cx = (px ?? box.left + box.width / 2) - box.left - box.width / 2;
    const cy = (py ?? box.top + box.height / 2) - box.top - box.height / 2;
    setV((o) => {
      const z = clamp(o.z * k, 1, MAX);
      if (z === 1) return { ...o, z, x: 0, y: 0 };
      const real = z / o.z;
      return { ...o, z, x: cx - (cx - o.x) * real, y: cy - (cy - o.y) * real };
    });
  }, []);
  const turn = () => {
    const box = stage.current;
    const pic = img.current;
    setV((o) => {
      const next = o.turn + 90;
      const isSide = (next / 90) % 2 === 1;
      return { ...FLAT, turn: next, fit: isSide && box && pic ? Math.min(box.clientWidth / pic.offsetHeight, box.clientHeight / pic.offsetWidth) : 1 };
    });
  };
  useEffect(() => {
    const el = stage.current;
    const onWheel = (e: WheelEvent) => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.18 : 1 / 1.18, e.clientX, e.clientY); };
    el?.addEventListener('wheel', onWheel, { passive: false });
    return () => el?.removeEventListener('wheel', onWheel);
  }, [zoom]);

  const down = (e: PointerEvent) => { stage.current?.setPointerCapture(e.pointerId); fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (fingers.current.size === 1) swipe.current = e.clientX; };
  const move = (e: PointerEvent) => {
    const old = fingers.current.get(e.pointerId);
    if (!old) return;
    const other = [...fingers.current].find(([id]) => id !== e.pointerId)?.[1];
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (other) {
      const [was, now] = [Math.hypot(old.x - other.x, old.y - other.y), Math.hypot(e.clientX - other.x, e.clientY - other.y)];
      if (was > 0) zoom(now / was, (e.clientX + other.x) / 2, (e.clientY + other.y) / 2);
      swipe.current = NaN;
    } else setV((o) => (o.z > 1 ? { ...o, x: o.x + e.clientX - old.x, y: o.y + e.clientY - old.y } : o));
  };
  const up = (e: PointerEvent) => {
    if (!fingers.current.delete(e.pointerId)) return;
    const by = e.clientX - swipe.current;
    if (v.z === 1 && !marking && e.type === 'pointerup' && Math.abs(by) > 60 && shots.length > 1) go(by < 0 ? 1 : -1);
  };
  const keys = (e: React.KeyboardEvent) => {
    if (e.key === '+' || e.key === '=') zoom(1.4);
    else if (e.key === '-') zoom(1 / 1.4);
    else if (e.key === 'r') turn();
    else if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
  };
  return createPortal(
    <div ref={ref} className="viewer" role="dialog" aria-modal="true" aria-label={shot.name} tabIndex={-1} onKeyDown={keys}>
      <header className="viewer-bar">
        <p><strong>{shot.name}</strong>{shots.length > 1 ? <span>{t(`${at + 1} of ${shots.length}`, `${n(shots.length)}টির ${n(at + 1)}`)}</span> : null}</p>
        <button type="button" onClick={onClose} aria-label={t('Close', 'বন্ধ')}><X size={22} /></button>
      </header>
      <div ref={stage} className={`viewer-stage${marking ? ' is-marking' : ''}`} onPointerDown={marking ? undefined : down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onDoubleClick={(e) => { if (!marking) { if (v.z > 1) setV((o) => ({ ...o, z: 1, x: 0, y: 0 })); else zoom(2.5, e.clientX, e.clientY); } }}>
        <div className="viewer-pic" style={{ transform: `translate(${v.x}px, ${v.y}px) scale(${v.z * v.fit}) rotate(${v.turn}deg)`, '--undo': 1 / (v.z * v.fit), '--unturn': `${-v.turn}deg` } as React.CSSProperties}>
          <img ref={img} src={shot.url} alt={shot.name} draggable={false} onClick={(e) => { if (marking && onMark) { const el = e.currentTarget; onMark({ x: clamp(e.nativeEvent.offsetX / el.offsetWidth, 0, 1), y: clamp(e.nativeEvent.offsetY / el.offsetHeight, 0, 1) }); setMarking(false); } }} />
          {at === 0 ? marks.map((m, i) => <span key={i} className="viewer-mark" style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%` }}><b>{n(i + 1)}</b></span>) : null}
        </div>
        {shots.length > 1 ? <><button type="button" className="viewer-step is-prev" disabled={!at} onClick={() => go(-1)} aria-label={t('Previous', 'আগেরটি')}><ChevronLeft size={24} /></button><button type="button" className="viewer-step is-next" disabled={at === shots.length - 1} onClick={() => go(1)} aria-label={t('Next', 'পরেরটি')}><ChevronRight size={24} /></button></> : null}
      </div>
      {marks.length && at === 0 ? <ol className="viewer-notes">{marks.map((m, i) => <li key={i}><b>{n(i + 1)}</b> {m.text}</li>)}</ol> : null}
      <footer className="viewer-tools">
        <button type="button" onClick={() => zoom(1 / 1.5)} disabled={v.z === 1} aria-label={t('Smaller', 'ছোট')}><ZoomOut size={21} /></button>
        <output aria-live="polite">{n(Math.round(v.z * 100))}%</output>
        <button type="button" onClick={() => zoom(1.5)} disabled={v.z === MAX} aria-label={t('Bigger', 'বড়')}><ZoomIn size={21} /></button>
        <button type="button" onClick={turn} aria-label={t('Turn', 'ঘোরান')}><RotateCw size={21} /></button>
        {document.fullscreenEnabled ? <button type="button" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : ref.current?.requestFullscreen())} aria-label={t('Whole screen', 'পুরো স্ক্রিন')}><Maximize size={21} /></button> : null}
        {onMark ? <button type="button" className={marking ? 'is-on' : ''} aria-pressed={marking} onClick={() => { setAt(0); setMarking(!marking); }} aria-label={t('Mark a spot', 'জায়গা চিহ্নিত করুন')}><Tag size={21} /></button> : null}
        <a href={shot.save ?? shot.url} download={shot.name} aria-label={t('Save', 'সেভ')}><Download size={21} /></a>
      </footer>
      {marking ? <p className="viewer-hint" role="status">{t('Tap the spot on the picture', 'ছবির জায়গাটিতে চাপ দিন')}</p> : credit ? <p className="viewer-hint">{t('Sample picture for the demo, not this patient.', 'ডেমোর নমুনা ছবি, এই রোগীর নয়।')} {credit}</p> : null}
    </div>,
    document.body
  );
};

export default Viewer;
