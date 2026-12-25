import { useMemo } from 'react';
import { ADMIN_VERIFICATIONS, type VerificationStatus } from '../../data/adminData';
import { useCare } from '../../context/careContext';
import { useAdmin } from './useAdmin';

const VALUE = { Approved: 'approved', Rejected: 'rejected', Pending: 'pending' } as const;
const STATUS: Record<string, VerificationStatus> = { approved: 'Approved', rejected: 'Rejected', pending: 'Pending' };

/** The sample applications, with every decision kept on the server and in the
 *  log. Real applications would arrive in the same shape. */
export const useChecks = () => {
  const { platform: { marks } } = useCare().view;
  const { run, t } = useAdmin();
  const rows = useMemo(() => {
    const said = new Map(marks.filter((m) => m.kind === 'check').map((m) => [m.id.slice('check:'.length), m.value]));
    return ADMIN_VERIFICATIONS.map((v) => ({ ...v, status: STATUS[said.get(v.id) ?? ''] ?? v.status }));
  }, [marks]);
  const decide = async (ids: string[], status: VerificationStatus) => {
    const said = { Approved: t('Approved', 'অনুমোদিত'), Rejected: t('Rejected', 'বাতিল হয়েছে'), Pending: t('Back in the queue', 'আবার তালিকায়') }[status];
    for (const id of ids) if (!(await run({ type: 'admin.mark', kind: 'check', target: id, value: VALUE[status] }, said))) return;
  };
  return { rows, decide };
};
