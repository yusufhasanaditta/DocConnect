import { useState } from 'react';
import { ChevronDown, Lightbulb, Pin as PinIcon, Plus, Search } from 'lucide-react';
import { checkRx, drugName, drugOf, registerDrugs, type Drug } from '../../data/drugs';
import { suggestFor } from '../../data/rxTemplates';
import { useCare } from '../../context/careContext';
import { useMedicines } from '../../hooks/useMedicines';
import { useLang } from '../../hooks/usePrefs';
import { FORM_NAME } from '../../lib/clinicText';
import type { RxItem } from '../../lib/clinicTypes';
import { doseText } from '../../lib/medicine';
import { fromPin, pinsFor } from '../../lib/rxForm';

const Brands = ({ generic, row }: { generic: string; row: (d: Drug) => React.ReactNode }) => {
  const { t } = useLang();
  const { items, busy } = useMedicines({ generic });
  const [all, setAll] = useState(false);
  if (busy) return <span className="skeleton" style={{ height: 56 }} />;
  return <><ul className="help-rows">{items.slice(0, all ? 40 : 6).map(row)}</ul>{items.length > 6 && !all ? <button type="button" className="c-btn c-btn--quiet" onClick={() => setAll(true)}>{t('More brands', 'আরও ব্র্যান্ড')}</button> : null}</>;
};

interface ProblemHelpProps { typed: string; allergies: string[]; running: string[]; written: string[]; onAdd: (item: RxItem) => void; itemFor: (d: Drug) => RxItem }

/** Problem, then what the list says is for it, then its brands. The doctor's
 *  own pins come first. Each line says where it came from, and nothing joins
 *  the prescription without a tap. */
const ProblemHelp = ({ typed, allergies, running, written, onAdd, itemFor }: ProblemHelpProps) => {
  const { t, p, n, money } = useLang();
  const { view } = useCare();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState('');
  const problem = (query || typed).trim().slice(0, 120);
  const { generics, busy, failed } = useMedicines({ problem });
  const guide = suggestFor(problem).at(0);
  const usual = (guide?.drugs ?? []).map((id) => drugOf(id)).filter((d): d is Drug => Boolean(d));
  const pins = problem ? pinsFor(view.pins, problem, generics.map((g) => g.generic), usual) : [];
  const warn = (d: Drug) => { registerDrugs([d]); return checkRx([d.id, ...written.filter((x) => x !== d.id), ...running], allergies).find((w) => w.drugs.includes(d.brand)); };
  const line = (d: Drug, item: RxItem, source: React.ReactNode, note: string) => {
    const w = warn(d);
    const isIn = written.includes(d.id);
    return (
      <li key={d.id}>
        <span className="grow"><strong>{drugName(d)}</strong><small>{note}</small>{source}{w ? <small className={w.level === 'stop' ? 'combo-bad' : 'help-care'}>{w.level === 'stop' ? t('Do not give', 'দেবেন না') : t('Take care', 'সতর্ক থাকুন')}: {p(w.why)}</small> : null}</span>
        <button type="button" className="c-btn c-btn--soft" disabled={isIn} onClick={() => onAdd(item)}>{isIn ? t('Added', 'যোগ হয়েছে') : <><Plus size={16} aria-hidden="true" /> {t('Add', 'যোগ')}</>}</button>
      </li>
    );
  };
  return (
    <section className="suggest">
      <h3 className="c-h2 c-inline"><Lightbulb size={18} aria-hidden="true" /> {t('Medicines for a problem', 'সমস্যা অনুযায়ী ওষুধ')}</h3>
      <div className="care-searchbar"><Search size={18} aria-hidden="true" /><input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setOpen(''); }} placeholder={typed.trim().slice(0, 60) || t('Fever, pressure, diabetes', 'জ্বর, প্রেসার, ডায়াবেটিস')} aria-label={t('Problem', 'সমস্যা')} /></div>
      {pins.length ? <ul className="help-rows">{pins.map((x) => line(x.med, fromPin(x), <small className="help-why"><PinIcon size={13} aria-hidden="true" /> {t('Pinned by you', 'আপনার পিন করা')}</small>, [x.med.generic, x.dose.some(Boolean) && n(doseText(x.dose)), t(`${x.days} days`, `${n(x.days)} দিন`)].filter(Boolean).join(', ')))}</ul> : null}
      {usual.length ? <ul className="help-rows">{usual.filter((d) => !pins.some((x) => x.drugId === d.id)).map((d) => line(d, itemFor(d), <small className="help-why">{t(`Common choice for ${p(guide!.name)}`, `${p(guide!.name)}-এ সাধারণত দেওয়া হয়`)}</small>, d.generic))}</ul> : null}
      {generics.map((g) => (
        <div key={g.generic} className="help-generic">
          <button type="button" aria-expanded={open === g.generic} onClick={() => setOpen(open === g.generic ? '' : g.generic)}><span className="grow"><strong>{g.generic}</strong><small>{t('The list says', 'তালিকায় লেখা')}: <span lang="en">{g.use}</span></small></span><ChevronDown size={18} aria-hidden="true" /></button>
          {open === g.generic ? <Brands generic={g.generic} row={(d) => line(d, itemFor(d), null, [d.maker, p(FORM_NAME[d.form]), d.price ? money(d.price) : ''].filter(Boolean).join(', '))} /> : null}
        </div>
      ))}
      {problem && !busy && !generics.length && !usual.length && !pins.length ? <p className="c-sub">{failed ? t('The medicine list did not open. Check the connection.', 'ওষুধের তালিকা খোলেনি। সংযোগ দেখুন।') : t('Nothing in the list for that. Search by name below.', 'এর জন্য তালিকায় কিছু নেই। নিচে নাম দিয়ে খুঁজুন।')}</p> : null}
      <p className="c-hint">{t('Matched by words in the medicine list, not a treatment guide. You decide.', 'তালিকার শব্দ মিলিয়ে দেখানো, চিকিৎসার নির্দেশনা নয়। সিদ্ধান্ত আপনার।')}</p>
    </section>
  );
};

export default ProblemHelp;
