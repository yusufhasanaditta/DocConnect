import { useState } from 'react';
import { Check, Minus } from 'lucide-react';
import { AREA_IDS_ALL, AREA_NAMES, JOBS, JOB_IDS } from '../../data/plans';
import { useLang } from '../../hooks/usePrefs';
import type { Job } from '../../lib/clinicTypes';

/** The real permission table, so what is shown here is what staff get. */
const RoleBoard = () => {
  const { t, p } = useLang();
  const [job, setJob] = useState<Job>('reception');
  return (
    <div className="role-board">
      <div className="pick-row" role="group" aria-label={t('Job', 'পদ')}>{JOB_IDS.map((j) => <button key={j} type="button" aria-pressed={j === job} onClick={() => setJob(j)}>{p(JOBS[j].name)}</button>)}</div>
      <ul aria-live="polite">
        {AREA_IDS_ALL.map((a) => {
          const on = JOBS[job].areas.includes(a);
          return <li key={a} className={on ? 'is-on' : ''}>{on ? <Check size={18} aria-hidden="true" /> : <Minus size={18} aria-hidden="true" />}{p(AREA_NAMES[a])}<span className="sr-only">{on ? t('open', 'খোলা') : t('closed', 'বন্ধ')}</span></li>;
        })}
      </ul>
    </div>
  );
};

export default RoleBoard;
