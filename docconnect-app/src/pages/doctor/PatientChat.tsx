import { useParams } from 'react-router-dom';
import { TopBar } from '../../components/doctor/Primitives';
import Thread from '../../components/care/Thread';
import { useCare } from '../../context/careContext';
import NotFound from '../NotFound';

const PatientChat = () => {
  const { id = '' } = useParams();
  const { view, act } = useCare();
  const messages = view.messages.filter((m) => m.patientId === id);
  const name = messages[0]?.patientName ?? view.visits.find((v) => v.patientId === id)?.patientName;
  if (!name) return <NotFound home="/app/patients" />;
  return (
    <div className="chat-screen">
      <TopBar title={name} subtitle="Patient" />
      <Thread
        messages={messages} me="doctor" note="Only you and this patient can read this."
        onSend={(text) => act({ type: 'message.send', doctorId: view.me.id, patientId: id, text })}
      />
    </div>
  );
};

export default PatientChat;
