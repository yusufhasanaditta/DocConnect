import { Ambulance, ArrowUpRight, Building2, HeartPulse, Pill, Stethoscope, UsersRound, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLang } from '../../hooks/usePrefs';

interface Door { id: string; Icon: LucideIcon; name: string; note: string; to: string; go: string; state?: object }

/** One way in for each kind of person. */
const Doors = () => {
  const { t } = useLang();
  const doors: Door[] = [
    { id: 'patient', Icon: HeartPulse, name: t('I need care', 'আমার চিকিৎসা দরকার'), note: t('Doctors, serials, medicines, reports, blood and an ambulance. No account needed to look.', 'ডাক্তার, সিরিয়াল, ওষুধ, রিপোর্ট, রক্ত ও অ্যাম্বুলেন্স। দেখতে অ্যাকাউন্ট লাগে না।'), to: '/care', go: t('Open the patient app', 'রোগীর অ্যাপ খুলুন') },
    { id: 'doctor', Icon: Stethoscope, name: t('I am a doctor', 'আমি ডাক্তার'), note: t('Chambers, queue, prescriptions and colleagues.', 'চেম্বার, লাইন, প্রেসক্রিপশন ও সহকর্মী।'), to: '/auth/identify', go: t('Join with a BMDC number', 'বিএমডিসি নম্বরে যোগ দিন'), state: { accountType: 'doctor' } },
    { id: 'hospital', Icon: Building2, name: t('I run a hospital or clinic', 'আমি হাসপাতাল বা ক্লিনিক চালাই'), note: t('Take only the parts you need.', 'শুধু যা দরকার তা-ই নিন।'), to: '/desk/start?new=1&kind=hospital', go: t('Open a hospital', 'হাসপাতাল খুলুন') },
    { id: 'pharmacy', Icon: Pill, name: t('I have a pharmacy', 'আমার ফার্মেসি আছে'), note: t('Counter, stock and bills.', 'কাউন্টার, স্টক ও বিল।'), to: '/desk/start?new=1&kind=pharmacy', go: t('Open a pharmacy', 'ফার্মেসি খুলুন') },
    { id: 'driver', Icon: Ambulance, name: t('I drive an ambulance', 'আমি অ্যাম্বুলেন্স চালাই'), note: t('Go online, take calls, see earnings.', 'অনলাইনে যান, কল নিন, আয় দেখুন।'), to: '/drive', go: t('Start driving', 'চালানো শুরু করুন') },
    { id: 'staff', Icon: UsersRound, name: t('I work at the desk, lab or ward', 'আমি ডেস্ক, ল্যাব বা ওয়ার্ডে কাজ করি'), note: t('Use the sign-in name your hospital gave you.', 'হাসপাতালের দেওয়া সাইন-ইন নাম ব্যবহার করুন।'), to: '/desk/start', go: t('Staff sign in', 'কর্মী সাইন ইন') },
  ];
  return (
    <section className="land-in land-sec" id="start">
      <h2>{t('Where do you come in?', 'আপনি কোন দিকে?')}</h2>
      <ul className="doors">
        {doors.map(({ id, Icon, name, note, to, go, state }) => (
          <li key={id} className={`door door--${id}`}>
            <Link to={to} state={state}>
              <Icon size={30} strokeWidth={1.8} aria-hidden="true" />
              <h3>{name}</h3><p>{note}</p>
              <span>{go} <ArrowUpRight size={18} aria-hidden="true" /></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Doors;
