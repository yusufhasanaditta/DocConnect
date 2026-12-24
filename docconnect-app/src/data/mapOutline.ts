/** Bangladesh and its 64 districts as flat lists of points: thousandths of a
 *  degree east of 88 and north of 20. From geoBoundaries (CC BY 3.0 IGO). */
export const loadOutline = async () => {
  const res = await fetch(`${import.meta.env.BASE_URL}data/districts.json`);
  if (!res.ok) throw new Error('districts');
  return (await res.json()) as number[][];
};
export const MAP = { lat: 23.72, lng: 90.39, squeeze: Math.cos((23.72 * Math.PI) / 180) };
