import { useState } from 'react';
import { Ambulance, Bell, Briefcase, Check, FlaskConical, MailOpen, MessageCircle, MessageSquareX, Send, ShieldAlert, ShoppingBag, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { useWorkNotices, type WorkKind } from '../../hooks/useWorkNotices';
import type { Pair } from '../../data/careData';
import { EmptyState } from '../doctor/Primitives';

const KIND: Record<WorkKind, { Icon: LucideIcon; tone: string; name: Pair }> = {
  safety: { Icon: ShieldAlert, tone: 'danger', name: ['Safety', 'নিরাপত্তা'] },
  job: { Icon: Briefcase, tone: 'accent', name: ['Jobs', 'চাকরি'] },
  referral: { Icon: Send, tone: 'info', name: ['Referrals', 'রেফারেল'] },
  report: { Icon: FlaskConical, tone: 'success', name: ['Reports', 'রিপোর্ট'] },
  message: { Icon: MessageCircle, tone: 'info', name: ['Messages', 'বার্তা'] },
  invite: { Icon: MailOpen, tone: 'accent', name: ['Invitations', 'আমন্ত্রণ'] },
  order: { Icon: ShoppingBag, tone: 'warning', name: ['Orders', 'অর্ডার'] },
  trip: { Icon: Ambulance, tone: 'danger', name: ['Ambulance', 'অ্যাম্বুলেন্স'] },
  sms: { Icon: MessageSquareX, tone: 'warning', name: ['Failed messages', 'না যাওয়া বার্তা'] },
};

/** The list of news for a doctor, a hospital or its staff. */
const WorkNotices = ({ side }: { side: 'doctor' | 'hospital' | 'staff' }) => {
  const { t, p, n, ago } = useLang();
  const now = useNow();
  const { list, isUnread, unread, readOne, readAll } = useWorkNotices(side);
  const [only, setOnly] = useState<WorkKind | null>(null);
  const kinds = (Object.keys(KIND) as WorkKind[]).filter((k) => list.some((x) => x.kind === k));
  const shown = only ? list.filter((x) => x.kind === only) : list;
  return (
    <div className="c-form work-notices">
      <div className="c-head"><p className="c-sub" role="status">{unread ? t(`${unread} unread`, `${n(unread)}টি পড়া হয়নি`) : t('All read', 'সব পড়া হয়েছে')}</p>{unread ? <button type="button" className="text-link" onClick={readAll}><Check size={15} aria-hidden="true" /> {t('Mark all as read', 'সব পড়া হয়েছে')}</button> : null}</div>
      {kinds.length > 1 ? <div className="filter-row" role="group" aria-label={t('Kind', 'ধরন')}><button type="button" className={`filter-chip${only ? '' : ' is-active'}`} aria-pressed={!only} onClick={() => setOnly(null)}>{t('All', 'সব')}</button>{kinds.map((k) => <button key={k} type="button" className={`filter-chip${only === k ? ' is-active' : ''}`} aria-pressed={only === k} onClick={() => setOnly(k)}>{p(KIND[k].name)}</button>)}</div> : null}
      {shown.length ? (
        <div className="notif-list">
          {shown.map((x) => {
            const { Icon, tone } = KIND[x.kind];
            const fresh = isUnread(x.id);
            return (
              <Link key={x.id} to={x.to} className={`notif-row${fresh ? ' is-unread' : ''}`} onClick={() => readOne(x.id)}>
                <span className={`notif-icon tone-${tone}`}><Icon size={18} aria-hidden="true" /></span>
                <span className="notif-body"><span className="notif-text">{x.title}</span><span className="notif-foot"><span className="notif-time">{x.note}</span></span></span>
                <span className="notif-time">{ago(x.at, Math.max(now, x.at))}</span>
                {fresh ? <span className="notif-dot"><span className="sr-only">{t('Unread', 'পড়া হয়নি')}</span></span> : null}
              </Link>
            );
          })}
        </div>
      ) : <EmptyState icon={<Bell size={26} />} title={t('Nothing new', 'নতুন কিছু নেই')} note={t('News about your work shows up here.', 'আপনার কাজের খবর এখানে আসবে।')} />}
    </div>
  );
};

export default WorkNotices;
