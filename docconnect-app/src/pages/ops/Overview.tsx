import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import OpsPage from '../../components/ops/OpsPage';
import Pulse from '../../components/ops/Pulse';
import RolePick from '../../components/ops/RolePick';
import { isClinic, pagesFor } from '../../components/ops/opsNav';
import DayBars from '../../components/practice/DayBars';
import { drugName, drugOf } from '../../data/drugs';
import { JOBS } from '../../data/plans';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { dhakaDate, plusDays } from '../../lib/careSlots';
import { kept } from '../../lib/clinicText';
import { stockAlerts } from '../../lib/stockAlerts';

/** What today looks like, limited to what this person's job covers. */
const Overview = () => {
  const { t, p, n, money, day } = useLang();
  const { view, org, post, can, visits, today, base } = useOps();
  const bills = view.bills.filter((b) => b.orgId === org.id);
  const taken = (date: string) => bills.filter((b) => dhakaDate(b.at) === date).reduce((s, b) => s + kept(b), 0);
  const labs = view.labs.filter((l) => l.orgId === org.id && l.status !== 'ready');
  const beds = view.wards.reduce((s, w) => s + w.beds, 0);
  const { low, expiring } = stockAlerts(view.stock, today);
  const trips = view.trips.filter((x) => x.orgId === org.id && x.status === 'asked').length;
  const orders = view.orders.filter((o) => o.orgId === org.id && o.status === 'placed').length;
  const seesVisits = isClinic(org) && can('desk', 'care', 'money');
  const runs = isClinic(org) && can('setup', 'books');
  const tiles = [
    seesVisits && { to: can('desk') ? 'front' : '', label: t('Patients today', 'আজকের রোগী'), value: n(visits.length), note: t(`${visits.filter((v) => v.status === 'booked').length} still to be seen`, `${n(visits.filter((v) => v.status === 'booked').length)} জন বাকি`) },
    can('money') && { to: isClinic(org) ? 'billing' : 'accounts', label: t('Taken today', 'আজকের আদায়'), value: money(taken(today)), note: t(`${bills.filter((b) => dhakaDate(b.at) === today).length} paid so far`, `${n(bills.filter((b) => dhakaDate(b.at) === today).length)}টি বিল হয়েছে`) },
    can('lab', 'sign') && { to: 'lab', label: t('Tests in progress', 'চলমান পরীক্ষা'), value: n(labs.length), note: t(`${labs.filter((l) => l.status === 'entered').length} waiting for a signature`, `${n(labs.filter((l) => l.status === 'entered').length)}টি অনুমোদনের অপেক্ষায়`) },
    can('care') && org.modules.includes('wards') && beds && { to: 'wards', label: t('Beds in use', 'ব্যবহৃত বেড'), value: `${n(view.stays.length)}/${n(beds)}`, note: t(`${Math.round((view.stays.length / beds) * 100)}% full`, `${n(Math.round((view.stays.length / beds) * 100))}% ভরা`) },
    can('pharmacy') && { to: 'pharmacy', label: t('Medicine orders', 'ওষুধের অর্ডার'), value: n(orders), note: t(`${low.length} low, ${expiring.length} expiring`, `${n(low.length)}টি কম, ${n(expiring.length)}টির মেয়াদ শেষের দিকে`) },
    can('ambulance') && { to: 'ambulance', label: t('Ambulance calls', 'অ্যাম্বুলেন্স কল'), value: n(trips), note: t('waiting for a vehicle', 'গাড়ির অপেক্ষায়') },
  ].filter((x) => x !== false && x !== 0);
  return (
    <OpsPage title={t('Today', 'আজ')} note={`${org.name}, ${p(JOBS[post.job].name)}, ${day(today)}`}>
      <div className="kpis">{tiles.map((x) => <Link key={x.label} to={x.to ? `${base}/${x.to}` : base} className="kpi"><span>{x.label}</span><b>{x.value}</b><small>{x.note}</small></Link>)}</div>
      {runs ? <Pulse /> : can('money') ? <DayBars title={t('Money taken, last 14 days', 'আদায়, গত ১৪ দিন')} rows={Array.from({ length: 14 }, (_, i) => { const date = plusDays(today, i - 13); return { date, value: taken(date) }; })} show={money} /> : null}
      <div className="ops-split">
        <section className="c-card">
          <h2 className="c-h2">{t('Go to', 'যান')}</h2>
          {pagesFor(post, org).slice(1).map(({ path, label, Icon }) => <Link key={path} to={`${base}/${path}`} className="c-link-row"><Icon size={20} aria-hidden="true" /><span><strong>{p(label)}</strong></span><ChevronRight size={18} aria-hidden="true" /></Link>)}
        </section>
        {can('pharmacy') && low.length + expiring.length ? (
          <section className="c-card">
            <h2 className="c-h2">{t('Medicine to look at', 'যে ওষুধ দেখা দরকার')}</h2>
            <ul className="queue-list">
              {expiring.slice(0, 4).map((x) => <li key={x.id}><span><strong>{drugName(drugOf(x.drugId)!)}</strong><small>{x.expiry <= today ? t('Expired', 'মেয়াদ শেষ') : t('Expires', 'মেয়াদ')} {day(x.expiry)}</small></span></li>)}
              {low.slice(0, 4).map((x) => <li key={x.drugId}><span><strong>{drugName(drugOf(x.drugId)!)}</strong><small>{t(`${x.qty} left`, `${n(x.qty)}টি আছে`)}</small></span></li>)}
            </ul>
          </section>
        ) : null}
      </div>
      {/* The narrow tablet rail has no room for this; the phone has it under More. */}
      <section className="c-card role-card"><RolePick /></section>
    </OpsPage>
  );
};

export default Overview;
