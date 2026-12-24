import { useState } from 'react';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import Sheet from '../doctor/Sheet';
import DrugSearch from './DrugSearch';
import RxItemCard from './RxItemCard';
import { drugName } from '../../data/drugs';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import type { Pin, RxItem } from '../../lib/clinicTypes';
import { doseText } from '../../lib/medicine';
import { fromPin } from '../../lib/rxForm';

interface Editing { item: RxItem; group: string }

/** The doctor's own medicines: usual dose, days and advice, by group. */
const PinSheet = ({ itemFor, onClose }: { itemFor: (drug: Pin['med']) => RxItem; onClose: () => void }) => {
  const { t, n } = useLang();
  const { view, act } = useCare();
  const [edit, setEdit] = useState<Editing>();
  const groups = [...new Set(view.pins.map((x) => x.group).filter(Boolean))];
  const save = async () => {
    if (!edit) return;
    const { item } = edit;
    if (await act({ type: 'pin.set', pin: { ...item, eat: item.eat ?? '', avoid: item.avoid ?? '', why: item.why ?? '', group: edit.group } })) setEdit(undefined);
  };
  return (
    <Sheet title={edit ? drugName(edit.item.med!) : t('My medicines', 'আমার ওষুধ')} onClose={onClose}
      footer={edit ? <div className="two-col"><button type="button" className="c-btn c-btn--soft" onClick={() => setEdit(undefined)}><ArrowLeft size={18} aria-hidden="true" /> {t('Back', 'ফিরুন')}</button><button type="button" className="c-btn c-btn--primary" disabled={!edit.item.days} onClick={save}>{t('Save', 'রাখুন')}</button></div> : undefined}>
      {edit ? (
        <div className="c-form">
          <ul style={{ listStyle: 'none' }}><RxItemCard item={edit.item} onChange={(item) => setEdit({ ...edit, item })} /></ul>
          <label className="c-field"><span>{t('Group', 'গ্রুপ')}</span><input className="form-input" list="pin-groups" maxLength={40} value={edit.group} onChange={(e) => setEdit({ ...edit, group: e.target.value })} placeholder={t('Fever, pressure, children', 'জ্বর, প্রেসার, শিশু')} /></label>
          <datalist id="pin-groups">{groups.map((g) => <option key={g} value={g} />)}</datalist>
        </div>
      ) : (
        <div className="c-form pin-pad">
          <DrugSearch label={t('Pin another medicine', 'আরেকটি ওষুধ পিন করুন')} onPick={(d) => setEdit({ item: itemFor(d), group: '' })} />
          {view.pins.length ? <ul className="queue-list">{view.pins.map((x) => <li key={x.id}><span className="grow"><strong>{drugName(x.med)}</strong><small>{[x.group, x.dose.some(Boolean) ? n(doseText(x.dose)) : x.note, t(`${x.days} days`, `${n(x.days)} দিন`)].filter(Boolean).join(', ')}</small></span><button type="button" className="icon-btn" aria-label={t(`Change ${drugName(x.med)}`, `${drugName(x.med)} বদলান`)} onClick={() => setEdit({ item: fromPin(x), group: x.group })}><Pencil size={18} /></button><button type="button" className="icon-btn" aria-label={t(`Unpin ${drugName(x.med)}`, `${drugName(x.med)} পিন খুলুন`)} onClick={() => act({ type: 'pin.drop', drugId: x.drugId })}><Trash2 size={18} /></button></li>)}</ul> : <p className="c-sub">{t('Pin what you give most. One tap then adds it with your usual dose.', 'যেটা বেশি দেন পিন করুন। এক চাপেই আপনার ডোজসহ যোগ হবে।')}</p>}
        </div>
      )}
    </Sheet>
  );
};

export default PinSheet;
