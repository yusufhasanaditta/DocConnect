import { Award, Briefcase, CalendarDays, Camera, ChevronLeft, ChevronRight, Eye, Pencil, Users } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SectionHeader, Verified } from '../../components/doctor/Primitives';
import SitsAt from '../../components/practice/SitsAt';
import PostCard from '../../components/doctor/PostCard';
import StatusCards from '../../components/doctor/StatusCards';
import OverviewSection from '../../components/doctor/profile/OverviewSection';
import CareerSections from '../../components/doctor/profile/CareerSections';
import ProfilePreview from '../../components/doctor/profile/ProfilePreview';
import VerifiedIdBadge3D from '../../components/three/VerifiedIdBadge3D';
import ImagePicker from '../../components/shared/ImagePicker';
import JumpRail from '../../components/shared/JumpRail';
import { useAppState } from '../../context/AppStateContext';
import { useFeed, useMe } from '../../context/selectors';
import { useJumpRail } from '../../hooks/useJumpRail';
import { useToast } from '../../hooks/useToast';

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'posts', label: 'Posts' },
] as const;

const LINKS = [
  { to: '/app/schedule', label: 'My Schedule', Icon: CalendarDays },
  { to: '/app/applications', label: 'My Applications', Icon: Briefcase },
  { to: '/app/cme', label: 'CME Tracker', Icon: Award },
  { to: '/app/network', label: 'My Network', Icon: Users },
];

/** One continuous page. The rail is a jump-list, not a set of panels: tapping
 *  scrolls to the section and scrolling back updates which pill is lit. */
const ProfilePage = ({ onPreview }: { onPreview: () => void }) => {
  const navigate = useNavigate();
  const toast = useToast();
  const me = useMe();
  const { update } = useAppState();
  const { scrollRef, active, jump } = useJumpRail('overview');
  const posts = useFeed('doctor').filter((p) => p.authorId === me.id);

  const stats = [
    { value: me.yearsExp, label: 'Years Exp.' },
    { value: String(new Set(me.experience.filter((e) => !e.end).map((e) => e.org)).size), label: 'Affiliations' },
    { value: String(me.connections), label: 'Connections' },
    { value: String(me.endorsements.reduce((n, e) => n + e.count, 0)), label: 'Endorsements' },
  ];

  const setPhoto = (key: 'avatar' | 'cover') => (url: string) => {
    update((s) => ({ profile: { ...s.profile, [key]: url } }));
    toast(key === 'avatar' ? 'Profile photo updated' : 'Cover photo updated');
  };

  const editPost = (id: string, title: string, body: string) =>
    update((s) => ({ myPosts: s.myPosts.map((p) => (p.id === id ? { ...p, title, body } : p)) }));
  const deletePost = (id: string) => {
    update((s) => ({ myPosts: s.myPosts.filter((p) => p.id !== id) }));
    toast('Post deleted');
  };

  return (
    <div className="screen" ref={scrollRef}>
      <header className="profile-banner">
        <img className="profile-banner-img" src={me.cover} alt="" />
        <span className="profile-banner-scrim" aria-hidden="true" />
        <div className="profile-banner-bar">
          <button type="button" className="icon-btn" onClick={() => navigate(-1)} aria-label="Go back">
            <ChevronLeft size={22} />
          </button>
          <div className="row">
            <ImagePicker label="Change cover photo" className="icon-btn" width={880} height={400} onPick={setPhoto('cover')}>
              <Camera size={19} />
            </ImagePicker>
            <button type="button" className="icon-btn" onClick={() => navigate('/app/profile/edit')} aria-label="Edit profile">
              <Pencil size={19} />
            </button>
          </div>
        </div>
      </header>

      <div className="profile-identity">
        <span className="profile-photo-wrap">
          <img className="profile-photo" src={me.avatar} alt={me.name} width={104} height={104} />
          <span className="profile-photo-tick"><Verified size={21} /></span>
          <ImagePicker label="Change profile photo" className="profile-photo-edit" width={240} onPick={setPhoto('avatar')}>
            <Camera size={13} />
          </ImagePicker>
        </span>
        <h1 className="profile-name">{me.name}</h1>
        <p className="profile-line">{me.degrees} &middot; {me.title}</p>
        <p className="profile-line profile-line--dim">BMDC Reg. No. {me.bmdc}</p>
        <div className="profile-badges">
          <span className="tag tone-muted">BMDC number given</span>
          <span className="tag tone-muted">{me.location}</span>
        </div>

        <div className="stat-rail stat-rail--four">
          {stats.map((s) => (
            <div key={s.label} className="stat-tile">
              <span className="stat-tile-value">{s.value}</span>
              <span className="stat-tile-label">{s.label}</span>
            </div>
          ))}
        </div>

        <button type="button" className="btn-outline-gray preview-open" onClick={onPreview}>
          <Eye size={17} aria-hidden="true" /> Preview as Patient
        </button>
        <button type="button" className="c-btn c-btn--soft card-edit" onClick={() => navigate('/app/profile/edit')}><Pencil size={16} aria-hidden="true" /> Edit what the card shows</button>
        <VerifiedIdBadge3D name={me.name} specialty={me.title} bmdc={me.bmdc} />
        <StatusCards />
      </div>

      <JumpRail sections={SECTIONS} active={active} onJump={jump} />

      <div className="screen-pad">
        <SitsAt doctorId={me.id} />
        <OverviewSection />
        <CareerSections />

        <section data-section="posts">
          <SectionHeader title="My Posts" action="New post" onAction={() => navigate('/app/create')} />
          {posts.length ? (
            <div className="card-list">
              {posts.map((p) => (
                // A structured case is rewritten in the composer, where it is
                // checked for identifiers, so the plain text editor is off.
                <PostCard key={p.id} post={p} onEdit={p.caseNotes ? undefined : editPost} onDelete={deletePost} />
              ))}
            </div>
          ) : <p className="inline-empty">You have not posted yet.</p>}
        </section>

        <SectionHeader title="Quick links" />
        {LINKS.map(({ to, label, Icon }) => (
          <button key={to} type="button" className="settings-row" onClick={() => navigate(to)}>
            <Icon size={18} aria-hidden="true" /><span>{label}</span><ChevronRight size={17} aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
};

/** `?preview=patient` or `?preview=hospital` shows the page as they see it. */
const MyProfile = () => {
  const [params, setParams] = useSearchParams();
  const preview = params.get('preview');
  if (!preview) return <ProfilePage onPreview={() => setParams({ preview: 'patient' })} />;
  return (
    <ProfilePreview
      viewer={preview === 'hospital' ? 'hospital' : 'patient'}
      onChange={(v) => setParams({ preview: v }, { replace: true })}
      onClose={() => setParams({}, { replace: true })}
    />
  );
};

export default MyProfile;
