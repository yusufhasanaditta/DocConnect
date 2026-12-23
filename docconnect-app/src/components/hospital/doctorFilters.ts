import type { Doctor } from '../../data/doctorData';

export const SPECIALTIES = ['Cardio', 'Medicine', 'Paediatric', 'Orthopedic', 'Neuro', 'Anaesth', 'Dermat', 'Gynaec'] as const;
export const SPECIALTY_LABEL: Record<string, string> = {
  Cardio: 'Cardiology', Medicine: 'Medicine', Paediatric: 'Paediatrics', Orthopedic: 'Orthopaedics',
  Neuro: 'Neurology', Anaesth: 'Anaesthesia', Dermat: 'Dermatology', Gynaec: 'Gynaecology',
};
export const EXPERIENCE: Record<string, [number, number]> = {
  '0-2 years': [0, 2], '3-5 years': [3, 5], '6-10 years': [6, 10], 'Over 10 years': [11, 99],
};
export const CITIES = ['Dhaka', 'Chattogram', 'Sylhet', 'Rajshahi'];
export const AVAILABILITY = { any: 'Any status', open: 'Open to opportunities', locum: 'Open to locum' };

export const NO_FILTERS = { specialty: '', experience: '', city: '', availability: 'any', sort: 'relevant' };
export type DoctorFilterValues = typeof NO_FILTERS;

/** British and American spellings both appear in the data. */
const normalise = (s: string) => s.toLowerCase().replace(/ae/g, 'e').replace(/oe/g, 'e');

export const applyDoctorFilters = (doctors: Doctor[], f: DoctorFilterValues) => {
  const [min, max] = EXPERIENCE[f.experience] ?? [0, Infinity];
  const kept = doctors.filter((d) =>
    normalise(d.specialty).includes(normalise(f.specialty))
    && d.years >= min && d.years <= max
    && d.location.startsWith(f.city)
    // Employed and unshared doctors never count as open.
    && (f.availability === 'any' || d.availability === f.availability
      || (f.availability === 'open' && d.availability === 'locum')));
  return f.sort === 'experience' ? [...kept].sort((a, b) => b.years - a.years) : kept;
};

export const describeFilters = (f: DoctorFilterValues) =>
  [
    SPECIALTY_LABEL[f.specialty], f.experience, f.city,
    f.availability === 'any' ? '' : AVAILABILITY[f.availability as keyof typeof AVAILABILITY],
  ].filter(Boolean);
