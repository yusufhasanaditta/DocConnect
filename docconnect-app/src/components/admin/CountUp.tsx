import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useMediaQuery';

const MS = 900;

/** A number that runs from its last value to the new one. Screen readers get
 *  the final value only. */
const CountUp = ({ value, format }: { value: number; format: (n: number) => string }) => {
  const calm = useReducedMotion();
  const [shown, setShown] = useState(calm ? value : 0);
  const from = useRef(shown);
  useEffect(() => {
    if (calm) return undefined;
    const start = performance.now();
    const base = from.current;
    let frame = requestAnimationFrame(function step(at) {
      const k = Math.min(1, Math.max(0, (at - start) / MS));
      from.current = Math.round(base + (value - base) * (1 - (1 - k) ** 4));
      setShown(from.current);
      if (k < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value, calm]);
  return <><span aria-hidden="true">{format(calm ? value : shown)}</span><span className="sr-only">{format(value)}</span></>;
};

export default CountUp;
