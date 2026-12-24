import { useCallback } from 'react';
import { dhakaClock, dhakaDate } from '../lib/careSlots';
import { useLang } from './usePrefs';

/** A moment as its day and time in Dhaka. */
export const useStamp = () => {
  const { day, time } = useLang();
  return useCallback((at: number) => `${day(dhakaDate(at))}, ${time(dhakaClock(at))}`, [day, time]);
};
