import { testOf } from '../../lib/labRules';
import { ChevronRight, FlaskConical, Lock, ScrollText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { careDoctor } from '../../data/careData';
import { ALLERGIES } from '../../data/drugs';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import type { Visit } from '../../lib/careTypes';
import { SEX } from '../../lib/clinicText';
import { personKey } from '../../lib/clinicView';

/** What this doctor may know about the person: their own notes always, and the
 *  rest only while the patient shares it. */
const PatientFacts = ({ visit }: { visit: Visit }) => {
  const { t, p, n, day } = useLang();
  const { view } = useCare();
  const key = personKey(visit);
  const person = view.persons.find((x) => x.id === key);
  const file = view.files.find((f) => f.patientId === visit.patientId);
  const rxs = view.rxs.filter((r) => personKey(r) === key && r.visitId !== visit.id).sort((a, b) => b.at - a.at);
  const labs = view.labs.filter((l) => personKey(l) === key && l.status === 'ready');
  const about = person ?? file;
  const asks = view.questions.filter((x) => (x.personId || `self:${x.ownerId}`) === key && !x.done);
  return (
    <aside className="consult-side">
      <section className="c-card">
        <h2 className="c-h2">{t('About the patient', 'রোগী সম্পর্কে')}</h2>
        {about ? <p>{about.birthYear ? `${n(Number(visit.date.slice(0, 4)) - about.birthYear)} ${t('years', 'বছর')}, ` : ''}{p(SEX[about.sex])}{about.blood ? `, ${about.blood}` : ''}</p> : null}
        {person ? (
          <>
            <p><strong>{t('Allergies', 'অ্যালার্জি')}:</strong> {person.allergies.map((a) => p(ALLERGIES[a].name)).join(', ') || t('none noted', 'কিছু নেই')}</p>
            {person.conditions ? <p><strong>{t('Illness', 'রোগ')}:</strong> {person.conditions}</p> : null}
          </>
        ) : <p className="c-sub c-inline"><Lock size={15} aria-hidden="true" /> {t('Health record not shared. Ask about allergies.', 'স্বাস্থ্য রেকর্ড শেয়ার করা নেই। অ্যালার্জি জিজ্ঞাসা করুন।')}</p>}
      </section>
      {asks.length ? <section className="c-card"><h2 className="c-h2">{t('They want to ask', 'রোগী জানতে চান')}</h2><ul className="ask-list">{asks.map((x) => <li key={x.id}>{x.text}</li>)}</ul></section> : null}
      {rxs.length || labs.length ? (
        <section className="c-card">
          <h2 className="c-h2">{t('Earlier', 'আগের')}</h2>
          {rxs.map((r) => <Link key={r.id} to={`/app/record/rx/${r.id}`} className="c-link-row"><ScrollText size={18} aria-hidden="true" /><span><strong>{r.diagnosis || t('Prescription', 'প্রেসক্রিপশন')}</strong><small>{day(r.date)}, {p(careDoctor(r.doctorId)?.name ?? ['', ''])}</small></span><ChevronRight size={17} aria-hidden="true" /></Link>)}
          {labs.map((l) => <Link key={l.id} to={`/app/record/report/${l.id}`} className="c-link-row"><FlaskConical size={18} aria-hidden="true" /><span><strong>{p(testOf(l).name)}</strong><small>{l.signedBy}</small></span><ChevronRight size={17} aria-hidden="true" /></Link>)}
        </section>
      ) : null}
    </aside>
  );
};

export default PatientFacts;
