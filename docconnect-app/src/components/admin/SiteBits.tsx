import { ServerOff } from 'lucide-react';
import { errorText } from '../../lib/careErrors';
import { Skeleton } from './Bits';
import { PageHead } from './ui';
import { useAdmin } from './useAdmin';

/** Shown until a report is here. The browser-only sample site has no server to
 *  count anything, and says so instead of showing made-up numbers. */
export const Waiting = ({ title, error, retry }: { title: string; error: unknown; retry: () => void }) => {
  const { t, lang, mode } = useAdmin();
  if (!error) return <Skeleton />;
  return (
    <div className="ad-page">
      <PageHead title={title} />
      <div className="ad-empty">
        <span className="ad-empty-ic" aria-hidden="true"><ServerOff size={26} /></span>
        <h2>{mode === 'server' ? errorText(error)[lang === 'bn' ? 1 : 0] : t('This page needs the live server', 'এই পাতার জন্য লাইভ সার্ভার লাগে')}</h2>
        <p>{mode === 'server' ? t('Nothing was changed.', 'কিছু বদলায়নি।') : t('This copy of the site runs only in your browser, so there is nothing real to count. Start the server and sign in to see it.', 'সাইটের এই কপি শুধু আপনার ব্রাউজারে চলে, তাই গোনার মতো আসল কিছু নেই। সার্ভার চালু করে সাইন ইন করুন।')}</p>
        <button type="button" className="ad-btn ad-btn--ghost" onClick={retry}>{t('Try again', 'আবার চেষ্টা')}</button>
      </div>
    </div>
  );
};
