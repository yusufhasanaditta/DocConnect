import { useEffect, useRef, useState } from 'react';

/** Whether enough of an element is on screen to be worth moving. */
export const useInView = <T extends Element>(threshold = 0.4) => {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);
  return [ref, inView] as const;
};
