import { useEffect, useRef } from 'react';
import { MAP } from '../../data/mapOutline';
import type { Country } from '../../hooks/useCountry';
import { useReducedMotion } from '../../hooks/useMediaQuery';

/** The same map drawn flat, for a device without 3D and until the 3D one has
 *  loaded. The district lines draw themselves, the rest of them as the page is
 *  scrolled. With less movement asked for, the whole map is simply there. */
const CountryMap = ({ country }: { country?: Country }) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const isStill = useReducedMotion();
  useEffect(() => {
    const el = canvas.current;
    if (!el || !country) return undefined;
    const page = el.closest('.welcome-page');
    const tale = el.closest<HTMLElement>('.tale');
    const total = country.outline.reduce((s, ring) => s + ring.length, 0);
    const started = performance.now();
    let frame = 0;
    const draw = () => {
      frame = 0;
      const { width, height } = el.getBoundingClientRect();
      const c = el.getContext('2d');
      if (!c || !width) return;
      const intro = isStill ? 1 : Math.min(1, (performance.now() - started) / 1800);
      const scrolled = page && tale ? Math.min(1, page.scrollTop / Math.max(1, tale.offsetHeight - page.clientHeight)) : 0;
      const shown = isStill ? 1 : (1 - (1 - intro) ** 3) * 0.62 + scrolled * 0.38;
      const dpr = Math.min(devicePixelRatio, 2);
      if (el.width !== Math.round(width * dpr)) el.width = Math.round(width * dpr);
      if (el.height !== Math.round(height * dpr)) el.height = Math.round(height * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, width, height);
      const wide = width >= 900;
      const k = Math.min(height * (wide ? 0.86 : 0.5) / 6.1, (width * (wide ? 0.42 : 0.9)) / 4.3);
      const [cx, cy] = [width * (wide ? 0.72 : 0.5), height * (wide ? 0.52 : 0.72)];
      const x = (lng: number) => cx + (lng - MAP.lng) * MAP.squeeze * k;
      const y = (lat: number) => cy - (lat - MAP.lat) * k;
      let left = shown * total;
      const lines = new Path2D();
      for (const ring of country.outline) {
        const end = Math.min(ring.length, left);
        for (let i = 0; i < end; i += 2) lines[i ? 'lineTo' : 'moveTo'](x(88 + ring[i] / 1000), y(20 + ring[i + 1] / 1000));
        left -= ring.length;
        if (left <= 0) break;
      }
      // A wide faint line under a thin one reads as glow and costs little.
      for (const [line, tint] of [[4, 'rgba(79, 224, 196, 0.12)'], [0.9, `rgba(79, 224, 196, ${0.35 + scrolled * 0.35})`]] as const) { c.lineWidth = line; c.strokeStyle = tint; c.stroke(lines); }
      country.places.forEach((p, i) => {
        if (i / country.places.length > intro) return;
        const big = p.kind === 'college' || p.kind === 'special';
        c.fillStyle = big ? '#ff8a3d' : p.isPublic ? '#4fe0c4' : '#cfeee7';
        c.beginPath();
        c.arc(x(p.lng), y(p.lat), big ? 2.4 : 1.4, 0, 7);
        c.fill();
      });
      if (intro < 1) ask();
    };
    const ask = () => { frame ||= requestAnimationFrame(draw); };
    ask();
    const watch = new ResizeObserver(ask);
    watch.observe(el);
    if (!isStill) page?.addEventListener('scroll', ask, { passive: true });
    return () => { cancelAnimationFrame(frame); watch.disconnect(); page?.removeEventListener('scroll', ask); };
  }, [country, isStill]);
  return <canvas ref={canvas} className="country-flat" aria-hidden="true" />;
};

export default CountryMap;
