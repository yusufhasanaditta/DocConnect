import { Clock, MapPin, Plus, Stethoscope } from 'lucide-react';
import { Avatar, SectionHeader, Tag, TopBar } from '../../components/doctor/Primitives';
import { LOCUM_REQUESTS } from '../../data/doctorData';

const LocumBoard = () => (
  <div className="screen">
    <TopBar title="Locum Board" />

    <div className="screen-pad" style={{ paddingTop: 14 }}>
      <div className="promo-banner">
        <span className="benefit-icon" style={{ margin: 0 }}>
          <Stethoscope size={22} aria-hidden="true" />
        </span>
        <div style={{ flex: 1 }}>
          <p className="promo-title">Need cover urgently?</p>
          <p className="promo-note">Post your locum requirement and get quick responses.</p>
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        <button type="button" className="btn-primary">
          <Plus size={17} aria-hidden="true" /> Post Locum Need
        </button>
      </div>

      <SectionHeader title="Active Locum Requests" action="See all" />
      <div className="card-list">
        {LOCUM_REQUESTS.map((l) => (
          <article key={l.id} className="job-card">
            <div className="job-card-main">
              <Avatar name={l.hospital} size={44} hospital />
              <span className="job-card-body">
                <span className="job-card-title" style={{ fontSize: 14.5 }}>{l.role}</span>
                <span className="job-card-meta">
                  <Clock size={13} aria-hidden="true" /> {l.when}
                </span>
                <span className="job-card-hospital">{l.hospital}</span>
                <span className="job-card-meta">
                  <MapPin size={13} aria-hidden="true" /> {l.location}
                </span>
              </span>
              {l.urgent ? <Tag tone="danger">Urgent</Tag> : null}
            </div>
            <footer className="job-card-foot">
              <span className="job-card-posted">{l.responses} Responses</span>
              <button type="button" className="btn-accent-sm">Respond</button>
            </footer>
          </article>
        ))}
      </div>
    </div>
  </div>
);

export default LocumBoard;
