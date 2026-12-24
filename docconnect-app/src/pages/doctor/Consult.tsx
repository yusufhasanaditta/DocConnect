import { useState } from 'react';
import { CheckCircle2, FolderOpen, Printer, Receipt, Send, UserRoundCheck, Video } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { TopBar } from '../../components/doctor/Primitives';
import Printable from '../../components/health/Printable';
import RxPaper from '../../components/health/RxPaper';
import FeeSheet from '../../components/practice/FeeSheet';
import PatientFacts from '../../components/practice/PatientFacts';
import PrivateNote from '../../components/practice/PrivateNote';
import RxEditor from '../../components/practice/RxEditor';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { personKey } from '../../lib/person';
import NotFound from '../NotFound';

const Consult = () => {
  const { id } = useParams();
  const { t, n, time } = useLang();
  const { view, act } = useCare();
  const navigate = useNavigate();
  const visit = view.visits.find((v) => v.id === id && v.doctorId === view.me.id);
  const rx = view.rxs.find((r) => r.visitId === id);
  const [editing, setEditing] = useState(false);
  const [taking, setTaking] = useState(false);
  if (!visit || visit.status === 'cancelled') return <NotFound home="/app/patients" />;

  const next = async () => {
    const after = await act({ type: 'queue.next', date: visit.date, chamberId: visit.chamberId });
    const now = after?.visits.find((v) => v.doctorId === after.me.id && v.status === 'serving');
    if (after) navigate(now ? `/app/consult/${now.id}` : '/app/patients', { replace: true });
  };
  const isBooked = visit.status === 'booked';

  return (
    <div className="screen screen--wide">
      <TopBar title={t('Consultation', 'কনসালটেশন')} onBack={() => navigate('/app/patients')} right={<Link to={`/app/patients/${encodeURIComponent(personKey(visit))}`} className="icon-btn" aria-label={t('Open the patient record', 'রোগীর রেকর্ড খুলুন')}><FolderOpen size={20} /></Link>} />
      <div className="screen-pad work-page">
        <div className="consult">
          <div className="c-form">
            <div className="pt-head"><b>{n(visit.serial)}</b><div><h2>{visit.patientName}</h2><p className="c-sub">{time(visit.time)}{visit.mode === 'video' ? `, ${t('video visit', 'ভিডিও ভিজিট')}` : ''}</p></div></div>
            {visit.mode === 'video' && visit.status === 'serving' ? <p className="c-inline c-sub"><Video size={17} aria-hidden="true" /> {t('The patient is in the video room. Live video is not connected in this demo.', 'রোগী ভিডিও রুমে আছেন। এই ডেমোতে আসল ভিডিও যুক্ত নেই।')}</p> : null}
            {isBooked ? (
              <div className="c-card"><p className="c-body">{t('Call this patient in to begin.', 'শুরু করতে রোগীকে ডাকুন।')}</p><br /><button type="button" className="c-btn c-btn--primary c-btn--block" onClick={() => act({ type: 'queue.next', date: visit.date, chamberId: visit.chamberId, visitId: visit.id })}><UserRoundCheck size={18} aria-hidden="true" /> {t(`Call serial ${visit.serial}`, `সিরিয়াল ${n(visit.serial)} ডাকুন`)}</button></div>
            ) : rx && !editing ? (
              <>
                <p className="c-inline"><CheckCircle2 size={19} aria-hidden="true" /> {rx.dispensed ? t('Dispensed by a pharmacy, so it can no longer change.', 'ফার্মেসি ওষুধ দিয়ে দিয়েছে, তাই আর বদলানো যাবে না।') : t('Sent to the patient.', 'রোগীর কাছে পাঠানো হয়েছে।')}</p>
                <div className="doc-actions">
                  {visit.status === 'serving' ? <button type="button" className="c-btn c-btn--primary" onClick={next}><UserRoundCheck size={18} aria-hidden="true" /> {t('Finish, call next', 'শেষ, পরের জন')}</button> : null}
                  {rx.dispensed ? null : <button type="button" className="c-btn c-btn--soft" onClick={() => setEditing(true)}>{t('Change it', 'বদলান')}</button>}
                  <button type="button" className="c-btn c-btn--soft" onClick={() => window.print()}><Printer size={18} aria-hidden="true" /> {t('Print', 'প্রিন্ট')}</button>
                  <Link to={`/app/referrals?visit=${visit.id}`} className="c-btn c-btn--soft"><Send size={18} aria-hidden="true" /> {t('Refer', 'রেফার')}</Link>
                  {visit.orgId ? view.post?.orgId === visit.orgId ? <Link to="/app/clinic/billing" className="c-btn c-btn--soft"><Receipt size={18} aria-hidden="true" /> {t('Bills', 'বিল')}</Link> : null : <button type="button" className="c-btn c-btn--soft" onClick={() => setTaking(true)}><Receipt size={18} aria-hidden="true" /> {t('Fee', 'ফি')}</button>}
                </div>
                <Printable><RxPaper rx={rx} /></Printable>
                <PrivateNote key={rx.id} about={rx.id} />
              </>
            ) : (
              <>
                <RxEditor key={visit.id} visit={visit} onSaved={() => setEditing(false)} />
                {visit.status === 'serving' ? <button type="button" className="c-btn c-btn--quiet" onClick={next}>{t('Finish without a prescription', 'প্রেসক্রিপশন ছাড়াই শেষ')}</button> : null}
              </>
            )}
          </div>
          <PatientFacts visit={visit} />
        </div>
      </div>
      {taking ? <FeeSheet visit={visit} onClose={() => setTaking(false)} /> : null}
    </div>
  );
};

export default Consult;
