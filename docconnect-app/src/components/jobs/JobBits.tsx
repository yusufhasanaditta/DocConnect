import { useState, type FormEvent } from 'react';
import { CalendarDays, MapPin, Send, Video } from 'lucide-react';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { useNow } from '../../hooks/useNow';
import { useStamp } from '../../hooks/useStamp';
import { dhakaDate } from '../../lib/careSlots';
import { JOB_STAGE } from '../../lib/careStatus';
import type { Pair } from '../../data/careData';
import type { JobApply, JobInterview, JobPost, JobStage } from '../../lib/clinicTypes';
import { Tag } from '../doctor/Primitives';

export const StageTag = ({ stage }: { stage: JobStage }) => {
  const { p } = useLang();
  return <Tag tone={JOB_STAGE[stage].tone}>{p(JOB_STAGE[stage].label)}</Tag>;
};

/** One row of filters with counts. `null` is everything. */
export const PickRow = <T extends string>({ options, value, onChange, all, name }: { options: readonly (readonly [T, Pair, number?])[]; value: T | null; onChange: (v: T | null) => void; all: string; name: string }) => {
  const { p, n } = useLang();
  return (
    <div className="filter-row" role="group" aria-label={name}>
      <button type="button" className={`filter-chip${value === null ? ' is-active' : ''}`} aria-pressed={value === null} onClick={() => onChange(null)}>{all}</button>
      {options.map(([id, label, count]) => <button key={id} type="button" className={`filter-chip${value === id ? ' is-active' : ''}`} aria-pressed={value === id} onClick={() => onChange(id)}>{p(label)}{count === undefined ? '' : ` ${n(count)}`}</button>)}
    </div>
  );
};

/** Days left to apply. Nothing when there is no last day or it has passed. */
export const DaysLeft = ({ job }: { job: JobPost }) => {
  const { t, n } = useLang();
  const today = dhakaDate(useNow());
  if (job.state !== 'Active' || !job.deadline || job.deadline < today) return null;
  const days = Math.round((Date.parse(job.deadline) - Date.parse(today)) / 86_400_000);
  return <span className={`deadline-chip${days <= 5 ? ' is-soon' : ''}`}>{days ? t(`${days} ${days === 1 ? 'day' : 'days'} left`, `${n(days)} দিন বাকি`) : t('Last day', 'শেষ দিন')}</span>;
};

export const InterviewCard = ({ at }: { at: JobInterview }) => {
  const { t, n, day, time } = useLang();
  const link = at.online && /^https:\/\//.test(at.place) ? at.place : '';
  return (
    <section className="c-card interview-box">
      <h2 className="c-h2"><CalendarDays size={18} aria-hidden="true" /> {t('Interview', 'সাক্ষাৎকার')}</h2>
      <p><strong>{day(at.date)}, {time(at.time)}</strong>{at.minutes ? `, ${t(`${at.minutes} minutes`, `${n(at.minutes)} মিনিট`)}` : ''}</p>
      <p>{at.online ? <Video size={16} aria-hidden="true" /> : <MapPin size={16} aria-hidden="true" />} {link ? <a href={link} target="_blank" rel="noreferrer">{t('Join the video call', 'ভিডিও কলে যোগ দিন')}</a> : at.place}</p>
      {at.panel?.length ? <p className="c-sub">{t('With', 'থাকবেন')} {at.panel.join(', ')}</p> : null}
      {at.note ? <p>{at.note}</p> : null}
      {at.met ? <p className="c-hint">{t('This interview has been held.', 'সাক্ষাৎকারটি হয়ে গেছে।')}</p> : null}
    </section>
  );
};

/** Every step with who made it and when, newest last. */
export const StageLog = ({ apply }: { apply: JobApply }) => {
  const { p } = useLang();
  const stamp = useStamp();
  return (
    <ol className="stage-log">
      {apply.log.map((x, i) => <li key={i}><strong>{p(JOB_STAGE[x.stage].label)}</strong><small>{stamp(x.at)}, {x.by}</small>{x.note ? <p>{x.note}</p> : null}</li>)}
    </ol>
  );
};

/** The doctor and the hospital about this one application. */
export const JobTalk = ({ apply, side }: { apply: JobApply; side: 'doctor' | 'place' }) => {
  const { t } = useLang();
  const { act } = useCare();
  const stamp = useStamp();
  const [words, setWords] = useState('');
  const say = async (e: FormEvent) => {
    e.preventDefault();
    if (words.trim() && await act({ type: 'job.say', id: apply.id, text: words.trim() })) setWords('');
  };
  return (
    <section className="c-card c-form" id="talk">
      <h2 className="c-h2">{t('Messages', 'বার্তা')}</h2>
      {apply.says.length ? <ul className="ref-talk">{apply.says.map((x, i) => <li key={i} className={x.from === side ? 'is-mine' : ''}><p>{x.text}</p><small>{stamp(x.at)}</small></li>)}</ul> : <p className="c-sub">{t('Nothing said yet.', 'এখনো কোনো কথা হয়নি।')}</p>}
      <form className="claim" onSubmit={say}><label className="c-field"><span>{t('Message', 'বার্তা')}</span><input className="form-input" value={words} maxLength={1000} onChange={(e) => setWords(e.target.value)} /></label><button type="submit" className="c-btn c-btn--primary" disabled={!words.trim()}><Send size={17} aria-hidden="true" /> {t('Send', 'পাঠান')}</button></form>
    </section>
  );
};
