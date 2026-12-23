import { Banknote, BedDouble, BriefcaseBusiness, CalendarCheck, Car, FileBadge, Search, Send, ShieldAlert, Siren, Stethoscope, Users, type LucideIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLang } from '../hooks/usePrefs';

interface Point { Icon: LucideIcon; title: string; note: string }

const patientPoints = (t: (en: string, bn: string) => string): Point[] => [
  { Icon: Stethoscope, title: t('Not sure which doctor?', 'কোন ডাক্তার দেখাবেন বুঝছেন না?'), note: t('Pick what you feel and see the right kind of doctor nearby.', 'কী সমস্যা বেছে নিন, কাছের সঠিক বিভাগের ডাক্তার দেখুন।') },
  { Icon: Car, title: t('Leave home on time', 'ঠিক সময়ে বের হোন'), note: t('Watch the queue move and get a time to set off.', 'লাইন এগোতে দেখুন, কখন বের হবেন জেনে নিন।') },
  { Icon: Siren, title: t('Emergency in one tap', 'এক চাপে জরুরি সেবা'), note: t('Nearest hospital with a free ICU bed, and a button to call 999.', 'আইসিইউ খালি আছে এমন কাছের হাসপাতাল, সঙ্গে ৯৯৯ কল।') },
];

const DOCTOR_POINTS: Point[] = [
  { Icon: CalendarCheck, title: 'Know if a shift fits', note: 'Locum cards check your duty and chamber hours before you say yes.' },
  { Icon: Banknote, title: 'See who still owes you', note: 'Record what each shift pays and copy a polite reminder when it is late.' },
  { Icon: Send, title: 'Refer and hear back', note: 'Send a patient on with a code and follow it until the reply comes.' },
  { Icon: ShieldAlert, title: 'Call for help at work', note: 'Hold one button and the hospital desk sees where you are.' },
  { Icon: FileBadge, title: 'Renew in good time', note: 'Keep expiry dates for your registration and certificates in one list.' },
];
const HOSPITAL_POINTS: Point[] = [
  { Icon: Search, title: 'Find doctors by department', note: 'Search the directory and see who is open to work.' },
  { Icon: BedDouble, title: 'Publish beds live', note: 'Patients see free ICU and ward beds the moment you change them.' },
  { Icon: BriefcaseBusiness, title: 'Post jobs and locum shifts', note: 'Applicants and responses arrive on one board.' },
  { Icon: Users, title: 'Hire as a team', note: 'Schedule interviews and choose who sits on the panel.' },
];

const Points = ({ title, points }: { title: string; points: Point[] }) => (
  <div className="value-points">
    <h2>{title}</h2>
    <ul>
      {points.map(({ Icon, title: name, note }) => (
        <li key={name}>
          <Icon size={22} aria-hidden="true" />
          <div><h3>{name}</h3><p>{note}</p></div>
        </li>
      ))}
    </ul>
  </div>
);

/** What each side gets, below the first screen. */
const WelcomeSections = ({ onStart }: { onStart: () => void }) => {
  const { t } = useLang();
  const navigate = useNavigate();
  return (
    <>
      <section className="value value--patient" id="for-patients">
        <Points title={t('For patients', 'রোগীদের জন্য')} points={patientPoints(t)} />
        <button type="button" className="btn-primary welcome-care" onClick={() => navigate('/care')}>{t('Find care near me', 'কাছে চিকিৎসা খুঁজুন')}</button>
      </section>
      <section className="value" id="for-doctors">
        <Points title="For doctors" points={DOCTOR_POINTS} />
        <figure className="value-demo">
          <div className="demo-card">
            <strong>Medical Officer (Night)</strong>
            <span>Fri, 8:00 PM to 8:00 AM</span>
            <p className="demo-pay">৳12,000 <span>৳1,000 an hour</span></p>
            <p className="demo-fit"><CalendarCheck size={16} aria-hidden="true" /> Fits your schedule</p>
          </div>
          <figcaption>Example of a locum card</figcaption>
        </figure>
      </section>
      <section className="value value--hospital">
        <Points title="For hospitals" points={HOSPITAL_POINTS} />
      </section>
      <section className="value-end">
        <h2>Bring your practice together</h2>
        <button type="button" className="btn-primary" onClick={onStart}>Get Started</button>
      </section>
    </>
  );
};

export default WelcomeSections;
