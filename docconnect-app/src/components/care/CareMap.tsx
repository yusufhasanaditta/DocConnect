import { useEffect, useMemo, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useNavigate } from 'react-router-dom';
import type { CareDoctor, CareHospital } from '../../data/careData';
import { AVATARS } from '../../data/doctorData';
import { useCare } from '../../context/careContext';
import { useHere } from '../../hooks/useHere';
import { useReducedMotion } from '../../hooks/useMediaQuery';
import { useLang } from '../../hooks/usePrefs';
import { DOCTOR_STATUS, EMERGENCY_STATUS } from '../../lib/careStatus';

interface CareMapProps {
  doctors?: CareDoctor[];
  hospitals?: CareHospital[];
  /** Raised above the rest, for the card being pointed at. */
  active?: string | null;
  /** Draws a line from the person to this place. */
  routeTo?: string;
  /** Where the line starts, when that is not where the person is now. */
  from?: { lat: number; lng: number };
  /** An ambulance on its way. */
  car?: { lat: number; lng: number };
  zoom?: number;
}

const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const CREDIT = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

const pin = (className: string, content: Node | string) => {
  const el = document.createElement('span');
  el.className = `pin ${className}`;
  el.append(content);
  return L.divIcon({ html: el, className: 'pin-box', iconSize: [44, 44], iconAnchor: [22, 22] });
};
/** A cross, as on the side of the vehicle. */
const ambulance = () => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '24');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5z');
  path.setAttribute('fill', 'currentColor');
  svg.append(path);
  return svg;
};
const doctorFace = (d: CareDoctor): Node | string => {
  const src = d.avatar && AVATARS[d.avatar as keyof typeof AVATARS];
  const initials = d.name[0].replace('Dr. ', '').split(' ').slice(0, 2).map((w) => w[0]).join('');
  if (!src) return initials;
  const img = new Image(34, 34);
  img.alt = '';
  img.onerror = () => img.replaceWith(initials);
  img.src = src;
  return img;
};

/** Doctors and hospitals on a street map. Everything on it is also in a list
 *  beside it, so nothing depends on being able to use the map. */
const CareMap = ({ doctors = [], hospitals = [], active, routeTo, from, car, zoom = 14 }: CareMapProps) => {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map>(undefined);
  const pins = useRef(new Map<string, { marker: L.Marker; look: string }>());
  const route = useRef<L.Polyline>(undefined);
  const navigate = useNavigate();
  const { view } = useCare();
  const { t, p, n } = useLang();
  const exact = useHere();
  const [lat, lng] = [from?.lat ?? exact.lat, from?.lng ?? exact.lng];
  const here = useMemo(() => ({ lat, lng }), [lat, lng]);
  const calm = useReducedMotion();
  const start = useRef({ here, zoom, calm });

  useEffect(() => {
    if (!box.current) return undefined;
    const { here: from, zoom: level, calm: still } = start.current;
    const m = L.map(box.current, { zoomControl: false, center: [from.lat, from.lng], zoom: level, minZoom: 10, zoomAnimation: !still, fadeAnimation: !still, markerZoomAnimation: !still });
    L.tileLayer(TILES, { attribution: CREDIT, maxZoom: 18 }).addTo(m);
    L.control.zoom({ position: 'topright' }).addTo(m);
    map.current = m;
    const drawn = pins.current;
    const watch = new ResizeObserver(() => m.invalidateSize());
    watch.observe(box.current);
    return () => { watch.disconnect(); drawn.clear(); m.remove(); };
  }, []);

  useEffect(() => { map.current?.setView([here.lat, here.lng], undefined, { animate: !calm }); }, [here.lat, here.lng, calm]);

  const [carLat, carLng] = [car?.lat, car?.lng];
  // Only a pin whose look changed is redrawn, so live updates do not flicker.
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const kept = new Set<string>();
    const place = (id: string, at: { lat: number; lng: number }, className: string, content: () => Node | string, mark: string, title: string, to?: string) => {
      kept.add(id);
      const look = `${className}|${mark}|${title}|${at.lat}|${at.lng}`;
      const old = pins.current.get(id);
      if (old?.look === look) return;
      old?.marker.remove();
      const marker = L.marker([at.lat, at.lng], {
        icon: pin(className, content()), title, alt: title, riseOnHover: true, interactive: Boolean(to), keyboard: Boolean(to),
        zIndexOffset: className.includes('is-active') ? 1000 : 0,
      }).addTo(m);
      if (to) marker.on('click', () => navigate(to));
      pins.current.set(id, { marker, look });
    };

    place('me', here, 'pin--me', () => '', '', t('You', 'আপনি'));
    if (carLat !== undefined && carLng !== undefined) place('car', { lat: carLat, lng: carLng }, 'pin--car is-active', () => ambulance(), '', t('Ambulance, estimated position', 'অ্যাম্বুলেন্স, আনুমানিক অবস্থান'));
    for (const h of hospitals) {
      const beds = view.beds[h.id];
      const free = n(beds.icuFree);
      place(h.id, h, `pin--hospital pin--${EMERGENCY_STATUS[beds.emergency].tone}${active === h.id || routeTo === h.id ? ' is-active' : ''}`, () => free, free,
        `${p(h.name)}, ${t(`${beds.icuFree} ICU beds free`, `আইসিইউ খালি ${free}`)}`, `/care/hospital/${h.id}`);
    }
    for (const d of doctors) {
      const status = DOCTOR_STATUS[view.presence[d.id].status];
      place(d.id, d, `pin--${status.tone}${active === d.id || routeTo === d.id ? ' is-active' : ''}`, () => doctorFace(d), '', `${p(d.name)}, ${p(status.label)}`, `/care/doctor/${d.id}`);
    }
    for (const [id, { marker }] of pins.current) {
      if (!kept.has(id)) { marker.remove(); pins.current.delete(id); }
    }
  }, [doctors, hospitals, active, routeTo, view.presence, view.beds, here, carLat, carLng, navigate, t, p, n]);

  const target = [...hospitals, ...doctors].find((x) => x.id === routeTo);
  const [toLat, toLng] = [target?.lat, target?.lng];
  useEffect(() => {
    const m = map.current;
    if (!m || toLat === undefined || toLng === undefined) return undefined;
    route.current = L.polyline([[here.lat, here.lng], [toLat, toLng]], { className: 'map-route', weight: 5 }).addTo(m);
    m.fitBounds(route.current.getBounds(), { padding: [56, 56], maxZoom: 15, animate: false });
    return () => { route.current?.remove(); };
  }, [here.lat, here.lng, toLat, toLng]);

  return <div ref={box} className="care-map" role="region" aria-label={t('Map', 'মানচিত্র')} />;
};

export default CareMap;
