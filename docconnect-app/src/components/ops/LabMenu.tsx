import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { LabField } from '../../data/labTests';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { LAB_CATEGORY } from '../../lib/clinicText';
import type { LabCategory, LabMenuItem } from '../../lib/clinicTypes';
import { CATEGORIES, menuOf } from '../../lib/labRules';
import { Chip } from '../care/CareBits';
import Sheet from '../doctor/Sheet';

const BLANK: Omit<LabMenuItem, 'orgId' | 'id'> = { name: ['', ''], sample: ['', ''], price: 0, hours: 4, fields: [{ name: '', unit: '' }], category: 'blood', prep: '', on: true };
const numeric = (v: string) => (v.trim() === '' ? undefined : Number(v));

const Editor = ({ item, onClose }: { item?: LabMenuItem; onClose: () => void }) => {
  const { t, p } = useLang();
  const { act } = useOps();
  const [x, setX] = useState<Omit<LabMenuItem, 'orgId' | 'id'> & { id?: string }>(item ?? BLANK);
  const field = (i: number, next: Partial<LabField>) => setX({ ...x, fields: x.fields.map((f, k) => (k === i ? { ...f, ...next } : f)) });
  const save = async (e: FormEvent) => { e.preventDefault(); if (await act({ type: 'test.save', test: { id: x.id, name: x.name, sample: x.sample, price: x.price, hours: x.hours, fields: x.fields, category: x.category, prep: x.prep, on: x.on } })) onClose(); };
  return (
    <Sheet title={item ? p(item.name) : t('A new test', 'নতুন পরীক্ষা')} onClose={onClose} footer={<button type="submit" form="test" className="c-btn c-btn--primary c-btn--block">{t('Save', 'রাখুন')}</button>}>
      <form id="test" className="c-form" onSubmit={save}>
        <div className="two-col"><label className="c-field"><span>{t('Name in English', 'ইংরেজি নাম')}</span><input className="form-input" required maxLength={80} value={x.name[0]} onChange={(e) => setX({ ...x, name: [e.target.value, x.name[1]] })} /></label><label className="c-field"><span>{t('Name in Bangla', 'বাংলা নাম')}</span><input className="form-input" maxLength={80} value={x.name[1]} onChange={(e) => setX({ ...x, name: [x.name[0], e.target.value] })} /></label></div>
        <div className="two-col">
          <label className="c-field"><span>{t('Group', 'ধরন')}</span><select className="form-input" value={x.category} onChange={(e) => setX({ ...x, category: e.target.value as LabCategory })}>{CATEGORIES.map((c) => <option key={c} value={c}>{p(LAB_CATEGORY[c])}</option>)}</select></label>
          <label className="c-field"><span>{t('Sample', 'নমুনা')}</span><input className="form-input" required maxLength={80} value={x.sample[0]} onChange={(e) => setX({ ...x, sample: [e.target.value, item && e.target.value === item.sample[0] ? item.sample[1] : e.target.value] })} /></label>
          <label className="c-field"><span>{t('Price', 'দাম')} (৳)</span><input className="form-input" type="number" inputMode="numeric" min={0} max={1000000} required value={x.price} onChange={(e) => setX({ ...x, price: Number(e.target.value) })} /></label>
          <label className="c-field"><span>{t('Ready in hours', 'কত ঘণ্টায় তৈরি')}</span><input className="form-input" type="number" inputMode="decimal" min={0} max={720} step={0.5} required value={x.hours} onChange={(e) => setX({ ...x, hours: Number(e.target.value) })} /></label>
        </div>
        <label className="c-field"><span>{t('What the patient does first', 'রোগীর প্রস্তুতি')}</span><input className="form-input" maxLength={200} value={x.prep} onChange={(e) => setX({ ...x, prep: e.target.value })} /></label>
        <fieldset className="c-form"><legend>{t('Values on the report', 'রিপোর্টের মান')}</legend>
          {x.fields.map((f, i) => (
            <div key={i} className="field-edit">
              <input className="form-input" aria-label={t('Value name', 'মানের নাম')} placeholder={t('Name', 'নাম')} required maxLength={80} value={f.name} onChange={(e) => field(i, { name: e.target.value })} />
              <input className="form-input" aria-label={t('Unit', 'একক')} placeholder={t('Unit', 'একক')} maxLength={30} value={f.unit} onChange={(e) => field(i, { unit: e.target.value })} />
              <input className="form-input" aria-label={t('Lowest normal', 'স্বাভাবিকের নিচের সীমা')} placeholder={t('From', 'থেকে')} type="number" step="any" value={f.low ?? ''} onChange={(e) => field(i, { low: numeric(e.target.value) })} />
              <input className="form-input" aria-label={t('Highest normal', 'স্বাভাবিকের ওপরের সীমা')} placeholder={t('To', 'পর্যন্ত')} type="number" step="any" value={f.high ?? ''} onChange={(e) => field(i, { high: numeric(e.target.value) })} />
              <button type="button" className="icon-btn" aria-label={t('Remove this value', 'মান বাদ দিন')} disabled={x.fields.length < 2} onClick={() => setX({ ...x, fields: x.fields.filter((_, k) => k !== i) })}><Trash2 size={17} /></button>
            </div>
          ))}
          <button type="button" className="c-btn c-btn--quiet" onClick={() => setX({ ...x, fields: [...x.fields, { name: '', unit: '' }] })}><Plus size={17} aria-hidden="true" /> {t('Another value', 'আরেকটি মান')}</button>
        </fieldset>
        <label className="c-switch"><span>{t('Offered now', 'এখন করা হয়')}</span><input type="checkbox" checked={x.on} onChange={(e) => setX({ ...x, on: e.target.checked })} /></label>
        <p className="c-hint">{t('A new price is for new orders. Bills already made keep theirs.', 'নতুন দাম শুধু নতুন অর্ডারে। আগের বিলের দাম বদলায় না।')}</p>
      </form>
    </Sheet>
  );
};

/** What this lab offers, grouped, with its own prices and ranges. */
const LabMenu = () => {
  const { t, p, n, money } = useLang();
  const { view, org, can } = useOps();
  const [open, setOpen] = useState<LabMenuItem | 'new'>();
  const [group, setGroup] = useState<LabCategory | ''>('');
  const list = menuOf(view, org.id, true).filter((x) => !group || x.category === group);
  const mayEdit = can('setup', 'sign');
  return (
    <div className="c-form">
      <div className="c-scroller" role="group" aria-label={t('Group', 'ধরন')}>{CATEGORIES.map((c) => <button key={c} type="button" className={`c-pill${group === c ? ' is-on' : ''}`} aria-pressed={group === c} onClick={() => setGroup(group === c ? '' : c)}>{p(LAB_CATEGORY[c])}</button>)}</div>
      {mayEdit ? <button type="button" className="c-btn c-btn--soft" onClick={() => setOpen('new')}><Plus size={17} aria-hidden="true" /> {t('Add a test', 'পরীক্ষা যোগ')}</button> : null}
      <ul className="ops-list">{list.map((x) => <li key={x.id}><div className="grow"><strong>{p(x.name)}</strong><small>{p(LAB_CATEGORY[x.category])}, {p(x.sample)}, {t(`about ${x.hours} hours`, `প্রায় ${n(x.hours)} ঘণ্টা`)}</small>{x.prep ? <small>{x.prep}</small> : null}</div>{x.on ? null : <Chip tone="off" label={t('Not offered', 'বন্ধ')} />}<span className="sum">{money(x.price)}</span>{mayEdit ? <button type="button" className="icon-btn" aria-label={t(`Edit ${x.name[0]}`, `${x.name[1]} বদলান`)} onClick={() => setOpen(x)}><Pencil size={17} /></button> : null}</li>)}</ul>
      {open ? <Editor item={open === 'new' ? undefined : open} onClose={() => setOpen(undefined)} /> : null}
    </div>
  );
};

export default LabMenu;
