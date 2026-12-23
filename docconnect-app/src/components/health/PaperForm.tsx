import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Camera, FileUp, Plus, ScanLine, X } from 'lucide-react';
import { useCare } from '../../context/careContext';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { errorText } from '../../lib/careErrors';
import { dhakaDate } from '../../lib/careSlots';
import type { Paper, PaperItem, PaperResult } from '../../lib/clinicTypes';
import { readPaper, shrinkPhoto } from '../../lib/readPaper';
import Sheet from '../doctor/Sheet';
import FileView from './FileView';

type Draft = Omit<Paper, 'id' | 'patientId' | 'by' | 'at'> & { id?: string; patientId?: string };
const NEW_ITEM: PaperItem = { name: '', dose: '', days: 0, note: '' };
const NEW_RESULT: PaperResult = { name: '', value: '', unit: '' };

/** A paper prescription or report made digital: photograph, let the device
 *  read it, then correct whatever it got wrong. */
const PaperForm = ({ paper, kind, about, onClose }: { paper?: Paper; kind: Paper['kind']; about?: { patientId: string; personId: string }; onClose: () => void }) => {
  const { t, p, n } = useLang();
  const { view, act, upload } = useCare();
  const today = dhakaDate(useNow());
  const [draft, setDraft] = useState<Draft>(paper ?? { kind, title: '', date: today, doctor: '', place: '', items: [], results: [], text: '', fileId: '', personId: about?.personId ?? '', patientId: about?.patientId });
  const [progress, setProgress] = useState<number>();
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const change = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setNote('');
    setProgress(0);
    try {
      const isPhoto = file.type.startsWith('image/');
      const body = isPhoto ? await shrinkPhoto(file) : file;
      change({ fileId: await upload(body, file.name.replace(/\.[^.]+$/, isPhoto ? '.jpg' : '.pdf')) });
      if (!isPhoto) { setNote(t('PDF attached. Type in what matters below.', 'পিডিএফ যুক্ত হয়েছে। দরকারি অংশ নিচে লিখুন।')); return; }
      try {
        const got = await readPaper(body, setProgress);
        setDraft((d) => ({ ...d, text: got.text, date: got.date && got.date <= today ? got.date : d.date, doctor: d.doctor || got.doctor, place: d.place || got.place, items: d.kind === 'rx' && got.items.length ? got.items : d.items, results: d.kind === 'report' && got.results.length ? got.results : d.results }));
        setNote(got.sure < 60 ? t('Hard to read, so please check every line. Handwriting often comes out wrong.', 'পড়তে কষ্ট হয়েছে, তাই প্রতিটি লাইন মিলিয়ে নিন। হাতের লেখা প্রায়ই ভুল আসে।') : t('Read from your photo. Check each line against the paper.', 'ছবি থেকে পড়া হয়েছে। কাগজের সাথে প্রতিটি লাইন মিলিয়ে নিন।'));
      } catch { setNote(t('Photo saved, but the text could not be read. Please type it in.', 'ছবি রাখা হয়েছে, কিন্তু লেখা পড়া যায়নি। নিজে লিখে দিন।')); }
    } catch (x) { setNote(p(errorText(x))); } finally { setProgress(undefined); }
  };
  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const done = await act({ type: 'paper.save', paper: { ...draft, title: draft.title.trim() || (draft.kind === 'rx' ? 'Prescription' : 'Report'), items: draft.items.filter((x) => x.name.trim()), results: draft.results.filter((x) => x.name.trim() && x.value.trim()) } });
    setBusy(false);
    if (done) onClose();
  };
  const setItem = (i: number, patch: Partial<PaperItem>) => change({ items: draft.items.map((x, k) => (k === i ? { ...x, ...patch } : x)) });
  const setResult = (i: number, patch: Partial<PaperResult>) => change({ results: draft.results.map((x, k) => (k === i ? { ...x, ...patch } : x)) });
  const isRx = draft.kind === 'rx';

  return (
    <Sheet title={isRx ? t('Paper prescription', 'কাগজের প্রেসক্রিপশন') : t('Paper report', 'কাগজের রিপোর্ট')} onClose={onClose} footer={<button type="submit" form="paper-form" className="c-btn c-btn--primary c-btn--block" disabled={busy || progress !== undefined}>{t('Save', 'রাখুন')}</button>}>
      <form id="paper-form" className="c-form paper-form" onSubmit={save}>
        {draft.fileId ? <FileView key={draft.fileId} id={draft.fileId} /> : null}
        {progress === undefined ? (
          <div className="two-col scan-pick">
            <label className="c-btn c-btn--primary"><Camera size={19} aria-hidden="true" /> {t('Take a photo', 'ছবি তুলুন')}<input type="file" accept="image/*" capture="environment" className="sr-only" onChange={pick} /></label>
            <label className="c-btn c-btn--soft"><FileUp size={19} aria-hidden="true" /> {t('Choose a file', 'ফাইল নিন')}<input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="sr-only" onChange={pick} /></label>
          </div>
        ) : <div className="scan-run" role="status"><ScanLine size={22} aria-hidden="true" /><span>{t('Reading the paper', 'কাগজ পড়া হচ্ছে')} {n(Math.round(progress * 100))}%</span><i style={{ transform: `scaleX(${progress})` }} aria-hidden="true" /></div>}
        <p className="c-hint" role="status">{note || t('The photo is read on this device. Printed text works best.', 'ছবি এই ডিভাইসেই পড়া হয়। ছাপা লেখা ভালো আসে।')}</p>
        <div className="two-col">
          <label className="c-field"><span>{t('Title', 'শিরোনাম')}</span><input className="form-input" maxLength={100} value={draft.title} onChange={(e) => change({ title: e.target.value })} placeholder={isRx ? t('Fever, Dr. Rahman', 'জ্বর, ডা. রহমান') : t('Blood test', 'রক্ত পরীক্ষা')} /></label>
          <label className="c-field"><span>{t('Date', 'তারিখ')}</span><input className="form-input" type="date" required max={today} value={draft.date} onChange={(e) => change({ date: e.target.value })} /></label>
          <label className="c-field"><span>{t('Doctor', 'ডাক্তার')}</span><input className="form-input" maxLength={80} value={draft.doctor} onChange={(e) => change({ doctor: e.target.value })} /></label>
          <label className="c-field"><span>{t('Hospital or lab', 'হাসপাতাল বা ল্যাব')}</span><input className="form-input" maxLength={80} value={draft.place} onChange={(e) => change({ place: e.target.value })} /></label>
        </div>
        {about ? null : view.persons.some((x) => x.relation !== 'self') ? <label className="c-field"><span>{t('For', 'কার জন্য')}</span><select className="form-input" value={draft.personId} onChange={(e) => change({ personId: e.target.value })}><option value="">{t('Me', 'আমি')}</option>{view.persons.filter((x) => x.relation !== 'self').map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label> : null}
        {isRx ? (
          <fieldset className="paper-lines"><legend>{t('Medicines', 'ওষুধ')}</legend>
            {draft.items.map((x, i) => (
              <div key={i} className="paper-line">
                <input className="form-input" aria-label={t('Medicine', 'ওষুধ')} placeholder={t('Name and strength', 'নাম ও মাত্রা')} maxLength={80} value={x.name} onChange={(e) => setItem(i, { name: e.target.value })} />
                <button type="button" className="icon-btn" onClick={() => change({ items: draft.items.filter((_, k) => k !== i) })} aria-label={t(`Remove ${x.name}`, `${x.name} সরান`)}><X size={18} /></button>
                <input className="form-input" aria-label={t('Dose', 'ডোজ')} placeholder="1+0+1" maxLength={40} value={x.dose} onChange={(e) => setItem(i, { dose: e.target.value })} />
                <input className="form-input" aria-label={t('Days', 'দিন')} type="number" min={0} max={365} placeholder={t('Days', 'দিন')} value={x.days || ''} onChange={(e) => setItem(i, { days: Number(e.target.value) })} />
                <input className="form-input" aria-label={t('Note', 'নোট')} placeholder={t('After food', 'খাওয়ার পর')} maxLength={160} value={x.note} onChange={(e) => setItem(i, { note: e.target.value })} />
              </div>
            ))}
            <button type="button" className="c-btn c-btn--soft" onClick={() => change({ items: [...draft.items, NEW_ITEM] })}><Plus size={17} aria-hidden="true" /> {t('Add a medicine', 'ওষুধ যোগ')}</button>
          </fieldset>
        ) : (
          <fieldset className="paper-lines"><legend>{t('Results', 'ফলাফল')}</legend>
            {draft.results.map((x, i) => (
              <div key={i} className="paper-line paper-line--result">
                <input className="form-input" aria-label={t('Test', 'পরীক্ষা')} placeholder={t('Test', 'পরীক্ষা')} maxLength={80} value={x.name} onChange={(e) => setResult(i, { name: e.target.value })} />
                <button type="button" className="icon-btn" onClick={() => change({ results: draft.results.filter((_, k) => k !== i) })} aria-label={t(`Remove ${x.name}`, `${x.name} সরান`)}><X size={18} /></button>
                <input className="form-input" aria-label={t('Value', 'মান')} placeholder={t('Value', 'মান')} maxLength={60} value={x.value} onChange={(e) => setResult(i, { value: e.target.value })} />
                <input className="form-input" aria-label={t('Unit', 'একক')} placeholder="mg/dL" maxLength={30} value={x.unit} onChange={(e) => setResult(i, { unit: e.target.value })} />
              </div>
            ))}
            <button type="button" className="c-btn c-btn--soft" onClick={() => change({ results: [...draft.results, NEW_RESULT] })}><Plus size={17} aria-hidden="true" /> {t('Add a result', 'ফল যোগ')}</button>
          </fieldset>
        )}
        <label className="c-field"><span>{t('Everything on the paper', 'কাগজের সব লেখা')}</span><textarea className="form-input" rows={4} maxLength={6000} value={draft.text} onChange={(e) => change({ text: e.target.value })} /></label>
      </form>
    </Sheet>
  );
};

export default PaperForm;
