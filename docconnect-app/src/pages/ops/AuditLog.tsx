import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download } from 'lucide-react';
import OpsPage from '../../components/ops/OpsPage';
import { pagesFor } from '../../components/ops/opsNav';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { downloadText, toCsv } from '../../lib/download';

/** The page each kind of action belongs to. */
const PAGE: Record<string, string> = {
  desk: 'front', file: 'front', visit: 'front', queue: 'front', token: 'front', link: 'front', fee: 'billing', bill: 'billing', expense: 'accounts', closing: 'accounts',
  lab: 'lab', test: 'lab', supply: 'lab', stock: 'pharmacy', purchase: 'pharmacy', sale: 'pharmacy', order: 'pharmacy', rx: 'pharmacy', bed: 'wards', stay: 'wards', ward: 'wards', chart: 'wards', vitals: 'wards',
  vehicle: 'ambulance', trip: 'ambulance', drive: 'ambulance', staff: 'people', worker: 'people', room: 'people', chamber: 'people', org: 'setup',
};

const AuditLog = () => {
  const { t, ago } = useLang();
  const { view, today, base, post, org } = useOps();
  const open = pagesFor(post, org).map((x) => x.path);
  const pageOf = (what: string) => (what.startsWith('job.') ? (base === '/hospital/clinic' ? '/hospital/jobs' : '') : open.includes(PAGE[what.split('.')[0]]) ? `${base}/${PAGE[what.split('.')[0]]}` : '');
  const now = useNow();
  const [query, setQuery] = useState('');
  const rows = view.audit.filter((a) => `${a.who} ${a.what} ${a.about}`.toLowerCase().includes(query.trim().toLowerCase()));
  const save = () => downloadText(`activity-${today}.csv`, toCsv([['When', 'Who', 'What', 'About'], ...rows.map((a) => [new Date(a.at).toISOString(), a.who, a.what, a.about])]), 'text/csv');
  return (
    <OpsPage title={t('Activity log', 'কাজের লগ')} note={t('Who did what. Nobody can edit this list.', 'কে কী করেছেন। এই তালিকা কেউ বদলাতে পারে না।')} action={<button type="button" className="c-btn c-btn--soft" onClick={save}><Download size={17} aria-hidden="true" /> CSV</button>}>
      <label className="c-field"><span>{t('Find', 'খুঁজুন')}</span><input className="form-input" type="search" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
      <ul className="ops-list">{rows.map((a) => <li key={a.id}><div className="grow">{pageOf(a.what) ? <Link to={pageOf(a.what)}><strong>{a.about}</strong></Link> : <strong>{a.about}</strong>}<small>{a.who}</small></div><span className="c-sub">{ago(a.at, Math.max(now, a.at))}</span></li>)}</ul>
    </OpsPage>
  );
};

export default AuditLog;
