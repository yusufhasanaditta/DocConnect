import { useState } from 'react';
import { Info, Pin, PinOff, Trash2 } from 'lucide-react';
import { FOOD_TEXT, drugName } from '../../data/drugs';
import { useLang } from '../../hooks/usePrefs';
import { SLOT_NAME } from '../../lib/clinicText';
import type { Food, RxItem } from '../../lib/clinicTypes';
import { SLOTS, itemDrug } from '../../lib/medicine';
import MedicineInfo from './MedicineInfo';

const AMOUNTS = [0, 0.5, 1, 1.5, 2, 3, 5, 10];

const RxItemCard = ({ item, onChange, onRemove, pinned, onPin }: { item: RxItem; onChange: (item: RxItem) => void; onRemove?: () => void; pinned?: boolean; onPin?: () => void }) => {
  const { t, p, n } = useLang();
  const [isOpen, setIsOpen] = useState(false);
  const drug = itemDrug(item);
  if (!drug) return null;
  return (
    <li className="rx-item">
      <header><strong className="grow">{drugName(drug)}<small>{drug.generic}{drug.maker ? `, ${drug.maker}` : ''}</small></strong>{onPin ? <button type="button" className={`icon-btn${pinned ? ' is-pinned' : ''}`} onClick={onPin} aria-pressed={pinned} aria-label={pinned ? t(`Unpin ${drugName(drug)}`, `${drugName(drug)} পিন খুলুন`) : t(`Pin ${drugName(drug)} with this dose`, `এই ডোজসহ ${drugName(drug)} পিন করুন`)}>{pinned ? <PinOff size={18} /> : <Pin size={18} />}</button> : null}<button type="button" className="icon-btn" onClick={() => setIsOpen(true)} aria-label={t(`About ${drugName(drug)}`, `${drugName(drug)} সম্পর্কে`)}><Info size={18} /></button>{onRemove ? <button type="button" className="icon-btn" onClick={onRemove} aria-label={t(`Remove ${drugName(drug)}`, `${drugName(drug)} বাদ দিন`)}><Trash2 size={18} /></button> : null}</header>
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
      {item.dose.some(Boolean) || item.note.trim() ? null : <p className="field-error" role="alert">{t('Choose a dose, or write in the note how to take it.', 'ডোজ দিন, অথবা কীভাবে খাবেন মন্তব্যে লিখুন।')}</p>}
      <label className="c-field"><span>{t('What it is for', 'কীসের জন্য')}</span><input className="form-input" maxLength={120} value={item.why ?? ''} onChange={(e) => onChange({ ...item, why: e.target.value })} placeholder={t('The patient reads this', 'রোগী এটি পড়বেন')} /></label>
      <details className="rx-more" open={!item.dose.some(Boolean) || undefined}><summary>{t('Food advice and note', 'খাবারের পরামর্শ ও মন্তব্য')}{item.note || item.eat || item.avoid ? <small>{[item.eat, item.avoid, item.note].filter(Boolean).join(', ')}</small> : null}</summary>
      <div className="two-col rx-food">
        <label className="c-field"><span>{t('Take with', 'সাথে খাবেন')}</span><input className="form-input" maxLength={120} value={item.eat ?? ''} onChange={(e) => onChange({ ...item, eat: e.target.value })} /></label>
        <label className="c-field"><span>{t('Avoid', 'এড়াবেন')}</span><input className="form-input" maxLength={120} value={item.avoid ?? ''} onChange={(e) => onChange({ ...item, avoid: e.target.value })} /></label>
      </div>
      <label className="c-field"><span className="sr-only">{t('Note', 'মন্তব্য')}</span><input className="form-input" maxLength={120} value={item.note} onChange={(e) => onChange({ ...item, note: e.target.value })} placeholder={t('Note for the patient, if any', 'রোগীর জন্য মন্তব্য, থাকলে')} /></label>
      </details>
      {isOpen ? <MedicineInfo drug={drug} onClose={() => setIsOpen(false)} /> : null}
    </li>
  );
};

export default RxItemCard;
