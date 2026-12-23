import { Ambulance, ArrowRight, Building2, FlaskConical, HeartPulse, Pill, Stethoscope, UsersRound, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FAQ, QUOTES } from '../data/landing';
import { JOB_IDS } from '../data/plans';
import { useLang } from '../hooks/usePrefs';
import { DoseCard, FreeCard, QueueCard } from './landing/LiveCards';
import Plans from './landing/Plans';
import RoleBoard from './landing/RoleBoard';
import Walkthrough from './landing/Walkthrough';

const DOCTOR = { state: { accountType: 'doctor' } };

const Patients = () => {
  const { t } = useLang();
  const cards = [
    { title: t('See who is sitting now', 'এখন কে বসছেন দেখুন'), note: t('Fee, chamber and next free time, before you call anyone.', 'ফোন করার আগেই ফি, চেম্বার ও পরের ফাঁকা সময়।'), card: <FreeCard /> },
    { title: t('Watch your serial move', 'সিরিয়াল এগোতে দেখুন'), note: t('Leave home when it is time, not two hours before.', 'দুই ঘণ্টা আগে নয়, ঠিক সময়ে বের হোন।'), card: <QueueCard /> },
    { title: t('Never lose track of a dose', 'কোনো ডোজ বাদ যাবে না'), note: t('The prescription becomes your timetable. Try ticking one.', 'প্রেসক্রিপশনই হয়ে যায় সময়সূচি। একটি টিক দিয়ে দেখুন।'), card: <DoseCard /> },
  ];
  return (
    <section className="land-in land-sec" id="for-patients">
      <h2>{t('For patients', 'রোগীদের জন্য')}</h2>
      <div className="live-row">{cards.map((c) => <article key={c.title}>{c.card}<h3>{c.title}</h3><p>{c.note}</p></article>)}</div>
      <Link to="/care" className="c-btn c-btn--primary">{t('Find care near me', 'কাছে চিকিৎসা খুঁজুন')}</Link>
    </section>
  );
};

const Doctors = () => {
  const { t } = useLang();
  const points: [string, string][] = [
    [t('Only your own patients', 'শুধু আপনার রোগী'), t('Your list holds people who booked you or whom your desk sent in. Nobody else.', 'যাঁরা আপনাকে বুক করেছেন বা ডেস্ক পাঠিয়েছে, তালিকায় শুধু তাঁরাই।')],
    [t('Write less, catch more', 'কম লিখুন, বেশি ধরুন'), t('Search by brand or generic, start from a template, and get a warning when an allergy or a clash is on record.', 'ব্র্যান্ড বা জেনেরিক দিয়ে খুঁজুন, টেমপ্লেট নিন, অ্যালার্জি বা ওষুধের সংঘর্ষ থাকলে সতর্কতা পান।')],
    [t('Every chamber in one place', 'সব চেম্বার এক জায়গায়'), t('Own room, hospital or online: separate hours, fee, limit and days off.', 'নিজের রুম, হাসপাতাল বা অনলাইন: আলাদা সময়, ফি, সীমা ও ছুটি।')],
    [t('A network of peers', 'সহকর্মীদের নেটওয়ার্ক'), t('Cases, referrals that report back, locum shifts and jobs that fit your week.', 'কেস, উত্তর আসা রেফারেল, আর সময়ের সঙ্গে মেলে এমন লোকাম ও চাকরি।')],
  ];
  return (
    <section className="land-doctor" id="for-doctors">
      <div className="land-in">
        <div>
          <h2>{t('For doctors', 'ডাক্তারদের জন্য')}</h2>
          <dl>{points.map(([name, note]) => <div key={name}><dt>{name}</dt><dd>{note}</dd></div>)}</dl>
          <div className="land-acts"><Link to="/auth/identify" {...DOCTOR} className="c-btn c-btn--primary">{t('Join as a doctor', 'ডাক্তার হিসেবে যোগ দিন')}</Link><Link to="/app/patients" className="c-btn c-btn--quiet">{t('Open the sample', 'নমুনা দেখুন')}</Link></div>
        </div>
        <figure className="rx-demo">
          <header><strong>{t('Dr. Farhana Islam', 'ডা. ফারহানা ইসলাম')}</strong><small>{t('Nadia, 29 years, serial 24', 'নাদিয়া, ২৯ বছর, সিরিয়াল ২৪')}</small></header>
          <span className="rx-mark" aria-hidden="true">Rx</span>
          <ol>
            <li><strong>Paracetamol 500 mg</strong><small>{t('1 + 1 + 1, after food, 5 days', '১ + ১ + ১, খাবারের পরে, ৫ দিন')}</small></li>
            <li><strong>Omeprazole 20 mg</strong><small>{t('1 + 0 + 1, before food, 7 days', '১ + ০ + ১, খাবারের আগে, ৭ দিন')}</small></li>
            <li><strong>{t('Complete blood count', 'সিবিসি পরীক্ষা')}</strong><small>{t('Sent to the lab', 'ল্যাবে পাঠানো হয়েছে')}</small></li>
          </ol>
          <figcaption>{t('Sample. The patient has it before leaving the room.', 'নমুনা। রুম ছাড়ার আগেই রোগীর কাছে পৌঁছে যায়।')}</figcaption>
        </figure>
      </div>
    </section>
  );
};

const Clinics = () => {
  const { t } = useLang();
  const lanes: { Icon: LucideIcon; name: string; note: string }[] = [
    { Icon: FlaskConical, name: t('Lab', 'ল্যাব'), note: t('Sample, result, signature. The report goes to patient and doctor at the same moment.', 'নমুনা, ফল, অনুমোদন। রিপোর্ট একসঙ্গে রোগী ও ডাক্তারের কাছে।') },
    { Icon: Pill, name: t('Pharmacy', 'ফার্মেসি'), note: t('Scan the prescription, sell, and hear about low or expiring stock early.', 'প্রেসক্রিপশন স্ক্যান, বিক্রি, আর কম বা মেয়াদ শেষের স্টকের আগাম খবর।') },
    { Icon: Ambulance, name: t('Ambulance', 'অ্যাম্বুলেন্স'), note: t('Calls land on a board, a driver is sent, and the family follows on a map.', 'কল বোর্ডে আসে, চালক যান, পরিবার ম্যাপে দেখে।') },
  ];
  return (
    <section className="land-in land-sec" id="for-clinics">
      <h2>{t('For hospitals and clinics', 'হাসপাতাল ও ক্লিনিকের জন্য')}</h2>
      <p className="land-lead">{t('Whoever opens the account is the main admin. Everyone else sees only their own job. Pick one.', 'যিনি অ্যাকাউন্ট খোলেন তিনিই প্রধান অ্যাডমিন। বাকিরা শুধু নিজের কাজ দেখেন। একটি পদ বেছে দেখুন।')}</p>
      <RoleBoard />
      <ul className="lanes" id="for-services">{lanes.map(({ Icon, name, note }) => <li key={name}><Icon size={26} aria-hidden="true" /><h3>{name}</h3><p>{note}</p></li>)}</ul>
      <div className="land-acts"><Link to="/desk/start?new=1" className="c-btn c-btn--primary">{t('Open a clinic or hospital', 'ক্লিনিক বা হাসপাতাল খুলুন')}</Link><Link to="/desk" className="c-btn c-btn--soft">{t('Walk through the sample clinic', 'নমুনা ক্লিনিক ঘুরে দেখুন')}</Link></div>
    </section>
  );
};

const Voices = () => {
  const { t, p, n } = useLang();
  const facts: [string, string][] = [[n(JOB_IDS.length), t('staff jobs, each with its own access', 'ধরনের কর্মী, আলাদা অনুমতি')], [n(2), t('languages, switched in one tap', 'ভাষা, এক চাপে বদল')], [n(1), t('code opens a prescription anywhere', 'কোডেই যেকোনো জায়গায় প্রেসক্রিপশন')], [t('No', 'শূন্য'), t('patient names on the waiting-room screen', 'রোগীর নাম অপেক্ষাকক্ষের স্ক্রিনে')]];
  return (
    <section className="land-voices">
      <div className="land-in">
        <dl className="facts">{facts.map(([v, l]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl>
        <div className="quotes">{QUOTES.map((q) => <blockquote key={q.who[0]}><p>{p(q.text)}</p><footer>{p(q.who)}</footer></blockquote>)}</div>
        <p className="land-note">{t('These people are invented, to show who DocConnect is for.', 'এই মানুষগুলো কাল্পনিক। ডককানেক্ট কাদের জন্য, তা বোঝাতে।')}</p>
      </div>
    </section>
  );
};

/** Everything below the first screen. */
const WelcomeSections = () => {
  const { t, p } = useLang();
  const joins: { Icon: LucideIcon; name: string; to: string; state?: object }[] = [
    { Icon: HeartPulse, name: t('I need care', 'আমার চিকিৎসা দরকার'), to: '/care' },
    { Icon: Stethoscope, name: t('I am a doctor', 'আমি ডাক্তার'), to: '/auth/identify', state: DOCTOR.state },
    { Icon: Building2, name: t('I run a clinic or hospital', 'আমি ক্লিনিক বা হাসপাতাল চালাই'), to: '/desk/start?new=1' },
    { Icon: UsersRound, name: t('I work at a clinic, lab, pharmacy or ambulance', 'আমি ক্লিনিক, ল্যাব, ফার্মেসি বা অ্যাম্বুলেন্সে কাজ করি'), to: '/desk/start' },
  ];
  return (
    <>
      <Walkthrough />
      <Patients />
      <Doctors />
      <Clinics />
      <Voices />
      <Plans />
      <section className="land-in land-sec land-faq" id="faq">
        <h2>{t('Questions', 'প্রশ্ন')}</h2>
        <div>{FAQ.map(({ q, a }) => <details key={q[0]}><summary>{p(q)}</summary><p>{p(a)}</p></details>)}</div>
      </section>
      <section className="land-join">
        <div className="land-in">
          <h2>{t('Where do you come in?', 'আপনি কোন দিকে?')}</h2>
          <ul>{joins.map(({ Icon, name, to, state }) => <li key={to}><Link to={to} state={state}><Icon size={26} aria-hidden="true" /><span>{name}</span><ArrowRight size={20} aria-hidden="true" /></Link></li>)}</ul>
          <footer><strong>DocConnect</strong><span>{t('A sample for Bangladesh. In an emergency, call 999.', 'বাংলাদেশের জন্য একটি নমুনা। জরুরি অবস্থায় ৯৯৯ নম্বরে কল করুন।')}</span><Link to="/hospital">{t('Hiring for hospitals', 'হাসপাতালের নিয়োগ')}</Link><Link to="/admin">{t('Platform admin', 'প্ল্যাটফর্ম অ্যাডমিন')}</Link></footer>
        </div>
      </section>
    </>
  );
};

export default WelcomeSections;
