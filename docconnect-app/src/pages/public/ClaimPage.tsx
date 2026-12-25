import { CheckCircle2, Search } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { placeName } from '../../components/places/placeLook';
import { useDirectory } from '../../hooks/useDirectory';
import { useLang } from '../../hooks/usePrefs';
import { useTitle } from '../../hooks/useTitle';
import { errorText } from '../../lib/careErrors';
import { sendClaim, type ClaimAsk } from '../../lib/claimForm';
import { DOCTOR_FIELDS, districtName, type DoctorField } from '../../lib/directory';
import { Loading } from './Bits';

const MOST = 8;

/** Finds the page somebody wants to take over. */
const Finder = () => {
  const { t, p, lang } = useLang();
  const { data, isDone } = useDirectory();
  const [query, setQuery] = useState('');
  const found = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (query.trim().length < 2 || !data) return [];
    return data.places.filter((x) => !x.isClaimed && words.every((w) => `${x.name} ${x.nameBn} ${x.district} ${x.upazila}`.toLowerCase().includes(w))).slice(0, MOST);
  }, [data, query]);
  return (
    <>
      <label className="c-field"><span>{t('Find your hospital or clinic', 'আপনার হাসপাতাল বা ক্লিনিক খুঁজুন')}</span><span className="care-searchbar"><Search size={20} aria-hidden="true" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Name and district', 'নাম ও জেলা')} /></span></label>
      {query && !isDone ? <Loading /> : null}
      <ul className="pub-links">{found.map((x) => <li key={x.id}><Link to={`/claim?place=${x.slug}`}><strong>{placeName(x, lang)}</strong><small>{[x.upazila, p(districtName(x.district))].filter(Boolean).join(', ')}</small></Link></li>)}</ul>
      {isDone && query.trim().length > 1 && !found.length ? <p className="c-sub">{t('Not in the list. Open a new account for it instead.', 'তালিকায় নেই। এর জন্য নতুন অ্যাকাউন্ট খুলুন।')}</p> : null}
      <p className="c-sub">{t('Not on the map at all? ', 'ম্যাপে একেবারেই নেই? ')}<Link to="/auth/identify">{t('Open a new hospital or clinic account', 'নতুন হাসপাতাল বা ক্লিনিক অ্যাকাউন্ট খুলুন')}</Link></p>
    </>
  );
};

const Form = ({ about, slug, isDoctor }: { about: ClaimAsk['about']; slug?: string; isDoctor: boolean }) => {
  const { t, p, lang } = useLang();
  const [error, setError] = useState('');
  const [isBusy, setBusy] = useState(false);
  const [isSent, setSent] = useState(false);
  const isRemoval = about === 'remove';
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? '').trim();
    setBusy(true); setError('');
    try {
      await sendClaim({ about, slug, kind: isDoctor && isRemoval ? 'doctor' : undefined, name: get('name'), phone: get('phone'), role: get('role'), regNo: get('regNo'), note: get('note'), specialty: get('specialty') || undefined });
      setSent(true);
    } catch (x) { setError(errorText(x)[lang === 'bn' ? 1 : 0]); } finally { setBusy(false); }
  };
  if (isSent) return <div className="c-empty c-empty--soft" role="status"><CheckCircle2 size={34} aria-hidden="true" /><h2>{t('We have it', 'আমরা পেয়েছি')}</h2><p>{t('A person will read this and contact you on the number you gave. Nothing changes before that.', 'একজন মানুষ এটি পড়ে আপনার দেওয়া নম্বরে যোগাযোগ করবেন। তার আগে কিছু বদলাবে না।')}</p></div>;
  return (
    <form className="pub-form" onSubmit={submit}>
      <label className="c-field"><span>{t('Your name', 'আপনার নাম')}</span><input className="form-input" name="name" required minLength={2} maxLength={60} autoComplete="name" /></label>
      <label className="c-field"><span>{t('Mobile number', 'মোবাইল নম্বর')}</span><input className="form-input" name="phone" type="tel" inputMode="numeric" required pattern="01[3-9][0-9]{8}" title={t('11 digits, starting with 01', '০১ দিয়ে শুরু, ১১ সংখ্যা')} placeholder="01…" autoComplete="tel-national" /></label>
      {isDoctor || about === 'join' ? null : <label className="c-field"><span>{t('Your job there', 'সেখানে আপনার পদ')}</span><input className="form-input" name="role" maxLength={60} required={!isRemoval} /></label>}
      {about === 'join' ? <label className="c-field"><span>{t('Field', 'বিষয়')}</span><select className="form-input" name="specialty" required defaultValue=""><option value="" disabled>{t('Pick one', 'একটি বেছে নিন')}</option>{(Object.keys(DOCTOR_FIELDS) as DoctorField[]).map((k) => <option key={k} value={k}>{p([DOCTOR_FIELDS[k][0], DOCTOR_FIELDS[k][1]])}</option>)}</select></label> : null}
      {isRemoval ? null : <label className="c-field"><span>{isDoctor || about === 'join' ? t('BMDC number', 'বিএমডিসি নম্বর') : t('DGHS licence number', 'স্বাস্থ্য অধিদপ্তরের লাইসেন্স নম্বর')}</span><input className="form-input" name="regNo" required minLength={4} maxLength={40} /></label>}
      <label className="c-field"><span>{isRemoval ? t('Why should it go?', 'কেন সরাতে চান?') : t('Anything else (optional)', 'আর কিছু (ঐচ্ছিক)')}</span><textarea className="form-input" name="note" rows={3} maxLength={500} required={isRemoval} minLength={isRemoval ? 5 : undefined} /></label>
      {error ? <p className="pub-error" role="alert">{error}</p> : null}
      <button type="submit" className="c-btn c-btn--primary" disabled={isBusy}>{isBusy ? t('Sending', 'পাঠানো হচ্ছে') : t('Send', 'পাঠান')}</button>
      <p className="c-hint">{t('Only DocConnect staff see these details, to check who you are.', 'পরিচয় যাচাইয়ের জন্য শুধু ডককানেক্টের কর্মীরা এই তথ্য দেখেন।')}</p>
    </form>
  );
};

const Target = ({ kind, slug, isRemoval }: { kind: 'place' | 'doctor'; slug: string; isRemoval: boolean }) => {
  const { t, lang } = useLang();
  const { data, isDone } = useDirectory(`/${kind}/${slug}`);
  const x = kind === 'place' ? data?.places.find((y) => y.slug === slug) : data?.doctors.find((y) => y.slug === slug);
  if (!isDone) return <Loading />;
  if (!x) return <><h1>{t('Claim or join', 'দাবি বা যোগ দিন')}</h1><Finder /></>;
  const name = lang === 'bn' && x.nameBn ? x.nameBn : x.name;
  if (x.isClaimed && !isRemoval) return <><h1>{name}</h1><p>{t('This page already has an owner. If that is wrong, ask us to remove it and say why.', 'এই পাতার মালিক আছেন। ভুল হলে কারণ লিখে সরাতে বলুন।')}</p><Link className="c-btn c-btn--soft" to={`/claim?${kind}=${slug}&remove=1`}>{t('Tell us', 'জানান')}</Link></>;
  return <><h1>{isRemoval ? t(`Remove ${name}`, `${name} সরান`) : t(`Claim ${name}`, `${name} দাবি করুন`)}</h1><Form about={isRemoval ? 'remove' : kind === 'place' ? 'listing' : 'doctor'} slug={slug} isDoctor={kind === 'doctor'} /></>;
};

const ClaimPage = () => {
  const { t } = useLang();
  const [params] = useSearchParams();
  const [isJoining, setJoining] = useState(false);
  useTitle(t('Claim your hospital or clinic, or join as a doctor', 'হাসপাতাল বা ক্লিনিক দাবি করুন, বা ডাক্তার হিসেবে যোগ দিন'));
  const place = params.get('place');
  const doctor = params.get('doctor');
  if (place || doctor) return <div className="pub-narrow"><Target key={params.toString()} kind={place ? 'place' : 'doctor'} slug={(place ?? doctor)!} isRemoval={params.get('remove') === '1'} /></div>;
  return (
    <div className="pub-narrow">
      <h1>{t('Claim your page, or join', 'আপনার পাতা দাবি করুন, বা যোগ দিন')}</h1>
      <div className="finder-seg pub-seg" role="group" aria-label={t('Who you are', 'আপনি কে')}><button type="button" aria-pressed={!isJoining} onClick={() => setJoining(false)}>{t('I run a hospital or clinic', 'হাসপাতাল বা ক্লিনিক চালাই')}</button><button type="button" aria-pressed={isJoining} onClick={() => setJoining(true)}>{t('I am a doctor', 'আমি ডাক্তার')}</button></div>
      {isJoining ? <Form about="join" isDoctor={false} /> : <Finder />}
    </div>
  );
};

export default ClaimPage;
