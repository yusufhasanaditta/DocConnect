import { useState } from 'react';
import { Ambulance, BedDouble, BellRing, CalendarClock, ChevronRight, Droplet, FlaskConical, MessageSquareText, Pill, ScrollText, Receipt, ShoppingBag, Syringe, Ticket, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import CareTop from '../../components/care/CareTop';
import { useNotices, type Notice } from '../../hooks/useNotices';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { dhakaDate } from '../../lib/careSlots';

const ICON: Record<Notice['kind'], typeof Pill> = { turn: Ticket, medicine: Pill, report: FlaskConical, rx: ScrollText, message: MessageSquareText, order: ShoppingBag, trip: Ambulance, blood: Droplet, refill: ShoppingBag, vaccine: Syringe, appt: CalendarClock, family: UsersRound, stay: BedDouble, token: Ticket, due: Receipt };
const GROUPS: Record<string, Notice['kind'][]> = { medicine: ['medicine', 'refill', 'order', 'vaccine'], visits: ['turn', 'token', 'appt', 'stay', 'message', 'rx', 'due'], reports: ['report'], help: ['trip', 'blood', 'family'] };

const CareNotices = () => {
  const { t, n, ago, day } = useLang();
  const notices = useNotices();
  const now = useNow();
  const [group, setGroup] = useState('');
  const today = dhakaDate(now);
  const names: Record<string, string> = { medicine: t('Medicine', 'ওষুধ'), visits: t('Visits', 'ভিজিট'), reports: t('Reports', 'রিপোর্ট'), help: t('Help', 'সাহায্য') };
  const shown = notices.filter((x) => !group || GROUPS[group].includes(x.kind));
  const urgent = shown.filter((x) => x.at > now || x.kind === 'turn' || x.kind === 'medicine' || x.kind === 'refill' || x.kind === 'token');
  const rest = shown.filter((x) => !urgent.includes(x));
  const days = [...new Set(rest.map((x) => dhakaDate(x.at)))];
  const row = (x: Notice, isNow = false) => {
    const Icon = ICON[x.kind];
    return <li key={x.id}><Link to={x.to} className={`notice notice--${x.kind}${isNow ? ' is-now' : ''}`}><span className="notice-icon"><Icon size={21} aria-hidden="true" /></span><span className="notice-text"><strong>{x.title}</strong><small>{x.note}</small></span>{x.at <= now && !isNow ? <time>{ago(x.at, now)}</time> : <ChevronRight size={19} aria-hidden="true" />}</Link></li>;
  };
  return (
    <div className="screen care-screen">
      <CareTop title={t('Notifications', 'নোটিফিকেশন')} right={notices.length ? <span className="notice-total">{n(notices.length)}</span> : null} />
      <div className="care-pad care-narrow notices">
        <div className="c-scroller"><button type="button" className={`c-pill${group ? '' : ' is-on'}`} aria-pressed={!group} onClick={() => setGroup('')}>{t('All', 'সব')}</button>{Object.keys(GROUPS).map((g) => <button key={g} type="button" className={`c-pill${group === g ? ' is-on' : ''}`} aria-pressed={group === g} onClick={() => setGroup(g)}>{names[g]}</button>)}</div>
        {urgent.length ? <section><h2>{t('Now', 'এখন')}</h2><ul>{urgent.map((x) => row(x, true))}</ul></section> : null}
        {days.map((d) => <section key={d}><h2>{d === today ? t('Earlier today', 'আজ আগে') : day(d)}</h2><ul>{rest.filter((x) => dhakaDate(x.at) === d).map((x) => row(x))}</ul></section>)}
        {shown.length ? null : <div className="c-empty"><BellRing size={28} aria-hidden="true" /><h2>{t('All quiet', 'নতুন কিছু নেই')}</h2><p>{t('Your turn, medicine times and reports show up here.', 'আপনার পালা, ওষুধের সময় ও রিপোর্ট এখানে আসবে।')}</p></div>}
      </div>
    </div>
  );
};

export default CareNotices;
