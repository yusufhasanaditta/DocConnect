import { useState } from 'react';
import { CalendarX, Check, Clock, MapPin, Plus, Stethoscope, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, EmptyState, FilterChips, SectionHeader, Tag, TopBar } from '../../components/doctor/Primitives';
import ShiftFit from '../../components/doctor/ShiftFit';
import PostLocumSheet from '../../components/doctor/PostLocumSheet';
import Sheet from '../../components/doctor/Sheet';
import type { LocumNeed } from '../../data/doctorData';
import { useAppState } from '../../context/AppStateContext';
import { useLocumBoard, useMe } from '../../context/selectors';
import { useToast } from '../../hooks/useToast';
import { taka } from '../../lib/money';
import { hourly } from '../../lib/pay';
import { formatShift, type ScheduleEntry } from '../../lib/schedule';

const FILTERS = ['Urgent', 'My city', 'Responded', 'My posts'] as const;

const LocumBoard = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const me = useMe();
  const { update } = useAppState();
  const { requests, respond, withdraw } = useLocumBoard();
  const [filter, setFilter] = useState<(typeof FILTERS)[number] | null>(null);
  const [posting, setPosting] = useState(false);
  const [clash, setClash] = useState<{ need: LocumNeed; with: ScheduleEntry[] } | null>(null);

  const shown = requests.filter((l) => {
    if (filter === 'Urgent') return l.urgent;
    if (filter === 'My city') return me.location.startsWith(l.location);
    if (filter === 'Responded') return l.responded;
    if (filter === 'My posts') return l.mine;
    return true;
  });

  const toggleResponse = (l: (typeof requests)[number]) => {
    if (l.responded) {
      withdraw(l.id);
      toast('Response withdrawn');
      return;
    }
    const clashes = respond(l);
    if (clashes.length) setClash({ need: l, with: clashes });
    else toast('Response sent. The shift is held in your schedule.');
  };

  return (
    <div className="screen screen--wide">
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

        <div style={{ margin: '12px 0' }}>
          <button type="button" className="btn-primary page-action" onClick={() => setPosting(true)}>
            <Plus size={17} aria-hidden="true" /> Post Locum Need
          </button>
        </div>

        <FilterChips options={FILTERS} active={filter} onChange={setFilter} />

        <SectionHeader
          title={filter ?? 'Active Locum Requests'}
          action={filter ? 'See all' : 'My schedule'}
          onAction={() => (filter ? setFilter(null) : navigate('/app/schedule'))}
        />
        {shown.length ? (
          <div className="card-list">
            {shown.map((l) => (
              <article key={l.id} className="job-card">
                <div className="job-card-main">
                  <Avatar name={l.hospital} size={44} hospital />
                  <span className="job-card-body">
                    <span className="job-card-title" style={{ fontSize: 14.5 }}>{l.role}</span>
                    <span className="job-card-meta">
                      <Clock size={13} aria-hidden="true" /> {formatShift(l)}
                    </span>
                    <span className="job-card-hospital">{l.hospital}</span>
                    <span className="job-card-meta">
                      <MapPin size={13} aria-hidden="true" /> {l.location}
                    </span>
                    {l.pay ? (
                      <span className="job-card-pay">{taka(l.pay)} <span>{taka(hourly({ ...l, amount: l.pay }))} an hour</span></span>
                    ) : null}
                    {l.mine ? null : <ShiftFit shift={l} heldId={`locum-${l.id}`} />}
                    {l.note ? <span className="job-card-meta">{l.note}</span> : null}
                  </span>
                  {l.urgent ? <Tag tone="danger">Urgent</Tag> : null}
                </div>
                <footer className="job-card-foot">
                  <span className="job-card-posted">{l.responses} {l.responses === 1 ? 'response' : 'responses'}</span>
                  {l.mine ? (
                    <button
                      type="button"
                      className="btn-accent-sm btn-accent-sm--quiet"
                      onClick={() => {
                        update((s) => ({ locumPosts: s.locumPosts.filter((p) => p.id !== l.id) }));
                        toast('Request removed');
                      }}
                    >
                      <Trash2 size={14} aria-hidden="true" /> Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={`btn-accent-sm${l.responded ? ' btn-accent-sm--quiet' : ''}`}
                      aria-pressed={l.responded}
                      onClick={() => toggleResponse(l)}
                    >
                      {l.responded ? <><Check size={14} aria-hidden="true" /> Responded</> : 'Respond'}
                    </button>
                  )}
                </footer>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState icon={<Stethoscope size={26} />} title="Nothing here yet" note="Try another filter, or post your own request." />
        )}
      </div>

      {posting && <PostLocumSheet onClose={() => setPosting(false)} />}
      {clash && (
        <Sheet
          title="This shift clashes"
          onClose={() => setClash(null)}
          footer={<button type="button" className="btn-primary" onClick={() => navigate('/app/schedule')}>Open my schedule</button>}
        >
          <p className="prose">You cannot respond to {clash.need.role} ({formatShift(clash.need)}) because you are already booked:</p>
          {clash.with.map((c) => (
            <div key={c.id} className="cert-row" style={{ marginTop: 10 }}>
              <span className="cert-thumb"><CalendarX size={19} aria-hidden="true" /></span>
              <span className="cert-body">
                <span className="cert-name">{c.title}</span>
                <span className="cert-org">{formatShift(c)}</span>
              </span>
            </div>
          ))}
        </Sheet>
      )}
    </div>
  );
};

export default LocumBoard;
