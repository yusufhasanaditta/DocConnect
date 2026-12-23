import { useEffect, useState } from 'react';
import { loadPlaces, type Place, type PlaceSet } from '../lib/places';

export interface PlacesState { list?: Place[]; failed: boolean; retry: () => void }
const NONE = { failed: false };

export const usePlaces = (set: PlaceSet | undefined): PlacesState => {
  const [state, setState] = useState<{ set?: PlaceSet; list?: Place[]; failed: boolean }>(NONE);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!set) return undefined;
    let live = true;
    loadPlaces(set).then((list) => { if (live) setState({ set, list, failed: false }); }, () => { if (live) setState({ set, failed: true }); });
    return () => { live = false; };
  }, [set, attempt]);
  const own = state.set === set ? state : NONE;
  return { list: (own as { list?: Place[] }).list, failed: own.failed, retry: () => { setState(NONE); setAttempt((n) => n + 1); } };
};
