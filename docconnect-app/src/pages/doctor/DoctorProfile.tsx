import { useState } from 'react';
import { Check, ChevronLeft, FileBadge, Flag, Link2, MessageCircle, MoreHorizontal, UserMinus, UserPlus, UserX } from 'lucide-react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { EmptyState, SectionHeader, StickyActions, TopBar, Verified } from '../../components/doctor/Primitives';
import PostCard from '../../components/doctor/PostCard';
import Sheet from '../../components/doctor/Sheet';
import Tabs from '../../components/doctor/Tabs';
import { EducationRow, ExperienceRow } from '../../components/doctor/Timeline';
import ReportFlow from '../../components/doctor/ReportFlow';
import VerifiedIdBadge3D from '../../components/three/VerifiedIdBadge3D';
import { useNetwork } from '../../hooks/useNetwork';
import { toggleId } from '../../context/appState';
import { useAppState } from '../../context/AppStateContext';
import { useFeed } from '../../context/selectors';
import { CERTIFICATES, EDUCATION, ENDORSEMENTS, EXPERIENCE, HIGHLIGHTS, LANGUAGES, ME, type Doctor } from '../../data/doctorData';
import { findDoctor } from '../../data/directoryData';
import { useToast } from '../../hooks/useToast';
import { shareLink } from '../../lib/share';
import SitsAt from '../../components/practice/SitsAt';

const TABS = (['Overview', 'Posts', 'Experience', 'Education', 'Certificates'] as const).map((id) => ({ id, label: id }));
type Tab = (typeof TABS)[number]['id'];

const Overview = ({ doctor }: { doctor: Doctor }) => (
  <>
    <SitsAt doctorId={doctor.id} />
    <SectionHeader title="About" />
    <p className="prose">
      Experienced {doctor.specialty.toLowerCase()} with {doctor.years} years of clinical practice in {doctor.location}.
    </p>
    <SectionHeader title="Skills & Endorsements" />
    <div className="chip-row">
      {ENDORSEMENTS.slice(0, 4).map((e) => <span key={e.skill} className="info-chip">{e.skill} ({e.count})</span>)}
    </div>
    <SectionHeader title="Languages" />
    <div className="highlight-grid">
      {LANGUAGES.map((l) => (
        <div key={l.name} className="highlight-cell">
          <p className="highlight-value highlight-value--text">{l.name}</p>
          <p className="highlight-label">{l.level}</p>
        </div>
      ))}
    </div>
    <SectionHeader title="Professional Highlights" />
    <div className="highlight-grid">
      {HIGHLIGHTS.map((h) => (
        <div key={h.label} className="highlight-cell">
          <p className="highlight-value">{h.value}</p>
          <p className="highlight-label">{h.label}</p>
        </div>
      ))}
    </div>
  </>
);

/** A colleague's profile. Career availability is deliberately absent: only
 *  verified hospitals may see it. */
const DoctorProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { state, update } = useAppState();
  const posts = useFeed('doctor').filter((p) => p.authorId === id);
  const [tab, setTab] = useState<Tab>('Overview');
  const [moreOpen, setMoreOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const net = useNetwork();
  const doctor = findDoctor(id);

  if (id === ME.id) return <Navigate to="/app/profile" replace />;
  if (!doctor) {
    return (
      <div className="screen">
        <TopBar title="Doctor" />
        <EmptyState icon={<UserPlus size={26} />} title="Doctor not found" note="This profile is no longer available." />
      </div>
    );
  }

  const following = state.followedDoctors.includes(doctor.id);
  const connected = net.isConnected(doctor.id);
  const pending = state.pendingConnections.includes(doctor.id);
  const blocked = state.blockedDoctors.includes(doctor.id);
  const toggleFollow = () => update((s) => ({ followedDoctors: toggleId(s.followedDoctors, doctor.id) }));
  const toggleConnect = () => update((s) => ({ pendingConnections: toggleId(s.pendingConnections, doctor.id) }));
  const toggleBlock = () => {
    update((s) => ({
      blockedDoctors: toggleId(s.blockedDoctors, doctor.id),
      followedDoctors: s.followedDoctors.filter((x) => x !== doctor.id),
      pendingConnections: s.pendingConnections.filter((x) => x !== doctor.id),
      connections: s.connections.filter((x) => x !== doctor.id),
    }));
    toast(blocked ? `${doctor.name} unblocked` : `${doctor.name} blocked`);
  };

  const options = [
    {
      label: 'Share profile', Icon: Link2,
      run: async () => {
        const message = await shareLink(doctor.name, `/app/doctor/${doctor.id}`);
        if (message) toast(message);
      },
    },
    ...(connected ? [{ label: 'Remove connection', Icon: UserMinus, run: () => net.disconnect(doctor.id) }] : []),
    ...(blocked ? [] : [{ label: following ? 'Unfollow' : 'Follow', Icon: following ? UserMinus : UserPlus, run: toggleFollow }]),
    { label: blocked ? 'Unblock' : 'Block', Icon: UserX, danger: true, run: toggleBlock },
    { label: 'Report profile', Icon: Flag, danger: true, run: () => setReportOpen(true) },
  ];
  const stats = [
    { value: String(doctor.years), label: 'Years Exp.' },
    { value: String(posts.length), label: 'Posts' },
    { value: '54', label: 'Endorsements' },
  ];

  return (
    <>
      <div className="screen">
        <header className="profile-cover">
          <button type="button" className="icon-btn" onClick={() => navigate(-1)} aria-label="Go back"><ChevronLeft size={22} /></button>
          <button type="button" className="icon-btn" aria-label="More options" onClick={() => setMoreOpen(true)}><MoreHorizontal size={22} /></button>
        </header>

        <div className="profile-identity">
          <span className="profile-photo-wrap">
            <img className="profile-photo" src={doctor.avatar} alt={doctor.name} width={108} height={108} />
            <span className="profile-photo-tick"><Verified size={22} /></span>
          </span>
          <h1 className="profile-name">{doctor.name}</h1>
          <p className="profile-line">{doctor.specialty}</p>
          <p className="profile-line">{doctor.location}</p>
          <div className="profile-stats">
            {stats.map((s) => (
              <div key={s.label} className="profile-stat">
                <p className="profile-stat-value">{s.value}</p>
                <p className="profile-stat-label">{s.label}</p>
              </div>
            ))}
          </div>
          <VerifiedIdBadge3D name={doctor.name} specialty={doctor.specialty} bmdc={doctor.bmdc} />
        </div>

        <Tabs look="strip" label="Profile sections" options={TABS} value={tab} onChange={setTab} />

        <div className="screen-pad">
          {tab === 'Overview' && <Overview doctor={doctor} />}
          {tab === 'Experience' && <div className="timeline">{EXPERIENCE.map((e) => <ExperienceRow key={e.role + e.org} item={e} />)}</div>}
          {tab === 'Education' && <div className="timeline">{EDUCATION.map((e) => <EducationRow key={e.degree} item={e} />)}</div>}
          {tab === 'Certificates' && (
            <div className="card-list">
              {CERTIFICATES.map((c) => (
                <div key={c.name} className="cert-row">
                  <span className="cert-thumb"><FileBadge size={20} aria-hidden="true" /></span>
                  <span className="cert-body">
                    <span className="cert-name">{c.name}</span>
                    <span className="cert-org">{c.org}, {c.year}</span>
                  </span>
                </div>
              ))}
            </div>
          )}
          {tab === 'Posts' && (posts.length ? (
            <div className="feed-list">{posts.map((p) => <PostCard key={p.id} post={p} />)}</div>
          ) : (
            <EmptyState icon={<MessageCircle size={26} />} title="No posts yet" note="This doctor hasn't posted anything." />
          ))}
        </div>
      </div>

      <StickyActions>
        {blocked ? (
          <button type="button" className="btn-outline-gray" onClick={toggleBlock}>Unblock {doctor.name}</button>
        ) : (
          <>
            <button type="button" className={pending || connected ? 'btn-outline-gray' : 'btn-primary'} onClick={connected ? () => setMoreOpen(true) : toggleConnect} aria-pressed={pending || connected}>
              {pending || connected ? <Check size={17} aria-hidden="true" /> : <UserPlus size={17} aria-hidden="true" />}
              {connected ? 'Connected' : pending ? 'Pending' : 'Connect'}
            </button>
            <button type="button" className={`btn-outline-gray${following ? ' is-active' : ''}`} onClick={toggleFollow} aria-pressed={following}>
              {following ? 'Following' : 'Follow'}
            </button>
            <button type="button" className="btn-icon-square" onClick={() => navigate(`/app/chat/${doctor.id}`)} aria-label={`Message ${doctor.name}`}>
              <MessageCircle size={19} aria-hidden="true" />
            </button>
          </>
        )}
      </StickyActions>

      {moreOpen && (
        <Sheet title="Profile options" onClose={() => setMoreOpen(false)}>
          <div className="option-list">
            {options.map(({ label, Icon, run, danger }: { label: string; Icon: typeof Flag; run: () => void; danger?: boolean }) => (
              <button key={label} type="button" className={`option-row${danger ? ' option-row--danger' : ''}`} onClick={() => { setMoreOpen(false); run(); }}>
                <span className="option-row-icon"><Icon size={19} aria-hidden="true" /></span>
                <span className="option-row-body"><span className="option-row-label">{label}</span></span>
              </button>
            ))}
          </div>
        </Sheet>
      )}
      {reportOpen && <ReportFlow doctorName={doctor.name} onClose={() => setReportOpen(false)} />}
    </>
  );
};

export default DoctorProfile;
