import { useEffect, useState } from 'react';
import { loadOutline } from '../data/mapOutline';
import { loadPlaces, type Place } from '../lib/places';

/** The country's outline and every hospital in it, once both have arrived. */
export const useCountry = () => {
  const [data, setData] = useState<{ outline: number[][]; places: Place[] }>();
  useEffect(() => {
    let live = true;
    // The picture is an extra: without it the page still says everything.
    Promise.all([loadOutline(), loadPlaces('hospitals')]).then(([outline, places]) => { if (live) setData({ outline, places }); }, () => undefined);
    return () => { live = false; };
  }, []);
  return data;
};
export type Country = NonNullable<ReturnType<typeof useCountry>>;
