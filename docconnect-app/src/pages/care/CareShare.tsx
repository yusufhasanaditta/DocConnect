import { useState, type FormEvent } from 'react';
import { Copy, Link2, Share2 } from 'lucide-react';
import CareTop from '../../components/care/CareTop';
import PersonPick from '../../components/care/PersonPick';
import Qr from '../../components/health/Qr';
import { useCare } from '../../context/careContext';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { useStamp } from '../../hooks/useStamp';
import { useToast } from '../../hooks/useToast';
import type { ShareItem } from '../../lib/clinicTypes';

const ITEMS: ShareItem[] = ['card', 'medicines', 'reports', 'visits'];

/** A read-only link to chosen parts of a record. It stops by itself, and can
 *  be stopped sooner. The secret sits after the #, so no server logs it. */
const CareShare = () => {
  const { t, n } = useLang();
  const { view, act, mode, signedIn } = useCare();
  const toast = useToast();
  const stamp = useStamp();
  const now = useNow();
  const [items, setItems] = useState<ShareItem[]>(['card', 'medicines']);
  const names: Record<ShareItem, string> = { card: t('Blood group, allergies, illnesses', 'রক্তের গ্রুপ, অ্যালার্জি, রোগ'), medicines: t('Prescriptions and medicine', 'প্রেসক্রিপশন ও ওষুধ'), reports: t('Lab reports', 'ল্যাব রিপোর্ট'), visits: t('Visit dates and doctors', 'ভিজিটের তারিখ ও ডাক্তার') };
  const live = view.shares.filter((x) => x.until > now);
  const urlOf = (token: string) => `${window.location.origin}/s#${token}`;
  const make = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (await act({ type: 'share.make', items, hours: Number(f.get('hours')), personId: String(f.get('personId') ?? '') })) toast(t('The link is ready', 'লিংক তৈরি'));
  };
  const send = async (url: string) => {
    if (navigator.share) { try { await navigator.share({ title: 'DocConnect', url }); } catch { /* closed without choosing */ } return; }
    try { await navigator.clipboard.writeText(url); toast(t('Copied', 'কপি হয়েছে')); } catch { toast(t('Could not copy. Hold the link to copy it', 'কপি হয়নি। লিংক চেপে ধরে কপি করুন')); }
  };
  return (
    <div className="screen care-screen">
      <CareTop title={t('Share my record', 'রেকর্ড শেয়ার')} />
      <div className="care-pad care-narrow health-page">
        {mode === 'server' ? null : <p className="ops-note">{t('On this preview a link opens only in this browser. With the server running it opens anywhere.', 'এই প্রিভিউতে লিংক শুধু এই ব্রাউজারে খোলে। সার্ভার চালু থাকলে সব জায়গায় খুলবে।')}</p>}
        <form className="c-card c-form" onSubmit={make}>
          <PersonPick />
          <fieldset><legend>{t('What they may see', 'কী কী দেখবে')}</legend>{ITEMS.map((x) => <label key={x} className="c-switch"><span>{names[x]}</span><input type="checkbox" checked={items.includes(x)} onChange={() => setItems(items.includes(x) ? items.filter((i) => i !== x) : [...items, x])} /></label>)}</fieldset>
          <label className="c-field"><span>{t('The link works for', 'লিংক কতক্ষণ চলবে')}</span><select className="form-input" name="hours" defaultValue="24"><option value="1">{t('1 hour', '১ ঘণ্টা')}</option><option value="24">{t('1 day', '১ দিন')}</option><option value="168">{t('1 week', '১ সপ্তাহ')}</option></select></label>
          <button type="submit" className="c-btn c-btn--primary" disabled={!signedIn || !items.length}><Link2 size={18} aria-hidden="true" /> {t('Make a link', 'লিংক তৈরি করুন')}</button>
          <p className="c-hint">{t('Anyone holding the link can read these parts until it stops. Send it only to someone you trust.', 'লিংক যার কাছে থাকবে সে এগুলো পড়তে পারবে। শুধু বিশ্বস্ত মানুষকে দিন।')}</p>
        </form>
        {live.map((x) => (
          <article key={x.id} className="c-card share-link">
            <Qr text={urlOf(x.token)} size={132} label={t('The link as a QR code', 'লিংকের কিউআর কোড')} />
            <div className="c-form">
              <div><strong>{x.name}</strong><p className="c-sub">{x.items.map((i) => names[i]).join(', ')}</p><p className="c-sub">{t(`Stops ${stamp(x.until)}. Opened ${x.opened} times.`, `${stamp(x.until)}-এ বন্ধ হবে। ${n(x.opened)} বার খোলা হয়েছে।`)}</p></div>
              <a className="share-url" href={urlOf(x.token)} target="_blank" rel="noreferrer">{urlOf(x.token)}</a>
              <div className="doc-actions" style={{ marginInline: 0 }}><button type="button" className="c-btn c-btn--soft" onClick={() => send(urlOf(x.token))}>{'share' in navigator ? <Share2 size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />} {t('Send', 'পাঠান')}</button><button type="button" className="c-btn c-btn--quiet c-danger" onClick={() => act({ type: 'share.end', id: x.id })}>{t('Stop now', 'এখনই বন্ধ')}</button></div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export default CareShare;
