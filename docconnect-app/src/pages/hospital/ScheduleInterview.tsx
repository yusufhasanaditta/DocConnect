import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { TopBar } from '../../components/doctor/Primitives';
import { careDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useHiring } from '../../hooks/useJobs';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { dhakaDate } from '../../lib/careSlots';
import { NEXT_STAGE } from '../../lib/selfRules';

/** A new interview or a new time for one. The doctor sees it at once. */
const ScheduleInterview = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const { t, p } = useLang();
  const { view, act } = useCare();
  const today = dhakaDate(useNow());
  const people = useHiring().applies.filter((x) => NEXT_STAGE[x.stage].includes('Interview'));
  const [who, setWho] = useState(params.get('applicant') ?? '');
  const x = people.find((a) => a.id === who);
  const was = x?.interview;
  const [online, setOnline] = useState(was?.online ?? false);
  const own = view.orgs.find((o) => o.id === view.me.id)?.doctors.flatMap((id) => careDoctor(id) ?? []) ?? [];
  const [panel, setPanel] = useState(was?.panel ?? []);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? '');
    if (x && await act({ type: 'job.stage', id: x.id, stage: 'Interview', note: '', interview: { date: get('date'), time: get('time'), minutes: Number(get('minutes')), online, place: get('place').trim(), note: get('note'), panel } })) {
      toast(t('Interview set. The doctor can see it now', 'সাক্ষাৎকার ঠিক হয়েছে। ডাক্তার এখনই দেখতে পাবেন'));
      navigate(`/hospital/applicants/${x.id}`, { replace: true });
    }
  };
  return (
    <>
      <div className="screen">
        <TopBar title={was ? t('Change the interview', 'সাক্ষাৎকার বদলান') : t('Set an interview', 'সাক্ষাৎকার ঠিক করুন')} subtitle={x?.jobTitle} />
        <form id="interview" key={who} className="screen-pad work-page c-form" onSubmit={submit}>
          <label className="c-field"><span>{t('Applicant', 'আবেদনকারী')}</span><select className="form-input" required value={x ? who : ''} onChange={(e) => setWho(e.target.value)}><option value="">{people.length ? t('Choose', 'বেছে নিন') : t('Nobody is waiting for an interview', 'সাক্ষাৎকারের জন্য কেউ নেই')}</option>{people.map((a) => <option key={a.id} value={a.id}>{a.name}, {a.jobTitle}</option>)}</select></label>
          <div className="two-col">
            <label className="c-field"><span>{t('Date', 'তারিখ')}</span><input className="form-input" type="date" name="date" min={today} required defaultValue={was && was.date >= today ? was.date : ''} /></label>
            <label className="c-field"><span>{t('Time', 'সময়')}</span><input className="form-input" type="time" name="time" required defaultValue={was?.time ?? '11:00'} /></label>
          </div>
          <label className="c-field"><span>{t('How long', 'কতক্ষণ')}</span><select className="form-input" name="minutes" defaultValue={was?.minutes ?? 30}>{[15, 30, 45, 60].map((m) => <option key={m} value={m}>{t(`${m} minutes`, `${m} মিনিট`)}</option>)}</select></label>
          <div className="seg" role="group" aria-label={t('Where', 'কোথায়')}><button type="button" aria-pressed={!online} onClick={() => setOnline(false)}>{t('In person', 'সামনাসামনি')}</button><button type="button" aria-pressed={online} onClick={() => setOnline(true)}>{t('Video call', 'ভিডিও কল')}</button></div>
          {online
            ? <label className="c-field"><span>{t('Link of the call', 'কলের লিংক')}</span><input className="form-input" type="url" name="place" key="link" required maxLength={200} pattern="https://.*" placeholder="https://meet.google.com/…" defaultValue={was?.online ? was.place : ''} /><small className="c-hint">{t('Make the call in Google Meet or Zoom and paste its link here.', 'গুগল মিট বা জুমে কল তৈরি করে লিংকটি এখানে দিন।')}</small></label>
            : <label className="c-field"><span>{t('Room', 'কক্ষ')}</span><input className="form-input" name="place" key="room" required maxLength={200} placeholder={t('Board room, level 4', 'বোর্ড রুম, ৪র্থ তলা')} defaultValue={was?.online ? '' : was?.place} /></label>}
          {own.length ? <fieldset className="c-field"><legend>{t('Who will be there', 'কে কে থাকবেন')}</legend><div className="c-pills">{own.map((d) => <button key={d.id} type="button" className="c-pill" aria-pressed={panel.includes(d.name[0])} onClick={() => setPanel((l) => (l.includes(d.name[0]) ? l.filter((y) => y !== d.name[0]) : [...l, d.name[0]]))}>{p(d.name)}</button>)}</div></fieldset> : null}
          <label className="c-field"><span>{t('Message to the doctor', 'ডাক্তারের জন্য বার্তা')}</span><textarea className="form-input" name="note" rows={3} maxLength={400} defaultValue={was?.note} /></label>
        </form>
      </div>
      <div className="sticky-actions"><button type="submit" form="interview" className="btn-primary" disabled={!x}>{was ? t('Save the new time', 'নতুন সময় রাখুন') : t('Set the interview', 'সাক্ষাৎকার ঠিক করুন')}</button></div>
    </>
  );
};

export default ScheduleInterview;
