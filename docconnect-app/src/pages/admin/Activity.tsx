import { useMemo, useState } from 'react';
import {
  BadgeCheck, CreditCard, Flag, Lock, ScrollText, Settings2, UserCog,
} from 'lucide-react';
import { DataTable, type Column } from '../../components/admin/DataTable';
import { PageHead, Panel, Pill, Segmented } from '../../components/admin/ui';
import { ADMIN_ACTIVITY, type ActivityEntry } from '../../data/adminData';

const SCOPES = ['All', 'Moderation', 'Verification', 'Account', 'Billing', 'Security', 'System'] as const;

const KIND_ICON: Record<ActivityEntry['kind'], typeof Flag> = {
  moderation: Flag, verification: BadgeCheck, account: UserCog,
  billing: CreditCard, security: Lock, system: Settings2,
};
const KIND_TONE: Record<string, string> = {
  moderation: 'red', verification: 'green', account: 'blue', billing: 'violet', security: 'amber', system: 'slate',
};

const Activity = () => {
  const [scope, setScope] = useState<(typeof SCOPES)[number]>('All');

  const rows = useMemo(
    () => (scope === 'All' ? ADMIN_ACTIVITY : ADMIN_ACTIVITY.filter((a) => a.kind === scope.toLowerCase())),
    [scope],
  );

  const columns: Column<ActivityEntry>[] = [
    {
      key: 'event', header: 'Event', grow: true, csv: (a) => `${a.actor} ${a.action} ${a.target}`,
      render: (a) => {
        const Icon = KIND_ICON[a.kind];
        return (
          <span className="dt-user">
            <span className={`ad-ic ad-ic--${KIND_TONE[a.kind]}`}><Icon size={13} /></span>
            <span><b>{a.actor}</b> {a.action} <b>{a.target}</b></span>
          </span>
        );
      },
    },
    { key: 'kind', header: 'Type', sortValue: (a) => a.kind, csv: (a) => a.kind, render: (a) => <Pill tone={KIND_TONE[a.kind]}>{a.kind}</Pill> },
    { key: 'ip', header: 'IP', csv: (a) => a.ip ?? '', render: (a) => <span className="dt-muted">{a.ip}</span> },
    { key: 'time', header: 'When', sortValue: (a) => a.time, csv: (a) => a.time, render: (a) => <span className="dt-muted">{a.time}</span> },
  ];

  return (
    <div className="ad-page">
      <PageHead title="Activity Log" subtitle={`${ADMIN_ACTIVITY.length} audited events`} />
      <Panel>
        <div className="ad-toolbar">
          <Segmented options={SCOPES} value={scope} onChange={setScope} />
          <span className="ad-muted ad-flex-end"><ScrollText size={13} aria-hidden="true" /> Immutable · retained 24 months</span>
        </div>
        <DataTable
          rows={rows}
          columns={columns}
          getId={(a) => a.id}
          searchKeys={(a) => `${a.actor} ${a.action} ${a.target} ${a.ip}`}
          csvName="activity-log"
          pageSize={15}
        />
      </Panel>
    </div>
  );
};

export default Activity;
