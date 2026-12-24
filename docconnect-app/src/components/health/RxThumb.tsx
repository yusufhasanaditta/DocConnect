import { Link } from 'react-router-dom';
import { careDoctor } from '../../data/careData';
import { ORG_TONES } from '../../data/plans';
import { useCare } from '../../context/careContext';
import { drugName } from '../../data/drugs';
import { useLang } from '../../hooks/usePrefs';
import type { Paper, Rx } from '../../lib/clinicTypes';
import { itemDrug, doseText } from '../../lib/medicine';

const LINES = 4;
interface ThumbProps { to: string; head: string; sub: string; who: string; date: string; title: string; lines: [string, string][]; mark?: string; place?: string; tone?: string }

/** One sheet of paper, small. The whole card opens the full page. */
const Thumb = ({ to, head, sub, who, date, title, lines, mark, place, tone }: ThumbProps) => {
  const { t, n } = useLang();
  return (
    <Link to={to} className="rx-thumb" aria-label={[title, head, place, date].filter(Boolean).join(', ')}>
      <span className="rx-thumb-page" aria-hidden="true">
        <span className="rx-thumb-head" style={{ borderColor: tone }}>{place ? <span className="rx-thumb-place" style={{ color: tone }}>{place}</span> : null}<b>{head}</b><small>{sub}</small></span>
        <span className="rx-thumb-who"><span>{who}</span></span>
        <span className="rx-thumb-rx">Rx</span>
        {lines.slice(0, LINES).map(([name, dose], i) => <span key={i} className="rx-thumb-line"><b>{name}</b><small>{dose}</small></span>)}
        {lines.length > LINES ? <small>{t(`and ${lines.length - LINES} more`, `আরও ${n(lines.length - LINES)}টি`)}</small> : null}
        {mark ? <span className="rx-thumb-mark">{mark}</span> : null}
      </span>
      <span className="rx-thumb-foot"><strong>{title}</strong><small>{[place, date].filter(Boolean).join(', ')}</small><small>{t(`${lines.length} ${lines.length === 1 ? 'medicine' : 'medicines'}`, `${n(lines.length)}টি ওষুধ`)}</small></span>
    </Link>
  );
};

export const RxThumb = ({ rx, to }: { rx: Rx; to?: string }) => {
  const { t, p, n, day } = useLang();
  const { view } = useCare();
  const doctor = careDoctor(rx.doctorId);
  const org = view.orgs.find((o) => o.id === rx.orgId);
  return <Thumb place={rx.place ? p([rx.place.name, rx.place.nameBn || rx.place.name]) : org?.name ?? p(doctor?.chamber ?? ['', ''])} tone={ORG_TONES[org?.tone ?? 'teal']} to={to ?? `/care/rx/${rx.id}`} head={p(doctor?.name ?? ['', ''])} sub={doctor?.degrees ?? ''} who={rx.patientName} date={day(rx.date)} title={rx.diagnosis || t('Prescription', 'প্রেসক্রিপশন')}
    lines={rx.items.map((i) => { const drug = itemDrug(i); return [drug ? drugName(drug) : '', n(doseText(i.dose))]; })} />;
};
export const PaperThumb = ({ paper, to }: { paper: Paper; to?: string }) => {
  const { t, n, day } = useLang();
  return <Thumb to={to ?? `/care/paper/${paper.id}`} head={paper.doctor || paper.place || t('From paper', 'কাগজ থেকে')} sub={paper.doctor ? paper.place : ''} who={t('Typed from a photo', 'ছবি থেকে নেওয়া')} date={day(paper.date)} title={paper.title}
    lines={paper.items.map((i) => [i.name, n(i.dose)])} mark={t('Paper', 'কাগজ')} />;
};
