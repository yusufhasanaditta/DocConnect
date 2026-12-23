import {
  ArrowRight, BadgeCheck, Building2, Flag, Megaphone, ShieldAlert, UserPlus, Wallet,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AreaChart, BarsH, Donut, Funnel } from '../../components/admin/Charts';
import { PageHead, Panel, Pill, StatCard, Timeline } from '../../components/admin/ui';
import { toneFor } from '../../components/admin/tone';
import {
  ADMIN_ACTIVITY, ADMIN_REPORTS, ADMIN_VERIFICATIONS, FUNNEL, GEO_BREAKDOWN, OPS_KPIS,
  PLATFORM_KPIS, REVENUE, SIGNUP_LABELS, SIGNUP_SERIES, taka,
} from '../../data/adminData';

const KIND_TONE: Record<string, string> = {
  moderation: 'red', verification: 'green', account: 'blue', billing: 'violet', system: 'slate', security: 'amber',
};

const Overview = () => {
  const navigate = useNavigate();
  const openReports = ADMIN_REPORTS.filter((r) => r.status === 'Open');
  const pending = ADMIN_VERIFICATIONS.filter((v) => v.status === 'Pending');

  return (
    <div className="ad-page">
      <PageHead
        title="Platform Dashboard"
        subtitle="Everything happening across DocConnect, right now."
        actions={
          <>
            <button type="button" className="ad-btn ad-btn--ghost" onClick={() => navigate('/admin/analytics')}>
              Open analytics
            </button>
            <button type="button" className="ad-btn ad-btn--primary" onClick={() => navigate('/admin/announcements/new')}>
              <Megaphone size={15} aria-hidden="true" /> New announcement
            </button>
          </>
        }
      />

      <div className="ad-grid ad-grid--stats">
        {PLATFORM_KPIS.map((k) => (
          <StatCard key={k.label} {...k} onClick={() => navigate(
            k.label === 'MRR' ? '/admin/revenue' : k.label === 'Hospitals' ? '/admin/hospitals' : k.label === 'Live Jobs' ? '/admin/jobs' : '/admin/doctors',
          )} />
        ))}
      </div>

      <div className="ad-cols ad-cols--2-1">
        <Panel title="New signups" action="Analytics" onAction={() => navigate('/admin/analytics')}>
          <AreaChart data={SIGNUP_SERIES} labels={SIGNUP_LABELS} tone="blue" height={170} />
        </Panel>
        <Panel title="Recurring revenue" action="Revenue" onAction={() => navigate('/admin/revenue')}>
          <AreaChart data={REVENUE.mrrSeries} labels={SIGNUP_LABELS} tone="green" height={170} format={(n) => taka(n)} />
          <p className="ad-inline-metric">{taka(REVENUE.mrr)} MRR · NRR {REVENUE.netRevenueRetention}%</p>
        </Panel>
      </div>

      <Panel title="Needs attention">
        <div className="ad-grid ad-grid--stats">
          {OPS_KPIS.map((k) => (
            <StatCard key={k.label} {...k} onClick={() => navigate(
              k.label.includes('report') ? '/admin/moderation'
                : k.label.includes('verification') ? '/admin/verifications'
                : k.label.includes('content') ? '/admin/content'
                : k.label.includes('Support') ? '/admin/support'
                : k.label.includes('Risk') ? '/admin/risk' : '/admin/health',
            )} />
          ))}
        </div>
      </Panel>

      <div className="ad-cols ad-cols--1-1">
        <Panel title={`Open reports (${openReports.length})`} action="Moderation queue" onAction={() => navigate('/admin/moderation')}>
          <ul className="ad-mini-list">
            {openReports.slice(0, 4).map((r) => (
              <li key={r.id}>
                <button type="button" onClick={() => navigate(`/admin/moderation/${r.id}`)}>
                  <span className="ad-ic ad-ic--red"><Flag size={14} aria-hidden="true" /></span>
                  <span className="ad-mini-body">
                    <b>{r.target}</b>
                    <em>{r.category} · {r.targetType}</em>
                  </span>
                  <Pill tone={toneFor(r.severity)}>{r.severity}</Pill>
                </button>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title={`Pending verifications (${pending.length})`} action="Review" onAction={() => navigate('/admin/verifications')}>
          <ul className="ad-mini-list">
            {pending.slice(0, 4).map((v) => (
              <li key={v.id}>
                <button type="button" onClick={() => navigate(`/admin/verifications/${v.id}`)}>
                  <span className="ad-ic ad-ic--green">{v.type === 'Hospital' ? <Building2 size={14} /> : <BadgeCheck size={14} />}</span>
                  <span className="ad-mini-body">
                    <b>{v.name}</b>
                    <em>{v.type} · {v.ref}</em>
                  </span>
                  <span className="ad-mini-time">{v.submitted}</span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="ad-cols ad-cols--1-1">
        <Panel title="Signup → activation funnel" action="Analytics" onAction={() => navigate('/admin/analytics')}>
          <Funnel steps={FUNNEL} />
        </Panel>
        <Panel title="Doctors by division">
          <BarsH items={GEO_BREAKDOWN.map((g) => ({ name: g.name, value: g.doctors }))} tone="violet" />
        </Panel>
      </div>

      <div className="ad-cols ad-cols--2-1">
        <Panel title="Recent activity" action="Full log" onAction={() => navigate('/admin/activity')}>
          <Timeline
            items={ADMIN_ACTIVITY.slice(0, 7).map((a) => ({
              icon: <ShieldAlert size={13} aria-hidden="true" />,
              tone: KIND_TONE[a.kind],
              text: <><b>{a.actor}</b> {a.action} <b>{a.target}</b></>,
              time: `${a.time} · ${a.kind}`,
            }))}
          />
        </Panel>
        <Panel title="Plan mix">
          <Donut
            segments={REVENUE.planMix.map((p, i) => ({ name: p.name, value: p.value, tone: ['violet', 'blue', 'slate'][i] }))}
            centerValue={String(REVENUE.planMix.reduce((s, p) => s + p.value, 0))}
            centerLabel="accounts"
          />
          <div className="ad-quick-links">
            <button type="button" onClick={() => navigate('/admin/doctors')}><UserPlus size={14} /> Doctors</button>
            <button type="button" onClick={() => navigate('/admin/revenue')}><Wallet size={14} /> Billing</button>
            <button type="button" onClick={() => navigate('/admin/risk')}><ShieldAlert size={14} /> Risk</button>
          </div>
        </Panel>
      </div>

      <button type="button" className="ad-btn ad-btn--ghost ad-exit" onClick={() => navigate('/')}>
        Exit admin console <ArrowRight size={14} aria-hidden="true" />
      </button>
    </div>
  );
};

export default Overview;
