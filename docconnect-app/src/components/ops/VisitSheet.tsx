import { useState } from 'react';
import { ArrowUpToLine, BellRing, CalendarClock, Pause, Play, SkipForward } from 'lucide-react';
import { careDoctor } from '../../data/careData';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import type { Visit } from '../../lib/careTypes';
import { dueOf } from '../../lib/bedRules';
import { LAB_STATUS } from '../../lib/clinicText';
import { testOf } from '../../lib/labRules';
import Sheet from '../doctor/Sheet';
import SlotPick from './SlotPick';

/** One person in the line: where they stand, what they owe, and moving them. */
const VisitSheet = ({ visit: v, onClose, onBill }: { visit: Visit; onClose: () => void; onBill?: (id: string) => void }) => {
  const { t, p, n, money } = useLang();
  const { view, act, org } = useOps();
  const [moving, setMoving] = useState(false);
  const chamber = view.chambers.find((c) => c.id === v.chamberId);
  const same = (x: { patientId: string; orgId: string }) => x.orgId === org.id && x.patientId === v.patientId && Boolean(v.patientId);
  const dues = view.bills.filter((b) => same(b) && dueOf(b) > 0);
  const labs = view.labs.filter((l) => same(l)).slice(-5).reverse();
  const file = view.files.find((f) => f.patientId === v.patientId && f.orgId === org.id);
  const set = async (to: 'hold' | 'back' | 'skip' | 'urgent' | 'recall') => { if (await act({ type: 'queue.set', visitId: v.id, to })) onClose(); };
  return (
    <Sheet title={`${n(v.serial)}, ${v.patientName}`} onClose={onClose}>
      <div className="c-form">
        <p className="c-sub">{p(careDoctor(v.doctorId)?.name ?? ['', ''])}{chamber?.room ? `, ${t('room', 'রুম')} ${chamber.room}` : ''}{file ? `. ${n(file.phone)}` : ''}</p>
        {v.status === 'serving' ? <button type="button" className="c-btn c-btn--primary" onClick={() => set('recall')}><BellRing size={18} aria-hidden="true" /> {t('Call again', 'আবার ডাকুন')}</button> : null}
        {v.status === 'booked' ? moving && chamber ? <><h3 className="c-h2">{t('Another day or time', 'অন্য দিন বা সময়')}</h3><SlotPick chamber={chamber} onPick={async (date, time) => { if (await act({ type: 'visit.move', id: v.id, date, time })) onClose(); }} /></> : (
          <div className="act-grid">
            <button type="button" onClick={() => set('urgent')} aria-pressed={Boolean(v.urgent)}><ArrowUpToLine size={19} aria-hidden="true" />{v.urgent ? t('Normal turn', 'সাধারণ পালা') : t('Urgent, first', 'জরুরি, আগে')}</button>
            <button type="button" onClick={() => set('skip')}><SkipForward size={19} aria-hidden="true" />{t('Not here, to the end', 'নেই, শেষে দিন')}</button>
            <button type="button" onClick={() => set(v.hold ? 'back' : 'hold')} aria-pressed={Boolean(v.hold)}>{v.hold ? <Play size={19} aria-hidden="true" /> : <Pause size={19} aria-hidden="true" />}{v.hold ? t('Back in line', 'লাইনে ফেরান') : t('Hold', 'অপেক্ষায় রাখুন')}</button>
            <button type="button" onClick={() => setMoving(true)}><CalendarClock size={19} aria-hidden="true" />{t('Change the time', 'সময় বদলান')}</button>
          </div>
        ) : null}
        {dues.length ? <section><h3 className="c-h2">{t('Still due', 'বাকি')}</h3><ul className="queue-list">{dues.map((b) => <li key={b.id}><span><strong>{t('Bill', 'বিল')} {n(b.no)}</strong><small>{b.lines.map((l) => l.label).join(', ')}</small></span>{onBill ? <button type="button" className="c-btn c-btn--soft" onClick={() => onBill(b.id)}>{money(dueOf(b))}</button> : <b>{money(dueOf(b))}</b>}</li>)}</ul></section> : null}
        {labs.length ? <section><h3 className="c-h2">{t('Lab reports', 'ল্যাব রিপোর্ট')}</h3><ul className="queue-list">{labs.map((l) => <li key={l.id}><span><strong>{p(testOf(l).name)}</strong><small>{l.code}</small></span><small>{p(LAB_STATUS[l.status].label)}</small></li>)}</ul></section> : null}
      </div>
    </Sheet>
  );
};

export default VisitSheet;
