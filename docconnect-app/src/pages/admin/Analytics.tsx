import { useState } from 'react';
import { AreaChart, BarsH, BarsV, Funnel, HeatGrid } from '../../components/admin/Charts';
import { PageHead, Panel, Segmented, StatCard } from '../../components/admin/ui';
import {
  ENGAGEMENT, FUNNEL, GEO_BREAKDOWN, MONTHS, RETENTION, SIGNUP_SERIES, SPECIALTY_DEMAND,
} from '../../data/adminData';

const RANGES = ['30 days', '90 days', '12 months'] as const;

const Analytics = () => {
  const [range, setRange] = useState<(typeof RANGES)[number]>('12 months');

  return (
    <div className="ad-page">
      <PageHead
        title="Analytics"
        subtitle="Funnels, retention, geography and demand across the network."
        actions={<Segmented options={RANGES} value={range} onChange={setRange} />}
      />

      <div className="ad-grid ad-grid--stats">
        <StatCard label="DAU" value={ENGAGEMENT.dau.toLocaleString()} delta="+3.1%" up tint="blue" />
        <StatCard label="WAU" value={ENGAGEMENT.wau.toLocaleString()} delta="+5.4%" up tint="violet" />
        <StatCard label="MAU" value={ENGAGEMENT.mau.toLocaleString()} delta="+7.9%" up tint="green" />
        <StatCard label="Stickiness (DAU/MAU)" value={`${ENGAGEMENT.stickiness}%`} sub="target 20%" tint="amber" />
      </div>

      <Panel title={`Active users — ${range}`}>
        <AreaChart data={SIGNUP_SERIES} labels={MONTHS.filter((_, i) => i % 2 === 0)} tone="blue" height={190} />
      </Panel>

      <div className="ad-cols ad-cols--1-1">
        <Panel title="Signup → activation funnel">
          <Funnel steps={FUNNEL} />
        </Panel>
        <Panel title="Weekly retention by cohort">
          <HeatGrid rows={RETENTION} />
        </Panel>
      </div>

      <div className="ad-cols ad-cols--1-1">
        <Panel title="Specialty demand — openings vs applicants">
          <BarsH items={SPECIALTY_DEMAND.map((s) => ({ name: s.name, value: s.applicants }))} tone="violet" />
        </Panel>
        <Panel title="Openings by specialty">
          <BarsV data={SPECIALTY_DEMAND.map((s) => s.openings)} labels={SPECIALTY_DEMAND.map((s) => s.name.slice(0, 4))} tone="orange" />
        </Panel>
      </div>

      <Panel title="Geographic breakdown">
        <div className="ad-scroll-x">
          <table className="dt-table">
            <thead>
              <tr><th>Division</th><th className="dt-r">Doctors</th><th className="dt-r">Hospitals</th><th className="dt-r">Fill rate</th><th>Coverage</th></tr>
            </thead>
            <tbody>
              {GEO_BREAKDOWN.map((g) => (
                <tr key={g.name}>
                  <td className="dt-grow">{g.name}</td>
                  <td className="dt-r">{g.doctors.toLocaleString()}</td>
                  <td className="dt-r">{g.hospitals}</td>
                  <td className="dt-r">{g.fillRate}%</td>
                  <td><span className="ad-bar-cell"><span style={{ width: `${g.fillRate}%` }} /></span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
};

export default Analytics;
