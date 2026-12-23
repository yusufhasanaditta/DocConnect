import { useLang } from '../../hooks/usePrefs';
import { dhakaDate } from '../../lib/careSlots';
import { PAY } from '../../lib/clinicText';
import type { Bill } from '../../lib/clinicTypes';
import PaperHead from '../health/PaperHead';
import Printable from '../health/Printable';

/** The full-page bill a patient can hand to an office or an insurer. */
const Invoice = ({ bill: b }: { bill: Bill }) => {
  const { t, p, n, money, day } = useLang();
  const due = b.total - b.paid;
  return (
    <Printable>
      <article className="paper invoice">
        <PaperHead orgId={b.orgId} fallback={t('Invoice', 'চালান')}><div className="paper-doc"><strong>{t('Invoice', 'চালান')}</strong><small>{n(b.no)}</small></div></PaperHead>
        <div className="paper-who"><b>{b.patientName}</b><span>{day(dhakaDate(b.at))}</span></div>
        <table className="paper-table">
          <thead><tr><th scope="col">{t('For', 'বিবরণ')}</th><th scope="col">{t('Amount', 'টাকা')}</th></tr></thead>
          <tbody>{b.lines.map((l, i) => <tr key={`${l.label}${i}`}><th scope="row">{l.label}</th><td>{money(l.amount)}</td></tr>)}</tbody>
          <tfoot>
            {b.discount ? <tr><th scope="row">{t('Discount', 'ছাড়')}</th><td>-{money(b.discount)}</td></tr> : null}
            <tr className="is-total"><th scope="row">{t('Total', 'মোট')}</th><td>{money(b.total)}</td></tr>
            <tr><th scope="row">{t('Paid', 'পরিশোধ')}, {p(PAY[b.by])}{b.trx ? ` ${b.trx}` : ''}</th><td>{money(b.paid)}</td></tr>
            {due > 0 ? <tr className="is-total"><th scope="row">{t('Still due', 'বাকি')}</th><td>{money(due)}</td></tr> : null}
            {b.refunded ? <tr><th scope="row">{t('Given back', 'ফেরত')}, {b.refundWhy}</th><td>-{money(b.refunded)}</td></tr> : null}
          </tfoot>
        </table>
        <footer className="paper-foot"><div><b>{b.staff}</b><small>{t('Taken by', 'গ্রহণ করেছেন')}</small></div></footer>
      </article>
    </Printable>
  );
};

export default Invoice;
