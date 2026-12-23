import { useState, type FormEvent } from 'react';
import { Printer } from 'lucide-react';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import Sheet from '../doctor/Sheet';
import Invoice from './Invoice';
import Slip from './Slip';

/** One bill: print it, take the rest of the money, or give some back. */
const BillSheet = ({ id, onClose }: { id: string; onClose: () => void }) => {
  const { t, money } = useLang();
  const { view, act, can } = useOps();
  const bill = view.bills.find((b) => b.id === id);
  const [small, setSmall] = useState(bill?.kind === 'pharmacy');
  const [refunding, setRefunding] = useState(false);
  if (!bill) return null;
  const due = Math.round((bill.total - bill.paid) * 100) / 100;
  const left = bill.paid - bill.refunded;
  const pay = async (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); await act({ type: 'bill.pay', id, amount: Number(new FormData(e.currentTarget).get('amount')) }); };
  const refund = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (await act({ type: 'bill.refund', id, amount: Number(f.get('amount')), why: String(f.get('why')) })) setRefunding(false);
  };
  return (
    <Sheet title={t('Bill', 'বিল')} onClose={onClose} footer={<button type="button" className="c-btn c-btn--primary c-btn--block" onClick={() => window.print()}><Printer size={18} aria-hidden="true" /> {t('Print', 'প্রিন্ট')}</button>}>
      <div className="c-form">
        <div className="seg" role="group" aria-label={t('Paper', 'কাগজ')}><button type="button" aria-pressed={!small} onClick={() => setSmall(false)}>{t('A4 invoice', 'এ৪ চালান')}</button><button type="button" aria-pressed={small} onClick={() => setSmall(true)}>{t('Small slip', 'ছোট রসিদ')}</button></div>
        {small ? <Slip bill={bill} /> : <Invoice bill={bill} />}
        {due > 0 && can('money', 'books') ? <form key={due} className="claim" onSubmit={pay}><label className="c-field"><span>{t('Take the due', 'বাকি নিন')} (৳)</span><input className="form-input" name="amount" type="number" inputMode="decimal" min={0.01} step={0.01} max={due} defaultValue={due} required /></label><button type="submit" className="c-btn c-btn--primary">{t('Take', 'নিন')}</button></form> : null}
        {can('refund') && left > 0 ? refunding ? (
          <form className="c-form" onSubmit={refund}>
            <label className="c-field"><span>{t('Give back', 'ফেরত')} (৳)</span><input className="form-input" name="amount" type="number" inputMode="decimal" min={0.01} step={0.01} max={left} required /></label>
            <label className="c-field"><span>{t('Reason', 'কারণ')}</span><input className="form-input" name="why" required maxLength={160} /></label>
            <button type="submit" className="c-btn c-btn--danger">{t('Record the refund', 'ফেরত লিখুন')}</button>
          </form>
        ) : <button type="button" className="c-btn c-btn--quiet" onClick={() => setRefunding(true)}>{t(`Refund, up to ${money(left)}`, `ফেরত, সর্বোচ্চ ${money(left)}`)}</button> : null}
      </div>
    </Sheet>
  );
};

export default BillSheet;
