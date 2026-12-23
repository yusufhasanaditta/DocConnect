import { useAppState } from '../context/AppStateContext';
import { useMe } from '../context/selectors';
import { findDoctor } from '../data/directoryData';
import { EDUCATION, EXPERIENCE, LANGUAGES, type Doctor } from '../data/doctorData';
import { MY_AVERAGE_WAIT_MINUTES, MY_CHAMBERS, MY_FEE, MY_LOCUM_PREFERENCES } from '../data/practiceData';
import type { ProfileSource } from '../services/ecosystemAdapter';

const names = (list: { name: string }[]) => list.map((l) => l.name);

const colleague = (d: Doctor): ProfileSource => ({
  doctorId: d.id,
  bmdcNumber: d.bmdc,
  isVerified: true,
  displayName: d.name,
  photoUrl: d.avatar,
  specialties: [d.specialty],
  languages: names(LANGUAGES),
  bio: `${d.specialty} with ${d.years} years of clinical practice in ${d.location}.`,
  practice: { status: 'ACCEPTING_BOOKINGS', chambers: [], fee: null, averageWaitMinutes: null },
  career: {
    isShared: true, availability: d.availability, experience: EXPERIENCE, education: EDUCATION,
    locum: { cities: [d.location], minimumNoticeHours: 24 },
  },
});

/** Everything the adapter needs about one doctor, by id or BMDC number: the
 *  signed-in doctor with their live edits, anyone else from the directory. */
export const useProfileSource = (idOrBmdc?: string): ProfileSource | undefined => {
  const { state } = useAppState();
  const me = useMe();
  if (idOrBmdc !== me.id && idOrBmdc !== me.bmdc) {
    const doctor = findDoctor(idOrBmdc);
    return doctor && colleague(doctor);
  }
  return {
    doctorId: me.id,
    bmdcNumber: me.bmdc,
    isVerified: true,
    displayName: me.name,
    photoUrl: me.avatar,
    specialties: me.specializations,
    languages: names(me.languages),
    bio: me.about,
    practice: { status: state.practice, chambers: MY_CHAMBERS, fee: MY_FEE, averageWaitMinutes: MY_AVERAGE_WAIT_MINUTES },
    career: {
      isShared: state.visibleToHospitals, availability: state.career,
      experience: me.experience, education: me.education, locum: MY_LOCUM_PREFERENCES,
    },
  };
};
