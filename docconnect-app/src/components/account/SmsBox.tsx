import { useEffect, useState } from 'react';
import { MessageSquareText, RotateCcw } from 'lucide-react';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { useNow } from '../../hooks/useNow';
import { useToast } from '../../hooks/useToast';
import type { SmsInfo } from '../../lib/careClient';
import { errorText } from '../../lib/careErrors';
import type { SmsStatus as Status } from '../../lib/clinicTypes';
import SmsStatus from './SmsStatus';

const GROUPS: Status[][] = [[], ['sent', 'opened'], ['queued'], ['failed'], ['simulated']];

/** Every message this place sent, passwords and codes hidden. */
const SmsBox = () => {
  const { t, p, n, ago } = useLang();
  const { view, ask, mode } = useCare();
  const now = useNow();
  const toast = useToast();
  const [info, setInfo] = useState<SmsInfo>();
  const [only, setOnly] = useState(0);
  const [open, setOpen] = useState<Record<string, string>>({});
  useEffect(() => { if (mode === 'server') ask<SmsInfo>('sms').then(setInfo, () => { /* The list still works without the counter. */ }); }, [ask, mode, view.sms.length]);
  const rows = view.sms.filter((x) => !only || GROUPS[only].includes(x.status)).slice(0, 100);
  const names = [t('All', 'সব'), t('Sent', 'গেছে'), t('Waiting', 'অপেক্ষায়'), t('Failed', 'যায়নি'), t('Demo', 'ডেমো')];
  const show = async (id: string) => {
    try { const { text } = await ask<{ text: string }>('sms/show', { id }); setOpen({ ...open, [id]: text }); } catch { toast(t('This text is no longer held. Make a new password instead.', 'লেখাটি আর রাখা নেই। নতুন পাসওয়ার্ড দিন।')); }
  };
  const retry = (id: string) => ask('sms/retry', { id }).catch((x) => toast(p(errorText(x))));
  return (
    <div className="c-form">
      {info?.provider ? (
        <p className="ops-note">{t(`Sending through ${info.provider.name}. Today ${info.used.day} of ${info.provider.perDay}, this month ${info.used.month} of ${info.provider.perMonth}.`, `${info.provider.name} দিয়ে যাচ্ছে। আজ ${n(info.provider.perDay)}টির মধ্যে ${n(info.used.day)}টি, মাসে ${n(info.provider.perMonth)}টির মধ্যে ${n(info.used.month)}টি।`)}</p>
      ) : <p className="ops-note">{t('SMS outbox, demo. No SMS service is connected, so nothing below was sent to a phone.', 'এসএমএস আউটবক্স, ডেমো। এসএমএস সেবা যুক্ত নেই, তাই নিচের কিছুই ফোনে যায়নি।')}</p>}
      <div className="c-pills" role="group" aria-label={t('Show', 'দেখান')}>{names.map((name, i) => <button key={name} type="button" className={`c-pill${only === i ? ' is-on' : ''}`} aria-pressed={only === i} onClick={() => setOnly(i)}>{name}</button>)}</div>
      {rows.length ? (
        <ul className="c-list" style={{ listStyle: 'none' }}>{rows.map((x) => (
          <li key={x.id} id={x.id} className="c-card sms-row">
            <header><strong>{n(x.to)}</strong><SmsStatus status={x.status} /></header>
            <p className="c-body">{open[x.id] ?? x.text}</p>
            <small className="c-sub">{x.by}, {ago(x.at, Math.max(now, x.at))}{x.tries > 1 ? `, ${t(`${x.tries} tries`, `${n(x.tries)} বার চেষ্টা`)}` : ''}{x.error ? `, ${x.error === 'limit' ? t('the free limit is used up', 'ফ্রি সীমা শেষ') : x.error}` : ''}</small>
            {x.status === 'failed' ? <button type="button" className="c-btn c-btn--soft" onClick={() => retry(x.id)}><RotateCcw size={17} aria-hidden="true" /> {t('Try again', 'আবার পাঠান')}</button> : null}
            {x.status === 'simulated' && info?.canReveal && !open[x.id] ? <button type="button" className="c-btn c-btn--quiet" onClick={() => show(x.id)}>{t('Show the whole text, demo only', 'পুরো লেখা দেখুন, শুধু ডেমোতে')}</button> : null}
          </li>
        ))}</ul>
      ) : <div className="c-empty"><MessageSquareText size={28} aria-hidden="true" /><h2>{t('No messages here', 'কোনো বার্তা নেই')}</h2><p>{t('Sign-in details and codes show up here as they go out.', 'সাইন ইন তথ্য ও কোড পাঠালে এখানে দেখা যাবে।')}</p></div>}
    </div>
  );
};

export default SmsBox;
