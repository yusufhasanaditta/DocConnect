import { useId, useState, type KeyboardEvent } from 'react';
import { DRUGS, DRUG_GROUPS, FORM_UNIT, drugName, registerDrugs, type Drug, type Form } from '../../data/drugs';
import { useMedicines } from '../../hooks/useMedicines';
import { useLang } from '../../hooks/usePrefs';
import { FORM_NAME } from '../../lib/clinicText';


/** Finds a medicine by brand or generic name, or by shelf and form. Arrow keys
 *  and Enter work. `flag` puts a warning on a medicine before it is picked. */
const DrugSearch = ({ label, onPick, filters, flag }: { label: string; onPick: (drug: Drug) => void; filters?: boolean; flag?: (drug: Drug) => string }) => {
  const { t, p, money } = useLang();
  const id = useId();
  const [query, setQuery] = useState('');
  const [at, setAt] = useState(0);
  const [group, setGroup] = useState('');
  const [form, setForm] = useState<Form | ''>('');
  const isOpen = Boolean(query.trim() || group || form);
  const classes = DRUG_GROUPS.find((g) => g.id === group)?.classes;
  const fits = (d: Drug) => (!classes || classes.includes(d.cls)) && (!form || d.form === form);
  const { items, busy, failed } = useMedicines({ q: query });
  const found = !isOpen ? [] : (query.trim() ? items : DRUGS).filter(fits).slice(0, query.trim() ? 20 : 40);
  const pick = (drug?: Drug) => { if (drug) { registerDrugs([drug]); onPick(drug); setQuery(''); setGroup(''); setForm(''); setAt(0); } };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setAt(Math.min(found.length - 1, at + 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setAt(Math.max(0, at - 1)); }
    if (e.key === 'Enter') { e.preventDefault(); pick(found[at]); }
    if (e.key === 'Escape') { setQuery(''); setGroup(''); setForm(''); }
  };
  return (
    <div className="combo">
      {filters ? (
        <div className="combo-filters">
          <div className="c-scroller">{DRUG_GROUPS.map((g) => <button key={g.id} type="button" className={`c-pill${group === g.id ? ' is-on' : ''}`} aria-pressed={group === g.id} onClick={() => { setGroup(group === g.id ? '' : g.id); setAt(0); }}>{p(g.name)}</button>)}</div>
          <select className="form-input" value={form} onChange={(e) => { setForm(e.target.value as Form | ''); setAt(0); }} aria-label={t('Form', 'ধরন')}><option value="">{t('Any form', 'যেকোনো ধরন')}</option>{(Object.keys(FORM_UNIT) as Form[]).map((f) => <option key={f} value={f}>{p(FORM_NAME[f])}</option>)}</select>
        </div>
      ) : null}
      <div className="combo-box">
        <label className="c-field"><span>{label}</span>
          <input className="form-input" role="combobox" aria-expanded={isOpen} aria-controls={id} aria-autocomplete="list" aria-activedescendant={found[at] ? `${id}-${at}` : undefined}
            value={query} onChange={(e) => { setQuery(e.target.value); setAt(0); }} onKeyDown={onKey} placeholder={t('Brand or generic name', 'ব্র্যান্ড বা জেনেরিক নাম')} autoComplete="off" />
        </label>
        {isOpen ? (
          <ul className="combo-list" id={id} role="listbox">
            {found.map((d, i) => { const bad = flag?.(d); return <li key={d.id} role="presentation"><button type="button" role="option" id={`${id}-${i}`} aria-selected={i === at} tabIndex={-1} onClick={() => pick(d)}><span>{drugName(d)}<small>{d.generic}, {p(FORM_NAME[d.form]).toLowerCase()}</small>{d.maker ? <small>{d.maker}</small> : null}{bad ? <small className="combo-bad">{bad}</small> : null}</span><small>{d.price ? money(d.price) : ''}</small></button></li>; })}
            {found.length ? null : <li className="c-sub" style={{ padding: 10 }}>{busy ? t('Searching…', 'খোঁজা হচ্ছে…') : failed ? t('The full list did not open. Check the connection.', 'পুরো তালিকা খোলেনি। সংযোগ দেখুন।') : t('Not in the medicine list', 'ওষুধের তালিকায় নেই')}</li>}
          </ul>
        ) : null}
      </div>
    </div>
  );
};

export default DrugSearch;
