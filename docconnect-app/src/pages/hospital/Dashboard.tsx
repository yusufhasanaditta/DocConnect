import { useState } from 'react';
import {
  Award, Bell, BriefcaseBusiness, CalendarCheck, Check, ChevronRight, FilePlus2,
  Menu, PenLine, Search, Stethoscope, Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, SectionHeader, Verified } from '../../components/doctor/Primitives';
import PostCard from '../../components/doctor/PostCard';
import Sheet from '../../components/doctor/Sheet';
import { SpotlightDoctor, StatGrid } from '../../components/hospital/HospitalBits';
import { DOCTORS, POSTS } from '../../data/doctorData';
import { HOSPITAL, HOSPITAL_JOBS, HOSPITAL_LOCUMS, OVERVIEW } from '../../data/hospitalData';

/** Overview period switcher. The dashboard shows a snapshot; picking a range
 *  scales the headline counts so the numbers visibly track the period. */
const RANGES: { id: string; label: string; factor: number }[] = [
  { id: 'month', label: 'This month', factor: 1 },
  { id: 'quarter', label: 'Last 3 months', factor: 2.6 },
  { id: 'year', label: 'This year', factor: 9.4 },
];

const QUICK = [
  { label: 'Post a Job', Icon: FilePlus2, to: '/hospital/jobs/new' },
  { label: 'Find Doctors', Icon: Search, to: '/hospital/doctors' },
  { label: 'Directory', Icon: Stethoscope, to: '/hospital/directory' },
  { label: 'Locum Board', Icon: Award, to: '/hospital/locum' },
  { label: 'Interviews', Icon: CalendarCheck, to: '/hospital/interviews' },
  { label: 'Team', Icon: Users, to: '/hospital/team' },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const active = HOSPITAL_JOBS.filter((j) => j.state === 'Active');
  const open = active.reduce((n, j) => n + j.vacancies, 0);
  const urgent = HOSPITAL_LOCUMS.filter((l) => l.state === 'Active' && l.urgent);

  const [rangeOpen, setRangeOpen] = useState(false);
  const [range, setRange] = useState(RANGES[0]);
  const overview = OVERVIEW.map((o) => ({
    ...o,
    value: /^\d+$/.test(o.value) ? String(Math.round(Number(o.value) * range.factor)) : o.value,
  }));

  return (
    <div className="screen">
      <div className="home-hero home-hero--hospital">
        <div className="home-topbar">
          <button type="button" className="icon-btn" onClick={() => navigate('/hospital/settings')} aria-label="Open menu">
            <Menu size={22} />
          </button>
          <h1 className="home-brand">Doc<span>Connect</span></h1>
          <button type="button" className="icon-btn" onClick={() => navigate('/hospital/doctors')} aria-label="Search doctors">
            <Search size={21} />
          </button>
          <button
            type="button"
            className="icon-btn icon-btn-badge"
            data-count="3"
            onClick={() => navigate('/hospital/notifications')}
            aria-label="Notifications, 3 unread"
          >
            <Bell size={21} />
          </button>
          <button type="button" className="icon-btn" onClick={() => navigate('/hospital/profile')} aria-label="Hospital profile">
            <Avatar src={HOSPITAL.logo} name={HOSPITAL.name} size={32} hospital />
          </button>
        </div>

        <button type="button" className="greeting-row" onClick={() => navigate('/hospital/profile')}>
          <Avatar src={HOSPITAL.logo} name={HOSPITAL.name} size={54} hospital />
          <div>
            <p className="greeting-hello">Good morning,</p>
            <p className="greeting-name">
              {HOSPITAL.name}
              <Verified size={16} />
            </p>
            <p className="greeting-degrees">{HOSPITAL.role} &middot; Hospital ID: {HOSPITAL.id}</p>
          </div>
        </button>

        <button type="button" className="hiring-banner" onClick={() => navigate('/hospital/jobs')}>
          <div className="hiring-body">
            <p className="hiring-title">We&apos;re hiring</p>
            <p className="hiring-note">
              {active.length} active jobs &middot; {open} open positions
            </p>
          </div>
          <span className="hiring-cta">
            View Jobs
            <ChevronRight size={15} aria-hidden="true" />
          </span>
        </button>

        <section className="home-section">
          <SectionHeader title="Overview" action={range.label} onAction={() => setRangeOpen(true)} />
          <StatGrid items={overview} onPick={(to) => navigate(to)} />
        </section>

        <section className="home-section">
          <p className="rail-label">Quick Actions</p>
          <div className="hscroll quick-rail">
            {QUICK.map(({ label, Icon, to }) => (
              <button key={label} type="button" className="quick-pill" onClick={() => navigate(to)}>
                <span className="quick-pill-icon">
                  <Icon size={19} aria-hidden="true" />
                </span>
                {label}
              </button>
            ))}
          </div>
        </section>
      </div>

      {urgent.length > 0 && (
        <section className="home-section screen-pad">
          <SectionHeader title="Urgent Locum Requests" action="See all" onAction={() => navigate('/hospital/locum')} />
          <div className="card-list">
            {urgent.map((l) => (
              <button key={l.id} type="button" className="urgent-row" onClick={() => navigate('/hospital/locum')}>
                <span className="urgent-mark" aria-hidden="true" />
                <span className="urgent-body">
                  <span className="urgent-title">{l.role}</span>
                  <span className="urgent-note">{l.when}</span>
                  <span className="urgent-note">{l.department} &middot; {l.rate}</span>
                </span>
                <span className="tag tone-danger">Urgent</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="home-section screen-pad">
        <SectionHeader title="Doctors open to work" action="See all" onAction={() => navigate('/hospital/doctors')} />
        <div className="hscroll">
          {DOCTORS.filter((d) => d.availability !== 'employed').map((d) => (
            <SpotlightDoctor
              key={d.id}
              doctor={d}
              onOpen={() => navigate(`/hospital/doctors/${d.id}`)}
            />
          ))}
        </div>
      </section>

      {/* Two different things, so they get two separate entry points: an
          update goes to the community feed, a job goes to the job board. */}
      <section className="home-section screen-pad">
        <div className="compose-split">
          <button type="button" className="compose-opt" onClick={() => navigate('/hospital/posts/new')}>
            <span className="compose-opt-icon tone-accent">
              <PenLine size={18} aria-hidden="true" />
            </span>
            <span className="compose-opt-body">
              <span className="compose-opt-label">Write a post</span>
              <span className="compose-opt-note">Share news, a camp or an achievement</span>
            </span>
          </button>
          <button type="button" className="compose-opt" onClick={() => navigate('/hospital/jobs/new')}>
            <span className="compose-opt-icon tone-info">
              <BriefcaseBusiness size={18} aria-hidden="true" />
            </span>
            <span className="compose-opt-body">
              <span className="compose-opt-label">Post a job</span>
              <span className="compose-opt-note">Advertise a vacancy and take applications</span>
            </span>
          </button>
        </div>
      </section>

      <section className="home-section">
        <div className="screen-pad">
          <SectionHeader title="Feed" action="My posts" onAction={() => navigate('/hospital/posts')} />
        </div>
        <div className="feed-list">
          {POSTS.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      </section>

      {rangeOpen && (
        <Sheet title="Overview period" onClose={() => setRangeOpen(false)}>
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              className={`settings-row${range.id === r.id ? ' is-selected' : ''}`}
              onClick={() => { setRange(r); setRangeOpen(false); }}
            >
              <span>{r.label}</span>
              {range.id === r.id ? <Check size={17} aria-hidden="true" /> : null}
            </button>
          ))}
        </Sheet>
      )}
    </div>
  );
};

export default Dashboard;
