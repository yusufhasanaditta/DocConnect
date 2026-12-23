import { useCallback, useEffect, useRef, useState } from 'react';

/** Scroll-spy for one long page with a sticky jump rail. Sections are the
 *  elements marked data-section inside the returned scroll container. */
export const useJumpRail = (first: string) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(first);

  const jump = useCallback((id: string) => {
    const root = scrollRef.current;
    const target = root?.querySelector<HTMLElement>(`[data-section="${id}"]`);
    if (!root || !target) return;
    // Offset by the sticky rail so the heading is not hidden under it.
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.scrollTo({ top: target.offsetTop - 56, behavior: calm ? 'auto' : 'smooth' });
  }, []);

  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return undefined;
    // Entries list only what just changed, so remember everything in view.
    const inView = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) inView[e.isIntersecting ? 'add' : 'delete'](e.target);
        const top = [...root.querySelectorAll<HTMLElement>('[data-section]')].find((s) => inView.has(s));
        if (top?.dataset.section) setActive(top.dataset.section);
      },
      { root, rootMargin: '-58px 0px -62% 0px', threshold: 0 }
    );
    root.querySelectorAll('[data-section]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return { scrollRef, active, jump };
};
