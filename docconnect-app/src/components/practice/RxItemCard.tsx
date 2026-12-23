import { Trash2 } from 'lucide-react';
import { FOOD_TEXT, drugName, drugOf } from '../../data/drugs';
import { useLang } from '../../hooks/usePrefs';
import { SLOT_NAME } from '../../lib/clinicText';
import type { Food, RxItem } from '../../lib/clinicTypes';
import { SLOTS } from '../../lib/medicine';

const AMOUNTS = [0, 0.5, 1, 1.5, 2, 3, 5, 10];

const RxItemCard = ({ item, onChange, onRemove }: { item: RxItem; onChange: (item: RxItem) => void; onRemove: () => void }) => {
  const { t, p, n } = useLang();
  const drug = drugOf(item.drugId);
  if (!drug) return null;
  return (
    <li className="rx-item">
      <header><strong>{drugName(drug)}<small>{drug.generic}</small></strong><button type="button" className="icon-btn" onClick={onRemove} aria-label={t(`Remove ${drugName(drug)}`, `${drugName(drug)} বাদ দিন`)}><Trash2 size={18} /></button></header>
      <div className="rx-fields">
        {SLOTS.map((slot, i) => (
          <label key={slot} className="c-field"><span>{p(SLOT_NAME[slot])}</span>
            <select className="form-input" value={item.dose[i]} onChange={(e) => onChange({ ...item, dose: item.dose.map((d, k) => (k === i ? Number(e.target.value) : d)) as RxItem['dose'] })}>
              {AMOUNTS.map((a) => <option key={a} value={a}>{a === 0.5 ? '½' : n(a)}</option>)}
            </select></label>
        ))}
        <label className="c-field"><span>{t('Days', 'দিন')}</span><input className="form-input" type="number" inputMode="numeric" min={1} max={180} required value={item.days || ''} onChange={(e) => onChange({ ...item, days: Number(e.target.value) })} /></label>
        <label className="c-field" style={{ gridColumn: 'span 2' }}><span>{t('Food', 'খাবার')}</span><select className="form-input" value={item.food} onChange={(e) => onChange({ ...item, food: e.target.value as Food })}>{(Object.keys(FOOD_TEXT) as Food[]).map((f) => <option key={f} value={f}>{p(FOOD_TEXT[f])}</option>)}</select></label>
      </div>
      <div className="two-col rx-food">
        <label className="c-field"><span>{t('Take with', 'সাথে খাবেন')}</span><input className="form-input" maxLength={120} value={item.eat ?? ''} onChange={(e) => onChange({ ...item, eat: e.target.value })} /></label>
        <label className="c-field"><span>{t('Avoid', 'এড়াবেন')}</span><input className="form-input" maxLength={120} value={item.avoid ?? ''} onChange={(e) => onChange({ ...item, avoid: e.target.value })} /></label>
      </div>
      <label className="c-field"><span className="sr-only">{t('Note', 'মন্তব্য')}</span><input className="form-input" maxLength={120} value={item.note} onChange={(e) => onChange({ ...item, note: e.target.value })} placeholder={t('Note for the patient, if any', 'রোগীর জন্য মন্তব্য, থাকলে')} /></label>
    </li>
  );
};

export default RxItemCard;
