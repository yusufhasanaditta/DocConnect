import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ConfirmDialog, { type Ask } from '../../components/admin/ConfirmDialog';
import { KeyVal, PageHead, Panel, Pill } from '../../components/admin/ui';
import { useAdmin } from '../../components/admin/useAdmin';
import { useCare } from '../../context/careContext';
import type { SmsInfo } from '../../lib/careClient';

type Health = { ms: number; info: SmsInfo } | 'none' | undefined;

const AdminSettings = () => {
  const { view, ask } = useCare();
  const { t, p, n, platform: x, mode, run } = useAdmin();
  const [sure, setSure] = useState<Ask | null>(null);
  const [health, setHealth] = useState<Health>();
  const [again, setAgain] = useState(0);
  useEffect(() => {
    let live = true;
    const start = performance.now();
    ask<SmsInfo>('sms').then((info) => { if (live) setHealth({ ms: Math.round(performance.now() - start), info }); }, () => { if (live) setHealth('none'); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on opening and on "check again"
  }, [again]);

  const switches = [
    { id: 'newPatients', name: t('New patients can sign up', 'নতুন রোগী নিবন্ধন করতে পারেন'), note: t('When off, people who already have an account still sign in.', 'বন্ধ থাকলেও যাঁদের অ্যাকাউন্ট আছে তাঁরা সাইন ইন করতে পারবেন।') },
    { id: 'newClinics', name: t('New clinics can register', 'নতুন ক্লিনিক নিবন্ধন করতে পারে'), note: t('When off, only you can add a hospital.', 'বন্ধ থাকলে শুধু আপনি হাসপাতাল যোগ করতে পারবেন।') },
  ];
  const isOn = (id: string) => x.marks.find((m) => m.id === `setting:${id}`)?.value !== 'off';
  const flip = (id: string, name: string) => {
    const on = isOn(id);
    const go = () => run({ type: 'admin.mark', kind: 'setting', target: id, value: on ? 'off' : 'on' }, on ? t('Switched off', 'বন্ধ হয়েছে') : t('Switched on', 'চালু হয়েছে'));
    if (on) setSure({ title: t('Switch this off?', 'এটি বন্ধ করবেন?'), body: name, yes: t('Switch off', 'বন্ধ করুন'), danger: true, onYes: go }); else void go();
  };
  const failed = view.sms.filter((m) => m.status === 'failed').length;
  const queued = view.sms.filter((m) => m.status === 'queued').length;
  const service = health && health !== 'none' ? health.info.provider : null;
  return (
    <div className="ad-page">
      <PageHead title={t('Settings', 'সেটিংস')} subtitle={t('Switches for the whole platform, text messages and the state of the system.', 'পুরো প্ল্যাটফর্মের সুইচ, এসএমএস ও সিস্টেমের অবস্থা।')} />
      <div className="ad-cols ad-cols--1-1">
        <Panel title={t('Sign-ups', 'নিবন্ধন')}>
          {switches.map((s) => <div key={s.id} className="ad-set-row"><div><b>{s.name}</b><span>{s.note}</span></div><button type="button" role="switch" aria-checked={isOn(s.id)} aria-label={s.name} className={`ad-switch${isOn(s.id) ? ' is-on' : ''}`} onClick={() => flip(s.id, s.name)} /></div>)}
        </Panel>
        <Panel title={t('Text messages', 'এসএমএস')} >
          <KeyVal rows={[
            [t('Service', 'সেবা'), service ? service.name : <Pill key="s" tone="amber">{t('No service connected', 'কোনো সেবা যুক্ত নেই')}</Pill>],
            ...(service && health && health !== 'none' ? [[t('Sent today', 'আজ পাঠানো'), `${n(health.info.used.day)} / ${n(service.perDay)}`], [t('Sent this month', 'এই মাসে পাঠানো'), `${n(health.info.used.month)} / ${n(service.perMonth)}`]] as [string, string][] : []),
            [t('Waiting', 'অপেক্ষায়'), n(queued)], [t('Failed', 'যায়নি'), n(failed)],
          ]} />
          {service ? null : <p className="ad-note">{t('Until textbee or another service is set in the server’s settings file, messages are kept here and not sent.', 'সার্ভারের সেটিংস ফাইলে textbee বা অন্য সেবা না বসানো পর্যন্ত বার্তা এখানে জমা থাকে, পাঠানো হয় না।')}</p>}
          <Link className="ad-btn" to="/admin/messages">{t('Open messages', 'এসএমএস দেখুন')}</Link>
        </Panel>
      </div>
      <Panel title={t('System health', 'সিস্টেমের অবস্থা')} action={t('Check again', 'আবার দেখুন')} onAction={() => { setHealth(undefined); setAgain(again + 1); }}>
        <KeyVal rows={[
          [t('Server', 'সার্ভার'), mode === 'server' ? <Pill key="a" tone="green">{t('Connected', 'যুক্ত')}</Pill> : <Pill key="a" tone="amber">{t('None: running in this browser', 'নেই: এই ব্রাউজারেই চলছে')}</Pill>],
          [t('Answer time', 'উত্তরের সময়'), health === undefined ? t('Checking', 'দেখা হচ্ছে') : health === 'none' ? t('Nothing to measure', 'মাপার কিছু নেই') : t(`${health.ms} ms`, `${n(health.ms)} মিলিসেকেন্ড`)],
          [t('Records', 'রেকর্ড'), p([x.sample ? 'Sample and real together' : 'Real only', x.sample ? 'নমুনা ও আসল একসঙ্গে' : 'শুধু আসল'])],
          [t('Appointments kept', 'সংরক্ষিত অ্যাপয়েন্টমেন্ট'), n(x.visits.length)], [t('Bills kept', 'সংরক্ষিত বিল'), n(x.bills.length)], [t('Log lines', 'লগের লাইন'), n(x.audit.length)],
        ]} />
      </Panel>
      {sure ? <ConfirmDialog ask={sure} onClose={() => setSure(null)} /> : null}
    </div>
  );
};

export default AdminSettings;
