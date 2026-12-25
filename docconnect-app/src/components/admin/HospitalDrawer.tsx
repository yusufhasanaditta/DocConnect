import { AREAS, SPECIALTIES, careDoctor } from '../../data/careData';
import { JOBS, MODULES, ORG_KINDS, PLANS } from '../../data/plans';
import { dhakaDate } from '../../lib/careSlots';
import type { TenantRow } from '../../lib/clinicTypes';
import { ORG_STATE } from './orgState';
import { Dial } from './Rings';
import { lastDays, moneyPerDay, sum } from './stats';
import TimeChart from './TimeChart';
import { Drawer, KeyVal, Pill } from './ui';
import { useAdmin } from './useAdmin';

const HospitalDrawer = ({ org, onClose, onEdit, onState }: { org: TenantRow; onClose: () => void; onEdit: () => void; onState: () => void }) => {
  const { t, p, n, money, dateOf, today, platform: x, orgName } = useAdmin();
  const beds = x.beds[org.id];
  const doctors = x.places.find((o) => o.id === org.id)?.doctors ?? [];
  const staff = x.staff.filter((s) => s.orgId === org.id && s.active);
  const days = lastDays(today, 14);
  const income = moneyPerDay(days, x.bills.filter((b) => b.orgId === org.id));
  const tone = (free: number, all: number) => (free === 0 ? 'bad' : free / all < 0.2 ? 'warn' : 'good');
  return (
    <Drawer title={orgName(org.id)} onClose={onClose} footer={<><button type="button" className="ad-btn" onClick={onEdit}>{t('Edit details', 'তথ্য বদলান')}</button><button type="button" className={`ad-btn ${org.state === 'active' ? 'ad-btn--danger' : 'ad-btn--primary'}`} onClick={onState}>{org.state === 'active' ? t('Suspend', 'স্থগিত করুন') : org.state === 'checking' ? t('Approve', 'অনুমোদন দিন') : t('Reopen', 'চালু করুন')}</button></>}>
      <p className="ad-row"><Pill tone={ORG_STATE[org.state].tone}>{p(ORG_STATE[org.state].name)}</Pill>{p(ORG_KINDS[org.kind])}</p>
      {beds && beds.icuTotal + beds.wardTotal ? (
        <div className="dials">
          <Dial label={t('ICU in use', 'আইসিইউ ভর্তি')} value={beds.icuTotal - beds.icuFree} max={beds.icuTotal} tone={tone(beds.icuFree, beds.icuTotal)} note={t(`${beds.icuFree} free`, `${n(beds.icuFree)}টি খালি`)} />
          <Dial label={t('Ward beds in use', 'ওয়ার্ড ভর্তি')} value={beds.wardTotal - beds.wardFree} max={beds.wardTotal} tone={tone(beds.wardFree, beds.wardTotal)} note={t(`${beds.wardFree} free`, `${n(beds.wardFree)}টি খালি`)} />
        </div>
      ) : null}
      <KeyVal rows={[
        [t('Licence or BMDC no.', 'লাইসেন্স বা বিএমডিসি নং'), org.regNo || t('Not given', 'দেওয়া হয়নি')], [t('Area', 'এলাকা'), p(AREAS[org.area].name)], [t('Plan', 'প্ল্যান'), p(PLANS[org.plan].name)],
        [t('Parts in use', 'চালু অংশ'), org.modules.length ? org.modules.map((m) => p(MODULES[m])).join(', ') : t('None', 'নেই')], [t('With us since', 'যোগ দিয়েছে'), dateOf(dhakaDate(org.since), { day: 'numeric', month: 'short', year: 'numeric' })],
        [t('Appointments', 'অ্যাপয়েন্টমেন্ট'), n(org.visits)], [t('Staff', 'কর্মী'), n(staff.length)],
      ]} />
      <h3>{t('Money taken, 14 days', 'আয়, ১৪ দিন')}</h3>
      {sum(income) ? <TimeChart kind="bars" height={150} format={money} labels={days.map((d) => dateOf(d, { day: 'numeric', month: 'short' }))} label={t('Money taken each day', 'প্রতিদিনের আয়')} series={[{ name: t('Money taken', 'আয়'), data: income, color: 2 }]} summary={money(sum(income))} /> : <p className="ad-muted">{t('No bills in these days.', 'এই কয়দিনে কোনো বিল নেই।')}</p>}
      <h3>{t('Doctors', 'ডাক্তার')} ({n(doctors.length)})</h3>
      <ul className="ad-lines">{doctors.map((id) => { const d = careDoctor(id); return d ? <li key={id}><b>{p(d.name)}</b>{p(SPECIALTIES[d.specialty])}</li> : null; })}</ul>
      <h3>{t('Staff', 'কর্মী')}</h3>
      <ul className="ad-lines">{staff.map((s) => <li key={s.id}><b>{s.name}</b>{p(JOBS[s.job].name)}{s.main ? `, ${t('owner', 'মালিক')}` : ''}</li>)}</ul>
    </Drawer>
  );
};

export default HospitalDrawer;
