import { useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import Sheet from '../doctor/Sheet';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import type { RxSection } from '../../lib/clinicTypes';
import { BASE } from '../../lib/rxForm';

/** Move, hide or add parts of the prescription form. Kept for next time. */
const SectionSheet = ({ sections, onClose }: { sections: RxSection[]; onClose: () => void }) => {
  const { t, p } = useLang();
  const { act } = useCare();
  const [list, setList] = useState(sections);
  const nameOf = (x: RxSection) => { const b = BASE.find((y) => y.id === x.id); return b ? p(b.name) : x.title; };
  const move = (i: number, by: number) => { const next = [...list]; [next[i], next[i + by]] = [next[i + by], next[i]]; setList(next); };
  const add = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const title = String(new FormData(e.currentTarget).get('title')).trim();
    if (title) setList([...list, { id: `x${Date.now().toString(36)}`, title, on: true }]);
    e.currentTarget.reset();
  };
  return (
    <Sheet title={t('Arrange the form', 'ফর্ম সাজান')} onClose={onClose} footer={<button type="button" className="c-btn c-btn--primary c-btn--block" onClick={async () => { if (await act({ type: 'form.set', sections: list })) onClose(); }}>{t('Save', 'রাখুন')}</button>}>
      <ul className="queue-list arrange">{list.map((x, i) => (
        <li key={x.id}>
          <button type="button" className="icon-btn" disabled={!i} onClick={() => move(i, -1)} aria-label={t(`Move ${nameOf(x)} up`, `${nameOf(x)} উপরে নিন`)}><ArrowUp size={18} /></button>
          <button type="button" className="icon-btn" disabled={i === list.length - 1} onClick={() => move(i, 1)} aria-label={t(`Move ${nameOf(x)} down`, `${nameOf(x)} নিচে নিন`)}><ArrowDown size={18} /></button>
          <label className="c-switch grow"><span>{nameOf(x)}</span><input type="checkbox" checked={x.on} onChange={() => setList(list.map((y) => (y === x ? { ...x, on: !x.on } : y)))} /></label>
          {BASE.some((b) => b.id === x.id) ? null : <button type="button" className="icon-btn" onClick={() => setList(list.filter((y) => y !== x))} aria-label={t(`Remove ${x.title}`, `${x.title} বাদ দিন`)}><Trash2 size={18} /></button>}
        </li>
      ))}</ul>
      <form className="claim" onSubmit={add}><label className="c-field"><span>{t('A section of your own', 'নিজের একটি অংশ')}</span><input className="form-input" name="title" maxLength={60} placeholder={t('Diet plan, vaccination', 'খাবারের তালিকা, টিকা')} /></label><button type="submit" className="c-btn c-btn--soft"><Plus size={17} aria-hidden="true" /> {t('Add', 'যোগ')}</button></form>
    </Sheet>
  );
};

export default SectionSheet;
