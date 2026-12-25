import { useState, type FormEvent } from 'react';
import SmsBox from '../../components/account/SmsBox';
import { PageHead, Panel } from '../../components/admin/ui';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { errorText } from '../../lib/careErrors';

const SmsAdmin = () => {
  const { ask } = useCare();
  const { t, lang } = useLang();
  const [note, setNote] = useState('');
  const test = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try { await ask('sms/test', { to: new FormData(e.currentTarget).get('to') }); setNote(t('Queued. Watch its status in the list below.', 'লাইনে আছে। নিচের তালিকায় অবস্থা দেখুন।')); } catch (x) { setNote(errorText(x)[lang === 'bn' ? 1 : 0]); }
  };
  return (
    <div className="ad-page">
      <PageHead title={t('Text messages', 'এসএমএস')} subtitle={t('Which service sends them is set in the server’s settings file. The keys never reach this page.', 'কোন সেবা দিয়ে যাবে তা সার্ভারের সেটিংস ফাইলে ঠিক হয়। কী কখনো এই পাতায় আসে না।')} />
      <Panel><form className="ad-toolbar" onSubmit={test}><label className="ad-field">{t('Send a test to', 'পরীক্ষামূলক বার্তা পাঠান')}<input className="ad-input" name="to" type="tel" inputMode="numeric" required pattern="01[3-9][0-9]{8}" placeholder="01XXXXXXXXX" /></label><button type="submit" className="ad-btn ad-btn--primary">Send test</button>{note ? <p role="status">{note}</p> : null}</form></Panel>
      <SmsBox />
    </div>
  );
};

export default SmsAdmin;
