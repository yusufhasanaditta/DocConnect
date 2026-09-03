import { useState } from 'react';
import { Ban, Check, ShieldAlert, ShieldCheck } from 'lucide-react';
import { BarsV } from '../../components/admin/Charts';
import { Avatar } from '../../components/doctor/Primitives';
import { PageHead, Panel, Pill, Segmented, StatCard, Toast } from '../../components/admin/ui';
import { MONTHS, RISK_ALERTS, RISK_TREND, type RiskAlert } from '../../data/adminData';

const SCOPES = ['Active', 'Cleared', 'Actioned', 'All'] as const;
const scoreTone = (n: number) => (n >= 80 ? 'red' : n >= 60 ? 'amber' : 'slate');

const Risk = () => {
  const [scope, setScope] = useState<(typeof SCOPES)[number]>('Active');
  const [alerts, setAlerts] = useState<RiskAlert[]>(RISK_ALERTS);
  const [toast, setToast] = useState('');

  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(''), 1800); };
  const set = (id: string, status: RiskAlert['status'], m: string) => {
    setAlerts((l) => l.map((a) => (a.id === id ? { ...a, status } : a)));
    flash(m);
  };
  const shown = scope === 'All' ? alerts : alerts.filter((a) => a.status === scope);

  return (
    <div className="ad-page">
      <PageHead title="Risk & Fraud" subtitle="Signals that a doctor, hospital, job or payment may not be legitimate." />

      <div className="ad-grid ad-grid--stats">
        <StatCard label="Active alerts" value={String(alerts.filter((a) => a.status === 'Active').length)} tint="red" />
        <StatCard label="High score (≥80)" value={String(alerts.filter((a) => a.score >= 80 && a.status === 'Active').length)} tint="red" />
        <StatCard label="Actioned (30d)" value={String(alerts.filter((a) => a.status === 'Actioned').length)} tint="violet" />
        <StatCard label="False positives" value={String(alerts.filter((a) => a.status === 'Cleared').length)} tint="green" />
      </div>

      <div className="ad-cols ad-cols--2-1">
        <Panel>
          <div className="ad-toolbar"><Segmented options={SCOPES} value={scope} onChange={setScope} /></div>
          <div className="ad-card-list">
            {shown.map((a) => (
              <article key={a.id} className="ad-risk">
                <div className="ad-risk-top">
                  <Avatar src={a.avatar} name={a.subject} size={40} />
                  <div className="ad-risk-id">
                    <b>{a.subject}</b>
                    <em>{a.kind} · opened {a.opened}</em>
                  </div>
                  <span className={`ad-risk-score ad-pill--${scoreTone(a.score)}`}>{a.score}</span>
                </div>
                <ul className="ad-risk-signals">
                  {a.signals.map((s) => <li key={s}><ShieldAlert size={12} aria-hidden="true" /> {s}</li>)}
                </ul>
                <div className="ad-announce-actions">
                  {a.status === 'Active' ? (
                    <>
                      <button type="button" className="ad-btn ad-btn--ghost" onClick={() => set(a.id, 'Cleared', 'Marked false positive')}><Check size={14} /> Clear</button>
                      <button type="button" className="ad-btn ad-btn--danger" onClick={() => set(a.id, 'Actioned', 'Account restricted')}><Ban size={14} /> Restrict & review</button>
                    </>
                  ) : (
                    <><Pill tone={a.status === 'Cleared' ? 'green' : 'violet'}>{a.status}</Pill>
                    <button type="button" className="ad-btn ad-btn--ghost" onClick={() => set(a.id, 'Active', 'Reopened')}>Reopen</button></>
                  )}
                </div>
              </article>
            ))}
          </div>
        </Panel>
        <Panel title="Alerts opened per month">
          <BarsV data={RISK_TREND} labels={MONTHS.filter((_, i) => i % 2 === 0)} tone="red" />
          <ul className="ad-legend-list">
            <li><ShieldCheck size={13} /> Rules engine runs on every signup, post and payment</li>
            <li><ShieldAlert size={13} /> Score ≥ 80 auto-restricts pending review</li>
          </ul>
        </Panel>
      </div>

      <Toast text={toast} />
    </div>
  );
};

export default Risk;
