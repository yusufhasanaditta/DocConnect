import { useEffect, useRef, useState } from 'react';

/** The drawn width of an element, so a chart's text never shrinks with it. */
export const useWidth = <T extends HTMLElement>(first = 320) => {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(first);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const watch = new ResizeObserver(([entry]) => setWidth(Math.max(200, Math.round(entry.contentRect.width))));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return [ref, width] as const;
};
