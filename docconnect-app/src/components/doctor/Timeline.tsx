import type { ReactNode } from 'react';
import { GraduationCap } from 'lucide-react';
import { Avatar } from './Primitives';
import type { ExperienceItem } from '../../data/doctorData';
import { formatPeriod } from '../../lib/schedule';

export const ExperienceRow = ({ item, action }: { item: ExperienceItem; action?: ReactNode }) => (
  <div className="timeline-item">
    <Avatar name={item.org} size={40} hospital />
    <div className="timeline-main">
      <div className="timeline-head">
        <p className="timeline-role">{item.role}</p>
        {item.end ? null : <span className="tag tone-success">Current</span>}
      </div>
      <p className="timeline-org">{item.org}</p>
      <p className="timeline-period">{formatPeriod(item.start, item.end)}</p>
      <p className="timeline-note">{item.note}</p>
    </div>
    {action}
  </div>
);

export const EducationRow = ({ item, action }: { item: { degree: string; org: string; period: string }; action?: ReactNode }) => (
  <div className="timeline-item">
    <span className="cert-thumb cert-thumb--round">
      <GraduationCap size={19} aria-hidden="true" />
    </span>
    <div className="timeline-main">
      <p className="timeline-role">{item.degree}</p>
      <p className="timeline-org">{item.org}</p>
      <p className="timeline-period">{item.period}</p>
    </div>
    {action}
  </div>
);
