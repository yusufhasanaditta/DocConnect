import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useReducedMotion } from '../../hooks/useMediaQuery';
import { useLang } from '../../hooks/usePrefs';
import type { Spot } from '../../lib/geo';
import type { Place } from '../../lib/places';

const COLORS: Partial<Record<Place['kind'], string>> = { college: '#0a7a6b', district: '#0a7a6b', special: '#1a56a4', general: '#2f6fbd', upazila: '#0a7a6b', pharmacy: '#b3400a' };
/** Two dots closer than this on the screen become one with a number. */
const CELL = 58;
const APART_ZOOM = 16;

type Group = { list: Place[]; lat: number; lng: number };
/** Puts what is in view into squares of the screen. */
const grouped = (m: L.Map, places: Place[]): Group[] => {
  const view = m.getBounds().pad(0.2);
  const seen = places.filter((x) => view.contains([x.lat, x.lng]));
  // By hand, because phones from before 2024 have no Map.groupBy.
  const cells = new Map<string, Place[]>();
  for (const x of seen) {
    const at = m.project([x.lat, x.lng]);
    const key = m.getZoom() >= APART_ZOOM ? x.id : `${Math.floor(at.x / CELL)}:${Math.floor(at.y / CELL)}`;
    const cell = cells.get(key);
    if (cell) cell.push(x); else cells.set(key, [x]);
  }
  return [...cells.values()].map((list) => ({ list, lat: list.reduce((t, x) => t + x.lat, 0) / list.length, lng: list.reduce((t, x) => t + x.lng, 0) / list.length }));
};


/** Many places as light dots on one canvas, joined where they would touch. The list beside it holds the same
 *  places, so the map is never the only way to reach one. */
const PlacesMap = ({ places, here, active, onPick }: { places: Place[]; here: Spot; active?: string; onPick: (x: Place) => void }) => {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map>(undefined);
  const layer = useRef<L.LayerGroup>(undefined);
  const pick = useRef(onPick);
  const { t, n } = useLang();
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
    if (!m || !dots) return undefined;
    const draw = () => {
      dots.clearLayers();
      L.circleMarker([here.lat, here.lng], { radius: 8, weight: 3, color: '#fff', fillColor: '#1a66d6', fillOpacity: 1, interactive: false }).addTo(dots);
      for (const { list, lat, lng } of grouped(m, places)) {
        const isOpen = list.some((x) => x.id === active);
        if (list.length > 1) {
          const name = t(`${list.length} places here. Zoom in`, `এখানে ${n(list.length)}টি জায়গা। কাছে যান`);
          const size = list.length > 99 ? 46 : list.length > 9 ? 40 : 34;
          L.marker([lat, lng], { icon: L.divIcon({ className: `map-group${isOpen ? ' is-on' : ''}`, html: `<span>${n(list.length)}</span>`, iconSize: [size, size] }), alt: name, title: name })
            .on('click', () => m.fitBounds(L.latLngBounds(list.map((x) => [x.lat, x.lng] as [number, number])), { padding: [48, 48], maxZoom: APART_ZOOM })).addTo(dots);
          continue;
        }
        const [x] = list;
        L.circleMarker([x.lat, x.lng], { radius: isOpen ? 12 : 8, weight: 2, color: '#fff', fillColor: isOpen ? '#c62828' : COLORS[x.kind] ?? '#4f6470', fillOpacity: 0.95 })
          .bindTooltip(document.createTextNode(x.name) as unknown as HTMLElement, { direction: 'top', offset: [0, -6] }).on('click', () => pick.current(x)).addTo(dots);
      }
    };
    draw();
    m.on('moveend', draw);
    return () => { m.off('moveend', draw); };
  }, [places, here, active, t, n]);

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
