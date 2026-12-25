import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { AdminVerification, VerificationStatus } from '../../data/adminData';
import type { Pair } from '../../data/careData';
import { Avatar } from '../doctor/Primitives';
import ConfirmDialog, { type Ask } from './ConfirmDialog';
import { DataTable, type Column } from './DataTable';
import { toneFor } from './tone';
import { Pill, Segmented } from './ui';
import { useAdmin } from './useAdmin';
import { useChecks } from './useChecks';

const SCOPES = ['Pending', 'Approved', 'Rejected', 'All'] as const;
const NAME: Record<(typeof SCOPES)[number], Pair> = { Pending: ['Waiting', 'অপেক্ষমাণ'], Approved: ['Approved', 'অনুমোদিত'], Rejected: ['Rejected', 'বাতিল'], All: ['All', 'সব'] };

/** Applications to approve or reject, one by one or many together. */
const CheckQueue = ({ only }: { only?: 'Doctor' | 'Hospital' }) => {
  const navigate = useNavigate();
  const { t, p, n } = useAdmin();
  const { rows, decide } = useChecks();
  const [scope, setScope] = useState<(typeof SCOPES)[number]>('Pending');
  const [ask, setAsk] = useState<Ask | null>(null);
  const reject = (ids: string[], after?: () => void) => setAsk({ title: t(`Reject ${ids.length} application(s)?`, `${n(ids.length)}টি আবেদন বাতিল করবেন?`), body: t('You can put it back in the queue later.', 'পরে আবার তালিকায় ফেরানো যাবে।'), yes: t('Reject', 'বাতিল করুন'), danger: true, onYes: async () => { await decide(ids, 'Rejected'); after?.(); } });
  const go = (ids: string[], s: VerificationStatus) => decide(ids, s);
  const shown = rows.filter((v) => (!only || v.type === only) && (scope === 'All' || v.status === scope));
  const columns: Column<AdminVerification>[] = [
    { key: 'name', header: t('Applicant', 'আবেদনকারী'), grow: true, sortValue: (v) => v.name, csv: (v) => v.name, render: (v) => <span className="dt-user"><Avatar src={v.avatar} name={v.name} size={32} hospital={v.type === 'Hospital'} /><span><b>{v.name}</b><em>{v.ref}</em></span></span> },
    { key: 'checks', header: t('Checks passed', 'যাচাই পাস'), align: 'right', sortValue: (v) => v.checks.filter((c) => c.ok).length, render: (v) => `${n(v.checks.filter((c) => c.ok).length)}/${n(v.checks.length)}` },
    { key: 'status', header: t('Status', 'অবস্থা'), sortValue: (v) => v.status, render: (v) => <Pill tone={toneFor(v.status)}>{p(NAME[v.status])}</Pill> },
    { key: 'act', header: t('Decision', 'সিদ্ধান্ত'), align: 'right', isAction: true, render: (v) => (v.status === 'Pending' ? (
      <span className="ad-acts">
        <button type="button" className="ad-btn ad-btn--danger" onClick={() => reject([v.id])}><X size={15} aria-hidden="true" />{t('Reject', 'বাতিল')}<span className="sr-only"> {v.name}</span></button>
        <button type="button" className="ad-btn ad-btn--primary" onClick={() => go([v.id], 'Approved')}><Check size={15} aria-hidden="true" />{t('Approve', 'অনুমোদন')}<span className="sr-only"> {v.name}</span></button>
      </span>
    ) : <button type="button" className="ad-btn ad-btn--ghost" onClick={() => go([v.id], 'Pending')}>{t('Undo', 'ফেরান')}<span className="sr-only"> {v.name}</span></button>) },
  ];
  return (
    <>
      <DataTable rows={shown} columns={columns} getId={(v) => v.id} searchKeys={(v) => `${v.name} ${v.ref}`} csvName="applications" onRowClick={(v) => navigate(`/admin/verifications/${v.id}`)}
        toolbarExtra={<Segmented options={SCOPES} value={scope} onChange={setScope} nameOf={(s) => p(NAME[s])} />}
        bulkActions={(ids, clear) => <><button type="button" className="ad-btn ad-btn--danger" onClick={() => reject(ids, clear)}>{t('Reject', 'বাতিল')}</button><button type="button" className="ad-btn ad-btn--primary" onClick={() => { void go(ids, 'Approved'); clear(); }}>{t('Approve', 'অনুমোদন')}</button></>} />
      {ask ? <ConfirmDialog ask={ask} onClose={() => setAsk(null)} /> : null}
    </>
  );
};

export default CheckQueue;
