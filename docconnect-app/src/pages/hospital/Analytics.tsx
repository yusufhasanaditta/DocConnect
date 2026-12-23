import { useState } from 'react';
import { Download } from 'lucide-react';
import { SectionHeader, TopBar } from '../../components/doctor/Primitives';
import { BarList, KpiGrid, TrendChart } from '../../components/hospital/HospitalBits';
import { useHospitalJobs } from '../../context/selectors';
import { downloadText, toCsv } from '../../lib/download';
import { useToast } from '../../hooks/useToast';
import { ANALYTICS } from '../../data/hospitalData';

const RANGES = ['This month', 'Last 3 months', 'This year'] as const;

/** Demo figures: longer ranges scale the monthly snapshot. */
const RANGE_DATA = {
  'This month': { factor: 1, weeks: ANALYTICS.labels },
  'Last 3 months': { factor: 2.6, weeks: ['Feb', 'Mar', 'Apr'] },
  'This year': { factor: 9.4, weeks: ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov'] },
};

const Analytics = () => {
  const [range, setRange] = useState<(typeof RANGES)[number]>(RANGES[0]);

  const toast = useToast();
  const jobs = useHospitalJobs();
  const { factor, weeks } = RANGE_DATA[range];
  const kpis = ANALYTICS.kpis.map((k) => (/^\d+$/.test(k.value) ? { ...k, value: String(Math.round(Number(k.value) * factor)) } : k));
  const exportCsv = () => {
    downloadText('docconnect-analytics.csv', toCsv([
      ['Metric', 'Value', 'Change'], ...kpis.map((k) => [k.label, k.value, k.delta]),
      [], ['Job', 'Applications', 'Shortlisted', 'Interview', 'Hired'],
      ...jobs.map((j) => [j.title, j.applications, j.shortlisted, j.interview, j.hired]),
    ]), 'text/csv');
    toast('Report downloaded');
  };

  const totalApps = jobs.reduce((n, j) => n + j.applications, 0);
  const totalHires = jobs.reduce((n, j) => n + j.hired, 0);
  const conversion = totalApps ? Math.round((totalHires / totalApps) * 1000) / 10 : 0;

  return (
    <div className="screen screen--wide">
      <TopBar
        title="Analytics"
        subtitle={range}
        right={
          <button type="button" className="icon-btn" aria-label="Download report as CSV" onClick={exportCsv}>
            <Download size={19} />
          </button>
        }
      />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        <div className="range-row" role="group" aria-label="Date range">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              className={`filter-chip${range === r ? ' is-active' : ''}`}
              onClick={() => setRange(r)}
              aria-pressed={range === r}
            >
              {r}
            </button>
          ))}
        </div>

        <SectionHeader title="Headline numbers" />
        <KpiGrid items={kpis} />

        <SectionHeader title="Applications over time" />
        <div className="card" style={{ padding: 14 }}>
          <TrendChart series={ANALYTICS.series} labels={weeks} />
        </div>

        <SectionHeader title="Top specializations" />
        <div className="card" style={{ padding: 14 }}>
          <BarList items={ANALYTICS.topSpecialities} />
        </div>

        <SectionHeader title="Where applicants come from" />
        <div className="card" style={{ padding: 14 }}>
          <BarList items={ANALYTICS.sources} />
        </div>

        <SectionHeader title="Hiring funnel" />
        <div className="card" style={{ padding: '2px 14px' }}>
          <div className="review-row"><dt>Applications received</dt><dd>{totalApps}</dd></div>
          <div className="review-row"><dt>Shortlisted</dt><dd>{jobs.reduce((n, j) => n + j.shortlisted, 0)}</dd></div>
          <div className="review-row"><dt>Interviewed</dt><dd>{jobs.reduce((n, j) => n + j.interview, 0)}</dd></div>
          <div className="review-row"><dt>Hired</dt><dd>{totalHires}</dd></div>
          <div className="review-row"><dt>Application to hire</dt><dd>{conversion}%</dd></div>
        </div>

        <SectionHeader title="Job performance" />
        <div className="card" style={{ padding: '2px 14px' }}>
          {jobs.map((j) => (
            <div key={j.id} className="review-row">
              <dt>{j.title}</dt>
              <dd>{j.applications} applications</dd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
