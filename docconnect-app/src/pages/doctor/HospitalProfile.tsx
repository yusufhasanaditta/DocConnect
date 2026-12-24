import { Building2, Check, MapPin, Users } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { EmptyState, TopBar } from '../../components/doctor/Primitives';
import { DoctorPhoto } from '../../components/care/CareBits';
import { JobCard } from '../../components/doctor/Cards';
import { useAppState } from '../../context/AppStateContext';
import { toggleId } from '../../context/appState';
import { useCare } from '../../context/careContext';
import { AREAS, SPECIALTIES, careDoctor, careHospital } from '../../data/careData';
import { hospitalSlug } from '../../data/doctorData';
import { IMG } from '../../data/spotlightData';
import { useOpenJobs } from '../../hooks/useJobs';
import { useLang } from '../../hooks/usePrefs';

/** One hospital as a doctor sees it: what it is, who works there, its jobs. */
const HospitalProfile = () => {
  const { id = '' } = useParams();
  const { t, p, n } = useLang();
  const { view } = useCare();
  const { state, update } = useAppState();
  const open = useOpenJobs();
  // Older links carry the name instead of the id.
  const org = view.orgs.find((o) => o.id === id || hospitalSlug(o.name) === id);
  if (!org) return <div className="screen"><TopBar title={t('Hospital', 'হাসপাতাল')} /><EmptyState icon={<Building2 size={26} />} title={t('Hospital not found', 'হাসপাতাল পাওয়া যায়নি')} note={t('This page is no longer available.', 'পাতাটি আর নেই।')} /></div>;
  const h = careHospital(org.id);
  const jobs = open.filter((j) => j.orgId === org.id);
  const doctors = org.doctors.flatMap((d) => careDoctor(d) ?? []);
  const following = state.followedHospitals.includes(org.id);
  return (
    <>
      <div className="screen">
        <TopBar title={h ? p(h.name) : org.name} />
        <div className="screen-pad work-page">
          <section className="c-card place-head">
            <img src={IMG.hospitalExterior} alt="" />
            <h2 className="c-h1">{h ? p(h.name) : org.name}</h2>
            <p className="c-sub"><MapPin size={14} aria-hidden="true" /> {p(AREAS[org.area].name)}{h ? `, ${t('since', 'শুরু')} ${n(String(h.founded))}` : ''}</p>
            {h ? <p>{p(h.about)}</p> : org.tagline ? <p>{org.tagline}</p> : null}
          </section>
          <section><h2 className="c-h2">{t('Open jobs', 'খোলা চাকরি')} {n(jobs.length)}</h2>{jobs.length ? <div className="card-list">{jobs.map((j) => <JobCard key={j.id} job={j} />)}</div> : <p className="c-sub">{t('None right now.', 'এখন কোনো চাকরি নেই।')}</p>}</section>
          <section className="c-card"><h2 className="c-h2">{t('Departments', 'বিভাগ')}</h2><div className="chip-row">{(h ? h.departments.map((d) => p(SPECIALTIES[d])) : org.departments).map((d) => <span key={d} className="info-chip">{d}</span>)}</div></section>
          {doctors.length ? <section className="c-card"><h2 className="c-h2">{t('Doctors here', 'এখানকার ডাক্তার')} {n(doctors.length)}</h2><ul className="queue-list">{doctors.map((d) => <li key={d.id}><DoctorPhoto doctor={d} size={40} /><span className="grow"><strong>{p(d.name)}</strong><small>{p(d.title)}</small></span></li>)}</ul></section> : null}
        </div>
      </div>
      <div className="sticky-actions"><button type="button" className="btn-outline-gray" aria-pressed={following} onClick={() => update((s) => ({ followedHospitals: toggleId(s.followedHospitals, org.id) }))}>{following ? <Check size={17} aria-hidden="true" /> : <Users size={17} aria-hidden="true" />} {following ? t('Following', 'অনুসরণ করছেন') : t('Follow', 'অনুসরণ করুন')}</button></div>
    </>
  );
};

export default HospitalProfile;
