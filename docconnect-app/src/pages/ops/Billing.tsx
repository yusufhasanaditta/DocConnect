import { useState, type FormEvent } from 'react';
import { Download, Plus, Printer, Trash2 } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import Sheet from '../../components/doctor/Sheet';
import FileSearch from '../../components/ops/FileSearch';
import OpsPage from '../../components/ops/OpsPage';
import PayFields from '../../components/ops/PayFields';
import Slip from '../../components/ops/Slip';
import { careDoctor } from '../../data/careData';
import { labTest } from '../../data/labTests';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { dhakaDate } from '../../lib/careSlots';
import { PAY } from '../../lib/clinicText';
import type { Bill, PatientFile, PayBy } from '../../lib/clinicTypes';
import { downloadText, toCsv } from '../../lib/download';

const Billing = () => {
  const { t, p, n, money } = useLang();
  const { view, act, org, visits, today } = useOps();
  const [params, setParams] = useSearchParams();
  const visit = visits.find((v) => v.id === params.get('visit'));
  const [file, setFile] = useState<PatientFile>();
  const [extra, setExtra] = useState<{ label: string; amount: number }[]>([]);
  const [discount, setDiscount] = useState(0);
  const [dropFee, setDropFee] = useState(false);
  const [slip, setSlip] = useState<string>();
  const patientId = visit?.patientId ?? file?.patientId;

  const fee = visit && !dropFee ? [{ label: `${t('Consultation', 'কনসালটেশন')}, ${p(careDoctor(visit.doctorId)?.name ?? ['', ''])}`, amount: visit.fee }] : [];
  const tests = patientId ? view.labs.filter((l) => l.orgId === org.id && l.patientId === patientId && dhakaDate(l.at) === today && !extra.some((x) => x.label.includes(l.code))) : [];
  const lines = [...fee, ...extra];
  const sum = lines.reduce((s, l) => s + l.amount, 0);
  const total = Math.max(0, sum - discount);
  const bills = view.bills.filter((b) => b.orgId === org.id).sort((a, b) => b.at - a.at);
  const todays = bills.filter((b) => dhakaDate(b.at) === today);
  const shown = bills.find((b) => b.id === slip);
  const add = (label: string, amount: number) => setExtra([...extra, { label, amount }]);
  const reset = () => { setExtra([]); setDiscount(0); setDropFee(false); setFile(undefined); setParams({}, { replace: true }); };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const before = new Set(bills.map((b) => b.id));
    const next = await act({ type: 'bill.make', visitId: visit?.id, fileId: visit ? undefined : file?.id, lines, discount, by: f.get('by') as PayBy, trx: String(f.get('trx') ?? '') });
    const made = next?.bills.find((b) => !before.has(b.id) && b.orgId === org.id);
    if (made) { reset(); setSlip(made.id); }
  };
  const csv = () => downloadText(`bills-${today}.csv`, toCsv([['No', 'Kind', 'Patient', 'Total', 'Paid by', 'Transaction', 'Taken by'], ...todays.map((b: Bill) => [b.no, b.kind, b.patientName, b.total, b.by, b.trx, b.staff])]), 'text/csv');

  return (
    <OpsPage title={t('Billing', 'বিলিং')} action={<button type="button" className="c-btn c-btn--soft" disabled={!todays.length} onClick={csv}><Download size={17} aria-hidden="true" /> {t("Today's bills as CSV", 'আজকের বিল CSV')}</button>}>
      <div className="ops-split">
        <form className="c-card c-form" onSubmit={submit}>
          <h2 className="c-h2">{t('New bill', 'নতুন বিল')}</h2>
          {visit ? <div className="found"><button type="button" aria-pressed="true" onClick={reset}><span><strong>{visit.patientName}</strong><small>{t('Serial', 'সিরিয়াল')} {n(visit.serial)}</small></span><small>{t('Change', 'বদলান')}</small></button></div> : <FileSearch picked={file} onPick={setFile} canAdd={false} />}
          {patientId ? (
            <>
              {fee.map((l) => <div key={l.label} className="line-edit"><span>{l.label}</span><b>{money(l.amount)}</b><button type="button" className="icon-btn" aria-label={t('Remove', 'বাদ দিন')} onClick={() => setDropFee(true)}><Trash2 size={17} /></button></div>)}
              {extra.map((l, i) => <div key={`${l.label}${i}`} className="line-edit"><span>{l.label}</span><b>{money(l.amount)}</b><button type="button" className="icon-btn" aria-label={t(`Remove ${l.label}`, `${l.label} বাদ দিন`)} onClick={() => setExtra(extra.filter((_, k) => k !== i))}><Trash2 size={17} /></button></div>)}
              <div className="pick-grid">
                {tests.map((l) => <button key={l.id} type="button" className="pick" onClick={() => add(`${labTest(l.testId)!.name[0]}, ${l.code}`, labTest(l.testId)!.price)}><Plus size={15} aria-hidden="true" /> {p(labTest(l.testId)!.name)}</button>)}
                {org.services.map((s) => <button key={s.id} type="button" className="pick" onClick={() => add(s.name, s.price)}><Plus size={15} aria-hidden="true" /> {s.name}</button>)}
              </div>
              <label className="c-field"><span>{t('Discount', 'ছাড়')} (৳)</span><input className="form-input" type="number" inputMode="numeric" min={0} max={sum} value={discount || ''} onChange={(e) => setDiscount(Number(e.target.value))} /></label>
              <PayFields />
              <p className="total"><span>{t('Total', 'মোট')}</span><b>{money(total)}</b></p>
              <button type="submit" className="c-btn c-btn--primary" disabled={!lines.length || discount > sum}>{t('Take payment', 'টাকা নিন')}</button>
              <p className="c-hint">{t('bKash: check the message on your merchant phone, then type its ID. No gateway is connected yet.', 'বিকাশ: মার্চেন্ট ফোনের মেসেজ দেখে আইডি লিখুন। এখনো কোনো গেটওয়ে যুক্ত নেই।')}</p>
            </>
          ) : null}
        </form>
        <section className="c-form">
          <div className="kpis">{(Object.keys(PAY) as PayBy[]).map((x) => <div key={x} className="kpi"><span>{p(PAY[x])}</span><b>{money(todays.filter((b) => b.by === x).reduce((s, b) => s + b.total, 0))}</b></div>)}</div>
          <ul className="ops-list">
            {bills.slice(0, 40).map((b) => <li key={b.id}><b>{n(b.no)}</b><div className="grow"><strong>{b.patientName}</strong><small>{b.lines.map((l) => l.label).join(', ')}</small></div><span className="sum">{money(b.total)}</span><button type="button" className="icon-btn" aria-label={t(`Print receipt ${b.no}`, `রসিদ ${n(b.no)} প্রিন্ট`)} onClick={() => setSlip(b.id)}><Printer size={18} /></button></li>)}
          </ul>
        </section>
      </div>
      {shown ? <Sheet title={t('Receipt', 'রসিদ')} onClose={() => setSlip(undefined)} footer={<button type="button" className="c-btn c-btn--primary c-btn--block" onClick={() => window.print()}><Printer size={18} aria-hidden="true" /> {t('Print', 'প্রিন্ট')}</button>}><Slip bill={shown} /></Sheet> : null}
    </OpsPage>
  );
};

export default Billing;
