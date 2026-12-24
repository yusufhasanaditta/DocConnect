import { testOf } from '../../lib/labRules';
import { FileText, FlaskConical } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Chip } from '../../components/care/CareBits';
import { EmptyState, TopBar } from '../../components/doctor/Primitives';
import { flagOf } from '../../data/labTests';
import { useCare } from '../../context/careContext';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { LAB_STATUS } from '../../lib/clinicText';
import type { LabJob } from '../../lib/clinicTypes';
import { personKey, uidOf } from '../../lib/person';

/** The name opens the person and everything before; the button opens this
 *  one report. */
const LabInbox = () => {
  const { t, p, n, ago } = useLang();
  const { view } = useCare();
  const now = useNow();
  const mine = view.labs.filter((l) => l.doctorId === view.me.id);
  const ready = mine.filter((l) => l.status === 'ready').sort((a, b) => Number(a.seen) - Number(b.seen) || b.readyAt - a.readyAt);
  const pending = mine.filter((l) => l.status !== 'ready').sort((a, b) => b.at - a.at);
  const oddOnes = (l: LabJob) => testOf(l).fields.filter((f, i) => ['low', 'high'].includes(flagOf(f, l.values[i] ?? ''))).length;
  const who = (l: LabJob) => {
    const isKnown = view.visits.some((v) => v.doctorId === view.me.id && personKey(v) === personKey(l));
    return isKnown ? <Link to={`/app/patients/${encodeURIComponent(personKey(l))}`}>{l.patientName}</Link> : l.patientName;
  };
  return (
    <div className="screen screen--wide">
      <TopBar title={t('Lab reports', 'ল্যাব রিপোর্ট')} />
      <div className="screen-pad work-page">
        <div className="lab-grid">
          {ready.map((l) => {
            const odd = oddOnes(l);
            return (
              <article key={l.id} id={l.id} className={`c-card lab-card${l.seen ? '' : ' is-new'}`}>
                <span className="line-icon"><FlaskConical size={22} aria-hidden="true" /></span>
                <div><h3>{who(l)}</h3><p>{p(testOf(l).name)}, {ago(l.readyAt, Math.max(now, l.readyAt))}</p>{l.patientId ? <p>{uidOf(l.patientId)}</p> : null}
                  <div className="c-chips">{l.seen ? null : <Chip tone="video" label={t('New', 'নতুন')} />}{odd ? <Chip tone="full" label={t(`${odd} outside range`, `${n(odd)}টি সীমার বাইরে`)} /> : null}</div></div>
                <Link to={`/app/record/report/${l.id}`} className="c-btn c-btn--soft c-btn--block"><FileText size={17} aria-hidden="true" /> {t('Open report', 'রিপোর্ট খুলুন')}</Link>
              </article>
            );
          })}
        </div>
        {ready.length ? null : <EmptyState icon={<FlaskConical size={26} />} title={t('No reports yet', 'এখনো রিপোর্ট নেই')} note={t('Signed results of tests you asked for arrive here.', 'আপনার দেওয়া পরীক্ষার অনুমোদিত ফল এখানে আসবে।')} />}
        {pending.length ? (
          <section><h2 className="c-h2">{t('Still in the lab', 'ল্যাবে আছে')}</h2>
            <ul className="queue-list">{pending.map((l) => <li key={l.id}><span><strong>{who(l)}</strong><small>{p(testOf(l).name)}</small></span><Chip tone={LAB_STATUS[l.status].tone} label={p(LAB_STATUS[l.status].label)} /></li>)}</ul></section>
        ) : null}
      </div>
    </div>
  );
};

export default LabInbox;
