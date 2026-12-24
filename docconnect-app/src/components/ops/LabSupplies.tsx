import { useState, type FormEvent } from 'react';
import { Minus, Plus } from 'lucide-react';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { Chip } from '../care/CareBits';

/** Tubes, films and reagents, with a warning before they run out. */
const LabSupplies = () => {
  const { t, n } = useLang();
  const { view, act, org } = useOps();
  const [adding, setAdding] = useState(false);
  const list = view.supplies.filter((x) => x.orgId === org.id).sort((a, b) => a.qty - a.low - (b.qty - b.low));
  const add = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (await act({ type: 'supply.save', supply: { name: f.name, unit: f.unit, qty: Number(f.qty), low: Number(f.low) } })) setAdding(false);
  };
  return (
    <div className="c-form">
      {list.length ? <ul className="ops-list">{list.map((x) => { const move = (by: number) => act({ type: 'supply.save', supply: { id: x.id, name: x.name, unit: x.unit, low: x.low, qty: Math.max(0, x.qty + by) } }); return (
        <li key={x.id}><div className="grow"><strong>{x.name}</strong><small>{t(`Warn at ${x.low}`, `${n(x.low)} হলে জানান`)}</small></div>{x.qty <= x.low ? <Chip tone="busy" label={t('Low', 'কম')} /> : null}<span className="sum">{n(x.qty)} {x.unit}</span><button type="button" className="icon-btn" aria-label={t(`Used one ${x.name}`, `${x.name} একটি খরচ`)} disabled={!x.qty} onClick={() => move(-1)}><Minus size={17} /></button><button type="button" className="icon-btn" aria-label={t(`Ten more ${x.name}`, `${x.name} আরও দশটি`)} onClick={() => move(10)}><Plus size={17} /></button></li>
      ); })}</ul> : <p className="c-sub">{t('Nothing listed yet.', 'এখনো কিছু নেই।')}</p>}
      {adding ? (
        <form className="c-card c-form" onSubmit={add}>
          <label className="c-field"><span>{t('Name', 'নাম')}</span><input className="form-input" name="name" required maxLength={80} /></label>
          <div className="two-col"><label className="c-field"><span>{t('How many', 'কয়টি')}</span><input className="form-input" name="qty" type="number" inputMode="numeric" min={0} required /></label><label className="c-field"><span>{t('Unit', 'একক')}</span><input className="form-input" name="unit" maxLength={20} placeholder={t('boxes', 'বাক্স')} /></label></div>
          <label className="c-field"><span>{t('Warn when this many are left', 'কয়টি থাকলে জানাবে')}</span><input className="form-input" name="low" type="number" inputMode="numeric" min={0} required /></label>
          <button type="submit" className="c-btn c-btn--primary">{t('Save', 'রাখুন')}</button>
        </form>
      ) : <button type="button" className="c-btn c-btn--soft" onClick={() => setAdding(true)}><Plus size={17} aria-hidden="true" /> {t('Add a supply', 'উপকরণ যোগ')}</button>}
    </div>
  );
};

export default LabSupplies;
