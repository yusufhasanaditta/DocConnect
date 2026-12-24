import { useState } from 'react';
import { ChevronRight, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLang } from '../../hooks/usePrefs';
import { JOB_STAGE } from '../../lib/careStatus';
import type { JobApply, JobStage } from '../../lib/clinicTypes';
import { NEXT_STAGE, STAGE_ORDER } from '../../lib/selfRules';
import { ApplicantFace } from '../jobs/ApplicantCard';
import { StageTag } from '../jobs/JobBits';

/** Desktop hiring board. Cards can be dragged to any stage the rules allow;
 *  the buttons do the same from the keyboard. */
const HiringBoard = ({ applies, onMove }: { applies: JobApply[]; onMove: (x: JobApply, to: JobStage) => void }) => {
  const navigate = useNavigate();
  const { t, p, n, day } = useLang();
  const [over, setOver] = useState<JobStage | null>(null);
  const [held, setHeld] = useState<JobApply>();
  const drop = (to: JobStage) => { if (held && NEXT_STAGE[held.stage].includes(to) && held.stage !== to) onMove(held, to); setHeld(undefined); setOver(null); };
  return (
    <div className="kanban">
      {STAGE_ORDER.map((stage) => {
        const cards = applies.filter((a) => a.stage === stage);
        const fits = held && held.stage !== stage && NEXT_STAGE[held.stage].includes(stage);
        return (
          <section key={stage} className={`kanban-col${fits && over === stage ? ' is-over' : ''}`} aria-label={`${p(JOB_STAGE[stage].label)}, ${n(cards.length)}`}
            onDragOver={(e) => { if (fits) { e.preventDefault(); setOver(stage); } }} onDrop={(e) => { e.preventDefault(); drop(stage); }}
            onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(null); }}>
            <header className="kanban-head"><StageTag stage={stage} /><span className="kanban-count">{n(cards.length)}</span></header>
            {cards.map((a) => {
              const next = NEXT_STAGE[a.stage].find((s) => s !== a.stage && s !== 'Rejected');
              return (
                <article key={a.id} className="kanban-card" draggable onDragStart={(e) => { e.dataTransfer.setData('text/plain', a.id); setHeld(a); }} onDragEnd={() => { setHeld(undefined); setOver(null); }}>
                  <button type="button" className="kanban-main" onClick={() => navigate(`/hospital/applicants/${a.id}`)}>
                    <ApplicantFace apply={a} size={36} />
                    <span><span className="kanban-name">{a.name}</span><span className="kanban-meta">{a.jobTitle}</span><span className="kanban-meta">{a.stage === 'Interview' && a.interview ? day(a.interview.date) : t(`${a.years} years`, `${n(a.years)} বছর`)}</span></span>
                  </button>
                  {next ? (
                    <footer className="kanban-actions">
                      <button type="button" className="icon-btn" aria-label={t(`${a.name}, not selected`, `${a.name}, নির্বাচিত নন`)} onClick={() => onMove(a, 'Rejected')}><X size={16} /></button>
                      <button type="button" className="icon-btn" aria-label={`${a.name}: ${p(JOB_STAGE[next].label)}`} onClick={() => onMove(a, next)}><ChevronRight size={17} /></button>
                    </footer>
                  ) : null}
                </article>
              );
            })}
            {cards.length ? null : <p className="kanban-empty">{t('Nobody here', 'এখানে কেউ নেই')}</p>}
          </section>
        );
      })}
    </div>
  );
};

export default HiringBoard;
