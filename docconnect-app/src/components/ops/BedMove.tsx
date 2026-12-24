import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { bedState, dueOf } from '../../lib/bedRules';
import type { Stay } from '../../lib/clinicTypes';
import { useState } from 'react';

/** Another bed for the same person, or going home. */
const BedMove = ({ stay, onDone }: { stay: Stay; onDone: () => void }) => {
  const { t, n, money } = useLang();
  const { view, act } = useOps();
  const [step, setStep] = useState<'' | 'move' | 'leave'>('');
  const free = view.wards.flatMap((w) => Array.from({ length: w.beds }, (_, i) => i + 1).filter((b) => bedState(view, w.id, b) === 'free').map((b) => ({ w, b })));
  const owed = view.bills.filter((b) => b.patientId && b.patientId === stay.patientId && b.orgId === stay.orgId).reduce((s, b) => s + dueOf(b), 0);
  return (
    <div className="c-form">
      {owed ? <p className="ops-note">{t(`${money(owed)} still due from this patient.`, `এই রোগীর ${money(owed)} বাকি আছে।`)}</p> : null}
      {step === '' ? <div className="two-col"><button type="button" className="c-btn c-btn--soft" onClick={() => setStep('move')}>{t('Another bed', 'অন্য বেড')}</button><button type="button" className="c-btn c-btn--quiet" onClick={() => setStep('leave')}>{t('Discharge', 'ছাড়পত্র')}</button></div> : null}
      {step === 'move' ? <><div className="pick-grid">{free.slice(0, 40).map(({ w, b }) => <button key={`${w.id}${b}`} type="button" className="pick" onClick={async () => { if (await act({ type: 'stay.move', id: stay.id, wardId: w.id, bed: b })) onDone(); }}>{w.name}, {n(b)}</button>)}</div>{free.length ? null : <p className="c-sub">{t('No free bed.', 'খালি বেড নেই।')}</p>}<button type="button" className="c-btn c-btn--quiet" onClick={() => setStep('')}>{t('Stay here', 'এখানেই থাকুন')}</button></> : null}
      {step === 'leave' ? <><p className="c-body">{t('Days beyond the advance go on a new bill, and the bed is marked for cleaning.', 'অগ্রিমের বেশি দিন নতুন বিলে যাবে, আর বেড পরিষ্কারের জন্য চিহ্নিত হবে।')}</p><div className="two-col"><button type="button" className="c-btn c-btn--soft" onClick={() => setStep('')}>{t('Keep the bed', 'বেড রাখুন')}</button><button type="button" className="c-btn c-btn--danger" onClick={async () => { if (await act({ type: 'stay.leave', id: stay.id })) onDone(); }}>{t('Yes, discharge', 'হ্যাঁ, ছাড়পত্র দিন')}</button></div></> : null}
    </div>
  );
};

export default BedMove;
