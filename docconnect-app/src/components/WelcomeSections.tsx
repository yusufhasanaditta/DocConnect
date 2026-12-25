import { Ambulance, Download, FlaskConical, Pill, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FAQ } from '../data/landing';
import { useInstall } from '../hooks/useInstall';
import { trackGet } from '../lib/track';
import { useLang } from '../hooks/usePrefs';
import Doors from './landing/Doors';
import { DoseCard, RideCard, ScanCard } from './landing/LiveCards';
import NearNow from './landing/NearNow';
import PriceBuilder from './landing/PriceBuilder';
import RoleBoard from './landing/RoleBoard';
import Walkthrough from './landing/Walkthrough';

const DOCTOR = { state: { accountType: 'doctor' } };

const Patients = () => {
  const { t } = useLang();
  const cards = [
    { title: t('Paper becomes a timetable', 'কাগজ হয়ে যায় সময়সূচি'), note: t('Photograph an old prescription, check the words, and it joins the rest.', 'পুরোনো প্রেসক্রিপশনের ছবি তুলুন, লেখা মিলিয়ে নিন, বাকিগুলোর সঙ্গে থাকবে।'), card: <ScanCard /> },
    { title: t('No dose forgotten', 'কোনো ডোজ বাদ যাবে না'), note: t('Move a time to suit your day. Try ticking one.', 'নিজের সুবিধায় সময় বদলান। একটি টিক দিয়ে দেখুন।'), card: <DoseCard /> },
    { title: t('An ambulance you can see', 'চোখের সামনে অ্যাম্বুলেন্স'), note: t('One hold tells your chosen family and asks for a driver.', 'একবার চেপে ধরলেই পরিবার জানবে, চালক ডাকা হবে।'), card: <RideCard /> },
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
      <div className="land-acts"><Link to="/desk/start?new=1&kind=hospital" className="c-btn c-btn--primary">{t('Open a clinic or hospital', 'ক্লিনিক বা হাসপাতাল খুলুন')}</Link><Link to="/desk/start" className="c-btn c-btn--soft">{t('Try every job in the sample', 'নমুনায় সব পদ দেখুন')}</Link></div>
    </section>
  );
};

/** Everything below the first screen. */
const WelcomeSections = () => {
  const { t, p } = useLang();
  const install = useInstall();
  return (
    <>
      <Doors />
      <NearNow />
      <Walkthrough />
      <Patients />
      <Doctors />
      <Clinics />
      <PriceBuilder />
      <section className="land-in land-sec land-faq" id="faq">
        <h2>{t('Questions', 'প্রশ্ন')}</h2>
        <div>{FAQ.map(({ q, a }) => <details key={q[0]}><summary>{p(q)}</summary><p>{p(a)}</p></details>)}</div>
      </section>
      <section className="land-join">
        <div className="land-in">
          <h2>{t('Keep it on your phone', 'ফোনে রেখে দিন')}</h2>
          <p>{t('It opens like an app, even on a weak signal, and takes almost no space.', 'অ্যাপের মতো খোলে, দুর্বল নেটওয়ার্কেও, আর জায়গা নেয় খুব কম।')}</p>
          <div className="land-acts">
            {install ? <button type="button" className="c-btn c-btn--primary" onClick={() => { trackGet(/iphone|ipad/i.test(navigator.userAgent) ? 'ios' : /android/i.test(navigator.userAgent) ? 'android' : 'web'); void install(); }}><Download size={19} aria-hidden="true" /> {t('Install DocConnect', 'ডককানেক্ট ইনস্টল করুন')}</button> : null}
            <Link to="/care" className={`c-btn ${install ? 'c-btn--ghost' : 'c-btn--primary'}`}>{t('Open the patient app', 'রোগীর অ্যাপ খুলুন')}</Link>
          </div>
          {install ? null : <p className="land-note">{t('To install: open your browser menu and choose Add to Home screen.', 'ইনস্টল করতে ব্রাউজারের মেনু থেকে “Add to Home screen” বেছে নিন।')}</p>}
          <footer>
            <strong>DocConnect</strong>
            <span>{t('A sample for Bangladesh. In an emergency, call 999.', 'বাংলাদেশের জন্য একটি নমুনা। জরুরি অবস্থায় ৯৯৯ নম্বরে কল করুন।')}</span>
            <Link to="/places">{t('Hospitals by district', 'জেলার হাসপাতাল')}</Link><Link to="/claim">{t('Claim your hospital page', 'হাসপাতালের পাতা দাবি করুন')}</Link><Link to="/download">{t('Get the app', 'অ্যাপ নিন')}</Link><Link to="/hospital">{t('Hiring for hospitals', 'হাসপাতালের নিয়োগ')}</Link><Link to="/admin">{t('Platform admin', 'প্ল্যাটফর্ম অ্যাডমিন')}</Link>
            <small>{t('Places: ', 'স্থান: ')}<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a>. {t('Borders: ', 'সীমানা: ')}<a href="https://www.geoboundaries.org" target="_blank" rel="noreferrer">geoBoundaries</a>, CC BY 3.0 IGO.</small>
          </footer>
        </div>
      </section>
    </>
  );
};

export default WelcomeSections;
