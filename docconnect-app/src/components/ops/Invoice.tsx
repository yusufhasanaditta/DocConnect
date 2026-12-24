import { careDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { useStamp } from '../../hooks/useStamp';
import { dueOf } from '../../lib/bedRules';
import { PAY } from '../../lib/clinicText';
import type { Bill } from '../../lib/clinicTypes';
import PaperHead from '../health/PaperHead';
import Printable from '../health/Printable';

/** The full-page bill a patient can hand to an office or an insurer. */
const Invoice = ({ bill: b }: { bill: Bill }) => {
  const { t, p, n, money } = useLang();
  const { view } = useCare();
  const stamp = useStamp();
  const due = dueOf(b);
  const sum = b.lines.reduce((s, l) => s + l.amount, 0);
  const doctor = b.doctorId ? careDoctor(b.doctorId) : undefined;
  const code = view.files.find((f) => f.patientId === b.patientId && f.orgId === b.orgId)?.code;
  const state = b.void ? ['is-void', t('Cancelled', 'বাতিল')] : due ? ['is-due', b.paid ? t('Part paid', 'আংশিক পরিশোধ') : t('Not paid', 'অপরিশোধিত')] : ['is-paid', t('Paid', 'পরিশোধিত')];
  const pays = b.pays?.length ? b.pays : b.paid ? [{ amount: b.paid, by: b.by, trx: b.trx, staff: b.staff, at: b.at }] : [];
  return (
    <Printable>
      <article className="paper invoice">
        <PaperHead orgId={b.orgId} fallback={doctor ? p(doctor.name) : t('Invoice', 'চালান')}><div className="paper-doc"><strong>{t('Invoice', 'চালান')}</strong><small>{t('No.', 'নং')} {n(b.no)}</small></div></PaperHead>
        <div className="invoice-meta">
          <dl><dt>{t('Bill to', 'যাঁর নামে')}</dt><dd><b>{b.patientName}</b>{code ? <small>{code}</small> : null}</dd></dl>
          <dl><dt>{t('Date', 'তারিখ')}</dt><dd>{stamp(b.at)}</dd></dl>
          {doctor ? <dl><dt>{t('Doctor', 'ডাক্তার')}</dt><dd>{p(doctor.name)}</dd></dl> : null}
          <span className={`invoice-state ${state[0]}`}>{state[1]}</span>
        </div>
        <table className="paper-table">
          <thead><tr><th scope="col">{t('For', 'বিবরণ')}</th><th scope="col">{t('Quantity', 'পরিমাণ')}</th><th scope="col">{t('Amount', 'টাকা')}</th></tr></thead>
          <tbody>{b.lines.map((l, i) => <tr key={`${l.label}${i}`}><th scope="row">{l.label}{l.back ? <small>{t(`${l.back} given back`, `${n(l.back)}টি ফেরত`)}</small> : null}</th><td>{n(l.qty ?? 1)}</td><td>{money(l.amount)}</td></tr>)}</tbody>
          <tfoot>
            {b.discount ? <><tr><th scope="row" colSpan={2}>{t('Before discount', 'ছাড়ের আগে')}</th><td>{money(sum)}</td></tr><tr><th scope="row" colSpan={2}>{t('Discount', 'ছাড়')}</th><td>-{money(b.discount)}</td></tr></> : null}
            <tr className="is-total"><th scope="row" colSpan={2}>{t('Total', 'মোট')}</th><td>{money(b.total)}</td></tr>
            {pays.map((x, i) => <tr key={i}><th scope="row" colSpan={2}>{t('Paid', 'পরিশোধ')}, {p(PAY[x.by])}{x.trx ? ` ${x.trx}` : ''}<small>{stamp(x.at)}, {x.staff}</small></th><td>{money(x.amount)}</td></tr>)}
            {b.refunded ? <tr><th scope="row" colSpan={2}>{t('Given back', 'ফেরত')}<small>{b.refundWhy}</small></th><td>-{money(b.refunded)}</td></tr> : null}
            {due ? <tr className="is-total"><th scope="row" colSpan={2}>{t('Still due', 'বাকি')}</th><td>{money(due)}</td></tr> : null}
          </tfoot>
        </table>
        <footer className="paper-foot invoice-foot"><div><b>{b.staff}</b><small>{t('Made by', 'তৈরি করেছেন')}</small></div><p>{b.void || t('Amounts in Bangladeshi taka. Prices are as they were on the day of the bill.', 'সব টাকা বাংলাদেশি। দাম বিলের দিনের।')}</p></footer>
      </article>
    </Printable>
  );
};

export default Invoice;
