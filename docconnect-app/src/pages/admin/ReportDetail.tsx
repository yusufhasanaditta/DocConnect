import { useState } from 'react';
import { Ban, Flag, ShieldCheck, X } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { DetailHead, KeyVal, NotFound, Panel, Pill, Timeline, Toast } from '../../components/admin/ui';
import { toneFor } from '../../components/admin/tone';
import { ADMIN_REPORTS, type AdminReport, type ReportStatus } from '../../data/adminData';

const ReportDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const found = ADMIN_REPORTS.find((r) => r.id === id);
  const [report, setReport] = useState<AdminReport | undefined>(found);
  const [toast, setToast] = useState('');
  const [note, setNote] = useState('');

  if (!report) return <NotFound what="Report" />;
  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(''), 1800); };
  const resolve = (s: ReportStatus, m: string) => { setReport((r) => (r ? { ...r, status: s } : r)); flash(m); };

  const related = ADMIN_REPORTS.filter((r) => r.target === report.target && r.id !== report.id);

  return (
    <div className="ad-page">
      <DetailHead
        onBack={() => navigate('/admin/moderation')}
        avatar={<span className="ad-ic ad-ic--red" style={{ width: 44, height: 44 }}><Flag size={18} /></span>}
        title={report.target}
        subtitle={`${report.category} · ${report.targetType} · reported ${report.date}`}
        badges={<><Pill tone={toneFor(report.severity)}>{report.severity}</Pill><Pill tone={toneFor(report.status)}>{report.status}</Pill></>}
        actions={
          report.status === 'Open' ? (
            <>
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => resolve('Dismissed', 'Dismissed')}><X size={14} /> Dismiss</button>
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => resolve('Resolved', 'Warning sent')}><ShieldCheck size={14} /> Warn</button>
              <button type="button" className="ad-btn ad-btn--danger" onClick={() => resolve('Resolved', 'Action taken')}><Ban size={14} /> Take action</button>
            </>
          ) : (
            <button type="button" className="ad-btn ad-btn--ghost" onClick={() => resolve('Open', 'Reopened')}>Reopen</button>
          )
        }
      />

      <div className="ad-cols ad-cols--2-1">
        <Panel title="Report">
          <p className="ad-report-detail">{report.detail}</p>
          <KeyVal rows={[
            ['Target', report.target],
            ['Type', report.targetType],
            ['Category', report.category],
            ['Reported by', report.reporter],
            ['Severity', report.severity],
            ['When', report.date],
          ]} />
          <div className="ad-action-grid">
            <button type="button" className="ad-btn ad-btn--ghost" onClick={() => navigate('/admin/network/doctors')}>Open target profile</button>
            <button type="button" className="ad-btn ad-btn--ghost" onClick={() => flash('Message sent to reporter')}>Message reporter</button>
          </div>
        </Panel>
        <Panel title={`Related reports (${related.length})`}>
          {related.length ? (
            <ul className="ad-mini-list">
              {related.map((r) => (
                <li key={r.id}>
                  <button type="button" onClick={() => navigate(`/admin/moderation/${r.id}`)}>
                    <span className="ad-mini-body"><b>{r.category}</b><em>{r.date}</em></span>
                    <Pill tone={toneFor(r.status)}>{r.status}</Pill>
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="ad-muted">First report against this target.</p>}
        </Panel>
      </div>

      <Panel title="Case timeline">
        <Timeline items={[
          { icon: <Flag size={13} />, tone: 'red', text: <><b>{report.reporter}</b> filed this report</>, time: report.date },
          ...(report.status !== 'Open' ? [{ icon: <ShieldCheck size={13} />, tone: 'green', text: <>Marked <b>{report.status}</b> by an admin</>, time: 'just now' }] : []),
        ]} />
        <textarea className="ad-textarea" rows={4} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Case note (internal)…" />
        <button type="button" className="ad-btn ad-btn--primary" disabled={!note.trim()} onClick={() => { flash('Note added'); setNote(''); }}>Add note</button>
      </Panel>

      <Toast text={toast} />
    </div>
  );
};

export default ReportDetail;
