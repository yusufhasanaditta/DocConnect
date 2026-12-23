import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, PhoneOff, Video, VideoOff } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { DoctorPhoto } from '../../components/care/CareBits';
import { careDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import NotFound from '../NotFound';

/** The room as it will look. The camera stays on this device: no call service
 *  is connected, and the screen says so. */
const CareCall = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, p } = useLang();
  const { view } = useCare();
  const preview = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [blocked, setBlocked] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(true);

  useEffect(() => {
    if (preview.current) preview.current.srcObject = stream;
    return () => stream?.getTracks().forEach((track) => track.stop());
  }, [stream]);

  const visit = view.visits.find((v) => v.id === id);
  const doctor = careDoctor(visit?.doctorId);
  if (!visit || !doctor) return <NotFound home="/care/visits" />;

  const start = async () => {
    try {
      setStream(await navigator.mediaDevices.getUserMedia({ video: true, audio: true }));
      setBlocked(false);
    } catch {
      setBlocked(true);
    }
  };
  const flip = (kind: 'audio' | 'video', on: boolean) => {
    stream?.getTracks().filter((x) => x.kind === kind).forEach((x) => { x.enabled = on; });
    (kind === 'audio' ? setMicOn : setCameraOn)(on);
  };

  return (
    <div className="call-room">
      <h1 className="sr-only">{t('Video visit', 'ভিডিও ভিজিট')}</h1>
      <p className="call-note"><strong>{t('Preview only.', 'শুধু নমুনা।')}</strong> {t('Video calling is not connected yet. Your camera stays on this device.', 'ভিডিও কল এখনো চালু হয়নি। আপনার ক্যামেরা এই ডিভাইসেই থাকে।')}</p>
      <div className="call-them">
        <DoctorPhoto doctor={doctor} size={120} />
        <h2>{p(doctor.name)}</h2>
        <p>{visit.status === 'serving' ? t('Ready for you', 'আপনার জন্য প্রস্তুত') : t('Not here yet', 'এখনো আসেননি')}</p>
      </div>
      <div className={`call-me${stream ? ' is-live' : ''}`}>
        {stream ? <video ref={preview} autoPlay playsInline muted /> : (
          <button type="button" onClick={start}><Video size={22} aria-hidden="true" />{t('Test my camera', 'ক্যামেরা পরীক্ষা')}</button>
        )}
      </div>
      {blocked ? <p className="call-blocked" role="alert">{t('The camera is blocked. Allow it in your browser and try again.', 'ক্যামেরা বন্ধ আছে। ব্রাউজারে অনুমতি দিয়ে আবার চেষ্টা করুন।')}</p> : null}
      <div className="call-bar">
        <button type="button" disabled={!stream} aria-pressed={!micOn} aria-label={micOn ? t('Mute', 'মাইক বন্ধ') : t('Unmute', 'মাইক চালু')} onClick={() => flip('audio', !micOn)}>{micOn ? <Mic size={22} /> : <MicOff size={22} />}</button>
        <button type="button" disabled={!stream} aria-pressed={!cameraOn} aria-label={cameraOn ? t('Turn camera off', 'ক্যামেরা বন্ধ') : t('Turn camera on', 'ক্যামেরা চালু')} onClick={() => flip('video', !cameraOn)}>{cameraOn ? <Video size={22} /> : <VideoOff size={22} />}</button>
        <button type="button" className="call-end" aria-label={t('Leave', 'বের হোন')} onClick={() => navigate(`/care/visits/${visit.id}`, { replace: true })}><PhoneOff size={22} /></button>
      </div>
    </div>
  );
};

export default CareCall;
