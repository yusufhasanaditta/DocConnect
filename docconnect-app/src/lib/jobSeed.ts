import { careDoctor, careHospital } from '../data/careData.ts';
import { dhakaDate, plusDays } from './careSlots.ts';
import type { JobApply, JobPost, JobStage } from './clinicTypes.ts';

const DAY = 86_400_000;

type Row = [n: string, org: string, title: string, department: string, type: JobPost['type'], state: JobPost['state'], ago: number, left: number, experience: string, qualification: string, vacancies: number, salary: string, overview: string, requirements: string[], responsibilities: string[]];
const ROWS: Row[] = [
  ['h1', 'greenlife', 'Consultant Cardiologist', 'Cardiology', 'Full-time', 'Active', 2, 12, '5+ years', 'FCPS / MD / D-Card', 2, 'Negotiable', 'We are expanding our cardiology department and need an experienced consultant for the new cath lab.', ['MBBS with MD or FCPS in Cardiology', 'At least 5 years after fellowship', 'Valid BMDC registration'], ['Lead cath lab procedures', 'Manage CCU admissions', 'Take part in the on-call rota']],
  ['h2', 'greenlife', 'Medical Officer', 'Emergency', 'Full-time', 'Active', 4, 5, '1+ years', 'MBBS', 4, '৳ 75,000 / month', 'The emergency department needs medical officers for rotating shifts, day and night.', ['MBBS with valid BMDC registration', 'ACLS certificate preferred', 'Willing to work rotating shifts'], ['Assess and stabilise emergencies', 'Work with on-call consultants', 'Keep accurate case records']],
  ['h3', 'greenlife', 'Registrar, Medicine', 'Medicine', 'Full-time', 'Draft', 7, 0, '3+ years', 'MBBS / FCPS Part-1', 1, 'Negotiable', 'Registrar post for inpatient care, emergency admissions and supervision of junior doctors.', ['MBBS with FCPS Part-1', 'Three years after graduation'], ['Supervise ward rounds', 'Manage emergency admissions', 'Mentor interns']],
  ['h4', 'greenlife', 'Specialist, Paediatrics', 'Paediatrics', 'Part-time', 'Closed', 50, 0, '4+ years', 'FCPS (Paediatrics)', 1, 'Negotiable', 'Paediatric specialist for outpatient clinics three days a week.', ['FCPS or equal in Paediatrics', 'Newborn experience preferred'], ['Run paediatric clinics', 'Support the newborn unit']],
  ['h5', 'greenlife', 'Anaesthesiologist (Locum)', 'Anaesthesia', 'Locum', 'Active', 1, 3, '2+ years', 'MBBS / DA', 2, '৳ 4,500 / shift', 'Locum anaesthesia cover for planned theatre lists.', ['DA or MD in Anaesthesiology', 'Valid BMDC registration'], ['Give anaesthesia for planned lists', 'Check patients before surgery']],
  ['j2', 'popular', 'Registrar, Medicine', 'Medicine', 'Full-time', 'Active', 1, 20, '3+ years', 'MBBS / FCPS Part-1', 1, 'Negotiable', 'Join the medicine department as a registrar for inpatient care and emergency admissions.', ['MBBS with FCPS Part-1', 'At least 3 years after graduation', 'Valid BMDC registration'], ['Supervise ward rounds', 'Manage emergency admissions', 'Mentor interns and house officers']],
  ['j3', 'surma', 'Medical Officer (Locum)', 'Emergency', 'Locum', 'Active', 3, 9, '1+ years', 'MBBS', 3, '৳ 3,500 / shift', 'Short-term cover for evening and night shifts in the emergency department.', ['MBBS with valid BMDC registration', 'ACLS certificate preferred'], ['Assess and stabilise emergencies', 'Keep accurate case records']],
];
/** Sample posts by the sample hospitals. */
export const seedJobs = (now: number): JobPost[] => ROWS.map(([n, orgId, title, department, type, state, ago, left, experience, qualification, vacancies, salary, overview, requirements, responsibilities]) => ({
  id: `seed-${n}`, orgId, place: careHospital(orgId)!.name[0], title, department, type, location: 'Dhaka', state, deadline: left ? plusDays(dhakaDate(now), left) : '',
  experience, qualification, vacancies, salary, overview, requirements, responsibilities, at: now - ago * DAY,
}));

const ASKED: [doctorId: string, job: string, years: number, path: JobStage[], note: string][] = [
  ['tania', 'h1', 8, ['Applied', 'Shortlisted'], 'I do primary PCI and structural heart work and can join within a month.'],
  ['kamal', 'h1', 12, ['Applied', 'Shortlisted', 'Interview'], 'I lead an interventional unit and would like to move to Dhaka.'],
  ['adnan', 'h1', 15, ['Applied'], ''],
  ['sadia', 'h2', 8, ['Applied'], 'I can take night shifts from next week.'],
  ['habib', 'h5', 7, ['Applied', 'Shortlisted'], 'Theatre and ICU anaesthesia, planned and emergency lists.'],
  ['mashrur', 'h2', 5, ['Applied', 'Rejected'], ''],
  ['nusrat', 'h4', 6, ['Applied', 'Shortlisted', 'Interview', 'Offered', 'Hired'], ''],
  ['farhana', 'j2', 11, ['Applied', 'Shortlisted', 'Interview'], 'I would like to teach alongside ward work.'],
  ['farhana', 'j3', 11, ['Applied'], 'Free on Friday nights.'],
];
export const seedApplies = (now: number): JobApply[] => {
  const jobs = seedJobs(now);
  return ASKED.flatMap(([doctorId, n, years, path, note], i) => {
    const job = jobs.find((j) => j.id === `seed-${n}`)!;
    const name = careDoctor(doctorId)?.name[0];
    if (!name) return [];
    const at = job.at + (i + 2) * 3_600_000;
    const step = (now - at) / (path.length + 1);
    return [{
      id: `seed-ap${i + 1}`, jobId: job.id, jobTitle: job.title, orgId: job.orgId, place: job.place, doctorId, name, note, files: [], phone: `0170000010${i}`, years, notice: '30 days', stage: path.at(-1)!,
      log: path.map((stage, k) => ({ stage, note: '', by: k ? `${job.place}, sample` : name, at: Math.round(at + k * step) })),
      ...(path.includes('Interview') ? { interview: { date: plusDays(dhakaDate(now), path.at(-1) === 'Interview' ? 3 : -9), time: '11:00', place: 'Board room, level 4', note: 'Please bring your certificates.', online: false, minutes: 45, panel: ['Dr. Sadia Anwar'], met: path.at(-1) !== 'Interview' } } : {}),
      says: [], at,
    }];
  });
};
