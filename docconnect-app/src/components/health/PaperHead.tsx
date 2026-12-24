import type { ReactNode } from 'react';
import { ORG_TONES } from '../../data/plans';
import { AREAS } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';

/** Letterhead in the clinic's own name and colour. */
const PaperHead = ({ orgId, fallback, children }: { orgId: string; fallback: string; children?: ReactNode }) => {
  const { view } = useCare();
  const { t, p, n } = useLang();
  const org = view.orgs.find((o) => o.id === orgId);
  return (
    <header className="paper-head" style={{ borderColor: ORG_TONES[org?.tone ?? 'teal'] }}>
      <div><strong>{org?.name ?? fallback}</strong><small>{org ? [org.tagline, p(AREAS[org.area].name)].filter(Boolean).join(', ') : ''}</small>{org?.phone ? <small>{t('Phone', 'ফোন')} {n(org.phone)}</small> : null}</div>
      {children}
    </header>
  );
};

export default PaperHead;
