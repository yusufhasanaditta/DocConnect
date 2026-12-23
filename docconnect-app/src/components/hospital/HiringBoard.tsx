import { useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar } from '../doctor/Primitives';
import { PIPELINE_STAGES, stageTone, type Applicant, type Stage } from '../../data/hospitalData';

/** Desktop hiring board. Cards can be dragged between columns; the arrow
 *  buttons do the same from the keyboard. */
const HiringBoard = ({ applicants, onMove }: { applicants: Applicant[]; onMove: (id: string, stage: Stage) => void }) => {
  const navigate = useNavigate();
  const [over, setOver] = useState<Stage | null>(null);
  const [spoken, setSpoken] = useState('');

  const move = (a: Applicant, stage: Stage) => {
    if (a.stage === stage) return;
    onMove(a.id, stage);
    setSpoken(`${a.name} moved to ${stage}`);
  };

  return (
    <div className="kanban">
      <p className="sr-only" role="status">{spoken}</p>
      {PIPELINE_STAGES.map((stage, i) => {
        const cards = applicants.filter((a) => a.stage === stage);
        const previous = PIPELINE_STAGES[i - 1];
        const next = PIPELINE_STAGES[i + 1];
        return (
          <section
            key={stage}
            className={`kanban-col${over === stage ? ' is-over' : ''}`}
            aria-label={`${stage}, ${cards.length}`}
            onDragOver={(e) => { e.preventDefault(); setOver(stage); }}
            onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(null); }}
            onDrop={(e) => {
              e.preventDefault();
              setOver(null);
              const card = applicants.find((a) => a.id === e.dataTransfer.getData('text/plain'));
              if (card) move(card, stage);
            }}
          >
            <header className="kanban-head">
              <span className={`tag tone-${stageTone[stage]}`}>{stage}</span>
              <span className="kanban-count">{cards.length}</span>
            </header>
            {cards.map((a) => (
              <article
                key={a.id}
                className="kanban-card"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', a.id);
                  e.dataTransfer.effectAllowed = 'move';
                }}
              >
                <button type="button" className="kanban-main" onClick={() => navigate(`/hospital/applicants/${a.id}`)}>
                  <Avatar src={a.avatar} name={a.name} size={36} />
                  <span>
                    <span className="kanban-name">{a.name}</span>
                    <span className="kanban-meta">{a.specialty}, {a.years} yrs</span>
                    <span className="kanban-meta">Applied {a.appliedOn}</span>
                  </span>
                </button>
                <footer className="kanban-actions">
                  <button type="button" className="icon-btn" disabled={!previous} aria-label={previous ? `Move ${a.name} back to ${previous}` : 'First stage'} onClick={() => move(a, previous)}>
                    <ChevronLeft size={17} />
                  </button>
                  <button type="button" className="icon-btn" aria-label={`Mark ${a.name} as not selected`} onClick={() => move(a, 'Rejected')}>
                    <X size={16} />
                  </button>
                  <button type="button" className="icon-btn" disabled={!next} aria-label={next ? `Move ${a.name} to ${next}` : 'Last stage'} onClick={() => move(a, next)}>
                    <ChevronRight size={17} />
                  </button>
                </footer>
              </article>
            ))}
            {cards.length ? null : <p className="kanban-empty">Drop an applicant here</p>}
          </section>
        );
      })}
    </div>
  );
};

export default HiringBoard;
