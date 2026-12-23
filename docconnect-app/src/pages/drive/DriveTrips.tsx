import type { CSSProperties } from 'react';
import { LogOut, Star } from 'lucide-react';
import { Chip } from '../../components/care/CareBits';
import { useCare } from '../../context/careContext';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { dhakaDate, plusDays } from '../../lib/careSlots';
import { TRIP_STATUS } from '../../lib/clinicText';

const DriveTrips = ({ isMoney }: { isMoney: boolean }) => {
  const { t, p, n, money, dateOf } = useLang();
  const { view, auth } = useCare();
  const today = dhakaDate(useNow());
  const mine = view.trips.filter((x) => x.driverId === view.me.id).sort((a, b) => b.at - a.at);
  const done = mine.filter((x) => x.status === 'done');
  const rated = done.filter((x) => x.stars);
  const stars = rated.length ? (rated.reduce((a, x) => a + x.stars, 0) / rated.length).toFixed(1) : '';
  const week = Array.from({ length: 7 }, (_, i) => plusDays(today, i - 6)).map((date) => ({ date, sum: done.filter((x) => dhakaDate(x.since) === date).reduce((a, x) => a + x.fare, 0) }));
  const top = Math.max(1, ...week.map((x) => x.sum));
  const total = week.reduce((a, x) => a + x.sum, 0);
  return (
    <div className="drive-page">
      <header className="c-head"><h1>{isMoney ? t('Earnings', 'আয়') : t('My trips', 'আমার ট্রিপ')}</h1><button type="button" className="icon-btn" onClick={() => auth('logout').catch(() => window.location.assign('/'))} aria-label={t('Sign out', 'সাইন আউট')}><LogOut size={20} /></button></header>
      {isMoney ? (
        <>
          <section className="drive-sum"><small>{t('Today', 'আজ')}</small><strong>{money(week[6].sum)}</strong><p>{t(`${money(total)} in the last 7 days`, `গত ৭ দিনে ${money(total)}`)}</p></section>
          <div className="drive-bars" role="img" aria-label={week.map((x) => `${dateOf(x.date, { weekday: 'short' })} ${money(x.sum)}`).join(', ')}>{week.map((x) => <span key={x.date}><i style={{ '--h': x.sum / top } as CSSProperties} /><small>{dateOf(x.date, { weekday: 'short' })}</small></span>)}</div>
          <div className="drive-facts"><p><strong>{n(done.length)}</strong><small>{t('trips finished', 'ট্রিপ শেষ')}</small></p><p><strong>{stars ? n(stars) : '-'} <Star size={17} aria-hidden="true" /></strong><small>{t(`from ${rated.length} ratings`, `${n(rated.length)}টি রেটিং`)}</small></p></div>
          <p className="c-hint">{t('Fares taken in cash and recorded for your service. Your share is settled with them.', 'নগদে নেওয়া ভাড়া, সার্ভিসের হিসাবে লেখা। আপনার অংশ তাদের সাথে মেটাবেন।')}</p>
        </>
      ) : mine.length ? (
        <ul className="ops-list">{mine.map((x) => <li key={x.id}><div className="grow"><strong>{x.toName}</strong><small>{x.pickup}, {dateOf(dhakaDate(x.at), { day: 'numeric', month: 'short' })}</small></div><div className="drive-pay"><span className="sum">{money(x.fare)}</span>{x.stars ? <small>{n(x.stars)} <Star size={13} aria-label={t('stars', 'তারা')} /></small> : <Chip tone={TRIP_STATUS[x.status].tone} label={p(TRIP_STATUS[x.status].label)} />}</div></li>)}</ul>
      ) : <div className="c-empty"><h2>{t('No trips yet', 'এখনো ট্রিপ নেই')}</h2><p>{t('Go online and your first call will come here.', 'অনলাইন হোন, প্রথম কল এখানে আসবে।')}</p></div>}
    </div>
  );
};

export default DriveTrips;
