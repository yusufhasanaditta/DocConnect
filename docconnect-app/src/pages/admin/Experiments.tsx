import { useState } from 'react';
import { FlaskConical } from 'lucide-react';
import { PageHead, Panel, Pill, StatCard, Toast } from '../../components/admin/ui';
import { toneFor } from '../../components/admin/tone';
import { EXPERIMENTS, FEATURE_FLAGS } from '../../data/adminData';

const Experiments = () => {
  const [flags, setFlags] = useState(FEATURE_FLAGS);
  const [toast, setToast] = useState('');
  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(''), 1800); };

  return (
    <div className="ad-page">
      <PageHead title="Experiments & Flags" subtitle="Feature rollouts and A/B tests across the platform." />

      <div className="ad-grid ad-grid--stats">
        <StatCard label="Flags on" value={`${flags.filter((f) => f.on).length}/${flags.length}`} tint="blue" />
        <StatCard label="Running tests" value={String(EXPERIMENTS.filter((e) => e.status === 'Running').length)} tint="violet" />
        <StatCard label="Significant wins" value={String(EXPERIMENTS.filter((e) => e.confidence >= 95 && e.lift > 0).length)} tint="green" />
        <StatCard label="Partial rollouts" value={String(flags.filter((f) => f.rollout < 100).length)} tint="amber" />
      </div>

      <Panel title="Feature flags">
        <div className="ad-card-list">
          {flags.map((f) => (
            <div key={f.id} className="ad-flag">
              <div className="ad-flag-body">
                <b>{f.name}</b>
                <span>{f.note}</span>
                <span className="ad-flag-rollout">
                  <span className="ad-flag-track"><span style={{ width: `${f.rollout}%` }} /></span>
                  {f.rollout}% rollout
                </span>
              </div>
              <button
                type="button"
                className={`ad-switch${f.on ? ' is-on' : ''}`}
                onClick={() => { setFlags((l) => l.map((x) => (x.id === f.id ? { ...x, on: !x.on } : x))); flash(`${f.name} ${f.on ? 'disabled' : 'enabled'}`); }}
                aria-pressed={f.on}
                aria-label={f.name}
              />
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="A/B tests">
        <div className="ad-card-list">
          {EXPERIMENTS.map((e) => {
            const [ctrl, variant] = e.variants;
            return (
              <article key={e.id} className="ad-exp">
                <div className="ad-exp-top">
                  <span className="ad-ic ad-ic--violet"><FlaskConical size={14} /></span>
                  <div className="ad-exp-id"><b>{e.name}</b><em>{e.hypothesis}</em></div>
                  <Pill tone={toneFor(e.status)}>{e.status}</Pill>
                </div>
                <div className="ad-exp-grid">
                  <div><span>Metric</span><b>{e.metric}</b></div>
                  <div><span>{ctrl.name}</span><b>{ctrl.conv}%</b></div>
                  <div><span>{variant.name}</span><b>{variant.conv}%</b></div>
                  <div><span>Lift</span><b className={e.lift > 0 ? 'ad-pos' : 'ad-neg'}>{e.lift > 0 ? '+' : ''}{e.lift}%</b></div>
                  <div><span>Confidence</span><b>{e.confidence}%</b></div>
                </div>
                {e.status === 'Running' && (
                  <div className="ad-announce-actions">
                    <button type="button" className="ad-btn ad-btn--ghost" onClick={() => flash('Experiment stopped')}>Stop</button>
                    <button type="button" className="ad-btn ad-btn--primary" disabled={e.confidence < 95} onClick={() => flash(`Shipped ${variant.name}`)}>Ship winner</button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </Panel>

      <Toast text={toast} />
    </div>
  );
};

export default Experiments;
