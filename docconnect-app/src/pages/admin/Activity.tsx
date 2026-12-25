import { useState } from 'react';
import { actionName, areaOfAction, AUDIT_AREAS } from '../../components/admin/auditNames';
import { Choice } from '../../components/admin/Bits';
import { DataTable, type Column } from '../../components/admin/DataTable';
import { PageHead, Panel } from '../../components/admin/ui';
import { useAdmin } from '../../components/admin/useAdmin';
import type { Audit } from '../../lib/clinicTypes';

const Activity = () => {
  const { t, p, now, ago, platform: x, orgName } = useAdmin();
  const [area, setArea] = useState('');
  const [org, setOrg] = useState('');
  const areas = [...new Set(x.audit.map((a) => areaOfAction(a.what)))];
  const where = (a: Audit) => (a.orgId ? orgName(a.orgId) : 'DocConnect');
  const columns: Column<Audit>[] = [
    { key: 'at', header: t('When', 'কখন'), sortValue: (a) => a.at, csv: (a) => new Date(a.at).toISOString(), render: (a) => ago(a.at, now) },
    { key: 'what', header: t('What', 'কী'), grow: true, sortValue: (a) => p(actionName(a.what)), render: (a) => <span className="dt-user"><span><b>{p(actionName(a.what))}</b><em>{a.about}</em></span></span> },
    { key: 'who', header: t('Who', 'কে'), sortValue: (a) => a.who, render: (a) => a.who },
    { key: 'where', header: t('Where', 'কোথায়'), sortValue: where, csv: where, render: where },
  ];
  return (
    <div className="ad-page">
      <PageHead title={t('Activity log', 'কাজের লগ')} subtitle={t('Written by the server each time somebody changes something. Nobody can edit it here.', 'কেউ কিছু বদলালেই সার্ভার নিজে লেখে। এখান থেকে কেউ বদলাতে পারে না।')} />
      <Panel>
        <DataTable rows={x.audit.filter((a) => (!area || areaOfAction(a.what) === area) && (!org || a.orgId === org))} columns={columns} getId={(a) => a.id} pageSize={20} searchKeys={(a) => `${a.who} ${a.about} ${actionName(a.what).join(' ')} ${where(a)}`} csvName="activity"
          toolbarExtra={<><Choice label={t('Kind', 'ধরন')} value={area} onChange={setArea} options={[['', t('Every kind', 'সব ধরন')], ...areas.map((a): [string, string] => [a, p(AUDIT_AREAS[a] ?? [a, a])])]} /><Choice label={t('Hospital', 'হাসপাতাল')} value={org} onChange={setOrg} options={[['', t('Everywhere', 'সব জায়গা')], ...[...new Set(x.audit.map((a) => a.orgId))].filter(Boolean).map((o): [string, string] => [o, orgName(o)])]} /></>}
          emptyNote={t('Nothing has been changed yet.', 'এখনো কিছু বদলানো হয়নি।')} />
      </Panel>
    </div>
  );
};

export default Activity;
