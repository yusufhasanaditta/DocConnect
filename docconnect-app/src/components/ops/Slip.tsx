import { careDoctor } from '../../data/careData';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { PAY } from '../../lib/clinicText';
import type { Bill } from '../../lib/clinicTypes';
import type { Visit } from '../../lib/careTypes';
import Printable from '../health/Printable';
import Qr from '../health/Qr';

/** What the small printer at the desk hands over: a serial or a receipt. */
const Slip = ({ visit, bill, login }: { visit?: Visit; bill?: Bill; login?: { phone: string; password: string } }) => {
  const { t, p, n, money, day } = useLang();
  const { org, view } = useOps();
  const file = visit && view.files.find((f) => f.patientId === visit.patientId);
  return (
    <Printable>
      <div className="slip">
        <strong>{org.name}</strong>
        {visit ? (
          <>
            <small>{day(visit.date)}</small>
            <b className="slip-no">{n(visit.serial)}</b>
            <strong>{visit.patientName}</strong>
            <p>{p(careDoctor(visit.doctorId)?.name ?? ['', ''])}</p>
            {file?.code ? <><Qr text={file.code} size={110} label={file.code} /><b>{file.code}</b><small>{t('Type this code in DocConnect, My health, to keep your records.', 'রেকর্ড রাখতে ডককানেক্টের আমার স্বাস্থ্য অংশে এই কোড দিন।')}</small></> : null}
            {login ? <p className="slip-login"><small>{t('Your DocConnect account', 'আপনার ডককানেক্ট অ্যাকাউন্ট')}</small><b>{login.phone}</b><small>{t('First password', 'প্রথম পাসওয়ার্ড')}</small><b>{login.password}</b></p> : null}
          </>
        ) : null}
        {bill ? (
          <>
            <small>{t('Receipt', 'রসিদ')} {n(bill.no)}, {day(new Date(bill.at + 6 * 3_600_000).toISOString().slice(0, 10))}</small>
            <p>{bill.patientName}</p>
            <ul>{bill.lines.map((l, i) => <li key={`${l.label}${i}`}><span>{l.label}</span><b>{money(l.amount)}</b></li>)}{bill.discount ? <li><span>{t('Discount', 'ছাড়')}</span><b>-{money(bill.discount)}</b></li> : null}</ul>
            <p className="total"><span>{p(PAY[bill.by])}{bill.trx ? ` ${bill.trx}` : ''}</span><b>{money(bill.total)}</b></p>
            {bill.total > bill.paid ? <p>{t('Still due', 'বাকি')} {money(bill.total - bill.paid)}</p> : null}
            <small>{t('Taken by', 'গ্রহণ করেছেন')} {bill.staff}</small>
          </>
        ) : null}
      </div>
    </Printable>
  );
};

export default Slip;
