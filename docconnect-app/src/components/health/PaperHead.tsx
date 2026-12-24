import type { ReactNode } from 'react';
import { ORG_TONES } from '../../data/plans';
import { AREAS } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import type { Rx } from '../../lib/clinicTypes';

/** Letterhead in the clinic's own name and colour. */
const PaperHead = ({ orgId, fallback, place, children }: { orgId: string; fallback: string; /** As the place was called on the day it was written. */ place?: Rx['place']; children?: ReactNode }) => {
  const { view } = useCare();
  const { t, p, n } = useLang();
  const org = view.orgs.find((o) => o.id === orgId);
  const tone = ORG_TONES[org?.tone ?? 'teal'];
  const name = place ? p([place.name, place.nameBn || place.name]) : org?.name ?? fallback;
  const area = place?.area ?? org?.area;
  const line = [org?.tagline, area && p(AREAS[area].name), place?.room && t(`Room ${place.room}`, `রুম ${n(place.room)}`)].filter(Boolean).join(', ');
  return (
    <header className="paper-head" style={{ borderColor: tone }}>
      <span className="paper-mark" style={{ background: tone }} aria-hidden="true">{[...name][0]}</span>
      <div className="paper-place"><strong>{name}</strong><small>{line}</small>{org?.phone ? <small>{t('Phone', 'ফোন')} {n(org.phone)}</small> : null}</div>
      {children}
    </header>
  );
};

export default PaperHead;
