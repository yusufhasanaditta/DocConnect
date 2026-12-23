import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useReducedMotion } from '../../hooks/useMediaQuery';
import { useLang } from '../../hooks/usePrefs';
import type { Spot } from '../../lib/geo';
import type { Place } from '../../lib/places';

const COLORS: Partial<Record<Place['kind'], string>> = { college: '#0a7a6b', district: '#0a7a6b', special: '#1a56a4', general: '#2f6fbd', upazila: '#0a7a6b', pharmacy: '#b3400a' };
const DOTS = 400;

/** Many places as light dots on one canvas. The list beside it holds the same
 *  places, so the map is never the only way to reach one. */
const PlacesMap = ({ places, here, active, onPick }: { places: Place[]; here: Spot; active?: string; onPick: (x: Place) => void }) => {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map>(undefined);
  const layer = useRef<L.LayerGroup>(undefined);
  const pick = useRef(onPick);
  const { t } = useLang();
  const calm = useReducedMotion();
  const start = useRef({ here, calm });
  useEffect(() => { pick.current = onPick; }, [onPick]);

  useEffect(() => {
    if (!box.current) return undefined;
    const { here: at, calm: still } = start.current;
    const m = L.map(box.current, { zoomControl: false, preferCanvas: true, center: [at.lat, at.lng], zoom: 13, minZoom: 6, zoomAnimation: !still, fadeAnimation: !still });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors', maxZoom: 18 }).addTo(m);
    L.control.zoom({ position: 'topright' }).addTo(m);
    map.current = m;
    layer.current = L.layerGroup().addTo(m);
    const watch = new ResizeObserver(() => m.invalidateSize());
    watch.observe(box.current);
    return () => { watch.disconnect(); m.remove(); };
  }, []);

  useEffect(() => {
    const [m, dots] = [map.current, layer.current];
    if (!m || !dots) return;
    dots.clearLayers();
    L.circleMarker([here.lat, here.lng], { radius: 8, weight: 3, color: '#fff', fillColor: '#1a66d6', fillOpacity: 1, interactive: false }).addTo(dots);
    for (const x of places.slice(0, DOTS)) {
      const on = x.id === active;
      L.circleMarker([x.lat, x.lng], { radius: on ? 12 : 8, weight: 2, color: '#fff', fillColor: on ? '#c62828' : COLORS[x.kind] ?? '#4f6470', fillOpacity: 0.95 })
        .bindTooltip(x.name, { direction: 'top', offset: [0, -6] }).on('click', () => pick.current(x)).addTo(dots);
    }
  }, [places, here, active]);

  // Show the closest few in view, not the whole country at once.
  const key = places.slice(0, 12).map((x) => x.id).join();
  useEffect(() => {
    const near = places.slice(0, 12);
    if (near.length) map.current?.fitBounds(L.latLngBounds(near.map((x) => [x.lat, x.lng] as [number, number])), { padding: [40, 40], maxZoom: 15, animate: false });
  // eslint-disable-next-line react-hooks/exhaustive-deps -- moves only when the nearest places change
  }, [key]);

  return <div ref={box} className="care-map" role="region" aria-label={t('Map of these places', 'এই জায়গাগুলোর মানচিত্র')} />;
};

export default PlacesMap;
