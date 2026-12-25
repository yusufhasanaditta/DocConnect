import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Building2, Search, Stethoscope } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CARE_DOCTORS } from '../../data/careData';
import { useDialog } from '../../hooks/useDialog';
import { NAV } from './adminNav';
import { useAdmin } from './useAdmin';

const SHOWN = 14;

/** Ctrl K: any page, hospital or doctor by a few letters in either language. */
const Palette = ({ onClose }: { onClose: () => void }) => {
  const navigate = useNavigate();
  const { t, p, tenants, orgName, platform } = useAdmin();
  const [q, setQ] = useState('');
  const ref = useDialog<HTMLDivElement>(onClose);
  const all = useMemo(() => [
    ...NAV.filter((g) => !g.isSample || platform.sample).flatMap((g) => g.items.map((i) => ({ to: i.to, Icon: i.Icon, name: p(i.label), kind: p(g.label), find: i.label.join(' ') }))),
    ...tenants.map((o) => ({ to: `/admin/hospitals?open=${o.id}`, Icon: Building2, name: orgName(o.id), kind: t('Hospital', 'হাসপাতাল'), find: `${o.name} ${orgName(o.id)}` })),
    ...CARE_DOCTORS.map((d) => ({ to: `/admin/doctors?open=${d.id}`, Icon: Stethoscope, name: p(d.name), kind: t('Doctor', 'ডাক্তার'), find: d.name.join(' ') })),
  ], [tenants, orgName, platform.sample, p, t]);
  const found = all.filter((d) => d.find.toLowerCase().includes(q.trim().toLowerCase())).slice(0, SHOWN);
  const go = (to: string) => { onClose(); navigate(to); };
  return createPortal(
    <div className="ad-palette-backdrop" onClick={onClose} role="presentation">
      <div ref={ref} tabIndex={-1} className="ad-palette" role="dialog" aria-modal="true" aria-label={t('Search', 'খুঁজুন')} onClick={(e) => e.stopPropagation()}>
        <form className="ad-palette-search" onSubmit={(e) => { e.preventDefault(); if (found[0]) go(found[0].to); }}>
          <Search size={16} aria-hidden="true" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Page, hospital or doctor', 'পাতা, হাসপাতাল বা ডাক্তার')} aria-label={t('Search', 'খুঁজুন')} />
          <kbd>Esc</kbd>
        </form>
        <ul className="ad-palette-list">
          {found.map((d) => <li key={d.to}><button type="button" onClick={() => go(d.to)}><d.Icon size={16} aria-hidden="true" /><span>{d.name}</span><em>{d.kind}</em></button></li>)}
          {found.length ? null : <li className="ad-palette-empty">{t('Nothing found', 'কিছু পাওয়া যায়নি')}</li>}
        </ul>
      </div>
    </div>,
    document.body,
  );
};

export default Palette;
