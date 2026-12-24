import { useState, type FormEvent } from 'react';
import { BedDouble, Check, Wrench } from 'lucide-react';
import { careDoctor } from '../../data/careData';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { useStamp } from '../../hooks/useStamp';
import { bedState, dueOf } from '../../lib/bedRules';
import type { PatientFile, PayBy, Ward } from '../../lib/clinicTypes';
import Sheet from '../doctor/Sheet';
import FileSearch from './FileSearch';
import Invoice from './Invoice';
import PayFields from './PayFields';

/** One bed that nobody lies in yet: keep it, take the money, then give it. */
const BedSheet = ({ ward, bed, onClose }: { ward: Ward; bed: number; onClose: () => void }) => {
  const { t, p, n, money } = useLang();
  const { view, act, org, can } = useOps();
  const stamp = useStamp();
  const [file, setFile] = useState<PatientFile>();
  const [days, setDays] = useState(1);
  const [forcing, setForcing] = useState(false);
  const state = bedState(view, ward.id, bed);
  const hold = view.holds.find((h) => h.wardId === ward.id && h.bed === bed);
  const bill = hold && view.bills.find((b) => b.id === hold.billId);
  const due = bill ? dueOf(bill) : 0;
  const mark = async (to: 'ready' | 'cleaning' | 'maintenance') => { if (await act({ type: 'bed.mark', wardId: ward.id, bed, state: to })) onClose(); };
  const keep = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (file) await act({ type: 'bed.hold', wardId: ward.id, bed, fileId: file.id, doctorId: String(f.get('doctor')), days, reason: String(f.get('reason')), discount: Number(f.get('discount') || 0) });
  };
  const pay = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (bill) await act({ type: 'bill.pay', id: bill.id, amount: Number(f.get('amount')), by: f.get('by') as PayBy, trx: String(f.get('trx') ?? '') });
  };
  const give = async (override?: string) => { if (hold && await act({ type: 'stay.admit', holdId: hold.id, override })) onClose(); };
  return (
    <Sheet title={`${ward.name}, ${t('bed', 'বেড')} ${n(bed)}`} onClose={onClose}>
      {state === 'free' ? (
        <div className="c-form">
          <FileSearch picked={file} onPick={setFile} />
          {file ? (
            <form className="c-form" onSubmit={keep}>
              <label className="c-field"><span>{t('Under which doctor', 'কোন ডাক্তারের অধীনে')}</span><select className="form-input" name="doctor"><option value="">{t('Not decided', 'ঠিক হয়নি')}</option>{org.doctors.map((d) => <option key={d} value={d}>{p(careDoctor(d)!.name)}</option>)}</select></label>
              <label className="c-field"><span>{t('Reason', 'কারণ')}</span><input className="form-input" name="reason" maxLength={120} /></label>
              <div className="two-col">
                <label className="c-field"><span>{t('Days paid ahead', 'কত দিনের অগ্রিম')}</span><input className="form-input" type="number" inputMode="numeric" min={1} max={60} value={days} onChange={(e) => setDays(Number(e.target.value))} required /></label>
                <label className="c-field"><span>{t('Discount', 'ছাড়')} (৳)</span><input className="form-input" name="discount" type="number" inputMode="numeric" min={0} max={ward.price * days} /></label>
              </div>
              <p className="total"><span>{t('Bill', 'বিল')}</span><b>{money(ward.price * days)}</b></p>
              <button type="submit" className="c-btn c-btn--primary">{t('Keep the bed and make the bill', 'বেড রাখুন ও বিল করুন')}</button>
              <p className="c-hint">{t('Kept for two hours. The bed is given once the bill is paid.', 'দুই ঘণ্টা রাখা থাকবে। বিল পরিশোধ হলে বেড দেওয়া যাবে।')}</p>
            </form>
          ) : <div className="two-col"><button type="button" className="c-btn c-btn--quiet" onClick={() => mark('cleaning')}>{t('Needs cleaning', 'পরিষ্কার লাগবে')}</button><button type="button" className="c-btn c-btn--quiet" onClick={() => mark('maintenance')}><Wrench size={17} aria-hidden="true" /> {t('Out of use', 'বন্ধ রাখুন')}</button></div>}
        </div>
      ) : null}
      {state === 'held' && hold ? (
        <div className="c-form">
          <p className="c-body"><strong>{hold.patientName}</strong>{hold.doctorId ? `, ${p(careDoctor(hold.doctorId)?.name ?? ['', ''])}` : ''}. {t('Kept until', 'রাখা থাকবে')} {stamp(hold.until)}</p>
          {bill ? <Invoice bill={bill} /> : null}
          {due > 0 && can('money', 'books') ? <form key={due} className="c-form" onSubmit={pay}><PayFields /><div className="claim"><label className="c-field"><span>{t('Taking now', 'এখন নিচ্ছেন')} (৳)</span><input className="form-input" name="amount" type="number" inputMode="decimal" min={0.01} step={0.01} max={due} defaultValue={due} required /></label><button type="submit" className="c-btn c-btn--primary">{t('Take', 'নিন')}</button></div></form> : null}
          {due > 0 && !can('money', 'books') ? <p className="ops-note">{t('The desk takes the payment first.', 'আগে ডেস্কে টাকা দিতে হবে।')}</p> : null}
          <button type="button" className="c-btn c-btn--primary" disabled={due > 0} onClick={() => give()}><BedDouble size={18} aria-hidden="true" /> {due > 0 ? t(`${money(due)} left before the bed is given`, `বেড দিতে আরও ${money(due)} বাকি`) : t('Give the bed', 'বেড দিন')}</button>
          {due > 0 && org.overrideBeds ? forcing ? (
            <form className="urgent" onSubmit={(e) => { e.preventDefault(); give(String(new FormData(e.currentTarget).get('why'))); }}>
              <label className="c-field"><span>{t('Why it cannot wait', 'কেন অপেক্ষা করা যাবে না')}</span><input className="form-input" name="why" required minLength={3} maxLength={160} /></label>
              <button type="submit" className="c-btn c-btn--danger">{t('Give the bed, the bill stays due', 'বেড দিন, বিল বাকি থাকবে')}</button>
            </form>
          ) : <button type="button" className="c-btn c-btn--quiet" onClick={() => setForcing(true)}>{t('Emergency, give it before payment', 'জরুরি, টাকার আগেই দিন')}</button> : null}
          {bill && bill.paid - bill.refunded <= 0 ? <button type="button" className="c-btn c-btn--quiet" onClick={async () => { if (await act({ type: 'bed.free', id: hold.id })) onClose(); }}>{t('Let the bed go', 'বেড ছেড়ে দিন')}</button> : null}
        </div>
      ) : null}
      {state === 'cleaning' || state === 'maintenance' ? (
        <div className="c-form">
          <p className="c-body">{state === 'cleaning' ? t('Being cleaned after the last patient.', 'আগের রোগীর পর পরিষ্কার চলছে।') : t('Out of use.', 'আপাতত বন্ধ।')}</p>
          <button type="button" className="c-btn c-btn--primary" onClick={() => mark('ready')}><Check size={18} aria-hidden="true" /> {t('Ready for a patient', 'রোগীর জন্য তৈরি')}</button>
        </div>
      ) : null}
    </Sheet>
  );
};

export default BedSheet;
