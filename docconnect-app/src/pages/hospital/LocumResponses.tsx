import { useState } from 'react';
import { Check, Clock, MessageCircle, Users, X } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Avatar, EmptyState, SectionHeader, Tag, TopBar } from '../../components/doctor/Primitives';
import { HOSPITAL_LOCUMS, locumResponsesFor, type LocumResponse } from '../../data/hospitalData';

const TONE: Record<LocumResponse['status'], string> = {
  Pending: 'info',
  Accepted: 'success',
  Declined: 'muted',
};

const LocumResponses = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const locum = HOSPITAL_LOCUMS.find((l) => l.id === id);
  const seeded = locumResponsesFor(id ?? '');
  const [overrides, setOverrides] = useState<Record<string, LocumResponse['status']>>({});

  if (!locum) {
    return (
      <div className="screen">
        <TopBar title="Locum" />
        <EmptyState icon={<Clock size={26} />} title="Request not found" note="This locum request may have been removed." />
      </div>
    );
  }

  const responses = seeded.map((r) => ({ ...r, status: overrides[r.id] ?? r.status }));
  const accepted = responses.find((r) => r.status === 'Accepted');
  const set = (rid: string, status: LocumResponse['status']) =>
    setOverrides((o) => ({ ...o, [rid]: status }));

  return (
    <>
      <div className="screen">
        <TopBar title="Locum Responses" subtitle={locum.role} />

        <div className="screen-pad" style={{ paddingTop: 14 }}>
          <div className="card" style={{ padding: 14 }}>
            <p className="detail-title" style={{ fontSize: 15 }}>{locum.role}</p>
            <p className="detail-sub" style={{ fontSize: 13 }}>{locum.department} &middot; {locum.rate}</p>
            <p className="detail-meta"><Clock size={13} aria-hidden="true" /> {locum.when}</p>
            <div style={{ marginTop: 8, display: 'flex', gap: 6 }}>
              {locum.urgent ? <Tag tone="danger">Urgent</Tag> : null}
              <Tag tone={locum.state === 'Active' ? 'success' : 'muted'}>{locum.state}</Tag>
              <Tag tone="info">{responses.length} responded</Tag>
            </div>
          </div>

          {accepted && (
            <div className="inline-note inline-note--ok" style={{ marginTop: 12 }}>
              <Check size={16} aria-hidden="true" />
              <span><strong>{accepted.name}</strong> is confirmed for this shift.</span>
            </div>
          )}

          <SectionHeader title={`Doctors who responded (${responses.length})`} />
          {responses.length ? (
            <div className="card-list">
              {responses.map((r) => (
                <article key={r.id} className="applicant-row">
                  <button
                    type="button"
                    className="applicant-main"
                    onClick={() => navigate(`/hospital/doctors/${r.doctorId}`)}
                  >
                    <Avatar src={r.avatar} name={r.name} size={46} />
                    <span className="applicant-body">
                      <span className="applicant-name">{r.name}</span>
                      <span className="applicant-meta">{r.specialty} &middot; {r.years} yrs</span>
                      <span className="applicant-date">{r.location} &middot; Responded {r.respondedAt}</span>
                    </span>
                    <Tag tone={TONE[r.status]}>{r.status}</Tag>
                  </button>

                  {r.note && <p className="locum-resp-note">“{r.note}”</p>}

                  <footer className="applicant-actions">
                    <button
                      type="button"
                      className="invite-btn invite-btn--ghost"
                      onClick={() => navigate(`/hospital/chat/${r.doctorId}`)}
                    >
                      <MessageCircle size={15} aria-hidden="true" /> Message
                    </button>
                    {r.status === 'Pending' ? (
                      <>
                        <button
                          type="button"
                          className="invite-btn invite-btn--ghost"
                          onClick={() => set(r.id, 'Declined')}
                        >
                          <X size={15} aria-hidden="true" /> Decline
                        </button>
                        <button
                          type="button"
                          className="invite-btn invite-btn--solid"
                          onClick={() => set(r.id, 'Accepted')}
                        >
                          <Check size={15} aria-hidden="true" /> Accept
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="invite-btn invite-btn--ghost"
                        onClick={() => set(r.id, 'Pending')}
                      >
                        Undo
                      </button>
                    )}
                  </footer>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Users size={26} />}
              title="No responses yet"
              note="Doctors who pick up this shift will show here. Try boosting it or messaging the talent pool."
            />
          )}
        </div>
      </div>

      <div className="sticky-actions">
        <button type="button" className="btn-outline-gray" style={{ flex: 1 }} onClick={() => navigate('/hospital/doctors')}>
          Find Doctors
        </button>
        <button type="button" className="btn-primary" style={{ flex: 2 }} onClick={() => navigate('/hospital/locum')}>
          Back to Locum Board
        </button>
      </div>
    </>
  );
};

export default LocumResponses;
