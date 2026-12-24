import { Suspense, lazy, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowDown, MapPin, Search } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCan3d } from '../../hooks/useCan3d';
import { useCountry } from '../../hooks/useCountry';
import { useLang } from '../../hooks/usePrefs';
import { FreeCard, QueueCard } from './LiveCards';
import CountryMap from './CountryMap';

const CountryScene = lazy(() => import('../three/CountryScene'));
const BEATS = 4;
/** Shown until the list itself has loaded and can be counted. */
const KNOWN_PLACES = 1694;

/** The first screen and the scroll that follows: the whole country, then one
 *  city, then one doctor, then one serial number. */
const Story = () => {
  const navigate = useNavigate();
  const { t, n } = useLang();
  const can3d = useCan3d();
  const country = useCountry();
  const box = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [beat, setBeat] = useState(0);
  const [visible, setVisible] = useState(true);
  const count = country?.places.length ?? KNOWN_PLACES;

  useEffect(() => {
    const el = box.current;
    const page = el?.closest('.welcome-page');
    if (!el || !page || !can3d) return undefined;
    const read = () => {
      const room = el.offsetHeight - page.clientHeight;
      const at = Math.min(1, Math.max(0, (page.scrollTop - el.offsetTop) / room)) * (BEATS - 1);
      progress.current = at;
      setBeat(Math.round(at));
      setVisible(page.scrollTop < el.offsetTop + el.offsetHeight);
    };
    page.addEventListener('scroll', read, { passive: true });
    return () => page.removeEventListener('scroll', read);
  }, [can3d]);

  const find = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get('q')).trim();
    navigate(q ? `/care/search?q=${encodeURIComponent(q)}` : '/care/search');
  };
  const map = <CountryMap country={country} />;
  const beats: ReactNode[] = [
    <>
      <h1>{t('Know your doctor is in before you leave home', 'ডাক্তার আছেন জেনে তবেই বের হোন')}</h1>
      <p>{t('Find who is sitting near you, take a serial and follow it live.', 'কাছে কে বসছেন দেখুন, সিরিয়াল নিন, লাইভ দেখুন।')}</p>
      <form className="hero-search" role="search" onSubmit={find}>
        <Search size={22} aria-hidden="true" />
        <input name="q" type="search" aria-label={t('Doctor, symptom or area', 'ডাক্তার, সমস্যা বা এলাকা')} placeholder={t('Doctor, symptom or area', 'ডাক্তার, সমস্যা বা এলাকা')} autoComplete="off" />
        <button type="submit" className="c-btn c-btn--primary">{t('Find', 'খুঁজুন')}</button>
      </form>
      <Link to="/nearby" className="hero-near"><MapPin size={18} aria-hidden="true" /> {t('Hospitals and pharmacies near me', 'আমার কাছের হাসপাতাল ও ফার্মেসি')}</Link>
    </>,
    <>
      <h2>{t(`${n(count.toLocaleString('en'))} real hospitals and clinics`, `${n(count.toLocaleString('en'))}টি আসল হাসপাতাল ও ক্লিনিক`)}</h2>
      <p>{t('Every light on this map is one of them, in all 64 districts. Tap for the way there, and for a number where one is public.', 'মানচিত্রের প্রতিটি আলো তাদের একটি, ৬৪ জেলাতেই। পথ দেখুন, আর প্রকাশ্য নম্বর থাকলে কল করুন।')}</p>
      <Link to="/nearby" className="c-btn c-btn--primary">{t('Open the map', 'ম্যাপ খুলুন')}</Link>
    </>,
    <>
      <h2>{t('Then the doctors sitting now', 'তারপর এখন কে বসছেন')}</h2>
      <p>{t('In, busy or on leave, set by the doctor. Fee and next free time before you ring anyone.', 'চেম্বারে, ব্যস্ত না ছুটিতে, ডাক্তার নিজেই জানান। ফোন করার আগেই ফি ও ফাঁকা সময়।')}</p>
      <FreeCard />
    </>,
    <>
      <h2>{t('And your own place in the queue', 'আর লাইনে আপনার জায়গা')}</h2>
      <p>{t('Watch the serial move from home. Leave when it is time.', 'বাসা থেকেই সিরিয়াল এগোতে দেখুন। সময় হলে বের হোন।')}</p>
      <QueueCard />
    </>,
  ];

  return (
    <section ref={box} className={`story${can3d ? ' is-long' : ''}`} style={{ '--beats': BEATS } as React.CSSProperties}>
      <div className="story-stage">
        <div className={`story-map${beat ? ' is-near' : ''}`}>{can3d && country ? <Suspense fallback={map}><CountryScene active={visible} country={country} progress={progress} /></Suspense> : map}</div>
        <div className="land-in story-words">
          {beats.map((content, i) => <div key={i} className={`beat${i === beat ? ' is-on' : i < beat ? ' is-past' : ''}`} inert={can3d && i !== beat}>{content}</div>)}
        </div>
        {can3d ? (
          <div className="story-foot">
            <span className={beat ? 'is-gone' : ''}><ArrowDown size={17} aria-hidden="true" /> {t('Scroll to fly in', 'কাছে যেতে স্ক্রল করুন')}</span>
            <ol aria-hidden="true">{beats.map((_, i) => <li key={i} className={i <= beat ? 'is-on' : ''} />)}</ol>
          </div>
        ) : null}
      </div>
    </section>
  );
};

export default Story;
