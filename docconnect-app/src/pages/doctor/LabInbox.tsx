import { FlaskConical } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Chip } from '../../components/care/CareBits';
import { EmptyState, TopBar } from '../../components/doctor/Primitives';
import { flagOf, labTest } from '../../data/labTests';
import { useCare } from '../../context/careContext';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { LAB_STATUS } from '../../lib/clinicText';
import type { LabJob } from '../../lib/clinicTypes';

const LabInbox = () => {
  const { t, p, n, ago } = useLang();
  const { view } = useCare();
  const now = useNow();
  const mine = view.labs.filter((l) => l.doctorId === view.me.id);
  const ready = mine.filter((l) => l.status === 'ready').sort((a, b) => Number(a.seen) - Number(b.seen) || b.readyAt - a.readyAt);
  const pending = mine.filter((l) => l.status !== 'ready').sort((a, b) => b.at - a.at);
  const oddOnes = (l: LabJob) => labTest(l.testId)!.fields.filter((f, i) => ['low', 'high'].includes(flagOf(f, l.values[i] ?? ''))).length;
  return (
    <div className="screen">
      <TopBar title={t('Lab reports', 'ল্যাব রিপোর্ট')} />
      <div className="screen-pad work-page">
        <div className="c-list">
          {ready.map((l) => {
            const odd = oddOnes(l);
            return (
              <Link key={l.id} to={`/app/record/report/${l.id}`} className="c-card c-row line-item">
                <span className="line-icon"><FlaskConical size={22} aria-hidden="true" /></span>
                <div className="c-row-main"><h3>{l.patientName}</h3><p>{p(labTest(l.testId)!.name)}, {ago(l.readyAt, Math.max(now, l.readyAt))}</p>
                  <div className="c-chips">{l.seen ? null : <Chip tone="video" label={t('New', 'নতুন')} />}{odd ? <Chip tone="full" label={t(`${odd} outside range`, `${n(odd)}টি সীমার বাইরে`)} /> : null}</div></div>
              </Link>
            );
          })}
        </div>
        {ready.length ? null : <EmptyState icon={<FlaskConical size={26} />} title={t('No reports yet', 'এখনো রিপোর্ট নেই')} note={t('Signed results of tests you asked for arrive here.', 'আপনার দেওয়া পরীক্ষার অনুমোদিত ফল এখানে আসবে।')} />}
        {pending.length ? (
          <section><h2 className="c-h2">{t('Still in the lab', 'ল্যাবে আছে')}</h2>
            <ul className="queue-list">{pending.map((l) => <li key={l.id}><span><strong>{l.patientName}</strong><small>{p(labTest(l.testId)!.name)}</small></span><Chip tone={LAB_STATUS[l.status].tone} label={p(LAB_STATUS[l.status].label)} /></li>)}</ul></section>
        ) : null}
      </div>
    </div>
  );
};

export default LabInbox;
