import { Ambulance, BellRing, Droplet, FlaskConical, MessageCircle, Pill, ScrollText, ShoppingBag, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import CareTop from '../../components/care/CareTop';
import { useNotices, type Notice } from '../../hooks/useNotices';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';

const ICON: Record<Notice['kind'], typeof Pill> = { turn: Ticket, medicine: Pill, report: FlaskConical, rx: ScrollText, message: MessageCircle, order: ShoppingBag, trip: Ambulance, blood: Droplet };

const CareNotices = () => {
  const { t, ago } = useLang();
  const notices = useNotices();
  const now = useNow();
  return (
    <div className="screen care-screen">
      <CareTop title={t('Notifications', 'নোটিফিকেশন')} />
      <div className="care-pad care-narrow">
        {notices.length ? (
          <div className="c-list">
            {notices.map((x) => {
              const Icon = ICON[x.kind];
              return <Link key={x.id} to={x.to} className="c-card c-row line-item"><span className="line-icon"><Icon size={22} aria-hidden="true" /></span><div className="c-row-main"><h3>{x.title}</h3><p>{x.note}</p></div>{x.at <= now ? <span className="c-row-side">{ago(x.at, now)}</span> : null}</Link>;
            })}
          </div>
        ) : <div className="c-empty"><BellRing size={28} aria-hidden="true" /><h2>{t('All quiet', 'নতুন কিছু নেই')}</h2><p>{t('Your turn, medicine times and reports show up here.', 'আপনার পালা, ওষুধের সময় ও রিপোর্ট এখানে আসবে।')}</p></div>}
      </div>
    </div>
  );
};

export default CareNotices;
