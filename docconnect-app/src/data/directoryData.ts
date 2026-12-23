import { AVATARS, DOCTORS, type Doctor } from './doctorData';
import { IMG } from './spotlightData';

/** Cross-hospital doctor directory, grouped by department. Powers the
 *  department-wise doctor list on both the hospital and the doctor side. */

export interface DirectoryHospital {
  id: string;
  name: string;
  logo: string;
  location: string;
  own?: boolean;
  departments: { name: string; doctors: Doctor[] }[];
}

let serial = 300100;

const d = (
  id: string,
  name: string,
  avatar: string,
  specialty: string,
  years: number,
  location: string,
  availability: Doctor['availability'],
): Doctor => {
  // Someone with a full profile keeps one availability and registration everywhere.
  const known = DOCTORS.find((x) => x.id === id);
  serial += 37;
  return {
    id, name, avatar, specialty, years, location,
    availability: known?.availability ?? availability,
    bmdc: known?.bmdc ?? `A-${serial}`,
  };
};

export const DIRECTORY: DirectoryHospital[] = [
  {
    id: 'greenlife',
    name: 'Nodi General Hospital',
    logo: IMG.hospitalExterior,
    location: 'Dhanmondi, Dhaka',
    own: true,
    departments: [
      {
        name: 'Cardiology',
        doctors: [
          d('tania', 'Dr. Tania Rahman', AVATARS.tania, 'Consultant Cardiologist', 8, 'Dhaka', 'employed'),
          d('tahmid', 'Dr. Tahmid Islam', AVATARS.tahmid, 'Interventional Cardiologist', 12, 'Dhaka', 'open'),
          d('mashrur', 'Dr. Mashrur Rahman', AVATARS.mashrur, 'Cardiology Registrar', 5, 'Dhaka', 'employed'),
        ],
      },
      {
        name: 'Emergency',
        doctors: [
          d('rezaul', 'Dr. Rezaul Karim', AVATARS.rezaul, 'Emergency Medicine', 7, 'Dhaka', 'employed'),
          d('sadia', 'Dr. Sadia Anwar', AVATARS.sadia, 'Medical Officer', 8, 'Dhaka', 'locum'),
        ],
      },
      {
        name: 'Paediatrics',
        doctors: [
          d('nusrat', 'Dr. Nusrat Jahan', AVATARS.nusrat, 'Paediatrician', 6, 'Dhaka', 'employed'),
        ],
      },
      {
        name: 'Orthopaedics',
        doctors: [
          d('adnan', 'Dr. Adnan Ahmed', AVATARS.adnan, 'Orthopedic Surgeon', 15, 'Dhaka', 'employed'),
        ],
      },
    ],
  },
  {
    id: 'popular',
    name: 'Shimul Medical College Hospital',
    logo: IMG.hospitalLobby,
    location: 'Dhanmondi, Dhaka',
    departments: [
      {
        name: 'Cardiology',
        doctors: [
          d('pop-c1', 'Dr. Kamrul Hasan', AVATARS.mashrur, 'Consultant Cardiologist', 14, 'Dhaka', 'employed'),
          d('pop-c2', 'Dr. Farzana Kabir', AVATARS.nusrat, 'Cardiologist', 9, 'Dhaka', 'open'),
        ],
      },
      {
        name: 'Neurology',
        doctors: [
          d('pop-n1', 'Dr. Imtiaz Chowdhury', AVATARS.tahmid, 'Neurologist', 11, 'Dhaka', 'employed'),
          d('pop-n2', 'Dr. Shirin Akter', AVATARS.tania, 'Neurophysiologist', 7, 'Dhaka', 'locum'),
        ],
      },
      {
        name: 'Medicine',
        doctors: [
          d('pop-m1', 'Dr. Habibur Rahman', AVATARS.adnan, 'Internal Medicine', 18, 'Dhaka', 'employed'),
          d('pop-m2', 'Dr. Nadia Islam', AVATARS.sadia, 'Endocrinologist', 6, 'Dhaka', 'open'),
        ],
      },
    ],
  },
  {
    id: 'citycare',
    name: 'Jonaki City Hospital',
    logo: IMG.clinician,
    location: 'Agrabad, Chattogram',
    departments: [
      {
        name: 'Anaesthesia',
        doctors: [
          d('cc-a1', 'Dr. Sabbir Ahmed', AVATARS.rezaul, 'Consultant Anaesthesiologist', 13, 'Chattogram', 'employed'),
          d('cc-a2', 'Dr. Tanvir Hossain', AVATARS.mashrur, 'Anaesthesiologist', 5, 'Chattogram', 'locum'),
        ],
      },
      {
        name: 'Orthopaedics',
        doctors: [
          d('cc-o1', 'Dr. Rafiqul Islam', AVATARS.adnan, 'Orthopedic Surgeon', 16, 'Chattogram', 'employed'),
        ],
      },
      {
        name: 'Gynaecology',
        doctors: [
          d('cc-g1', 'Dr. Rehana Parvin', AVATARS.tania, 'Gynaecologist', 12, 'Chattogram', 'open'),
          d('cc-g2', 'Dr. Sumaiya Haque', AVATARS.nusrat, 'Obstetrician', 8, 'Chattogram', 'employed'),
        ],
      },
    ],
  },
];

export const ALL_DEPARTMENTS = Array.from(
  new Set(DIRECTORY.flatMap((h) => h.departments.map((dep) => dep.name))),
).sort();

/** Each doctor once; a full profile wins over a directory row. */
export const EVERY_DOCTOR = [...DOCTORS, ...DIRECTORY.flatMap((h) => h.departments.flatMap((dep) => dep.doctors))].filter((d, i, all) => all.findIndex((x) => x.id === d.id) === i);

/** Directory rows link to profiles, so a lookup has to cover both sources.
 *  Verification links carry the BMDC number instead of the id. */
export const findDoctor = (idOrBmdc?: string): Doctor | undefined =>
  EVERY_DOCTOR.find((d) => d.id === idOrBmdc || d.bmdc === idOrBmdc);
