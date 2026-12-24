import { useEffect, useRef } from 'react';
import { MAP } from '../../data/mapOutline';
import type { Country } from '../../hooks/useCountry';

/** The same map drawn flat, for a device without 3D or somebody who asked for
 *  less movement, and until the 3D one has loaded. */
const CountryMap = ({ country }: { country?: Country }) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    if (!el || !country) return undefined;
    const draw = () => {
      const { width, height } = el.getBoundingClientRect();
      const c = el.getContext('2d');
      if (!c || !width) return;
      const dpr = Math.min(devicePixelRatio, 2);
      [el.width, el.height] = [width * dpr, height * dpr];
      c.scale(dpr, dpr);
      const wide = width >= 900;
      const k = Math.min(height * (wide ? 0.86 : 0.5) / 6.1, (width * (wide ? 0.42 : 0.9)) / 4.3);
      const [cx, cy] = [width * (wide ? 0.72 : 0.5), height * (wide ? 0.52 : 0.72)];
      const x = (lng: number) => cx + (lng - MAP.lng) * MAP.squeeze * k;
      const y = (lat: number) => cy - (lat - MAP.lat) * k;
      c.strokeStyle = '#256a5f';
      c.lineWidth = 0.8;
      c.beginPath();
      for (const ring of country.outline) for (let i = 0; i < ring.length; i += 2) c[i ? 'lineTo' : 'moveTo'](x(88 + ring[i] / 1000), y(20 + ring[i + 1] / 1000));
      c.stroke();
      for (const p of country.places) {
        const big = p.kind === 'college' || p.kind === 'special';
        c.fillStyle = big ? '#ff8a3d' : p.isPublic ? '#4fe0c4' : '#cfeee7';
        c.beginPath();
        c.arc(x(p.lng), y(p.lat), big ? 2.4 : 1.4, 0, 7);
        c.fill();
      }
    };
    draw();
    const watch = new ResizeObserver(draw);
    watch.observe(el);
    return () => watch.disconnect();
  }, [country]);
  return <canvas ref={canvas} className="country-flat" aria-hidden="true" />;
};

export default CountryMap;
