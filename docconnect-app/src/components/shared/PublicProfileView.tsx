import { Clock, FileText, MapPin, Wallet } from 'lucide-react';
import { Avatar, SectionHeader, Verified } from '../doctor/Primitives';
import { PRACTICE_STATUS, queueHeadline } from '../../data/practiceData';
import { formatTime } from '../../lib/schedule';
import type { PatientEducationCard, PublicDoctorProfile, QueueBroadcast } from '../../types/ecosystem';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** What a patient sees. Takes only the public contracts, so there is no
 *  career data here to leak. */
const PublicProfileView = ({ profile, queue, articles = [] }: {
  profile: PublicDoctorProfile;
  queue?: QueueBroadcast;
  articles?: PatientEducationCard[];
}) => {
  const { chambers, consultationFee: fee, averageWaitMinutes: wait } = profile;
  const status = PRACTICE_STATUS[profile.practiceStatus];
  return (
    <>
      <div className="public-head">
        <Avatar src={profile.photoUrl} name={profile.displayName} size={72} />
        <div>
          <h2 className="public-name">{profile.displayName} {profile.isVerified ? <Verified size={17} /> : null}</h2>
          <p>BMDC Reg. No. {profile.bmdcNumber}</p>
        </div>
      </div>
      <div className="chip-row">{profile.specialties.map((s) => <span key={s} className="info-chip">{s}</span>)}</div>

      {chambers.length > 0 && (
        <div className="public-status">
          <span className={`tag tone-${status.tone}`}>{status.label}</span>
          {queue && queue.status !== 'ON_TIME' ? <p>{queueHeadline(queue)}</p> : null}
        </div>
      )}
      {fee || wait !== null ? (
        <div className="public-facts">
          {fee ? <p><Wallet size={16} aria-hidden="true" /><span>Consultation fee<strong>৳ {fee.amount.toLocaleString('en-US')}</strong></span></p> : null}
          {wait !== null ? <p><Clock size={16} aria-hidden="true" /><span>Average wait<strong>{wait} minutes</strong></span></p> : null}
        </div>
      ) : null}

      <SectionHeader title="About" />
      <p className="prose">{profile.publicBio}</p>

      <SectionHeader title="Chambers" />
      {chambers.length ? chambers.map((c) => (
        <div key={c.chamberId} className="card public-chamber">
          <h3>{c.name}</h3>
          <p><MapPin size={14} aria-hidden="true" /> {c.address}, {c.city}</p>
          <ul>
            {c.slots.map((s) => (
              <li key={s.slotId}><strong>{DAYS[s.weekday]}</strong> {formatTime(s.startTime)} to {formatTime(s.endTime)}</li>
            ))}
          </ul>
        </div>
      )) : <p className="inline-empty">No chamber hours published yet.</p>}

      <SectionHeader title="Languages" />
      <div className="chip-row">{profile.languages.map((l) => <span key={l} className="info-chip">{l}</span>)}</div>

      {articles.length > 0 && (
        <>
          <SectionHeader title="Health articles" />
          {articles.map((a) => (
            <article key={a.cardId} className="card public-article">
              <h3>{a.title}</h3>
              <p>{a.summary}</p>
              <p className="public-read"><FileText size={14} aria-hidden="true" /> {a.readMinutes} min read</p>
            </article>
          ))}
        </>
      )}
    </>
  );
};

export default PublicProfileView;
