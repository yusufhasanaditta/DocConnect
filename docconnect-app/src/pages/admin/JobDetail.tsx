import { useState } from 'react';
import { Check, Star, X } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Funnel } from '../../components/admin/Charts';
import { DetailHead, KeyVal, NotFound, Panel, Pill, Tabs, Timeline, Toast } from '../../components/admin/ui';
import { toneFor } from '../../components/admin/tone';
import { ADMIN_JOBS, type AdminJob, type JobStatus } from '../../data/adminData';

const TABS = ['Overview', 'Pipeline', 'Moderation'];

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const found = ADMIN_JOBS.find((j) => j.id === id);
  const [job, setJob] = useState<AdminJob | undefined>(found);
  const [tab, setTab] = useState('Overview');
  const [toast, setToast] = useState('');

  if (!job) return <NotFound what="Job" />;
  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(''), 1800); };
  const set = (n: Partial<AdminJob>) => setJob((j) => (j ? { ...j, ...n } : j));
  const status = (s: JobStatus, m: string) => { set({ status: s }); flash(m); };

  return (
    <div className="ad-page">
      <DetailHead
        onBack={() => navigate('/admin/jobs')}
        title={<>{job.title} {job.featured && <Star size={15} className="dt-verified" fill="currentColor" aria-label="featured" />}</>}
        subtitle={`${job.hospital} · ${job.department} · posted ${job.posted}`}
        badges={<Pill tone={toneFor(job.status)}>{job.status}</Pill>}
        actions={
          <>
            <button type="button" className="ad-btn ad-btn--ghost" onClick={() => { set({ featured: !job.featured }); flash(job.featured ? 'Unfeatured' : 'Featured'); }}>
              <Star size={14} /> {job.featured ? 'Unfeature' : 'Feature'}
            </button>
            {job.status === 'Flagged' || job.status === 'Under review'
              ? <button type="button" className="ad-btn ad-btn--primary" onClick={() => status('Live', 'Approved')}><Check size={14} /> Approve</button>
              : <button type="button" className="ad-btn ad-btn--danger" onClick={() => status('Closed', 'Taken down')}><X size={14} /> Take down</button>}
          </>
        }
      />

      <Tabs tabs={TABS} active={tab} onChange={setTab} />

      {tab === 'Overview' && (
        <div className="ad-cols ad-cols--1-1">
          <Panel title="Details">
            <KeyVal rows={[
              ['Hospital', job.hospital],
              ['Department', job.department],
              ['Status', job.status],
              ['Posted', job.posted],
              ['Views', job.views.toLocaleString()],
              ['Featured', job.featured ? 'Yes' : 'No'],
            ]} />
          </Panel>
          <Panel title="Performance">
            <div className="ad-grid ad-grid--stats">
              <div className="ad-mini-stat"><b>{job.applications}</b><span>Applications</span></div>
              <div className="ad-mini-stat"><b>{job.shortlisted}</b><span>Shortlisted</span></div>
              <div className="ad-mini-stat"><b>{job.interviews}</b><span>Interviews</span></div>
              <div className="ad-mini-stat"><b>{job.hires}</b><span>Hires</span></div>
            </div>
            <p className="ad-inline-metric">
              {((job.applications / Math.max(1, job.views)) * 100).toFixed(1)}% view → apply
            </p>
          </Panel>
        </div>
      )}

      {tab === 'Pipeline' && (
        <Panel title="Applicant funnel">
          <Funnel steps={[
            { label: 'Viewed', value: job.views },
            { label: 'Applied', value: job.applications },
            { label: 'Shortlisted', value: job.shortlisted },
            { label: 'Interviewed', value: job.interviews },
            { label: 'Hired', value: job.hires },
          ]} />
        </Panel>
      )}

      {tab === 'Moderation' && (
        <Panel title="Moderation history">
          <Timeline items={[
            { icon: <Check size={13} />, tone: 'slate', text: <>Auto-scan passed keyword filter</>, time: job.posted },
            ...(job.status === 'Flagged' ? [{ icon: <X size={13} />, tone: 'red', text: <>System auto-flagged — payment-request language</>, time: '3 hrs ago' }] : []),
          ]} />
          <div className="ad-action-grid" style={{ marginTop: 12 }}>
            <button type="button" className="ad-btn ad-btn--ghost" onClick={() => status('Live', 'Marked safe')}>Mark safe</button>
            <button type="button" className="ad-btn ad-btn--ghost" onClick={() => status('Under review', 'Sent to review')}>Send to review</button>
            <button type="button" className="ad-btn ad-btn--danger" onClick={() => status('Closed', 'Taken down')}>Take down</button>
          </div>
        </Panel>
      )}

      <Toast text={toast} />
    </div>
  );
};

export default JobDetail;
