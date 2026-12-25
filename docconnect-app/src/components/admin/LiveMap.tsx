import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useReducedMotion } from '../../hooks/useMediaQuery';
import { useLang } from '../../hooks/usePrefs';
import { loadPlaces } from '../../lib/places';

export interface MapPoint { id: string; kind: 'hospital' | 'doctor' | 'ambulance'; lat: number; lng: number; title: string; lines: string[]; /** Something is happening here now. */ isLive?: boolean; mark?: string; to?: string; toLabel?: string }

const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const CREDIT = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
const COUNTRY: L.LatLngBoundsLiteral = [[20.6, 88.0], [26.65, 92.7]];
const LETTER = { hospital: 'H', doctor: 'D', ambulance: 'A' };

const iconFor = (x: MapPoint) => {
  const el = document.createElement('span');
  el.className = `mp mp--${x.kind}${x.isLive ? ' is-live' : ''}`;
  el.textContent = x.mark ?? LETTER[x.kind];
  return L.divIcon({ html: el, className: 'mp-box', iconSize: [32, 32], iconAnchor: [16, 16] });
};
/** Built from nodes and not from a string, so a name can never become markup. */
const cardFor = (x: MapPoint) => {
  const el = document.createElement('div');
  el.className = 'mp-card';
  const title = document.createElement('b');
  title.textContent = x.title;
  el.append(title);
  for (const line of x.lines) { const p = document.createElement('span'); p.textContent = line; el.append(p); }
  if (x.to) { const a = document.createElement('a'); a.href = x.to; a.dataset.to = x.to; a.textContent = x.toLabel ?? x.to; el.append(a); }
  return el;
};

/** Partner hospitals, doctors at work and moving ambulances, over the real
 *  hospitals of the whole country. The pages list the same things beside it. */
const LiveMap = ({ points, onOpen, height = 420, withCountry = true }: { points: MapPoint[]; onOpen?: (to: string) => void; height?: number; withCountry?: boolean }) => {
  const { t, n } = useLang();
  const calm = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map>(undefined);
  const drawn = useRef(new Map<string, { marker: L.Marker; look: string }>());
  const dots = useRef<L.LayerGroup>(undefined);
  const start = useRef({ calm, points });
  const open = useRef(onOpen);
  const [real, setReal] = useState(0);
  const [showReal, setShowReal] = useState(withCountry);
  useEffect(() => { open.current = onOpen; }, [onOpen]);

  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const still = start.current.calm;
    const m = L.map(el, { zoomControl: false, minZoom: 6, scrollWheelZoom: false, zoomAnimation: !still, fadeAnimation: !still, markerZoomAnimation: !still });
    L.tileLayer(TILES, { attribution: CREDIT, maxZoom: 18 }).addTo(m);
    L.control.zoom({ position: 'topright' }).addTo(m);
    const first = start.current.points;
    if (first.length) m.fitBounds(L.latLngBounds(first.map((x) => [x.lat, x.lng])), { padding: [36, 36], maxZoom: 14, animate: false });
    else m.fitBounds(COUNTRY, { animate: false });
    map.current = m;
    const kept = drawn.current;
    const watch = new ResizeObserver(() => m.invalidateSize());
    watch.observe(el);
    const click = (e: MouseEvent) => {
      const to = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[data-to]')?.dataset.to;
      if (to && open.current) { e.preventDefault(); open.current(to); }
    };
    el.addEventListener('click', click);
    return () => { watch.disconnect(); el.removeEventListener('click', click); kept.clear(); m.remove(); map.current = undefined; };
  }, []);

  // Only what changed is drawn again, so an open card stays open.
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const now = new Set(points.map((x) => x.id));
    for (const [id, { marker }] of drawn.current) if (!now.has(id)) { marker.remove(); drawn.current.delete(id); }
    for (const x of points) {
      const look = `${x.kind}|${x.isLive}|${x.mark}|${x.title}`;
      const old = drawn.current.get(x.id);
      if (old) {
        old.marker.setLatLng([x.lat, x.lng]).setPopupContent(cardFor(x));
        if (old.look !== look) { old.marker.setIcon(iconFor(x)); old.look = look; }
        continue;
      }
      const marker = L.marker([x.lat, x.lng], { icon: iconFor(x), title: x.title, alt: x.title, riseOnHover: true, zIndexOffset: { ambulance: 900, hospital: 400, doctor: 0 }[x.kind] }).bindPopup(cardFor(x), { offset: [0, -8] }).addTo(m);
      drawn.current.set(x.id, { marker, look });
    }
  }, [points]);

  useEffect(() => {
    if (!showReal) { dots.current?.remove(); return undefined; }
    let live = true;
    loadPlaces('hospitals').then((places) => {
      if (!live || !map.current) return;
      const renderer = L.canvas({ padding: 0.4 });
      dots.current = L.layerGroup(places.map((x) => {
        const card = document.createElement('div');
        card.className = 'mp-card';
        const [name, where] = [document.createElement('b'), document.createElement('span')];
        name.textContent = x.name || x.nameBn;
        where.textContent = [x.upazila, x.district].filter(Boolean).join(', ');
        card.append(name, where);
        return L.circleMarker([x.lat, x.lng], { renderer, radius: 3, weight: 0, fillColor: '#7fb7ad', fillOpacity: 0.65 }).bindPopup(card);
      })).addTo(map.current);
      setReal(places.length);
    }, () => undefined);
    return () => { live = false; dots.current?.remove(); };
  }, [showReal]);

  const fit = (all: boolean) => {
    const m = map.current;
    if (!m) return;
    m.fitBounds(all || !points.length ? COUNTRY : L.latLngBounds(points.map((x) => [x.lat, x.lng])), { padding: [36, 36], maxZoom: 14, animate: !calm });
  };
  return (
    <div className="ad-map">
      <div className="ad-map-bar">
        <button type="button" className="ad-btn" onClick={() => fit(true)}>{t('All of Bangladesh', 'সারা বাংলাদেশ')}</button>
        <button type="button" className="ad-btn" onClick={() => fit(false)}>{t('What is live', 'যা চলছে')}</button>
        {withCountry ? <label><input type="checkbox" checked={showReal} onChange={(e) => setShowReal(e.target.checked)} />{t('Real hospitals', 'আসল হাসপাতাল')}{real && showReal ? ` (${n(real.toLocaleString('en-IN'))})` : ''}</label> : null}
      </div>
      <div ref={box} className="ad-map-box" style={{ height }} role="region" aria-label={t('Live map. Everything on it is also in the lists on this page.', 'লাইভ ম্যাপ। এর সবকিছু এই পাতার তালিকাতেও আছে।')} />
      <ul className="ad-map-key">
        <li><i className="mp mp--hospital">H</i>{t('Hospital on DocConnect', 'ডককানেক্টের হাসপাতাল')}</li>
        <li><i className="mp mp--doctor">D</i>{t('Doctor', 'ডাক্তার')}</li>
        <li><i className="mp mp--ambulance">A</i>{t('Ambulance, estimated position', 'অ্যাম্বুলেন্স, আনুমানিক অবস্থান')}</li>
      </ul>
    </div>
  );
};

export default LiveMap;
