import { useState } from 'react';
import { Check } from 'lucide-react';
import { SPECIALTIES, careDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { REFERRAL_STEP } from '../../lib/careStatus';
import type { Referral, ReferralStep } from '../../lib/careTypes';
import { Tag } from '../doctor/Primitives';
import { DoctorPhoto } from './CareBits';

const PATH: ReferralStep[] = ['sent', 'accepted', 'booked', 'seen', 'replied'];
const URGENCY = { ROUTINE: ['Routine', 'muted'], URGENT: ['Urgent', 'warning'], EMERGENCY: ['Emergency', 'danger'] } as const;

/** One referral and where it has got to, the same for sender and receiver. */
const ReferralCard = ({ referral: r, received }: { referral: Referral; received: boolean }) => {
  const { act } = useCare();
  const { p, ago } = useLang();
  const now = useNow();
  const [reply, setReply] = useState('');
  const other = careDoctor(received ? r.fromId : r.toId);
  const last = r.steps.at(-1)!.step;
  const reached = new Map(r.steps.map((s) => [s.step, s.at]));
  // Some patients turn up without booking, so that step can be passed over.
  const furthest = Math.max(...r.steps.map((s) => PATH.indexOf(s.step)));
  if (!other) return null;
  const [urgency, tone] = URGENCY[r.urgency];

  return (
    <article className="c-card ref-card">
      <header>
        <DoctorPhoto doctor={other} size={44} />
        <span><strong>{received ? 'From' : 'To'} {p(other.name)}</strong><small>{p(SPECIALTIES[other.specialty])}, {r.code}</small></span>
        <Tag tone={tone}>{urgency}</Tag>
      </header>
      <p>{r.note}</p>
      {last === 'declined' ? <p className="c-hint">Declined {ago(reached.get('declined')!, now)}. {received ? '' : 'Choose another doctor.'}</p> : (
        <ol className="ref-path">
          {PATH.map((step, i) => (
            <li key={step} className={i <= furthest ? 'is-done' : ''}>
              <i aria-hidden="true">{i <= furthest ? <Check size={11} strokeWidth={3} /> : null}</i>
              <span>{p(REFERRAL_STEP[step])}<small>{reached.has(step) ? ago(reached.get(step)!, Math.max(now, reached.get(step)!)) : i < furthest ? 'skipped' : ''}</small></span>
            </li>
          ))}
        </ol>
      )}
      {r.reply ? <blockquote><strong>Reply</strong>{r.reply}</blockquote> : null}
      {received && last === 'sent' ? (
        <div className="two-col">
          <button type="button" className="c-btn c-btn--soft" onClick={() => act({ type: 'referral.answer', id: r.id, step: 'declined' })}>Decline</button>
          <button type="button" className="c-btn c-btn--primary" onClick={() => act({ type: 'referral.answer', id: r.id, step: 'accepted' })}>Accept</button>
        </div>
      ) : null}
      {received && (last === 'accepted' || last === 'booked') ? <button type="button" className="c-btn c-btn--soft" onClick={() => act({ type: 'referral.answer', id: r.id, step: 'seen' })}>Mark as seen</button> : null}
      {received && last === 'seen' ? (
        <form onSubmit={(e) => { e.preventDefault(); act({ type: 'referral.reply', id: r.id, text: reply }); }}>
          <label className="c-field"><span>Reply to {p(other.name)}</span><textarea className="form-input" rows={3} maxLength={600} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="What you found and what happens next" /></label>
          <button type="submit" className="c-btn c-btn--primary" disabled={!reply.trim()}>Send reply</button>
        </form>
      ) : null}
    </article>
  );
};

export default ReferralCard;
