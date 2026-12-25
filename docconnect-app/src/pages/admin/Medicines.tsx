import { useState } from 'react';
import { DataTable, type Column } from '../../components/admin/DataTable';
import { PageHead, Panel, Pill, Segmented, StatCard } from '../../components/admin/ui';
import { useAdmin } from '../../components/admin/useAdmin';
import { useCare } from '../../context/careContext';
import { drugName } from '../../data/drugs';
import type { MedFix } from '../../lib/clinicTypes';

const SCOPES = ['Waiting', 'Accepted', 'Refused', 'All'] as const;
const STATE = { waiting: ['Waiting', 'amber'], yes: ['Accepted', 'green'], no: ['Refused', 'red'] } as const;
const BANGLA: Record<string, string> = { Waiting: 'অপেক্ষমাণ', Accepted: 'গৃহীত', Refused: 'বাতিল', All: 'সব' };

/** Medicines that doctors and pharmacies added or corrected. Nothing joins the
 *  shared list until it is accepted here. */
const Medicines = () => {
  const { view } = useCare();
  const { t, n, money, run } = useAdmin();
  const decide = (id: string, yes: boolean) => run({ type: 'med.decide', id, yes }, yes ? t('Accepted', 'গৃহীত হয়েছে') : t('Refused', 'বাতিল হয়েছে'));
  const [scope, setScope] = useState<(typeof SCOPES)[number]>('Waiting');
  const all = view.medFixes;
  const rows = all.filter((r) => scope === 'All' || STATE[r.status][0] === scope).sort((a, b) => b.at - a.at);
  const columns: Column<MedFix>[] = [
    { key: 'name', header: t('Medicine', 'ওষুধ'), grow: true, sortValue: (r) => r.drug.brand, csv: (r) => drugName(r.drug), render: (r) => <span className="dt-user"><span><b>{drugName(r.drug)}</b><em>{r.drug.generic}, {r.drug.form}</em></span></span> },
    { key: 'maker', header: t('Maker', 'কোম্পানি'), sortValue: (r) => r.drug.maker ?? '', csv: (r) => r.drug.maker ?? '', render: (r) => r.drug.maker || t('Not given', 'দেওয়া হয়নি') },
    { key: 'kind', header: t('Change', 'পরিবর্তন'), sortValue: (r) => r.kind, csv: (r) => r.kind, render: (r) => (r.kind === 'add' ? t('New', 'নতুন') : t('Correction', 'সংশোধন')) },
    { key: 'price', header: t('Price', 'দাম'), align: 'right', sortValue: (r) => r.drug.price, csv: (r) => r.drug.price, render: (r) => (r.drug.price ? money(r.drug.price) : t('None', 'নেই')) },
    { key: 'by', header: t('Sent by', 'পাঠিয়েছেন'), sortValue: (r) => r.by, csv: (r) => r.by, render: (r) => <span className="dt-user"><span><b>{r.by}</b><em>{r.note || t('No source given', 'সূত্র দেওয়া হয়নি')}</em></span></span> },
    { key: 'status', header: t('Status', 'অবস্থা'), sortValue: (r) => r.status, csv: (r) => STATE[r.status][0], render: (r) => <Pill tone={STATE[r.status][1]}>{t(STATE[r.status][0], BANGLA[STATE[r.status][0]])}</Pill> },
    { key: 'action', header: t('Decision', 'সিদ্ধান্ত'), align: 'right', render: (r) => (r.status === 'waiting' ? (
      <span className="med-decide">
        <button type="button" className="ad-btn" onClick={() => decide(r.id, true)}>{t('Accept', 'গ্রহণ')}<span className="sr-only"> {r.drug.brand}</span></button>
        <button type="button" className="ad-btn ad-btn--ghost" onClick={() => decide(r.id, false)}>{t('Refuse', 'বাতিল')}<span className="sr-only"> {r.drug.brand}</span></button>
      </span>
    ) : null) },
  ];
  return (
    <div className="ad-page">
      <PageHead title={t('Medicine list', 'ওষুধের তালিকা')} subtitle={t('Check the pack or the DGDA register before accepting. An accepted medicine is shown to every doctor and pharmacy.', 'গ্রহণের আগে প্যাকেট বা ঔষধ প্রশাসনের তালিকা মিলিয়ে নিন। গৃহীত ওষুধ সব ডাক্তার ও ফার্মেসি দেখতে পান।')} />
      <div className="ad-grid ad-grid--stats">
        <StatCard label={t('Waiting', 'অপেক্ষমাণ')} value={n(all.filter((r) => r.status === 'waiting').length)} tint="amber" />
        <StatCard label={t('Accepted', 'গৃহীত')} value={n(all.filter((r) => r.status === 'yes').length)} tint="green" />
      </div>
      <Panel>
        <div className="ad-toolbar"><Segmented options={SCOPES} value={scope} onChange={setScope} nameOf={(v) => t(v, BANGLA[v])} /></div>
        <DataTable rows={rows} columns={columns} getId={(r) => r.id} searchKeys={(r) => `${r.drug.brand} ${r.drug.generic} ${r.by}`} csvName="medicine-changes" />
      </Panel>
    </div>
  );
};

export default Medicines;
