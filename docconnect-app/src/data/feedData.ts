import { EVERY_DOCTOR } from './directoryData';
import { AVATARS, type Doctor } from './doctorData';

export interface Comment {
  id: string;
  author: string;
  avatar: string;
  role: string;
  text: string;
  time: string;
  likes: number;
  replies?: Comment[];
}

export const COMMENTS: Record<string, Comment[]> = {
  p1: [
    {
      id: 'c1', author: 'Dr. Sadia Anwar', avatar: AVATARS.sadia, role: 'Dermatologist',
      text: 'Excellent presentation. Did the serial troponins peak within the first six hours?',
      time: '1h', likes: 12,
      replies: [
        {
          id: 'c1r1', author: 'Dr. Mashrur Rahman', avatar: AVATARS.mashrur, role: 'Cardiologist',
          text: 'Yes — peaked at 4h, then a clean downtrend after PCI.', time: '48m', likes: 5,
        },
      ],
    },
    {
      id: 'c2', author: 'Dr. Adnan Ahmed', avatar: AVATARS.adnan, role: 'Orthopedic Surgeon',
      text: 'Great teaching case. Sharing with my FCPS trainees.', time: '52m', likes: 8,
    },
    {
      id: 'c3', author: 'Dr. Tania Rahman', avatar: AVATARS.tania, role: 'Cardiologist',
      text: 'The normal initial ECG is the part that catches people out. Thanks for posting.',
      time: '30m', likes: 4,
    },
  ],
  p2: [
    {
      id: 'c4', author: 'Dr. Rezaul Karim', avatar: AVATARS.rezaul, role: 'Anesthesiologist',
      text: 'Has the local guideline been updated to match?', time: '2h', likes: 3,
    },
    {
      id: 'c5', author: 'Dr. Tahmid Islam', avatar: AVATARS.tahmid, role: 'Cardiologist',
      text: 'Very useful summary, thank you.', time: '1h', likes: 6,
    },
  ],
  p3: [
    {
      id: 'c6', author: 'Dr. Nusrat Jahan', avatar: AVATARS.nusrat, role: 'Pediatrician',
      text: 'Congratulations! Well deserved.', time: '20h', likes: 15,
    },
  ],
  p4: [
    { id: 'c7', author: 'Dr. Nusrat Jahan', avatar: AVATARS.nusrat, role: 'Pediatrician', text: 'I can take the children from 10 AM to noon.', time: '1d', likes: 5 },
    { id: 'c8', author: 'Dr. Rezaul Karim', avatar: AVATARS.rezaul, role: 'Anesthesiologist', text: 'Is there parking near the centre for a van with supplies?', time: '20h', likes: 1 },
  ],
  me1: [
    { id: 'c9', author: 'Dr. Tania Rahman', avatar: AVATARS.tania, role: 'Cardiologist', text: 'The question about weight gain comes up every single week. Saving this.', time: '2d', likes: 6 },
    { id: 'c10', author: 'Dr. Tahmid Islam', avatar: AVATARS.tahmid, role: 'Cardiologist', text: 'Could you add a line on night-time lows? Families ask me that most.', time: '2d', likes: 4 },
    { id: 'c11', author: 'Dr. Nusrat Jahan', avatar: AVATARS.nusrat, role: 'Pediatrician', text: 'A version for parents of children with type 1 would help us a lot.', time: '1d', likes: 3 },
  ],
  hp1: [
    { id: 'c12', author: 'Dr. Mashrur Rahman', avatar: AVATARS.mashrur, role: 'Cardiologist', text: 'Is the lab taking outside referrals at night?', time: '2d', likes: 4 },
    { id: 'c13', author: 'Dr. Tania Rahman', avatar: AVATARS.tania, role: 'Cardiologist', text: 'Good news for the whole area.', time: '2d', likes: 2 },
  ],
  hp2: [
    { id: 'c14', author: 'Dr. Sadia Anwar', avatar: AVATARS.sadia, role: 'Dermatologist', text: 'Happy to join the next one.', time: '4d', likes: 3 },
  ],
};

export const commentTotal = (list: Comment[]): number => list.reduce((n, c) => n + 1 + commentTotal(c.replies ?? []), 0);

/** The doctors behind a like count, so the number and the list agree. Likes
 *  on the sample posts are kept under the size of the directory. */
export const reactorsOf = (post: { id: string; likes: number; authorId?: string }): Doctor[] => {
  const pool = EVERY_DOCTOR.filter((d) => d.id !== post.authorId);
  const from = [...post.id].reduce((n, ch) => n + ch.charCodeAt(0) * 3, 0) % pool.length;
  return [...pool.slice(from), ...pool.slice(0, from)].slice(0, post.likes);
};
