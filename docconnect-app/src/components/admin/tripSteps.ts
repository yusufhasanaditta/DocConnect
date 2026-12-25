import type { Pair } from '../../data/careData';
import type { TripStatus } from '../../lib/clinicTypes';

export const TRIP_STEP: Record<TripStatus, { name: Pair; tone: string }> = {
  asked: { name: ['Waiting for a driver', 'চালকের অপেক্ষায়'], tone: 'red' }, coming: { name: ['On the way', 'আসছে'], tone: 'amber' }, arrived: { name: ['At the pickup', 'রোগীর কাছে'], tone: 'blue' },
  riding: { name: ['Taking the patient', 'রোগী নিয়ে যাচ্ছে'], tone: 'blue' }, done: { name: ['Finished', 'শেষ'], tone: 'green' }, cancelled: { name: ['Cancelled', 'বাতিল'], tone: 'slate' },
};
export const TRIP_LINE: TripStatus[] = ['asked', 'coming', 'arrived', 'riding', 'done'];
