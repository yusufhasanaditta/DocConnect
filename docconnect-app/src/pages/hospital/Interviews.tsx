import { useState } from 'react';
import { CalendarCheck, CalendarPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EmptyState, TopBar } from '../../components/doctor/Primitives';
import { useHiring } from '../../hooks/useJobs';
import { useLang } from '../../hooks/usePrefs';
import type { JobInterview } from '../../lib/clinicTypes';

const Interviews = () => {
  const navigate = useNavigate();
  const { t, n, time, dateOf } = useLang();
  const [held, setHeld] = useState(false);
  const all = useHiring().applies.flatMap((x) => (x.interview ? [{ x, at: x.interview as JobInterview }] : [])).sort((a, b) => `${a.at.date}${a.at.time}`.localeCompare(`${b.at.date}${b.at.time}`));
  const coming = all.filter(({ x, at }) => x.stage === 'Interview' && !at.met);
  const shown = held ? all.filter((i) => !coming.includes(i)).reverse() : coming;
  return (
    <div className="screen screen--wide">
      <TopBar title={t('Interviews', 'সাক্ষাৎকার')} subtitle={t(`${coming.length} coming`, `${n(coming.length)}টি সামনে`)} right={<button type="button" className="text-link" onClick={() => navigate('/hospital/interviews/new')}><CalendarPlus size={15} aria-hidden="true" /> {t('New', 'নতুন')}</button>} />
      <div className="screen-pad screen-top work-page">
        <div className="seg" role="group" aria-label={t('Show', 'দেখান')}><button type="button" aria-pressed={!held} onClick={() => setHeld(false)}>{t('Coming', 'সামনে')}</button><button type="button" aria-pressed={held} onClick={() => setHeld(true)}>{t('Held', 'হয়ে গেছে')}</button></div>
        {shown.length ? <div className="card-list">{shown.map(({ x, at }) => (
          <button key={x.id} type="button" className="interview-card" onClick={() => navigate(`/hospital/applicants/${x.id}`)}>
            <span className="interview-date"><span className="interview-day">{dateOf(at.date, { day: 'numeric' })}</span><span className="interview-month">{dateOf(at.date, { month: 'short' })}</span></span>
            <span className="interview-body"><span className="interview-name">{x.name}</span><span className="interview-meta">{x.jobTitle}</span><span className="interview-when">{time(at.time)}{at.minutes ? `, ${t(`${at.minutes} minutes`, `${n(at.minutes)} মিনিট`)}` : ''}, {at.online ? t('video call', 'ভিডিও কল') : at.place}</span></span>
          </button>
        ))}</div> : <EmptyState icon={<CalendarCheck size={26} />} title={held ? t('None held yet', 'এখনো কোনোটি হয়নি') : t('No interviews ahead', 'সামনে কোনো সাক্ষাৎকার নেই')} note={t('Set one from an applicant or with New.', 'আবেদনকারীর পাতা থেকে বা "নতুন" দিয়ে ঠিক করুন।')} />}
      </div>
    </div>
  );
};

export default Interviews;
