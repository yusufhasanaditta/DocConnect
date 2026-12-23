import { useId, useState, type KeyboardEvent } from 'react';
import { drugName, findDrugs, type Drug } from '../../data/drugs';
import { useLang } from '../../hooks/usePrefs';

/** Finds a medicine by brand or generic name. Arrow keys and Enter work. */
const DrugSearch = ({ label, onPick }: { label: string; onPick: (drug: Drug) => void }) => {
  const { t, money } = useLang();
  const id = useId();
  const [query, setQuery] = useState('');
  const [at, setAt] = useState(0);
  const found = query.trim() ? findDrugs(query) : [];
  const pick = (drug?: Drug) => { if (drug) { onPick(drug); setQuery(''); setAt(0); } };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setAt(Math.min(found.length - 1, at + 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setAt(Math.max(0, at - 1)); }
    if (e.key === 'Enter') { e.preventDefault(); pick(found[at]); }
    if (e.key === 'Escape') setQuery('');
  };
  return (
    <div className="combo">
      <label className="c-field"><span>{label}</span>
        <input className="form-input" role="combobox" aria-expanded={found.length > 0} aria-controls={id} aria-autocomplete="list" aria-activedescendant={found[at] ? `${id}-${at}` : undefined}
          value={query} onChange={(e) => { setQuery(e.target.value); setAt(0); }} onKeyDown={onKey} placeholder={t('Brand or generic name', 'ব্র্যান্ড বা জেনেরিক নাম')} autoComplete="off" />
      </label>
      {query.trim() ? (
        <ul className="combo-list" id={id} role="listbox">
          {found.map((d, i) => <li key={d.id} role="presentation"><button type="button" role="option" id={`${id}-${i}`} aria-selected={i === at} tabIndex={-1} onClick={() => pick(d)}><span>{drugName(d)}<small>{d.generic}</small></span><small>{money(d.price)}</small></button></li>)}
          {found.length ? null : <li className="c-sub" style={{ padding: 10 }}>{t('Not in the sample list', 'নমুনা তালিকায় নেই')}</li>}
        </ul>
      ) : null}
    </div>
  );
};

export default DrugSearch;
