import { useState } from 'react';
import { Printer, Receipt, UserRoundCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Chip } from '../../components/care/CareBits';
import Sheet from '../../components/doctor/Sheet';
import FileSearch from '../../components/ops/FileSearch';
import OpsPage from '../../components/ops/OpsPage';
import Slip from '../../components/ops/Slip';
import { careDoctor } from '../../data/careData';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { VISIT_STATUS } from '../../lib/careStatus';
import type { PatientFile } from '../../lib/clinicTypes';

/** Find the person, pick the doctor, hand over the token. The visit is in that
 *  doctor's own list the moment the serial is given. */
const FrontDesk = () => {
  const { t, p, n, money, time } = useLang();
  const { view, act, chambers, visits, today, base, can } = useOps();
  const navigate = useNavigate();
  const [file, setFile] = useState<PatientFile>();
  const [busy, setBusy] = useState(false);
  const [slip, setSlip] = useState('');
  const [picked, setPicked] = useState('');
  const open = chambers.filter((c) => c.open || visits.some((v) => v.chamberId === c.id));
  const shownId = picked || visits.find((v) => v.status === 'serving')?.chamberId || open.find((c) => visits.some((v) => v.chamberId === c.id))?.id || open[0]?.id;
  const chamber = open.find((c) => c.id === shownId);
  const list = visits.filter((v) => v.chamberId === shownId);
  const waiting = list.filter((v) => v.status === 'booked');
  const inside = list.find((v) => v.status === 'serving');
  const token = visits.find((v) => v.id === slip);

  const assign = async (chamberId: string) => {
    if (!file) return;
    setBusy(true);
    const next = await act({ type: 'desk.book', fileId: file.id, chamberId });
    setBusy(false);
    const visit = next?.visits.filter((v) => v.patientId === file.patientId && v.patientName === file.name && v.chamberId === chamberId && v.date === today).sort((a, b) => b.serial - a.serial)[0];
    if (visit) { setSlip(visit.id); setPicked(chamberId); setFile(undefined); }
  };

  return (
    <OpsPage title={t('Front desk', 'ফ্রন্ট ডেস্ক')}>
      <div className="ops-split">
        <section className="c-card c-form">
          <h2 className="c-h2">{t('Give a serial', 'সিরিয়াল দিন')}</h2>
          <FileSearch picked={file} onPick={setFile} />
          {file ? (
            <div className="found">
              <h3 className="c-h2">{t('Which doctor?', 'কোন ডাক্তার?')}</h3>
              {open.filter((c) => c.open).map((c) => {
                const away = c.leave.includes(today) || view.presence[c.doctorId]?.status === 'leave';
                return (
                  <button key={c.id} type="button" disabled={busy || away} onClick={() => assign(c.id)}>
                    <span><strong>{p(careDoctor(c.doctorId)!.name)}</strong><small>{away ? t('On leave today', 'আজ ছুটিতে') : `${time(c.start)}, ${t(`${visits.filter((v) => v.chamberId === c.id && v.status === 'booked').length} waiting`, `${n(visits.filter((v) => v.chamberId === c.id && v.status === 'booked').length)} জন অপেক্ষায়`)}`}</small></span>
                    <strong>{money(c.fee)}</strong>
                  </button>
                );
              })}
            </div>
          ) : null}
        </section>

        <section className="c-form">
          <div className="pick-grid" role="group" aria-label={t('Doctor', 'ডাক্তার')}>{open.map((c) => <button key={c.id} type="button" className="pick" aria-pressed={c.id === shownId} onClick={() => setPicked(c.id)}>{p(careDoctor(c.doctorId)!.name)}</button>)}</div>
          {chamber ? (
            <div className="queue-card" aria-live="polite">
              <h2>{inside ? t(`Serial ${inside.serial} is inside`, `সিরিয়াল ${n(inside.serial)} ভেতরে`) : t('Nobody is inside', 'ভেতরে কেউ নেই')}</h2>
              <button type="button" className="c-btn c-btn--primary" disabled={!waiting.length && !inside} onClick={() => act({ type: 'queue.next', date: today, chamberId: chamber.id })}><UserRoundCheck size={18} aria-hidden="true" /> {waiting.length ? t(`Call serial ${waiting[0].serial}`, `সিরিয়াল ${n(waiting[0].serial)} ডাকুন`) : t('Finish the last visit', 'শেষ ভিজিট সম্পন্ন করুন')}</button>
            </div>
          ) : <p className="c-sub">{t('No doctor sits here yet. Invite one under People.', 'এখনো কোনো ডাক্তার বসেন না। কর্মী ও ডাক্তার অংশ থেকে আমন্ত্রণ জানান।')}</p>}
          {list.length ? (
            <ul className="ops-list">
              {list.map((v) => (
                <li key={v.id} className={v.status === 'serving' ? 'is-inside' : ''}>
                  <b>{n(v.serial)}</b>
                  <div className="grow"><strong>{v.patientName}</strong><small>{v.walkIn ? t('From the desk', 'ডেস্ক থেকে') : `${time(v.time)}, ${t('booked in the app', 'অ্যাপে বুক')}`}</small></div>
                  {v.status === 'booked' ? <button type="button" className={`c-btn ${v.arrived ? 'c-btn--soft is-on' : 'c-btn--soft'}`} aria-pressed={Boolean(v.arrived)} onClick={() => act({ type: 'desk.arrive', visitId: v.id })}>{v.arrived ? t('Here', 'এসেছেন') : t('Mark here', 'এসেছেন?')}</button> : <Chip tone={VISIT_STATUS[v.status].tone} label={p(VISIT_STATUS[v.status].label)} />}
                  <button type="button" className="icon-btn" aria-label={t(`Print token ${v.serial}`, `টোকেন ${n(v.serial)} প্রিন্ট`)} onClick={() => setSlip(v.id)}><Printer size={18} /></button>
                  {can('money') ? <button type="button" className="icon-btn" aria-label={t(`Bill ${v.patientName}`, `${v.patientName}-এর বিল`)} onClick={() => navigate(`${base}/billing?visit=${v.id}`)}><Receipt size={18} /></button> : null}
                </li>
              ))}
            </ul>
          ) : chamber ? <p className="c-sub">{t('Nobody booked today.', 'আজ কেউ বুক করেননি।')}</p> : null}
        </section>
      </div>
      {token ? (
        <Sheet title={t('Token', 'টোকেন')} onClose={() => setSlip('')} footer={<button type="button" className="c-btn c-btn--primary c-btn--block" onClick={() => window.print()}><Printer size={18} aria-hidden="true" /> {t('Print', 'প্রিন্ট')}</button>}>
          <Slip visit={token} />
        </Sheet>
      ) : null}
    </OpsPage>
  );
};

export default FrontDesk;
