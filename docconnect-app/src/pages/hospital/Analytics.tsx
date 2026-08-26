import { useState } from 'react';
import { Download } from 'lucide-react';
import { SectionHeader, TopBar } from '../../components/doctor/Primitives';
import { BarList, KpiGrid, TrendChart } from '../../components/hospital/HospitalBits';
import { ANALYTICS, HOSPITAL_JOBS } from '../../data/hospitalData';

const RANGES = ['This month', 'Last 3 months', 'This year'] as const;

const Analytics = () => {
  const [range, setRange] = useState<(typeof RANGES)[number]>(RANGES[0]);

  const totalApps = HOSPITAL_JOBS.reduce((n, j) => n + j.applications, 0);
  const totalHires = HOSPITAL_JOBS.reduce((n, j) => n + j.hired, 0);
  const conversion = Math.round((totalHires / totalApps) * 1000) / 10;

  return (
    <div className="screen">
      <TopBar
        title="Analytics"
        subtitle={range}
        right={
          <button type="button" className="icon-btn" aria-label="Export report">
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
        <KpiGrid items={ANALYTICS.kpis} />

        <SectionHeader title="Applications over time" />
        <div className="card" style={{ padding: 14 }}>
          <TrendChart series={ANALYTICS.series} labels={ANALYTICS.labels} />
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
          <div className="review-row"><dt>Shortlisted</dt><dd>{HOSPITAL_JOBS.reduce((n, j) => n + j.shortlisted, 0)}</dd></div>
          <div className="review-row"><dt>Interviewed</dt><dd>{HOSPITAL_JOBS.reduce((n, j) => n + j.interview, 0)}</dd></div>
          <div className="review-row"><dt>Hired</dt><dd>{totalHires}</dd></div>
          <div className="review-row"><dt>Application to hire</dt><dd>{conversion}%</dd></div>
        </div>

        <SectionHeader title="Job performance" />
        <div className="card" style={{ padding: '2px 14px' }}>
          {HOSPITAL_JOBS.map((j) => (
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
