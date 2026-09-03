import { AVATARS } from './doctorData';
import { IMG } from './spotlightData';

/** Cross-hospital doctor directory, grouped by department. Powers the
 *  department-wise doctor list on both the hospital and the doctor side. */

export interface DirectoryDoctor {
  id: string;
  name: string;
  avatar: string;
  specialty: string;
  years: number;
  location: string;
  availability: 'open' | 'locum' | 'employed';
}

export interface DirectoryHospital {
  id: string;
  name: string;
  logo: string;
  location: string;
  own?: boolean;
  departments: { name: string; doctors: DirectoryDoctor[] }[];
}

const d = (
  id: string,
  name: string,
  avatar: string,
  specialty: string,
  years: number,
  location: string,
  availability: DirectoryDoctor['availability'],
): DirectoryDoctor => ({ id, name, avatar, specialty, years, location, availability });

export const DIRECTORY: DirectoryHospital[] = [
  {
    id: 'greenlife',
    name: 'Green Life Hospital',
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
    name: 'Popular Medical College Hospital',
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
    name: 'City Care Hospital',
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
