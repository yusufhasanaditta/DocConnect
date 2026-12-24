import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { careDoctor } from '../../data/careData';
import { useLang } from '../../hooks/usePrefs';
import { dhakaDate } from '../../lib/careSlots';
import type { JobApply } from '../../lib/clinicTypes';
import { DoctorPhoto } from '../care/CareBits';
import { Avatar } from '../doctor/Primitives';
import { StageTag } from './JobBits';

export const ApplicantFace = ({ apply, size = 46 }: { apply: JobApply; size?: number }) => {
  const d = careDoctor(apply.doctorId);
  return d ? <DoctorPhoto doctor={d} size={size} /> : <Avatar name={apply.name} size={size} />;
};

/** One applicant, opened by the whole row, with room for buttons below. */
const ApplicantCard = ({ apply, stage = false, children }: { apply: JobApply; stage?: boolean; children?: ReactNode }) => {
  const navigate = useNavigate();
  const { t, p, n, day } = useLang();
  const d = careDoctor(apply.doctorId);
  return (
    <article className="applicant-row">
      <button type="button" className="applicant-main" onClick={() => navigate(`/hospital/applicants/${apply.id}`)}>
        <ApplicantFace apply={apply} />
        <span className="applicant-body">
          <span className="applicant-name">{d ? p(d.name) : apply.name}</span>
          <span className="applicant-meta">{d ? `${p(d.title)}, ` : ''}{t(`${apply.years} years`, `${n(apply.years)} বছর`)}</span>
          <span className="applicant-date">{t('Applied', 'আবেদন')} {day(dhakaDate(apply.at))}</span>
        </span>
        {stage ? <StageTag stage={apply.stage} /> : null}
      </button>
      {children ? <footer className="applicant-actions">{children}</footer> : null}
    </article>
  );
};

export default ApplicantCard;
