import { careDoctor } from '../../data/careData';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { dueOf } from '../../lib/bedRules';
import { PAY } from '../../lib/clinicText';
import type { Bill } from '../../lib/clinicTypes';
import type { Visit } from '../../lib/careTypes';
import Printable from '../health/Printable';
import Qr from '../health/Qr';

/** What the small printer at the desk hands over: a serial or a receipt. */
const Slip = ({ visit, bill }: { visit?: Visit; bill?: Bill }) => {
  const { t, p, n, money, day } = useLang();
  const { org, view } = useOps();
  const file = visit && view.files.find((f) => f.patientId === visit.patientId);
  const room = visit && view.chambers.find((c) => c.id === visit.chamberId)?.room;
  return (
    <Printable>
      <div className="slip">
        <strong>{org.name}</strong>
        {visit ? (
          <>
            <small>{day(visit.date)}</small>
            <b className="slip-no">{n(visit.serial)}</b>
            {room ? <strong>{t('Room', 'রুম')} {room}</strong> : null}
            <strong>{visit.patientName}</strong>
            <p>{p(careDoctor(visit.doctorId)?.name ?? ['', ''])}</p>
            {file?.code ? <><Qr text={file.code} size={110} label={file.code} /><b>{file.code}</b><small>{t('Type this code in DocConnect, My health, to keep your records.', 'রেকর্ড রাখতে ডককানেক্টের আমার স্বাস্থ্য অংশে এই কোড দিন।')}</small></> : null}
          </>
        ) : null}
        {bill ? (
          <>
            <small>{t('Receipt', 'রসিদ')} {n(bill.no)}, {day(new Date(bill.at + 6 * 3_600_000).toISOString().slice(0, 10))}</small>
            <p>{bill.patientName}</p>
            <ul>{bill.lines.map((l, i) => <li key={`${l.label}${i}`}><span>{l.label}</span><b>{money(l.amount)}</b></li>)}{bill.discount ? <li><span>{t('Discount', 'ছাড়')}</span><b>-{money(bill.discount)}</b></li> : null}</ul>
            <p className="total"><span>{p(PAY[bill.by])}{bill.trx ? ` ${bill.trx}` : ''}</span><b>{money(bill.total)}</b></p>
            {dueOf(bill) ? <p>{t('Still due', 'বাকি')} {money(dueOf(bill))}</p> : null}
            <small>{t('Taken by', 'গ্রহণ করেছেন')} {bill.staff}</small>
          </>
        ) : null}
      </div>
    </Printable>
  );
};

export default Slip;
