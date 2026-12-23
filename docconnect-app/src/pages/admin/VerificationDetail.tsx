import { useState } from 'react';
import { Check, FileText, X } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Avatar } from '../../components/doctor/Primitives';
import { DetailHead, KeyVal, NotFound, Panel, Pill, Toast } from '../../components/admin/ui';
import { toneFor } from '../../components/admin/tone';
import { ADMIN_VERIFICATIONS, type AdminVerification, type VerificationStatus } from '../../data/adminData';

const VerificationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const found = ADMIN_VERIFICATIONS.find((v) => v.id === id);
  const [v, setV] = useState<AdminVerification | undefined>(found);
  const [toast, setToast] = useState('');
  const [reason, setReason] = useState('');

  if (!v) return <NotFound what="Verification" />;
  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(''), 1800); };
  const decide = (s: VerificationStatus, m: string) => { setV((x) => (x ? { ...x, status: s } : x)); flash(m); };

  const passed = v.checks.filter((c) => c.ok).length;

  return (
    <div className="ad-page">
      <DetailHead
        onBack={() => navigate('/admin/verifications')}
        avatar={<Avatar src={v.avatar} name={v.name} size={48} hospital={v.type === 'Hospital'} />}
        title={v.name}
        subtitle={`${v.type} · ${v.ref} · submitted ${v.submitted}`}
        badges={<Pill tone={toneFor(v.status)}>{v.status}</Pill>}
        actions={
          v.status === 'Pending' ? (
            <>
              <button type="button" className="ad-btn ad-btn--danger" onClick={() => decide('Rejected', 'Rejected')}><X size={14} /> Reject</button>
              <button type="button" className="ad-btn ad-btn--primary" onClick={() => decide('Approved', 'Approved')}><Check size={14} /> Approve</button>
            </>
          ) : (
            <button type="button" className="ad-btn ad-btn--ghost" onClick={() => decide('Pending', 'Back to pending')}>Reopen</button>
          )
        }
      />

      <div className="ad-cols ad-cols--1-1">
        <Panel title="Submitted documents">
          <ul className="ad-doc-list">
            {v.docs.map((d) => (
              <li key={d}><span className="ad-ic ad-ic--blue"><FileText size={14} /></span>{d}<button type="button" className="ad-link" onClick={() => flash('Opening viewer…')}>View</button></li>
            ))}
          </ul>
          <KeyVal rows={[
            ['Applicant', v.name],
            ['Type', v.type],
            ['Reference', v.ref],
            ['Submitted', v.submitted],
          ]} />
        </Panel>
        <Panel title={`Automated checks — ${passed}/${v.checks.length} passed`}>
          <ul className="ad-check-list">
            {v.checks.map((c) => (
              <li key={c.label} className={c.ok ? 'is-ok' : 'is-bad'}>
                {c.ok ? <Check size={14} /> : <X size={14} />} {c.label}
              </li>
            ))}
          </ul>
          {v.status === 'Pending' && (
            <>
              <textarea className="ad-textarea" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Rejection reason (sent to applicant)…" />
              <button type="button" className="ad-btn ad-btn--danger ad-w-full" disabled={!reason.trim()} onClick={() => decide('Rejected', 'Rejected with reason')}>
                Reject with reason
              </button>
            </>
          )}
        </Panel>
      </div>

      <Toast text={toast} />
    </div>
  );
};

export default VerificationDetail;
