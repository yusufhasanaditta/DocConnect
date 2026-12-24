import { useEffect, useRef, type ReactNode, type TouchEvent } from 'react';
import './SwipePanel.css';

interface SwipePanelProps { index: number; count: number; onMove: (index: number) => void; children: ReactNode }

const EDGE = 24; // The phone's own back swipe starts here.
const START = 10;
const FAR = 0.28;
const FLICK = 0.35; // Pixels a millisecond.
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Something under the finger that scrolls sideways by itself keeps its swipe. */
const scrollsSideways = (from: Element, end: Element) => {
  for (let el: Element | null = from; el && el !== end; el = el.parentElement) if (el.scrollWidth > el.clientWidth + 4 && getComputedStyle(el).overflowX !== 'visible' && getComputedStyle(el).overflowX !== 'hidden') return true;
  return false;
};

/** A page that follows the finger to the next tab and settles like water.
 *  The tab buttons above it still do the same job, so nobody has to swipe. */
const SwipePanel = ({ index, count, onMove, children }: SwipePanelProps) => {
  const panel = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; at: number; dx: number; on: boolean }>(undefined);
  const last = useRef(index);

  useEffect(() => {
    const side = Math.sign(index - last.current);
    last.current = index;
    const el = panel.current;
    if (!el || !side) return;
    el.style.transform = '';
    if (!calm()) el.animate([{ transform: `translateX(${side * 38}%)`, opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 460, easing: 'linear(0, 0.2 7%, 0.64 19%, 0.93 30%, 1.03 41%, 1.02 52%, 1)' });
  }, [index]);

  const start = (e: TouchEvent) => {
    const { clientX: x, clientY: y } = e.touches[0];
    drag.current = undefined;
    if (e.touches.length > 1 || x < EDGE || x > window.innerWidth - EDGE || !panel.current || !(e.target instanceof Element)) return;
    if (e.target.closest('input, textarea, select') || scrollsSideways(e.target, panel.current)) return;
    drag.current = { x, y, at: e.timeStamp, dx: 0, on: false };
  };
  const move = (e: TouchEvent) => {
    const d = drag.current;
    if (!d || !panel.current) return;
    const dx = e.touches[0].clientX - d.x;
    if (!d.on) {
      if (Math.abs(e.touches[0].clientY - d.y) > START) { drag.current = undefined; return; }
      if (Math.abs(dx) < START) return;
      d.on = true;
    }
    d.dx = dx;
    const end = (dx > 0 && index === 0) || (dx < 0 && index === count - 1);
    if (!calm()) panel.current.style.transform = `translateX(${end ? dx * 0.22 : dx * 0.85}px)`;
  };
  const stop = (e: TouchEvent) => {
    const d = drag.current;
    const el = panel.current;
    drag.current = undefined;
    if (!d?.on || !el) return;
    const next = index - Math.sign(d.dx);
    const goes = Math.abs(d.dx) > el.clientWidth * FAR || Math.abs(d.dx) / Math.max(1, e.timeStamp - d.at) > FLICK;
    if (goes && next >= 0 && next < count) { onMove(next); return; }
    const from = el.style.transform;
    el.style.transform = '';
    if (from && !calm()) el.animate([{ transform: from }, { transform: 'none' }], { duration: 420, easing: 'linear(0, 0.2 7%, 0.64 19%, 0.95 30%, 1.05 41%, 1.02 52%, 1)' });
  };
  return <div className="swipe-frame"><div ref={panel} className="swipe-panel" onTouchStart={start} onTouchMove={move} onTouchEnd={stop} onTouchCancel={stop}>{children}</div></div>;
};

export default SwipePanel;
