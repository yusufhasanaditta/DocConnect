import { useState } from 'react';
import { Lightbulb, Search } from 'lucide-react';
import { checkRx, drugName, drugOf } from '../../data/drugs';
import { labTest } from '../../data/labTests';
import { RX_TEMPLATES, suggestFor, type RxTemplate } from '../../data/rxTemplates';
import { useLang } from '../../hooks/usePrefs';

/** Ideas for the problem being typed. Nothing is added until the doctor says
 *  so, and one that clashes with this patient says so first. */
const RxSuggest = ({ typed, allergies, running, onUse }: { typed: string; allergies: string[]; running: string[]; onUse: (x: RxTemplate) => void }) => {
  const { t, p } = useLang();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<RxTemplate>();
  const list = suggestFor(query || typed);
  const shown = list.length ? list : query ? [] : RX_TEMPLATES.slice(0, 8);
  const clash = (x: RxTemplate) => checkRx([...x.drugs, ...running], allergies).find((w) => w.level === 'stop' && w.drugs.some((b) => x.drugs.some((d) => drugOf(d)?.brand === b)));
  return (
    <section className="suggest">
      <h2 className="c-h2 c-inline"><Lightbulb size={18} aria-hidden="true" /> {list.length ? t('Suggested for this problem', 'এই সমস্যার জন্য পরামর্শ') : t('Start from a problem', 'সমস্যা থেকে শুরু')}</h2>
      <div className="care-searchbar"><Search size={18} aria-hidden="true" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Problem or syndrome', 'সমস্যা বা রোগ')} aria-label={t('Search problems', 'সমস্যা খুঁজুন')} /></div>
      <div className="pick-grid">{shown.map((x) => <button key={x.id} type="button" className="pick" aria-pressed={open?.id === x.id} onClick={() => setOpen(open?.id === x.id ? undefined : x)}>{p(x.name)}</button>)}</div>
      {shown.length ? null : <p className="c-sub">{t('No suggestion for that. Write it yourself below.', 'এর জন্য পরামর্শ নেই। নিচে নিজে লিখুন।')}</p>}
      {open ? (
        <div className="suggest-card">
          <strong>{open.diagnosis}</strong>
          {open.drugs.length ? <p>{t('Medicine', 'ওষুধ')}: {open.drugs.map((d) => `${drugName(drugOf(d)!)} (${drugOf(d)!.generic})`).join(', ')}</p> : <p>{t('No medicine suggested. Assess first.', 'কোনো ওষুধের পরামর্শ নেই। আগে দেখুন।')}</p>}
          {open.tests.length ? <p>{t('Tests', 'পরীক্ষা')}: {open.tests.map((x) => p(labTest(x)!.name)).join(', ')}</p> : null}
          {clash(open) ? <p className="combo-bad" role="alert">{clash(open)!.drugs.join(', ')}: {p(clash(open)!.why)}</p> : null}
          <button type="button" className="c-btn c-btn--soft" onClick={() => { onUse(open); setOpen(undefined); setQuery(''); }}>{t('Add these, I will check them', 'যোগ করুন, আমি দেখে নেব')}</button>
        </div>
      ) : null}
    </section>
  );
};

export default RxSuggest;
