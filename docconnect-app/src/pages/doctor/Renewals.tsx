import { useState } from 'react';
import { CalendarPlus, FileBadge, FileText, FileUp, PenLine, Plus, Trash2 } from 'lucide-react';
import { EmptyState, Tag, TopBar } from '../../components/doctor/Primitives';
import Sheet from '../../components/doctor/Sheet';
import FileView from '../../components/health/FileView';
import RenewalSheet from '../../components/doctor/RenewalSheet';
import { useAppState } from '../../context/AppStateContext';
import { useToast } from '../../hooks/useToast';
import { downloadText } from '../../lib/download';
import { leftLabel, renewalIcs, renewalStatus, type Renewal } from '../../lib/renewals';
import { formatDate } from '../../lib/schedule';

const TONE = { expired: 'danger', soon: 'warning', valid: 'success' } as const;

/** Registration and certificates with the day each one runs out. */
const Renewals = () => {
  const { state, update } = useAppState();
  const toast = useToast();
  const [editing, setEditing] = useState<{ item?: Renewal } | null>(null);
  const [showing, setShowing] = useState<Renewal | null>(null);
  const items = [...state.renewals].sort((a, b) => a.expires.localeCompare(b.expires));

  const addToCalendar = (r: Renewal) => {
    downloadText(`${r.name.replace(/\W+/g, '-').toLowerCase()}.ics`, renewalIcs(r), 'text/calendar');
    toast('Open the file to add it to your calendar, with alerts 90, 30 and 7 days before');
  };

  return (
    <div className="screen screen--wide">
      <TopBar title="Renewals" subtitle="Know before anything runs out" />
      <div className="screen-pad screen-top">
        <button type="button" className="btn-primary page-action" onClick={() => setEditing({})}>
          <Plus size={17} aria-hidden="true" /> Add a document
        </button>
        {items.length ? (
          <div className="card-list renewal-list">
            {items.map((r) => {
              const status = renewalStatus(r);
              return (
                <article key={r.id} className="card pay-card">
                  <div className="pay-head">
                    <span className={`today-icon tone-${TONE[status]}`}><FileBadge size={18} aria-hidden="true" /></span>
                    <div>
                      <h3>{r.name}</h3>
                      <p>Expires {formatDate(r.expires)}</p>
                    </div>
                  </div>
                  <Tag tone={TONE[status]}>{leftLabel(r)}</Tag>
                  <div className="pay-actions">
                    {status === 'expired' ? null : (
                      <button type="button" className="btn-accent-sm btn-accent-sm--quiet" onClick={() => addToCalendar(r)}>
                        <CalendarPlus size={15} aria-hidden="true" /> Add to calendar
                      </button>
                    )}
                    {r.fileId ? <button type="button" className="btn-accent-sm btn-accent-sm--quiet" onClick={() => setShowing(r)}><FileText size={15} aria-hidden="true" /> View</button> : <button type="button" className="btn-accent-sm btn-accent-sm--quiet" onClick={() => setEditing({ item: r })}><FileUp size={15} aria-hidden="true" /> Upload</button>}
                    <button type="button" className="icon-btn" aria-label={`Edit ${r.name}`} onClick={() => setEditing({ item: r })}><PenLine size={17} /></button>
                    {r.id === 'bmdc' ? null : (
                      <button type="button" className="icon-btn" aria-label={`Remove ${r.name}`} onClick={() => { update((s) => ({ renewals: s.renewals.filter((x) => x.id !== r.id) })); toast('Document removed'); }}>
                        <Trash2 size={17} />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState icon={<FileBadge size={26} />} title="No documents yet" note="Add your registration and certificates to be reminded in time." />
        )}
      </div>
      {showing?.fileId ? <Sheet title={showing.name} onClose={() => setShowing(null)}><FileView id={showing.fileId} /></Sheet> : null}
      {editing && <RenewalSheet item={editing.item} onClose={() => setEditing(null)} />}
    </div>
  );
};

export default Renewals;
