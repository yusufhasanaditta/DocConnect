import { useState } from 'react';
import { MoreHorizontal, Printer, Receipt, UserRoundCheck, Wallet, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Chip } from '../../components/care/CareBits';
import Sheet from '../../components/doctor/Sheet';
import OpsPage from '../../components/ops/OpsPage';
import PhoneDesk from '../../components/ops/PhoneDesk';
import BillSheet from '../../components/ops/BillSheet';
import CloseDrawer from '../../components/ops/CloseDrawer';
import TokenDesk from '../../components/ops/TokenDesk';
import VisitSheet from '../../components/ops/VisitSheet';
import Slip from '../../components/ops/Slip';
import { careDoctor } from '../../data/careData';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { VISIT_STATUS } from '../../lib/careStatus';
import { menuOf } from '../../lib/labRules';
import { feeFor } from '../../lib/lineRules';
import { inLine } from '../../lib/careSlots';
import type { PatientFile, VisitReason } from '../../lib/clinicTypes';

/** Type the number, pick the doctor, hand over the token. The visit is in that
 *  doctor's own list the moment the serial is given. */
const FrontDesk = () => {
  const { t, p, n, money, time } = useLang();
  const { view, act, org, chambers, visits, today, base, can } = useOps();
  const navigate = useNavigate();
  const [file, setFile] = useState<PatientFile>();
  const [ordering, setOrdering] = useState<PatientFile>();
  const [tests, setTests] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [slip, setSlip] = useState('');
  const [picked, setPicked] = useState('');
  const [only, setOnly] = useState<'all' | 'here' | 'away'>('all');
  const [reason, setReason] = useState<VisitReason>('new');
  const [urgent, setUrgent] = useState(false);
  const [more, setMore] = useState('');
  const [bill, setBill] = useState('');
  const [closing, setClosing] = useState(false);
  const REASONS: [VisitReason, string][] = [['new', t('New problem', 'নতুন সমস্যা')], ['follow', t('Follow-up', 'ফলো-আপ')], ['report', t('Showing a report', 'রিপোর্ট দেখানো')]];
  const labMenu = org.modules.includes('lab') ? menuOf(view, org.id) : [];
  const open = chambers.filter((c) => c.open || visits.some((v) => v.chamberId === c.id));
  const shownId = picked || visits.find((v) => v.status === 'serving')?.chamberId || open.find((c) => visits.some((v) => v.chamberId === c.id))?.id || open[0]?.id;
  const chamber = open.find((c) => c.id === shownId);
  const at = (v: { status: string; hold?: boolean }) => (v.status === 'serving' ? 0 : v.status === 'done' ? 3 : v.hold ? 2 : 1);
  const list = visits.filter((v) => v.chamberId === shownId).sort((a, b) => at(a) - at(b) || (at(a) === 1 ? inLine(a, b) : a.serial - b.serial));
  const waiting = list.filter((v) => v.status === 'booked' && !v.hold);
  const picked1 = visits.find((v) => v.id === more);
  const inside = list.find((v) => v.status === 'serving');
  const token = visits.find((v) => v.id === slip);
  const shown = list.filter((v) => only === 'all' || (v.status === 'booked' && Boolean(v.arrived) === (only === 'here')));
  const waitingAt = (id: string) => visits.filter((v) => v.chamberId === id && v.status === 'booked').length;

  const assign = async (chamberId: string) => {
    if (!file) return;
    setBusy(true);
    const next = await act({ type: 'desk.book', fileId: file.id, chamberId, reason, urgent });
    setBusy(false);
    const visit = next?.visits.filter((v) => v.patientId === file.patientId && v.patientName === file.name && v.chamberId === chamberId && v.date === today).sort((a, b) => b.serial - a.serial)[0];
    if (visit) { setSlip(visit.id); setPicked(chamberId); setFile(undefined); setReason('new'); setUrgent(false); }
  };
  const order = async () => {
    if (!ordering || !(await act({ type: 'lab.order', fileId: ordering.id, tests }))) return;
    const id = ordering.id;
    setOrdering(undefined);
    setTests([]);
    if (can('money')) navigate(`${base}/billing?file=${id}`);
  };

  return (
    <OpsPage title={t('Front desk', 'ফ্রন্ট ডেস্ক')} action={can('money') ? <button type="button" className="c-btn c-btn--soft" onClick={() => setClosing(true)}><Wallet size={17} aria-hidden="true" /> {t('Close cash', 'ক্যাশ বন্ধ')}</button> : null}>
      <div className="ops-split">
        <section className="c-card c-form">
          {file ? (
            <>
              <div className="c-head"><h2>{file.name}</h2><button type="button" className="icon-btn" aria-label={t('Someone else', 'অন্য কেউ')} onClick={() => setFile(undefined)}><X size={20} /></button></div>
              <div className="seg" role="group" aria-label={t('Why they came', 'কেন এসেছেন')}>{REASONS.map(([id, name]) => <button key={id} type="button" aria-pressed={reason === id} onClick={() => setReason(id)}>{name}</button>)}</div>
              <label className="c-switch"><span>{t('Urgent, goes first', 'জরুরি, আগে যাবেন')}</span><input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} /></label>
              <h3 className="c-h2">{t('Which doctor?', 'কোন ডাক্তার?')}</h3>
              <div className="found">
                {open.filter((c) => c.open).map((c) => {
                  const away = c.leave.includes(today) || view.presence[c.doctorId]?.status === 'leave';
                  return (
                    <button key={c.id} type="button" disabled={busy || away} onClick={() => assign(c.id)}>
                      <span><strong>{p(careDoctor(c.doctorId)!.name)}</strong><small>{away ? t('On leave today', 'আজ ছুটিতে') : `${c.room ? `${t('Room', 'রুম')} ${c.room}, ` : ''}${time(c.start)}, ${t(`${waitingAt(c.id)} waiting`, `${n(waitingAt(c.id))} জন অপেক্ষায়`)}`}</small></span>
                      <strong>{money(feeFor(c, reason))}</strong>
                    </button>
                  );
                })}
              </div>
            </>
          ) : null}
          <div hidden={Boolean(file)}><PhoneDesk onFile={setFile} onSlip={setSlip} onTests={setOrdering} /></div>
        </section>

        <section className="c-form">
          <div className="pick-grid" role="group" aria-label={t('Doctor', 'ডাক্তার')}>{open.map((c) => <button key={c.id} type="button" className="pick" aria-pressed={c.id === shownId} onClick={() => setPicked(c.id)}>{p(careDoctor(c.doctorId)!.name)} {waitingAt(c.id) ? n(waitingAt(c.id)) : ''}</button>)}</div>
          {chamber ? (
            <div className="serve-card desk-serve" aria-live="polite">
              <div><p>{t('Inside now', 'এখন ভেতরে')}</p><b>{inside ? n(inside.serial) : '-'}</b></div>
              <dl><div><dt>{t('Waiting', 'অপেক্ষায়')}</dt><dd>{n(waiting.length)}</dd></div><div><dt>{t('Here', 'এসেছেন')}</dt><dd>{n(waiting.filter((v) => v.arrived).length)}</dd></div><div><dt>{t('Seen', 'দেখা হয়েছে')}</dt><dd>{n(list.filter((v) => v.status === 'done').length)}</dd></div></dl>
              <button type="button" className="c-btn c-btn--white c-btn--block" disabled={!waiting.length && !inside} onClick={() => act({ type: 'queue.next', date: today, chamberId: chamber.id })}><UserRoundCheck size={18} aria-hidden="true" /> {waiting.length ? t(`Call serial ${waiting[0].serial}`, `সিরিয়াল ${n(waiting[0].serial)} ডাকুন`) : t('Finish the last visit', 'শেষ ভিজিট সম্পন্ন করুন')}</button>
            </div>
          ) : <p className="c-sub">{t('No doctor sits here yet. Invite one under People.', 'এখনো কোনো ডাক্তার বসেন না। কর্মী ও ডাক্তার অংশ থেকে আমন্ত্রণ জানান।')}</p>}
          {list.length ? <div className="c-scroller" role="group" aria-label={t('Show', 'দেখান')}>{([['all', t('Everyone', 'সবাই')], ['here', t('Here', 'এসেছেন')], ['away', t('Not here yet', 'আসেননি')]] as const).map(([id, name]) => <button key={id} type="button" className={`c-pill${only === id ? ' is-on' : ''}`} aria-pressed={only === id} onClick={() => setOnly(id)}>{name}</button>)}</div> : null}
          {shown.length ? (
            <ul className="ops-list">
              {shown.map((v) => (
                <li key={v.id} className={v.status === 'serving' ? 'is-inside' : ''}>
                  <b>{n(v.serial)}</b>
                  <div className="grow"><strong>{v.patientName}</strong><small>{v.walkIn ? t('From the desk', 'ডেস্ক থেকে') : `${time(v.time)}, ${t('booked in the app', 'অ্যাপে বুক')}`}{v.reason && v.reason !== 'new' ? `, ${REASONS.find(([id]) => id === v.reason)![1]}` : ''}</small>{v.urgent || v.hold ? <small className="c-danger">{v.hold ? t('On hold', 'অপেক্ষায় রাখা') : t('Urgent', 'জরুরি')}</small> : null}</div>
                  {v.status === 'booked' ? <button type="button" className="c-btn c-btn--soft" aria-pressed={Boolean(v.arrived)} onClick={() => act({ type: 'desk.arrive', visitId: v.id })}>{v.arrived ? t('Here', 'এসেছেন') : t('Mark here', 'এসেছেন?')}</button> : <Chip tone={VISIT_STATUS[v.status].tone} label={p(VISIT_STATUS[v.status].label)} />}
                  <button type="button" className="icon-btn" aria-label={t(`Print token ${v.serial}`, `টোকেন ${n(v.serial)} প্রিন্ট`)} onClick={() => setSlip(v.id)}><Printer size={18} /></button>
                  {can('money') ? <button type="button" className="icon-btn" aria-label={t(`Bill ${v.patientName}`, `${v.patientName}-এর বিল`)} onClick={() => navigate(`${base}/billing?visit=${v.id}`)}><Receipt size={18} /></button> : null}
                  {v.status === 'done' ? null : <button type="button" className="icon-btn" aria-label={t(`More for ${v.patientName}`, `${v.patientName}-এর জন্য আরও`)} onClick={() => setMore(v.id)}><MoreHorizontal size={18} /></button>}
                </li>
              ))}
            </ul>
          ) : chamber ? <p className="c-sub">{list.length ? t('Nobody here.', 'কেউ নেই।') : t('Nobody booked today.', 'আজ কেউ বুক করেননি।')}</p> : null}
        </section>
      </div>
      <TokenDesk desk="reception" />
      {picked1 ? <VisitSheet visit={picked1} onClose={() => setMore('')} onBill={can('money') ? (id) => { setMore(''); setBill(id); } : undefined} /> : null}
      {bill ? <BillSheet id={bill} onClose={() => setBill('')} /> : null}
      {closing ? <CloseDrawer desk="desk" onClose={() => setClosing(false)} /> : null}
      {token ? (
        <Sheet title={t('Token', 'টোকেন')} onClose={() => setSlip('')} footer={<button type="button" className="c-btn c-btn--primary c-btn--block" onClick={() => window.print()}><Printer size={18} aria-hidden="true" /> {t('Print', 'প্রিন্ট')}</button>}>
          <Slip visit={token} />
        </Sheet>
      ) : null}
      {ordering ? (
        <Sheet title={t(`Tests for ${ordering.name}`, `${ordering.name}-এর পরীক্ষা`)} onClose={() => { setOrdering(undefined); setTests([]); }} footer={<button type="button" className="c-btn c-btn--primary c-btn--block" disabled={!tests.length} onClick={order}>{t('Order', 'অর্ডার')} {money(labMenu.filter((x) => tests.includes(x.id)).reduce((s, x) => s + x.price, 0))}</button>}>
          <div className="pick-grid">{labMenu.map((x) => <button key={x.id} type="button" className="pick" aria-pressed={tests.includes(x.id)} onClick={() => setTests(tests.includes(x.id) ? tests.filter((i) => i !== x.id) : [...tests, x.id])}>{p(x.name)}, {money(x.price)}</button>)}</div>
        </Sheet>
      ) : null}
    </OpsPage>
  );
};

export default FrontDesk;
