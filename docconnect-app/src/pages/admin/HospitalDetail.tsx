import { useState } from 'react';
import { Ban, Briefcase, CircleCheck, ShieldCheck, Trash2, Wallet } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Avatar } from '../../components/doctor/Primitives';
import { BarsH } from '../../components/admin/Charts';
import {
  DetailHead, KeyVal, NotFound, Panel, Pill, Tabs, Timeline, Toast,
} from '../../components/admin/ui';
import { toneFor } from '../../components/admin/tone';
import {
  ADMIN_ACTIVITY, ADMIN_HOSPITALS, ADMIN_JOBS, INVOICES, taka, type AccountStatus, type AdminHospital,
} from '../../data/adminData';

const TABS = ['Overview', 'Jobs', 'Billing', 'Activity', 'Admin actions'];
const PLAN_TONE: Record<string, string> = { Free: 'slate', Growth: 'blue', Enterprise: 'violet' };

const HospitalDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const found = ADMIN_HOSPITALS.find((h) => h.id === id);
  const [h, setH] = useState<AdminHospital | undefined>(found);
  const [tab, setTab] = useState('Overview');
  const [toast, setToast] = useState('');

  if (!h) return <NotFound what="Hospital" />;

  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(''), 1800); };
  const set = (n: Partial<AdminHospital>) => setH((x) => (x ? { ...x, ...n } : x));
  const status = (s: AccountStatus, m: string) => { set({ status: s }); flash(m); };

  const jobs = ADMIN_JOBS.filter((j) => j.hospital === h.name).slice(0, 6);
  const invoices = INVOICES.filter((i) => i.hospital === h.name).slice(0, 6);
  const acts = ADMIN_ACTIVITY.filter((a) => a.target === h.name).slice(0, 6);

  return (
    <div className="ad-page">
      <DetailHead
        onBack={() => navigate('/admin/network/hospitals')}
        avatar={<Avatar src={h.logo} name={h.name} size={52} hospital />}
        title={h.name}
        subtitle={`${h.city} · joined ${h.joined}`}
        badges={
          <>
            <Pill tone={toneFor(h.status)}>{h.status}</Pill>
            <Pill tone={h.verified ? 'green' : 'amber'}>{h.verified ? 'Verified' : 'Unverified'}</Pill>
            <Pill tone={PLAN_TONE[h.plan]}>{h.plan}</Pill>
          </>
        }
        actions={
          h.status === 'Suspended'
            ? <button type="button" className="ad-btn ad-btn--primary" onClick={() => status('Active', 'Reactivated')}><CircleCheck size={14} /> Reactivate</button>
            : <button type="button" className="ad-btn ad-btn--danger" onClick={() => status('Suspended', 'Suspended')}><Ban size={14} /> Suspend</button>
        }
      />

      <Tabs tabs={TABS} active={tab} onChange={setTab} />

      {tab === 'Overview' && (
        <>
          <div className="ad-grid ad-grid--stats">
            <div className="ad-mini-stat"><b>{h.doctors}</b><span>Doctors</span></div>
            <div className="ad-mini-stat"><b>{h.jobs}</b><span>Jobs</span></div>
            <div className="ad-mini-stat"><b>{h.hires90}</b><span>Hires (90d)</span></div>
            <div className="ad-mini-stat"><b>{h.responseHrs}h</b><span>Avg response</span></div>
          </div>
          <div className="ad-cols ad-cols--1-1">
            <Panel title="Account">
              <KeyVal rows={[
                ['Plan', h.plan],
                ['Team seats', String(h.seats)],
                ['MRR', h.mrr ? taka(h.mrr) : 'Free tier'],
                ['Fill rate', `${h.fillRate}%`],
                ['Verified', h.verified ? 'Yes' : 'No'],
                ['Joined', h.joined],
              ]} />
            </Panel>
            <Panel title="Hiring funnel (all jobs)">
              <BarsH tone="violet" items={[
                { name: 'Applications', value: jobs.reduce((s, j) => s + j.applications, 0) || 1 },
                { name: 'Shortlisted', value: jobs.reduce((s, j) => s + j.shortlisted, 0) },
                { name: 'Interviews', value: jobs.reduce((s, j) => s + j.interviews, 0) },
                { name: 'Hires', value: jobs.reduce((s, j) => s + j.hires, 0) },
              ]} />
            </Panel>
          </div>
        </>
      )}

      {tab === 'Jobs' && (
        <Panel title={`Job posts (${jobs.length})`}>
          <ul className="ad-mini-list">
            {jobs.map((j) => (
              <li key={j.id}>
                <button type="button" onClick={() => navigate(`/admin/jobs/${j.id}`)}>
                  <span className="ad-ic ad-ic--amber"><Briefcase size={14} /></span>
                  <span className="ad-mini-body"><b>{j.title}</b><em>{j.department} · {j.applications} applications</em></span>
                  <Pill tone={toneFor(j.status)}>{j.status}</Pill>
                </button>
              </li>
            ))}
            {jobs.length === 0 && <p className="ad-muted">No jobs posted yet.</p>}
          </ul>
        </Panel>
      )}

      {tab === 'Billing' && (
        <Panel title="Invoices" action="Revenue module" onAction={() => navigate('/admin/revenue')}>
          <div className="ad-scroll-x">
            <table className="dt-table">
              <thead><tr><th>Invoice</th><th>Date</th><th className="dt-r">Amount</th><th>Method</th><th>Status</th></tr></thead>
              <tbody>
                {invoices.map((i) => (
                  <tr key={i.id}>
                    <td className="dt-grow">{i.id}</td><td>{i.date}</td>
                    <td className="dt-r">{taka(i.amount)}</td><td>{i.method}</td>
                    <td><Pill tone={toneFor(i.status)}>{i.status}</Pill></td>
                  </tr>
                ))}
                {invoices.length === 0 && <tr><td colSpan={5} className="ad-muted">No invoices.</td></tr>}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === 'Activity' && (
        <Panel title="Account activity">
          <Timeline items={(acts.length ? acts : ADMIN_ACTIVITY.slice(0, 5)).map((a) => ({
            icon: <Wallet size={13} aria-hidden="true" />, tone: 'violet',
            text: <><b>{a.actor}</b> {a.action} <b>{a.target}</b></>, time: a.time,
          }))} />
        </Panel>
      )}

      {tab === 'Admin actions' && (
        <Panel title="Controls">
          <div className="ad-action-grid">
            {!h.verified && <button type="button" className="ad-btn ad-btn--ghost" onClick={() => { set({ verified: true }); flash('Verified'); }}><ShieldCheck size={14} /> Verify hospital</button>}
            <button type="button" className="ad-btn ad-btn--ghost" onClick={() => { set({ plan: 'Enterprise' }); flash('Upgraded to Enterprise'); }}><Wallet size={14} /> Set Enterprise plan</button>
            <button type="button" className="ad-btn ad-btn--ghost" onClick={() => flash('Owner invited to reset access')}>Reset owner access</button>
          </div>
          <button type="button" className="ad-btn ad-btn--danger ad-w-full" onClick={() => navigate('/admin/network/hospitals')}>
            <Trash2 size={14} /> Remove hospital from platform
          </button>
        </Panel>
      )}

      <Toast text={toast} />
    </div>
  );
};

export default HospitalDetail;
