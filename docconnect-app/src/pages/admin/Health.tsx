import { AreaChart } from '../../components/admin/Charts';
import { PageHead, Panel, Pill, StatCard, Timeline } from '../../components/admin/ui';
import { toneFor } from '../../components/admin/tone';
import { ERROR_SERIES, INCIDENTS, JOBS_QUEUE, LATENCY_SERIES, SERVICES } from '../../data/adminData';

const Health = () => {
  const allUp = SERVICES.every((s) => s.status === 'Operational');
  return (
    <div className="ad-page">
      <PageHead
        title="System Health"
        subtitle={allUp ? 'All systems operational' : 'Some systems degraded'}
        actions={<Pill tone={allUp ? 'green' : 'amber'}>{allUp ? 'Operational' : 'Degraded'}</Pill>}
      />

      <div className="ad-grid ad-grid--stats">
        <StatCard label="Uptime (30d)" value="99.97%" tint="green" />
        <StatCard label="p50 latency" value={`${LATENCY_SERIES.at(-1)}ms`} tint="blue" />
        <StatCard label="Error rate" value={`${ERROR_SERIES.at(-1)}%`} tint="amber" />
        <StatCard label="Open incidents" value={String(INCIDENTS.filter((i) => i.status !== 'Resolved').length)} tint="red" />
      </div>

      <Panel title="Services">
        <div className="ad-scroll-x">
          <table className="dt-table">
            <thead><tr><th>Service</th><th>Status</th><th className="dt-r">Uptime</th><th className="dt-r">Latency</th></tr></thead>
            <tbody>
              {SERVICES.map((s) => (
                <tr key={s.name}>
                  <td className="dt-grow">{s.name}</td>
                  <td><Pill tone={toneFor(s.status)}>{s.status}</Pill></td>
                  <td className="dt-r">{s.uptime}%</td>
                  <td className="dt-r">{s.latencyMs}ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="ad-cols ad-cols--1-1">
        <Panel title="API latency (24h)"><AreaChart data={LATENCY_SERIES} tone="blue" height={150} format={(n) => `${Math.round(n)}ms`} /></Panel>
        <Panel title="Error rate % (24h)"><AreaChart data={ERROR_SERIES} tone="red" height={150} format={(n) => `${n}%`} /></Panel>
      </div>

      <div className="ad-cols ad-cols--1-1">
        <Panel title="Background job queues">
          <div className="ad-scroll-x">
            <table className="dt-table">
              <thead><tr><th>Queue</th><th className="dt-r">Pending</th><th className="dt-r">Rate</th><th>State</th></tr></thead>
              <tbody>
                {JOBS_QUEUE.map((q) => (
                  <tr key={q.name}>
                    <td className="dt-grow">{q.name}</td>
                    <td className="dt-r">{q.pending.toLocaleString()}</td>
                    <td className="dt-r">{q.rate}</td>
                    <td><Pill tone={toneFor(q.state)}>{q.state}</Pill></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="Incident history">
          <Timeline items={INCIDENTS.map((i) => ({
            icon: <span>{i.severity === 'Major' ? '●' : '○'}</span>,
            tone: i.status === 'Resolved' ? 'slate' : 'amber',
            text: <><b>{i.title}</b> — {i.note}</>,
            time: `${i.started} · ${i.status}`,
          }))} />
        </Panel>
      </div>
    </div>
  );
};

export default Health;
