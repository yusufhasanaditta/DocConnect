import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useReducedMotion } from '../../hooks/useMediaQuery';
import { useLang } from '../../hooks/usePrefs';
import type { Spot } from '../../lib/geo';

const dot = (kind: 'start' | 'end' | 'car') => {
  const el = document.createElement('span');
  el.className = `ride-pin ride-pin--${kind}`;
  if (kind === 'car') el.innerHTML = '<svg viewBox="0 0 24 24" width="22" aria-hidden="true"><path fill="currentColor" d="M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5z"/></svg>';
  return L.divIcon({ html: el, className: 'pin-box', iconSize: [40, 40], iconAnchor: [20, 20] });
};

/** A ride on a map: where it starts, where it ends, and the car between. The
 *  line is straight, since no routing service is connected. */
const TripMap = ({ from, to, car, others = [] }: { from: Spot; to?: Spot; car?: Spot; others?: Spot[] }) => {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map>(undefined);
  const layer = useRef<L.LayerGroup>(undefined);
  const carMark = useRef<L.Marker>(undefined);
  const { t } = useLang();
  const calm = useReducedMotion();
  const start = useRef({ from, calm });

  useEffect(() => {
    if (!box.current) return undefined;
    const { from: at, calm: still } = start.current;
    const m = L.map(box.current, { zoomControl: false, center: [at.lat, at.lng], zoom: 14, minZoom: 6, zoomAnimation: !still, fadeAnimation: !still });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>', maxZoom: 18 }).addTo(m);
    map.current = m;
    layer.current = L.layerGroup().addTo(m);
    const watch = new ResizeObserver(() => m.invalidateSize());
    watch.observe(box.current);
    return () => { watch.disconnect(); carMark.current = undefined; m.remove(); };
  }, []);

  const [aLat, aLng, bLat, bLng] = [from.lat, from.lng, to?.lat, to?.lng];
  useEffect(() => {
    const [m, l] = [map.current, layer.current];
    if (!m || !l) return;
    l.clearLayers();
    L.marker([aLat, aLng], { icon: dot('start'), interactive: false, alt: '' }).addTo(l);
    if (bLat === undefined || bLng === undefined) { m.setView([aLat, aLng], 14, { animate: false }); return; }
    L.marker([bLat, bLng], { icon: dot('end'), interactive: false, alt: '' }).addTo(l);
    const line = L.polyline([[aLat, aLng], [bLat, bLng]], { className: 'map-route', weight: 5 }).addTo(l);
    m.fitBounds(line.getBounds(), { padding: [54, 54], maxZoom: 15, animate: false });
  }, [aLat, aLng, bLat, bLng]);

  const [cLat, cLng] = [car?.lat, car?.lng];
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    if (cLat === undefined || cLng === undefined) { carMark.current?.remove(); carMark.current = undefined; return; }
    if (carMark.current) carMark.current.setLatLng([cLat, cLng]);
    else carMark.current = L.marker([cLat, cLng], { icon: dot('car'), zIndexOffset: 900, interactive: false, alt: '' }).addTo(m);
  }, [cLat, cLng]);

  const near = others.map((x) => `${x.lat},${x.lng}`).join('|');
  useEffect(() => {
    const m = map.current;
    if (!m || !near) return undefined;
    const marks = near.split('|').map((x) => { const [la, ln] = x.split(',').map(Number); return L.marker([la, ln], { icon: dot('car'), interactive: false, opacity: 0.85, alt: '' }).addTo(m); });
    return () => marks.forEach((x) => x.remove());
  }, [near]);

  return <div ref={box} className="care-map" role="region" aria-label={t('Map of the trip', 'যাত্রার মানচিত্র')} />;
};

export default TripMap;
