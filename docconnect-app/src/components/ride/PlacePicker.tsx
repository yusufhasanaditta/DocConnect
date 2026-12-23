import { useMemo, useState } from 'react';
import { MapPin, Search } from 'lucide-react';
import { useCare } from '../../context/careContext';
import { usePlaces } from '../../hooks/usePlaces';
import { useLang } from '../../hooks/usePrefs';
import { kmLabel, roadKm, type Spot } from '../../lib/geo';
import { matchesPlace, takesEmergency } from '../../lib/places';
import Sheet from '../doctor/Sheet';

export interface Goal extends Spot { name: string }

/** Where to: hospitals on DocConnect first, then every hospital on the map. */
const PlacePicker = ({ from, onPick, onClose }: { from: Spot; onPick: (goal: Goal) => void; onClose: () => void }) => {
  const { t, n } = useLang();
  const { view } = useCare();
  const { list, failed } = usePlaces('hospitals');
  const [query, setQuery] = useState('');
  const { lat, lng } = from;
  const partners = view.orgs.filter((o) => o.kind === 'hospital' && o.state === 'active' && o.name.toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => roadKm(from, a) - roadKm(from, b)).slice(0, query ? 5 : 3);
  const found = useMemo(() => (list ?? []).filter((x) => (query ? matchesPlace(x, query) : takesEmergency(x))).map((x) => ({ x, km: roadKm({ lat, lng }, x) })).sort((a, b) => a.km - b.km).slice(0, 25), [list, query, lat, lng]);
  const row = (key: string, goal: Goal, note: string) => (
    <li key={key}><button type="button" onClick={() => onPick(goal)}><MapPin size={20} aria-hidden="true" /><span><strong>{goal.name}</strong><small>{n(kmLabel(roadKm(from, goal)))} {t('km', 'কিমি')}{note ? `, ${note}` : ''}</small></span></button></li>
  );
  return (
    <Sheet title={t('Where to?', 'কোথায় যাবেন?')} onClose={onClose}>
      <div className="care-searchbar goal-search"><Search size={20} aria-hidden="true" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Hospital or area', 'হাসপাতাল বা এলাকা')} aria-label={t('Search hospitals', 'হাসপাতাল খুঁজুন')} /></div>
      {partners.length ? <><h3 className="c-sub goal-h">{t('On DocConnect, sample hospitals', 'ডককানেক্টে, নমুনা হাসপাতাল')}</h3><ul className="goal-list">{partners.map((o) => row(o.id, { name: o.name, lat: o.lat, lng: o.lng }, ''))}</ul></> : null}
      <h3 className="c-sub goal-h">{query ? t('Hospitals on the map', 'মানচিত্রের হাসপাতাল') : t('Nearest with emergency care', 'কাছের জরুরি বিভাগ')}</h3>
      {failed ? <p className="c-body">{t('The list did not load. Check your connection.', 'তালিকা আসেনি। ইন্টারনেট দেখুন।')}</p> : !list ? <span className="skeleton skeleton--card" /> : <ul className="goal-list">{found.map(({ x }) => row(x.id, { name: x.name, lat: x.lat, lng: x.lng }, x.district))}</ul>}
      {list && !found.length ? <p className="c-body">{t('Nothing matches.', 'কিছু মেলেনি।')}</p> : null}
    </Sheet>
  );
};

export default PlacePicker;
