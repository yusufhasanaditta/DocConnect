import { FOOD_TEXT, FORM_UNIT, drugName } from '../../data/drugs';
import { careDoctor } from '../../data/careData';
import { labTest } from '../../data/labTests';
import { useLang } from '../../hooks/usePrefs';
import type { Rx } from '../../lib/clinicTypes';
import { itemDrug, doseText } from '../../lib/medicine';
import PaperHead from './PaperHead';
import Qr from './Qr';

/** The prescription as it prints. The QR holds only the code: a pharmacy still
 *  has to sign in to see what the code opens. */
const RxPaper = ({ rx }: { rx: Rx }) => {
  const { t, p, n, day } = useLang();
  const doctor = careDoctor(rx.doctorId);
  if (!doctor) return null;
  const v = rx.vitals;
  const vitals = [v.bp && `${t('BP', 'রক্তচাপ')} ${n(v.bp)}`, v.pulse && `${t('Pulse', 'পালস')} ${n(v.pulse)}`, v.temp && `${t('Temp', 'তাপমাত্রা')} ${n(v.temp)}°F`, v.weight && `${t('Weight', 'ওজন')} ${n(v.weight)} kg`, v.spo2 && `SpO2 ${n(v.spo2)}%`].filter(Boolean);
  const notes = [[t('Complaints', 'সমস্যা'), rx.complaints], [t('History', 'আগের রোগ'), rx.history], [t('Findings', 'পরীক্ষায় পাওয়া'), rx.findings], [t('Diagnosis', 'রোগ নির্ণয়'), rx.diagnosis]].filter(([, text]) => text);
  return (
    <article className="paper">
      <PaperHead orgId={rx.orgId} fallback={p(doctor.chamber)} place={rx.place}>
        <div className="paper-doc"><strong>{p(doctor.name)}</strong><small>{doctor.degrees}</small><small>{t('BMDC', 'বিএমডিসি')} {doctor.bmdc}</small></div>
      </PaperHead>
      <div className="paper-who"><b>{rx.patientName}</b><span>{day(rx.date)}</span></div>
      {vitals.length ? <p className="paper-vitals">{vitals.map((x) => <span key={String(x)}>{x}</span>)}</p> : null}
      {notes.length ? <dl className="paper-notes">{notes.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl> : null}
      {rx.items.length ? (
        <>
          <p className="paper-rx" aria-label={t('Medicines', 'ওষুধ')}>Rx</p>
          <ol className="paper-items">
            {rx.items.map((i, k) => {
              const drug = itemDrug(i);
              return drug ? (
                <li key={`${i.drugId}-${k}`}>
                  <strong>{drugName(drug)}</strong><small>{drug.generic}</small>
                  <span>{n(doseText(i.dose))} {p(FORM_UNIT[drug.form])}, {p(FOOD_TEXT[i.food])}, {t(`${i.days} days`, `${n(i.days)} দিন`)}</span>
                  {i.eat ? <em>{t('With', 'সাথে')}: {i.eat}</em> : null}
                  {i.avoid ? <em className="paper-avoid">{t('Avoid', 'এড়াবেন')}: {i.avoid}</em> : null}
                  {i.note ? <em>{i.note}</em> : null}
                </li>
              ) : null;
            })}
          </ol>
        </>
      ) : null}
      {rx.tests.length ? <div className="paper-block"><h3>{t('Tests', 'পরীক্ষা')}</h3><p>{rx.tests.map((id) => p(labTest(id)?.name ?? [id, id])).join(', ')}</p></div> : null}
      {rx.advice ? <div className="paper-block"><h3>{t('Advice', 'পরামর্শ')}</h3><p>{rx.advice}</p></div> : null}
      {rx.more?.filter((x) => x.text).map((x) => <div key={x.title} className="paper-block"><h3>{x.title}</h3><p>{x.text}</p></div>)}
      {rx.followUp ? <div className="paper-block"><h3>{t('Come back', 'আবার আসবেন')}</h3><p>{t(`After ${rx.followUp} days`, `${n(rx.followUp)} দিন পর`)}</p></div> : null}
      {rx.code ? (
        <footer className="paper-foot">
          <Qr text={rx.code} size={92} label={t(`Prescription code ${rx.code}`, `প্রেসক্রিপশন কোড ${rx.code}`)} />
          <div><b>{rx.code}</b><small>{t('Show this at a pharmacy or lab on DocConnect.', 'ডককানেক্টের ফার্মেসি বা ল্যাবে দেখান।')}</small><small>{t('Sample prescription from a demo. Not valid for real medicine.', 'ডেমোর নমুনা প্রেসক্রিপশন। আসল ওষুধ কেনায় চলবে না।')}</small></div>
        </footer>
      ) : null}
    </article>
  );
};

export default RxPaper;
