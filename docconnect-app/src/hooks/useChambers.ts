import { useMemo } from 'react';
import { useCare } from '../context/careContext';
import { mainChamber } from '../lib/careSlots';
import type { Chamber } from '../lib/clinicTypes';
import type { Pair } from '../data/careData';

export const chamberName = (c: Chamber): Pair => [c.name, c.nameBn || c.name];

/** Every place a doctor takes bookings, their main chamber first. */
export const useChambers = (doctorId?: string) => {
  const { view } = useCare();
  return useMemo(() => {
    const main = mainChamber(doctorId ?? '');
    return view.chambers.filter((c) => c.doctorId === doctorId && c.open).sort((a, b) => Number(b.id === main) - Number(a.id === main));
  }, [view.chambers, doctorId]);
};
