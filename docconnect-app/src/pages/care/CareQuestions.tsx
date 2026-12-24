import { useState, type FormEvent } from 'react';
import { HelpCircle, Plus } from 'lucide-react';
import CareTop from '../../components/care/CareTop';
import PersonPick from '../../components/care/PersonPick';
import Sheet from '../../components/doctor/Sheet';
import { careDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import type { Question } from '../../lib/clinicTypes';

/** What to ask at the next visit, written while it is still in mind. Not a
 *  message: the doctor sees it only once the visit has begun. */
const CareQuestions = () => {
  const { t, p } = useLang();
  const { view, act, signedIn } = useCare();
  const [form, setForm] = useState<Question | 'new'>();
  const old = form === 'new' ? undefined : form;
  const seen = [...new Set(view.visits.map((v) => v.doctorId))];
  const rows = [...view.questions].sort((a, b) => Number(a.done) - Number(b.done) || b.at - a.at);
  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (await act({ type: 'question.save', question: { id: old?.id, personId: f.personId, doctorId: f.doctorId ?? '', text: f.text, answer: f.answer ?? '', done: Boolean(f.answer) || old?.done === true } })) setForm(undefined);
  };
  return (
    <div className="screen care-screen">
      <CareTop title={t('Questions for the doctor', 'ডাক্তারকে যা জিজ্ঞাসা করব')} />
      <div className="care-pad care-narrow health-page">
        <button type="button" className="c-btn c-btn--primary" disabled={!signedIn} onClick={() => setForm('new')}><Plus size={18} aria-hidden="true" /> {t('Add a question', 'প্রশ্ন যোগ করুন')}</button>
        {rows.length ? (
          <ul className="ops-list">{rows.map((x) => <li key={x.id}>
            <input type="checkbox" className="ask-tick" checked={x.done} aria-label={t(`Asked: ${x.text}`, `জিজ্ঞাসা করেছি: ${x.text}`)} onChange={() => act({ type: 'question.save', question: { ...x, done: !x.done } })} />
            <button type="button" className="ops-open grow" onClick={() => setForm(x)}><strong>{x.text}</strong>{x.doctorId ? <small>{p(careDoctor(x.doctorId)?.name ?? ['', ''])}</small> : null}{x.answer ? <small>{t('Answer', 'উত্তর')}: {x.answer}</small> : null}</button>
          </li>)}</ul>
        ) : <div className="c-empty"><HelpCircle size={28} aria-hidden="true" /><h2>{t('Never forget what to ask', 'যা জিজ্ঞাসা করার ছিল, ভুলবেন না')}</h2><p>{t('Write it down now, tick it off in the chamber, and note the answer.', 'এখন লিখুন, চেম্বারে টিক দিন, উত্তরটাও লিখে রাখুন।')}</p></div>}
        <p className="c-hint">{t('Your doctor sees these only during your visit.', 'শুধু ভিজিটের সময় ডাক্তার এগুলো দেখেন।')}</p>
      </div>
      {form ? (
        <Sheet title={t('Question', 'প্রশ্ন')} onClose={() => setForm(undefined)} footer={<button type="submit" form="question" className="c-btn c-btn--primary c-btn--block">{t('Save', 'রাখুন')}</button>}>
          <form id="question" className="c-form" onSubmit={save}>
            <label className="c-field"><span>{t('What do you want to ask?', 'কী জিজ্ঞাসা করবেন?')}</span><textarea className="form-input" name="text" rows={3} required maxLength={300} defaultValue={old?.text} /></label>
            <PersonPick value={old?.personId} />
            {seen.length ? <label className="c-field"><span>{t('Doctor', 'ডাক্তার')}</span><select className="form-input" name="doctorId" defaultValue={old?.doctorId ?? ''}><option value="">{t('Any doctor', 'যেকোনো ডাক্তার')}</option>{seen.map((id) => <option key={id} value={id}>{p(careDoctor(id)?.name ?? ['', ''])}</option>)}</select></label> : null}
            {old ? <label className="c-field"><span>{t('What the doctor said', 'ডাক্তার যা বললেন')}</span><textarea className="form-input" name="answer" rows={3} maxLength={600} defaultValue={old.answer} /></label> : null}
            {old ? <button type="button" className="c-btn c-btn--quiet c-danger" onClick={() => { act({ type: 'question.drop', id: old.id }); setForm(undefined); }}>{t('Delete', 'মুছুন')}</button> : null}
          </form>
        </Sheet>
      ) : null}
    </div>
  );
};

export default CareQuestions;
