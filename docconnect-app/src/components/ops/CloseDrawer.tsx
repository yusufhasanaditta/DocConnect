import { useState, type FormEvent } from 'react';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { useStamp } from '../../hooks/useStamp';
import type { Closing } from '../../lib/clinicTypes';
import { drawer } from '../../lib/shopRules';
import Sheet from '../doctor/Sheet';

/** Counting the cash at the end of a shift. A gap has to be explained. */
const CloseDrawer = ({ desk, onClose }: { desk: Closing['desk']; onClose: () => void }) => {
  const { t, money } = useLang();
  const { view, act, org, today } = useOps();
  const stamp = useStamp();
  const [counted, setCounted] = useState('');
  const should = drawer(view.bills.filter((b) => b.orgId === org.id), desk, today);
  const gap = Number(counted || should) - should;
  const old = view.closings.filter((x) => x.orgId === org.id && x.desk === desk).slice(0, 10);
  const save = async (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); if (await act({ type: 'closing.make', desk, counted: Number(counted), note: String(new FormData(e.currentTarget).get('note') ?? '') })) onClose(); };
  return (
    <Sheet title={t('Close the cash drawer', 'ক্যাশ বন্ধ')} onClose={onClose} footer={<button type="submit" form="closing" className="c-btn c-btn--primary c-btn--block">{t('Close for now', 'হিসাব বন্ধ করুন')}</button>}>
      <form id="closing" className="c-form" onSubmit={save}>
        <p className="total"><span>{t('Cash there should be today', 'আজ যত নগদ থাকার কথা')}</span><b>{money(should)}</b></p>
        <label className="c-field"><span>{t('Cash you counted', 'গুনে পেলেন')} (৳)</span><input className="form-input" type="number" inputMode="decimal" min={0} step={0.01} required value={counted} onChange={(e) => setCounted(e.target.value)} /></label>
        {gap ? <p className="ops-note">{gap < 0 ? t(`${money(-gap)} short. Say why.`, `${money(-gap)} কম। কারণ লিখুন।`) : t(`${money(gap)} extra. Say why.`, `${money(gap)} বেশি। কারণ লিখুন।`)}</p> : null}
        <label className="c-field"><span>{t('Note', 'মন্তব্য')}</span><input className="form-input" name="note" maxLength={200} required={gap !== 0} /></label>
        {old.length ? <ul className="queue-list">{old.map((x) => <li key={x.id}><span><strong>{money(x.counted)}</strong><small>{stamp(x.at)}, {x.by}{x.note ? `. ${x.note}` : ''}</small></span>{x.counted === x.expected ? null : <small className="c-danger">{money(x.counted - x.expected)}</small>}</li>)}</ul> : null}
      </form>
    </Sheet>
  );
};

export default CloseDrawer;
