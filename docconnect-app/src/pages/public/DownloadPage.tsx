import { Apple, Globe, Smartphone } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useInstall } from '../../hooks/useInstall';
import { useLang } from '../../hooks/usePrefs';
import { useTitle } from '../../hooks/useTitle';
import { trackGet } from '../../lib/track';

/** There is no store app yet. The site itself installs from the browser. */
const DownloadPage = () => {
  const { t } = useLang();
  const install = useInstall();
  const [open, setOpen] = useState<'android' | 'ios'>();
  useTitle(t('Get the DocConnect app', 'ডককানেক্ট অ্যাপ নিন'));
  return (
    <>
      <h1>{t('Get DocConnect on your phone', 'ফোনে ডককানেক্ট নিন')}</h1>
      <p className="pub-lead">{t('It installs from the browser, free. It is not in Google Play or the App Store yet.', 'ব্রাউজার থেকেই ইনস্টল হয়, ফ্রি। গুগল প্লে বা অ্যাপ স্টোরে এখনো নেই।')}</p>
      <div className="pub-get">
        <section><Smartphone size={26} aria-hidden="true" /><h2>{t('Android', 'অ্যান্ড্রয়েড')}</h2>
          <button type="button" className="c-btn c-btn--primary" aria-expanded={open === 'android'} onClick={() => { trackGet('android'); if (install) void install(); else setOpen('android'); }}>{t('Install', 'ইনস্টল')}</button>
          {open === 'android' ? <ol><li>{t('Open this page in Chrome.', 'এই পাতা ক্রোমে খুলুন।')}</li><li>{t('Press the three dots at the top.', 'উপরের তিনটি ডটে চাপুন।')}</li><li>{t('Press "Add to Home screen", then Install.', '"Add to Home screen" চাপুন, তারপর Install।')}</li></ol> : null}
        </section>
        <section><Apple size={26} aria-hidden="true" /><h2>{t('iPhone', 'আইফোন')}</h2>
          <button type="button" className="c-btn c-btn--primary" aria-expanded={open === 'ios'} onClick={() => { trackGet('ios'); setOpen('ios'); }}>{t('Show me how', 'কীভাবে করব')}</button>
          {open === 'ios' ? <ol><li>{t('Open this page in Safari.', 'এই পাতা সাফারিতে খুলুন।')}</li><li>{t('Press the share button.', 'শেয়ার বোতামে চাপুন।')}</li><li>{t('Press "Add to Home Screen".', '"Add to Home Screen" চাপুন।')}</li></ol> : null}
        </section>
        <section><Globe size={26} aria-hidden="true" /><h2>{t('Without installing', 'ইনস্টল ছাড়াই')}</h2>
          <Link className="c-btn c-btn--soft" to="/care" onClick={() => trackGet('web')}>{t('Use it in the browser', 'ব্রাউজারে চালান')}</Link>
        </section>
      </div>
    </>
  );
};

export default DownloadPage;
