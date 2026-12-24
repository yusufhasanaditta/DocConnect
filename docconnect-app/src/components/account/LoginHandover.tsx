import { MessageCircle, MessageSquareText, Printer } from 'lucide-react';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import type { GivenLogin } from '../../lib/careClient';
import { smsHref, whatsappHref } from '../../lib/smsText';
import Printable from '../health/Printable';
import Qr from '../health/Qr';
import SmsStatus from './SmsStatus';

/** A first password, shown once: on screen, by message or on paper. */
const LoginHandover = ({ login, place, name }: { login: GivenLogin; place: string; name: string }) => {
  const { t } = useLang();
  const { view, act } = useCare();
  const row = view.sms.find((x) => x.id === login.smsId);
  const opened = () => { if (login.phone) act({ type: 'sms.opened', to: login.phone, kind: 'login', about: t(`Sign-in details for ${name}`, `${name}-এর সাইন ইন তথ্য`) }); };
  return (
    <div className="c-form">
      <Printable>
        <div className="login-slip slip">
          <strong>{place}</strong><span>{name}</span>
          {login.url ? <Qr text={login.url} size={120} label={t('Opens the sign-in page', 'সাইন ইন পাতা খোলে')} /> : null}
          <dl>
            <div><dt>{t('Sign-in name', 'সাইন ইন নাম')}</dt><dd>{login.username || login.phone}</dd></div>
            <div><dt>{t('First password, works once', 'প্রথম পাসওয়ার্ড, একবারের জন্য')}</dt><dd>{login.password}</dd></div>
          </dl>
        </div>
      </Printable>
      {row ? <p className="c-inline"><span>{t('Text message', 'এসএমএস')}</span><SmsStatus status={row.status} /></p> : null}
      <div className="two-col">
        {login.phone && login.text ? (
          <>
            <a className="c-btn c-btn--soft" href={smsHref(login.phone, login.text)} onClick={opened}><MessageSquareText size={18} aria-hidden="true" /> {t('Send from my phone', 'আমার ফোন থেকে পাঠান')}</a>
            <a className="c-btn c-btn--soft" href={whatsappHref(login.phone, login.text)} target="_blank" rel="noreferrer" onClick={opened}><MessageCircle size={18} aria-hidden="true" /> WhatsApp</a>
          </>
        ) : null}
        <button type="button" className="c-btn c-btn--soft" onClick={() => window.print()}><Printer size={18} aria-hidden="true" /> {t('Print', 'প্রিন্ট')}</button>
      </div>
      <p className="c-hint">{t('This password is not kept anywhere and will not be shown again. They choose their own at the first sign-in.', 'পাসওয়ার্ডটি কোথাও রাখা হয় না, আর দেখানো হবে না। প্রথমবার ঢুকে নিজের পাসওয়ার্ড দেবেন।')}</p>
    </div>
  );
};

export default LoginHandover;
