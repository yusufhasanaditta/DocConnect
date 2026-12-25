import { useCare } from '../../context/careContext';
import { AREAS, SPECIALTIES, type CareDoctor } from '../../data/careData';
import { DOCTOR_STATUS } from '../../lib/careStatus';
import { lastDays, missedRate, sum, visitsPerDay } from './stats';
import TimeChart from './TimeChart';
import { Drawer, KeyVal, Pill } from './ui';
import { useAdmin } from './useAdmin';

/** 2023-01-01 was a Sunday, which is day 0 in a doctor's week. */
const dayName = (d: number) => `2023-01-0${d + 1}`;

const DoctorDrawer = ({ doctor: d, isOff, onClose, onChange }: { doctor: CareDoctor; isOff: boolean; onClose: () => void; onChange: () => void }) => {
  const { view } = useCare();
  const { t, p, n, money, time, dateOf, today, platform: x, orgName } = useAdmin();
  const mine = x.visits.filter((v) => v.doctorId === d.id);
  const days = lastDays(today, 14);
  const counts = visitsPerDay(days, mine);
  const chambers = view.chambers.filter((c) => c.doctorId === d.id);
  const status = DOCTOR_STATUS[view.presence[d.id].status];
  const week = (list: number[]) => list.map((i) => dateOf(dayName(i), { weekday: 'short' })).join(', ');
  return (
    <Drawer title={p(d.name)} onClose={onClose} footer={<button type="button" className={`ad-btn ${isOff ? 'ad-btn--primary' : 'ad-btn--danger'}`} onClick={onChange}>{isOff ? t('Restore', 'চালু করুন') : t('Suspend', 'স্থগিত করুন')}</button>}>
      <p className="ad-row"><Pill tone={isOff ? 'red' : 'green'}>{isOff ? t('Suspended', 'স্থগিত') : t('Active', 'চালু')}</Pill>{p(status.label)}</p>
      <KeyVal rows={[
        [t('Specialty', 'বিভাগ'), p(SPECIALTIES[d.specialty])], [t('Degrees', 'ডিগ্রি'), d.degrees], [t('BMDC number, as given', 'বিএমডিসি নম্বর, যেমন দেওয়া'), d.bmdc], [t('Experience', 'অভিজ্ঞতা'), t(`${d.years} years`, `${n(d.years)} বছর`)],
        [t('Area', 'এলাকা'), p(AREAS[d.area].name)], [t('Rating', 'রেটিং'), `${n(d.rating)} (${n(d.ratings)})`], [t('Did not come', 'রোগী আসেননি'), `${n(missedRate(mine, today))}%`],
      ]} />
      <h3>{t('Weekly schedule', 'সাপ্তাহিক সময়সূচি')}</h3>
      <ul className="ad-lines">{chambers.map((c) => <li key={c.id}><b>{c.orgId ? orgName(c.orgId) : p([c.name, c.nameBn])}</b>{week(c.days)}, {time(c.start)} {t('to', 'থেকে')} {time(c.end)}, {money(c.fee)}</li>)}{chambers.length ? null : <li>{isOff ? t('Hidden from patients while suspended.', 'স্থগিত থাকায় রোগীরা দেখছেন না।') : t('No open chamber.', 'কোনো চেম্বার খোলা নেই।')}</li>}</ul>
      <h3>{t('Appointments, 14 days', 'অ্যাপয়েন্টমেন্ট, ১৪ দিন')}</h3>
      {sum(counts) ? <TimeChart kind="bars" height={150} labels={days.map((q) => dateOf(q, { day: 'numeric', month: 'short' }))} label={t('Appointments each day', 'প্রতিদিনের অ্যাপয়েন্টমেন্ট')} series={[{ name: t('Appointments', 'অ্যাপয়েন্টমেন্ট'), data: counts, color: 1 }]} summary={t(`${sum(counts)} in all`, `মোট ${n(sum(counts))}টি`)} /> : <p className="ad-muted">{t('No appointments in these days.', 'এই কয়দিনে কোনো অ্যাপয়েন্টমেন্ট নেই।')}</p>}
    </Drawer>
  );
};

export default DoctorDrawer;
