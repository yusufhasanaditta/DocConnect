import { useRef, type PointerEvent, type RefObject } from 'react';

/** Pull a bottom sheet down by its head to close it. It follows the finger, and
 *  a quick flick is enough. On a wide screen the sheet is a dialog and stays. */
export const useSheetDrag = (sheetRef: RefObject<HTMLElement | null>, onClose: () => void) => {
  const from = useRef<{ y: number; at: number; id: number }>(undefined);
  const move = (y: number) => { if (sheetRef.current) { sheetRef.current.style.transition = 'none'; sheetRef.current.style.transform = y ? `translateY(${y}px)` : ''; } };
  const pulled = (e: PointerEvent) => { const d = e.clientY - (from.current?.y ?? e.clientY); return d > 0 ? d : d / 6; };
  return {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (from.current || window.innerWidth >= 768 || (e.target as HTMLElement).closest('button')) return;
      from.current = { y: e.clientY, at: e.timeStamp, id: e.pointerId };
      e.currentTarget.setPointerCapture(e.pointerId);
      if (sheetRef.current) sheetRef.current.style.animation = 'none';
    },
    onPointerMove: (e: PointerEvent) => { if (from.current?.id === e.pointerId) move(pulled(e)); },
    onPointerUp: (e: PointerEvent) => {
      if (from.current?.id !== e.pointerId || !sheetRef.current) return;
      const d = pulled(e);
      const speed = d / Math.max(1, e.timeStamp - from.current.at);
      from.current = undefined;
      const leaves = d > 120 || (d > 24 && speed > 0.5);
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      sheetRef.current.style.transition = calm ? 'none' : `transform ${leaves ? 0.2 : 0.45}s ${leaves ? 'ease-out' : 'var(--water)'}`;
      sheetRef.current.style.transform = leaves ? 'translateY(100%)' : 'none';
      if (leaves) setTimeout(onClose, calm ? 0 : 180);
    },
    onPointerCancel: () => { from.current = undefined; move(0); },
  };
};
