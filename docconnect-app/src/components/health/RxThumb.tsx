import { Link } from 'react-router-dom';
import { careDoctor } from '../../data/careData';
import { drugName, drugOf } from '../../data/drugs';
import { useLang } from '../../hooks/usePrefs';
import type { Paper, Rx } from '../../lib/clinicTypes';
import { doseText } from '../../lib/medicine';

const LINES = 4;
interface ThumbProps { to: string; head: string; sub: string; who: string; date: string; title: string; lines: [string, string][]; mark?: string }

/** One sheet of paper, small. The whole card opens the full page. */
const Thumb = ({ to, head, sub, who, date, title, lines, mark }: ThumbProps) => {
  const { t, n } = useLang();
  return (
    <Link to={to} className="rx-thumb" aria-label={`${title}, ${head}, ${date}`}>
      <span className="rx-thumb-page" aria-hidden="true">
        <span className="rx-thumb-head"><b>{head}</b><small>{sub}</small></span>
        <span className="rx-thumb-who"><span>{who}</span></span>
        <span className="rx-thumb-rx">Rx</span>
        {lines.slice(0, LINES).map(([name, dose], i) => <span key={i} className="rx-thumb-line"><b>{name}</b><small>{dose}</small></span>)}
        {lines.length > LINES ? <small>{t(`and ${lines.length - LINES} more`, `আরও ${n(lines.length - LINES)}টি`)}</small> : null}
        {mark ? <span className="rx-thumb-mark">{mark}</span> : null}
      </span>
      <span className="rx-thumb-foot"><strong>{title}</strong><small>{date}</small></span>
    </Link>
  );
};

export const RxThumb = ({ rx, to }: { rx: Rx; to?: string }) => {
  const { t, p, n, day } = useLang();
  const doctor = careDoctor(rx.doctorId);
  return <Thumb to={to ?? `/care/rx/${rx.id}`} head={p(doctor?.name ?? ['', ''])} sub={doctor?.degrees ?? ''} who={rx.patientName} date={day(rx.date)} title={rx.diagnosis || t('Prescription', 'প্রেসক্রিপশন')}
    lines={rx.items.map((i) => { const drug = drugOf(i.drugId); return [drug ? drugName(drug) : '', n(doseText(i.dose))]; })} />;
};
export const PaperThumb = ({ paper, to }: { paper: Paper; to?: string }) => {
  const { t, n, day } = useLang();
  return <Thumb to={to ?? `/care/paper/${paper.id}`} head={paper.doctor || paper.place || t('From paper', 'কাগজ থেকে')} sub={paper.doctor ? paper.place : ''} who={t('Typed from a photo', 'ছবি থেকে নেওয়া')} date={day(paper.date)} title={paper.title}
    lines={paper.items.map((i) => [i.name, n(i.dose)])} mark={t('Paper', 'কাগজ')} />;
};
