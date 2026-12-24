import type { FormEvent } from 'react';
import { Printer } from 'lucide-react';
import Sheet from '../doctor/Sheet';
import Invoice from '../ops/Invoice';
import PayFields from '../ops/PayFields';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import type { Visit } from '../../lib/careTypes';
import type { PayBy } from '../../lib/clinicTypes';
import { feeFor } from '../../lib/lineRules';

/** The fee in a chamber with no front desk. The patient gets the same invoice
 *  a hospital gives, and sees it under their costs. */
const FeeSheet = ({ visit, onClose }: { visit: Visit; onClose: () => void }) => {
  const { t } = useLang();
  const { view, act } = useCare();
  const bill = view.bills.find((b) => b.visitId === visit.id && !b.void);
  const chamber = view.chambers.find((x) => x.id === visit.chamberId);
  const fee = chamber ? feeFor(chamber, visit.reason ?? 'new') : visit.fee;
  const take = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    void act({ type: 'fee.take', visitId: visit.id, lines: [{ label: 'Doctor fee', amount: Number(f.fee) }, ...(Number(f.extra) ? [{ label: f.what || 'Other', amount: Number(f.extra) }] : [])], discount: Number(f.discount || 0), paid: f.paid === '' ? undefined : Number(f.paid), by: f.by as PayBy, trx: f.trx ?? '' });
  };
  if (bill) return <Sheet title={t('Invoice', 'চালান')} onClose={onClose} footer={<button type="button" className="c-btn c-btn--primary c-btn--block" onClick={() => window.print()}><Printer size={18} aria-hidden="true" /> {t('Print or save as PDF', 'প্রিন্ট বা পিডিএফ')}</button>}><Invoice bill={bill} /></Sheet>;
  return (
    <Sheet title={t('Take the fee', 'ফি নিন')} onClose={onClose} footer={<button type="submit" form="fee" className="c-btn c-btn--primary c-btn--block">{t('Save and make the invoice', 'রাখুন ও চালান তৈরি করুন')}</button>}>
      <form id="fee" className="c-form" onSubmit={take}>
        <div className="two-col">
          <label className="c-field"><span>{t('Fee', 'ফি')}</span><input className="form-input" name="fee" type="number" inputMode="numeric" min={0} max={50000} required defaultValue={fee} /></label>
          <label className="c-field"><span>{t('Discount', 'ছাড়')}</span><input className="form-input" name="discount" type="number" inputMode="numeric" min={0} defaultValue={0} /></label>
          <label className="c-field"><span>{t('Something else', 'অন্য কিছু')}</span><input className="form-input" name="what" maxLength={80} placeholder={t('Dressing', 'ড্রেসিং')} /></label>
          <label className="c-field"><span>{t('Its price', 'তার দাম')}</span><input className="form-input" name="extra" type="number" inputMode="numeric" min={0} /></label>
        </div>
        <label className="c-field"><span>{t('Paid now (empty means all of it)', 'এখন দিলেন (ফাঁকা মানে পুরোটা)')}</span><input className="form-input" name="paid" type="number" inputMode="numeric" min={0} /></label>
        <PayFields />
      </form>
    </Sheet>
  );
};

export default FeeSheet;
