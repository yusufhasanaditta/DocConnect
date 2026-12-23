import { Link, useParams } from 'react-router-dom';
import { DoctorChip } from '../../components/care/CareBits';
import CareTop from '../../components/care/CareTop';
import Thread from '../../components/care/Thread';
import { careDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import NotFound from '../NotFound';

const CareChat = () => {
  const { id } = useParams();
  const { t, p } = useLang();
  const { view, act, signedIn } = useCare();
  const doctor = careDoctor(id);
  if (!doctor) return <NotFound home="/care/messages" />;
  return (
    <div className="chat-screen">
      <CareTop title={p(doctor.name)} right={<DoctorChip status={view.presence[doctor.id].status} />} />
      {signedIn ? (
        <Thread
          messages={view.messages.filter((m) => m.doctorId === doctor.id)} me="patient"
          note={t('Not for emergencies. If it is urgent, call 999.', 'জরুরি অবস্থার জন্য নয়। জরুরি হলে ৯৯৯-এ কল করুন।')}
          onSend={(text) => act({ type: 'message.send', doctorId: doctor.id, patientId: view.me.id, text })}
        />
      ) : <div className="c-empty"><h2>{t('Sign in to write', 'লিখতে সাইন ইন করুন')}</h2><Link className="c-btn c-btn--primary" to="/care/me">{t('Sign in', 'সাইন ইন')}</Link></div>}
    </div>
  );
};

export default CareChat;
