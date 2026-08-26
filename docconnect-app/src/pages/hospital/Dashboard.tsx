import {
  Award, Bell, BriefcaseBusiness, CalendarCheck, ChevronRight, FilePlus2,
  Menu, Search, UserPlus, Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, SectionHeader, Verified } from '../../components/doctor/Primitives';
import { StatGrid } from '../../components/hospital/HospitalBits';
import { DOCTORS } from '../../data/doctorData';
import { HOSPITAL, HOSPITAL_JOBS, HOSPITAL_LOCUMS, OVERVIEW, RECENT_ACTIVITY } from '../../data/hospitalData';

const QUICK = [
  { label: 'Post a Job', Icon: FilePlus2, to: '/hospital/jobs/new' },
  { label: 'Find Doctors', Icon: Search, to: '/hospital/doctors' },
  { label: 'Locum Board', Icon: Award, to: '/hospital/locum' },
  { label: 'Interviews', Icon: CalendarCheck, to: '/hospital/interviews' },
  { label: 'Team', Icon: Users, to: '/hospital/team' },
];

const ACTIVITY_ICON = {
  application: BriefcaseBusiness,
  interview: CalendarCheck,
  hired: UserPlus,
};

const Dashboard = () => {
  const navigate = useNavigate();
  const active = HOSPITAL_JOBS.filter((j) => j.state === 'Active');
  const open = active.reduce((n, j) => n + j.vacancies, 0);
  const urgent = HOSPITAL_LOCUMS.filter((l) => l.state === 'Active' && l.urgent);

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
          <SectionHeader title="Overview" action="This month" />
          <StatGrid items={OVERVIEW} onPick={(to) => navigate(to)} />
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
                  <span className="urgent-note">{HOSPITAL.name} &middot; {l.department}</span>
                </span>
                <span className="tag tone-danger">Urgent</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="home-section screen-pad">
        <SectionHeader title="Dr. Spotlight" action="See all" onAction={() => navigate('/hospital/doctors')} />
        <div className="hscroll">
          {DOCTORS.slice(0, 5).map((d) => (
            <button key={d.id} type="button" className="mini-doctor" onClick={() => navigate(`/hospital/doctors/${d.id}`)}>
              <Avatar src={d.avatar} name={d.name} size={58} />
              <span className="mini-doctor-name">{d.name}</span>
              <span className="mini-doctor-meta">{d.specialty}</span>
              <span className="mini-doctor-meta">{d.years} yrs exp</span>
            </button>
          ))}
        </div>
      </section>

      <section className="home-section screen-pad">
        <SectionHeader title="Recent Activity" action="All" onAction={() => navigate('/hospital/notifications')} />
        <div className="activity-list">
          {RECENT_ACTIVITY.map((a) => {
            const Icon = ACTIVITY_ICON[a.kind];
            return (
              <div key={a.id} className="activity-row">
                <span className="activity-icon">
                  <Icon size={15} aria-hidden="true" />
                </span>
                <span className="activity-text">{a.text}</span>
                <span className="activity-time">{a.time}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
