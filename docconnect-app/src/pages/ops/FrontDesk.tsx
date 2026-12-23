import { useState } from 'react';
import { Printer, Receipt, UserRoundCheck, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Chip } from '../../components/care/CareBits';
import Sheet from '../../components/doctor/Sheet';
import OpsPage from '../../components/ops/OpsPage';
import PhoneDesk, { type NewLogin } from '../../components/ops/PhoneDesk';
import Slip from '../../components/ops/Slip';
import { careDoctor } from '../../data/careData';
import { LAB_TESTS } from '../../data/labTests';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { VISIT_STATUS } from '../../lib/careStatus';
import type { PatientFile } from '../../lib/clinicTypes';

/** Type the number, pick the doctor, hand over the token. The visit is in that
 *  doctor's own list the moment the serial is given. */
const FrontDesk = () => {
  const { t, p, n, money, time } = useLang();
  const { view, act, chambers, visits, today, base, can } = useOps();
  const navigate = useNavigate();
  const [file, setFile] = useState<PatientFile>();
  const [login, setLogin] = useState<NewLogin>();
  const [ordering, setOrdering] = useState<PatientFile>();
  const [tests, setTests] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [slip, setSlip] = useState('');
  const [picked, setPicked] = useState('');
  const [only, setOnly] = useState<'all' | 'here' | 'away'>('all');
  const open = chambers.filter((c) => c.open || visits.some((v) => v.chamberId === c.id));
  const shownId = picked || visits.find((v) => v.status === 'serving')?.chamberId || open.find((c) => visits.some((v) => v.chamberId === c.id))?.id || open[0]?.id;
  const chamber = open.find((c) => c.id === shownId);
  const list = visits.filter((v) => v.chamberId === shownId);
  const waiting = list.filter((v) => v.status === 'booked');
  const inside = list.find((v) => v.status === 'serving');
  const token = visits.find((v) => v.id === slip);
  const shown = list.filter((v) => only === 'all' || (v.status === 'booked' && Boolean(v.arrived) === (only === 'here')));
  const waitingAt = (id: string) => visits.filter((v) => v.chamberId === id && v.status === 'booked').length;

  const assign = async (chamberId: string) => {
    if (!file) return;
    setBusy(true);
    const next = await act({ type: 'desk.book', fileId: file.id, chamberId });
    setBusy(false);
    const visit = next?.visits.filter((v) => v.patientId === file.patientId && v.patientName === file.name && v.chamberId === chamberId && v.date === today).sort((a, b) => b.serial - a.serial)[0];
    if (visit) { setSlip(visit.id); setPicked(chamberId); setFile(undefined); }
  };
  const order = async () => {
    if (!ordering || !(await act({ type: 'lab.order', fileId: ordering.id, tests }))) return;
    const id = ordering.id;
    setOrdering(undefined);
    setTests([]);
    if (can('money')) navigate(`${base}/billing?file=${id}`);
  };

  return (
    <OpsPage title={t('Front desk', 'ফ্রন্ট ডেস্ক')}>
      <div className="ops-split">
        <section className="c-card c-form">
          {file ? (
            <>
              <div className="c-head"><h2>{file.name}</h2><button type="button" className="icon-btn" aria-label={t('Someone else', 'অন্য কেউ')} onClick={() => { setFile(undefined); setLogin(undefined); }}><X size={20} /></button></div>
              <h3 className="c-h2">{t('Which doctor?', 'কোন ডাক্তার?')}</h3>
              <div className="found">
                {open.filter((c) => c.open).map((c) => {
                  const away = c.leave.includes(today) || view.presence[c.doctorId]?.status === 'leave';
                  return (
                    <button key={c.id} type="button" disabled={busy || away} onClick={() => assign(c.id)}>
                      <span><strong>{p(careDoctor(c.doctorId)!.name)}</strong><small>{away ? t('On leave today', 'আজ ছুটিতে') : `${time(c.start)}, ${t(`${waitingAt(c.id)} waiting`, `${n(waitingAt(c.id))} জন অপেক্ষায়`)}`}</small></span>
                      <strong>{money(c.fee)}</strong>
                    </button>
                  );
                })}
              </div>
            </>
          ) : <PhoneDesk onFile={(f, l) => { setFile(f); setLogin(l); }} onSlip={setSlip} onTests={setOrdering} />}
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
                  <div className="grow"><strong>{v.patientName}</strong><small>{v.walkIn ? t('From the desk', 'ডেস্ক থেকে') : `${time(v.time)}, ${t('booked in the app', 'অ্যাপে বুক')}`}</small></div>
                  {v.status === 'booked' ? <button type="button" className="c-btn c-btn--soft" aria-pressed={Boolean(v.arrived)} onClick={() => act({ type: 'desk.arrive', visitId: v.id })}>{v.arrived ? t('Here', 'এসেছেন') : t('Mark here', 'এসেছেন?')}</button> : <Chip tone={VISIT_STATUS[v.status].tone} label={p(VISIT_STATUS[v.status].label)} />}
                  <button type="button" className="icon-btn" aria-label={t(`Print token ${v.serial}`, `টোকেন ${n(v.serial)} প্রিন্ট`)} onClick={() => setSlip(v.id)}><Printer size={18} /></button>
                  {can('money') ? <button type="button" className="icon-btn" aria-label={t(`Bill ${v.patientName}`, `${v.patientName}-এর বিল`)} onClick={() => navigate(`${base}/billing?visit=${v.id}`)}><Receipt size={18} /></button> : null}
                </li>
              ))}
            </ul>
          ) : chamber ? <p className="c-sub">{list.length ? t('Nobody here.', 'কেউ নেই।') : t('Nobody booked today.', 'আজ কেউ বুক করেননি।')}</p> : null}
        </section>
      </div>
      {token ? (
        <Sheet title={t('Token', 'টোকেন')} onClose={() => { setSlip(''); setLogin(undefined); }} footer={<button type="button" className="c-btn c-btn--primary c-btn--block" onClick={() => window.print()}><Printer size={18} aria-hidden="true" /> {t('Print', 'প্রিন্ট')}</button>}>
          <Slip visit={token} login={login} />
        </Sheet>
      ) : null}
      {ordering ? (
        <Sheet title={t(`Tests for ${ordering.name}`, `${ordering.name}-এর পরীক্ষা`)} onClose={() => { setOrdering(undefined); setTests([]); }} footer={<button type="button" className="c-btn c-btn--primary c-btn--block" disabled={!tests.length} onClick={order}>{t('Order', 'অর্ডার')} {money(LAB_TESTS.filter((x) => tests.includes(x.id)).reduce((s, x) => s + x.price, 0))}</button>}>
          <div className="pick-grid">{LAB_TESTS.map((x) => <button key={x.id} type="button" className="pick" aria-pressed={tests.includes(x.id)} onClick={() => setTests(tests.includes(x.id) ? tests.filter((i) => i !== x.id) : [...tests, x.id])}>{p(x.name)}, {money(x.price)}</button>)}</div>
        </Sheet>
      ) : null}
    </OpsPage>
  );
};

export default FrontDesk;
