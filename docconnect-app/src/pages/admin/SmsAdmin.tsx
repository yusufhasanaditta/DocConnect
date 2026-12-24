import { useState, type FormEvent } from 'react';
import SmsBox from '../../components/account/SmsBox';
import { PageHead, Panel } from '../../components/admin/ui';
import { useCare } from '../../context/careContext';
import { errorText } from '../../lib/careErrors';

const SmsAdmin = () => {
  const { ask } = useCare();
  const [note, setNote] = useState('');
  const test = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try { await ask('sms/test', { to: new FormData(e.currentTarget).get('to') }); setNote('Queued. Watch its status in the list below.'); } catch (x) { setNote(errorText(x)[0]); }
  };
  return (
    <div className="ad-page">
      <PageHead title="Text messages" subtitle="Which service sends them is set in the server's settings file. The keys never reach this page." />
      <Panel><form className="ad-toolbar" onSubmit={test}><label className="ad-field">Send a test to<input className="ad-input" name="to" type="tel" inputMode="numeric" required pattern="01[3-9][0-9]{8}" placeholder="01XXXXXXXXX" /></label><button type="submit" className="ad-btn ad-btn--primary">Send test</button>{note ? <p role="status">{note}</p> : null}</form></Panel>
      <SmsBox />
    </div>
  );
};

export default SmsAdmin;
