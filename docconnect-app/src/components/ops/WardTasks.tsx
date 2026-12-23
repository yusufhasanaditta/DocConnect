import type { FormEvent } from 'react';
import { Check, ClipboardList } from 'lucide-react';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { SLOT_NAME } from '../../lib/clinicText';
import { dhakaClock } from '../../lib/careSlots';
import type { Slot3 } from '../../lib/clinicTypes';

const SLOTS: Slot3[] = ['morning', 'noon', 'night'];

/** What this shift still has to do, and what the last one said. */
const WardTasks = ({ onOpen }: { onOpen: (stayId: string) => void }) => {
  const { t, p, n, ago } = useLang();
  const { view, act, today } = useOps();
  const now = useNow();
  const hour = Number(dhakaClock(now).slice(0, 2));
  const slot = SLOTS[hour < 12 ? 0 : hour < 18 ? 1 : 2];
  const at = SLOTS.indexOf(slot);
  const due = view.stays.map((s) => ({ s, left: s.chart.filter((l) => l.dose[at] && !view.given.some((g) => g.stayId === s.id && g.lineId === l.id && g.slot === slot && g.date === today)).length })).filter((x) => x.left);
  const tasks = view.wardNotes.filter((x) => x.kind === 'task' && !x.done);
  const said = view.wardNotes.filter((x) => x.kind === 'handover').slice(0, 3);
  const hand = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (await act({ type: 'ward.note', stayId: '', kind: 'handover', text: String(new FormData(form).get('text')) })) form.reset();
  };
  const bedOf = (id: string) => view.stays.find((s) => s.id === id);
  return (
    <div className="ops-split">
      <section className="c-card">
        <h2 className="c-h2">{p(SLOT_NAME[slot])}: {t('to do', 'বাকি কাজ')}</h2>
        <ul className="queue-list">
          {due.map(({ s, left }) => <li key={s.id}><b>{n(s.bed)}</b><button type="button" className="queue-talk" onClick={() => onOpen(s.id)}><span><strong>{s.patientName}</strong><small>{t(`${left} medicines not marked`, `${n(left)}টি ওষুধ বাকি`)}</small></span></button></li>)}
          {tasks.map((x) => <li key={x.id}><button type="button" className="task" aria-pressed="false" onClick={() => act({ type: 'ward.done', id: x.id })}><i><Check size={16} aria-hidden="true" /></i><span>{x.text}{bedOf(x.stayId) ? <small>{t('Bed', 'বেড')} {n(bedOf(x.stayId)!.bed)}, {bedOf(x.stayId)!.patientName}</small> : null}</span></button></li>)}
        </ul>
        {due.length + tasks.length ? null : <p className="c-sub">{t('All done for now.', 'আপাতত সব শেষ।')}</p>}
      </section>
      <section className="c-card c-form">
        <h2 className="c-h2 c-inline"><ClipboardList size={18} aria-hidden="true" /> {t('Shift handover', 'শিফট হস্তান্তর')}</h2>
        {said.map((x) => <blockquote key={x.id} className="handover"><p>{x.text}</p><small>{x.by}, {ago(x.at, Math.max(now, x.at))}</small></blockquote>)}
        <form className="c-form" onSubmit={hand}><label className="c-field"><span>{t('For the next shift', 'পরের শিফটের জন্য')}</span><textarea className="form-input" name="text" rows={2} required maxLength={600} /></label><button type="submit" className="c-btn c-btn--soft">{t('Hand over', 'হস্তান্তর করুন')}</button></form>
      </section>
    </div>
  );
};

export default WardTasks;
