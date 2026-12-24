import { useState, type FormEvent } from 'react';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import type { Bill } from '../../lib/clinicTypes';

/** Medicine brought back to the counter, and its money. */
const ReturnForm = ({ bill, onDone }: { bill: Bill; onDone: () => void }) => {
  const { t, n } = useLang();
  const { act } = useOps();
  const rows = bill.lines.map((l, i) => ({ l, i, left: (l.qty ?? 0) - (l.back ?? 0) })).filter((x) => x.l.drugId && x.left > 0);
  const [at, setAt] = useState(rows[0]?.i ?? 0);
  const row = rows.find((x) => x.i === at);
  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (await act({ type: 'sale.return', billId: bill.id, line: at, qty: Number(f.get('qty')), why: String(f.get('why')), keep: f.get('keep') === 'on' })) onDone();
  };
  return (
    <form className="c-card c-form" onSubmit={save}>
      <h2 className="c-h2">{t('Medicine brought back', 'ওষুধ ফেরত')}</h2>
      <label className="c-field"><span>{t('Which one', 'কোনটি')}</span><select className="form-input" value={at} onChange={(e) => setAt(Number(e.target.value))}>{rows.map((x) => <option key={x.i} value={x.i}>{x.l.label}</option>)}</select></label>
      <label className="c-field"><span>{t(`How many, up to ${row?.left ?? 0}`, `কয়টি, সর্বোচ্চ ${n(row?.left ?? 0)}`)}</span><input key={at} className="form-input" name="qty" type="number" inputMode="numeric" min={1} max={row?.left} required /></label>
      <label className="c-field"><span>{t('Reason', 'কারণ')}</span><input className="form-input" name="why" required maxLength={160} /></label>
      <label className="c-switch"><span>{t('Sealed and good, back on the shelf', 'সিল করা ও ভালো, আবার তাকে রাখুন')}</span><input type="checkbox" name="keep" /></label>
      <div className="two-col"><button type="button" className="c-btn c-btn--quiet" onClick={onDone}>{t('Cancel', 'বাতিল')}</button><button type="submit" className="c-btn c-btn--primary">{t('Take it back', 'ফেরত নিন')}</button></div>
    </form>
  );
};

export default ReturnForm;
