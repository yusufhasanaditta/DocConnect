import { AVATARS } from './doctorData';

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
};

/** Who reacted, shown as the stacked faces under a post. */
export const REACTORS = [AVATARS.sadia, AVATARS.adnan, AVATARS.tania];
