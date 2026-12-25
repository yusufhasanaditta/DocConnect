import { ChevronRight, SearchX, WifiOff } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../../hooks/usePrefs';

export const Trail = ({ steps, name }: { steps: [string, string][]; name: string }) => {
  const { t } = useLang();
  return <nav className="pub-trail" aria-label={t('Where you are', 'আপনি যেখানে আছেন')}>{steps.map(([label, to]) => <span key={to}><Link to={to}>{label}</Link><ChevronRight size={14} aria-hidden="true" /></span>)}<span aria-current="page">{name}</span></nav>;
};

export const Loading = () => { const { t } = useLang(); return <div className="pub-load" role="status" aria-label={t('Loading', 'লোড হচ্ছে')}>{[0, 1, 2].map((i) => <span key={i} className="skeleton skeleton--card" />)}</div>; };

/** Nothing there, or no connection. The two are told apart. */
export const Nothing = ({ failed, retry }: { failed: boolean; retry: () => void }) => {
  const { t } = useLang();
  if (failed) return <div className="c-empty"><WifiOff size={30} aria-hidden="true" /><h1>{t('This page did not load', 'পাতাটি আসেনি')}</h1><p>{t('Check your connection and try again.', 'ইন্টারনেট দেখে আবার চেষ্টা করুন।')}</p><button type="button" className="c-btn c-btn--primary" onClick={retry}>{t('Try again', 'আবার চেষ্টা')}</button></div>;
  return <div className="c-empty"><SearchX size={30} aria-hidden="true" /><h1>{t('This page is not here', 'এই পাতাটি নেই')}</h1><p>{t('It may have been removed or joined with another one.', 'এটি সরানো হয়েছে বা অন্য পাতার সঙ্গে মেলানো হয়েছে।')}</p><Link className="c-btn c-btn--primary" to="/nearby">{t('Find it on the map', 'ম্যাপে খুঁজুন')}</Link></div>;
};

export const Facts = ({ rows }: { rows: [string, ReactNode][] }) => <dl className="place-facts">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;

/** Says plainly that nobody runs this page yet, and how to take it over. */
export const Unclaimed = ({ to, isDoctor }: { to: string; isDoctor?: boolean }) => {
  const { t } = useLang();
  return (
    <section className="pub-claim">
      <h2>{isDoctor ? t('Unclaimed. Is this you?', 'দাবিহীন। এটি কি আপনি?') : t('Unclaimed. Is this your facility?', 'দাবিহীন। এটি কি আপনার প্রতিষ্ঠান?')}</h2>
      <p>{t('Nobody runs this page yet, and there is nothing to book here. Claim it to correct the details. It is free, and we check who you are first.', 'এই পাতা এখনো কেউ চালান না, এখানে বুকিংও নেই। তথ্য ঠিক করতে দাবি করুন। এটি ফ্রি, আগে আমরা আপনার পরিচয় দেখি।')}</p>
      <div className="pub-acts"><Link className="c-btn c-btn--primary" to={`/claim?${to}`}>{t('Claim it', 'দাবি করুন')}</Link><Link className="c-btn c-btn--quiet" to={`/claim?${to}&remove=1`}>{t('Ask to remove it', 'সরাতে বলুন')}</Link></div>
    </section>
  );
};
