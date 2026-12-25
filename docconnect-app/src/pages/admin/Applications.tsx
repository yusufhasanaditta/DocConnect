import { useState, type ReactNode } from 'react';
import { CircleCheck, CircleX, Hourglass, Inbox } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Choice, SampleNote } from '../../components/admin/Bits';
import { Funnel } from '../../components/admin/Charts';
import ConfirmDialog, { type Ask } from '../../components/admin/ConfirmDialog';
import { DataTable, type Column } from '../../components/admin/DataTable';
import KpiCard from '../../components/admin/KpiCard';
import { Waiting } from '../../components/admin/SiteBits';
import { ABOUT_NAME, APPLY_KIND, APPLY_LOOK } from '../../components/admin/siteNames';
import { Drawer, KeyVal, PageHead, Panel, Pill, Segmented } from '../../components/admin/ui';
import { useAdmin } from '../../components/admin/useAdmin';
import { useSite } from '../../components/admin/useSite';
import { dhakaDate } from '../../lib/careSlots';
import { APPLY_KINDS, type Application, type AppsReport, type ClaimDone } from '../../lib/siteTypes';

const STATUS = ['pending', 'approved', 'rejected', 'all'] as const;

const Applications = () => {
  const { t, p, n, dateOf, ago, now, today } = useAdmin();
  const { data, error, send, retry } = useSite<AppsReport & { done?: ClaimDone }>({ type: 'apps' });
  const [status, setStatus] = useState<(typeof STATUS)[number]>('pending');
  const [kind, setKind] = useState('');
  const [month, setMonth] = useState('');
  const [open, setOpen] = useState('');
  const [ask, setAsk] = useState<Ask | null>(null);
  const [done, setDone] = useState<ClaimDone>();
  const title = t('Applications', 'আবেদন');
  if (!data) return <Waiting title={title} error={error} retry={retry} />;
  const own = data.list.filter((x) => x.from !== 'job');
  const count = (s: Application['status']) => own.filter((x) => x.status === s).length;
  const rows = data.list.filter((x) => (status === 'all' || x.status === status) && (!kind || x.kind === kind));
  const row = data.list.find((x) => x.id === open);
  const step = data.funnel.find((x) => x.month === month) ?? data.funnel.at(-1);
  const monthName = (m: string) => dateOf(`${m}-01`, { month: 'long', year: 'numeric' });
  const decide = (x: Application, yes: boolean) => setAsk({
    title: yes ? t(`Approve ${x.title}?`, `${x.title} অনুমোদন করবেন?`) : t(`Reject ${x.title}?`, `${x.title} বাতিল করবেন?`), danger: !yes,
    body: yes ? (x.about === 'remove' ? t('The page is taken off the site.', 'পাতাটি সাইট থেকে সরে যাবে।') : t('Check the licence or BMDC number yourself first. This site cannot check it for you.', 'আগে নিজে লাইসেন্স বা বিএমডিসি নম্বর মিলিয়ে নিন। সাইট নিজে তা যাচাই করতে পারে না।')) : t('They get a text message with your reason.', 'আপনার কারণসহ তাঁরা এসএমএস পাবেন।'),
    yes: yes ? t('Approve', 'অনুমোদন দিন') : t('Reject', 'বাতিল করুন'), reason: yes ? undefined : t('Reason they will read', 'যে কারণ তাঁরা পড়বেন'),
    onYes: async (reason) => { const r = await send({ type: 'app.decide', id: x.id, yes, reason }, yes ? t('Approved', 'অনুমোদন হয়েছে') : t('Rejected', 'বাতিল হয়েছে')); if (r) { setOpen(''); setDone(r.done); } },
  });
  const columns: Column<Application>[] = [
    { key: 'title', header: t('For', 'যার জন্য'), grow: true, sortValue: (x) => x.title, csv: (x) => x.title, render: (x) => <span className="dt-user"><span><b>{x.title}</b><em>{p(ABOUT_NAME[x.about])}</em></span></span> },
    { key: 'kind', header: t('Kind', 'ধরন'), sortValue: (x) => x.kind, csv: (x) => x.kind, render: (x) => p(APPLY_KIND[x.kind]) },
    { key: 'person', header: t('From', 'কে করেছেন'), csv: (x) => x.person, render: (x) => x.person },
    { key: 'reg', header: t('Licence or BMDC', 'লাইসেন্স বা বিএমডিসি'), csv: (x) => x.regNo, render: (x) => x.regNo || <span className="dt-muted">{t('Not given', 'দেওয়া নেই')}</span> },
    { key: 'at', header: t('Sent', 'পাঠানো'), sortValue: (x) => x.at, csv: (x) => dhakaDate(x.at), render: (x) => ago(x.at, now) },
    { key: 'status', header: t('Status', 'অবস্থা'), sortValue: (x) => x.status, csv: (x) => x.status, render: (x) => <Pill tone={APPLY_LOOK[x.status].tone}>{p(APPLY_LOOK[x.status].name)}</Pill> },
  ];
  return (
    <div className="ad-page">
      <PageHead title={title} subtitle={t('Hospitals, clinics, doctors, pharmacies and ambulance services that asked to join or to take over a page.', 'যোগ দিতে বা পাতা দাবি করতে চাওয়া হাসপাতাল, ক্লিনিক, ডাক্তার, ফার্মেসি ও অ্যাম্বুলেন্স।')} />
      {data.isSample ? <SampleNote /> : null}
      <div className="ad-kpis">
        <KpiCard label={t('Waiting', 'অপেক্ষায়')} value={count('pending')} Icon={Hourglass} tone={count('pending') ? 'hot' : 'plain'} />
        <KpiCard label={t('Approved', 'অনুমোদিত')} value={count('approved')} Icon={CircleCheck} />
        <KpiCard label={t('Rejected', 'বাতিল')} value={count('rejected')} Icon={CircleX} />
        <KpiCard label={t('Job applications', 'চাকরির আবেদন')} value={data.list.length - own.length} Icon={Inbox} note={t('Hospitals decide these', 'হাসপাতাল সিদ্ধান্ত নেয়')} />
      </div>
      <Panel>
        <DataTable key={`${status}${kind}`} rows={rows} columns={columns} getId={(x) => x.id} csvName={`applications-${today}`} searchKeys={(x) => `${x.title} ${x.person} ${x.phone} ${x.regNo}`} onRowClick={(x) => setOpen(x.id)} emptyNote={t('Nobody is waiting.', 'কেউ অপেক্ষায় নেই।')}
          toolbarExtra={<><Segmented options={STATUS} value={status} onChange={setStatus} nameOf={(s) => (s === 'all' ? t('All', 'সব') : p(APPLY_LOOK[s].name))} /><Choice label={t('Kind', 'ধরন')} value={kind} onChange={setKind} options={[['', t('Every kind', 'সব ধরন')], ...APPLY_KINDS.map((k): [string, string] => [k, p(APPLY_KIND[k])])]} /></>} />
      </Panel>
      {step ? (
        <Panel title={t('From visit to payment', 'ভিজিট থেকে পেমেন্ট')}>
          <Choice label={t('Month', 'মাস')} value={step.month} onChange={setMonth} options={data.funnel.map((x): [string, string] => [x.month, monthName(x.month)])} />
          <Funnel format={(v) => n(v)} steps={[{ label: t('Visitors', 'ভিজিটর'), value: step.visitors }, { label: t('Accounts opened', 'অ্যাকাউন্ট খোলা'), value: step.signups }, { label: t('Applications', 'আবেদন'), value: step.applications }, { label: t('Paid subscriptions', 'টাকা দেওয়া সাবস্ক্রিপশন'), value: step.paid }]} />
          <p className="ad-note">{t('Each step is counted on its own. A visitor is anonymous, so one person cannot be followed from step to step.', 'প্রতিটি ধাপ আলাদা গোনা। ভিজিটর বেনামি, তাই একজনকে ধাপে ধাপে অনুসরণ করা হয় না।')}</p>
        </Panel>
      ) : null}
      {row ? (
        <Drawer title={row.title} onClose={() => setOpen('')} footer={row.status === 'pending' && row.from !== 'job' ? <><button type="button" className="ad-btn ad-btn--danger" onClick={() => decide(row, false)}>{t('Reject', 'বাতিল করুন')}</button><button type="button" className="ad-btn ad-btn--primary" onClick={() => decide(row, true)}>{t('Approve', 'অনুমোদন দিন')}</button></> : undefined}>
          <KeyVal rows={[
            [t('Asks for', 'চাওয়া'), p(ABOUT_NAME[row.about])], [t('Kind', 'ধরন'), p(APPLY_KIND[row.kind])], [t('Status', 'অবস্থা'), <Pill key="s" tone={APPLY_LOOK[row.status].tone}>{p(APPLY_LOOK[row.status].name)}</Pill>], [t('From', 'কে করেছেন'), row.person],
            ...(row.phone ? [[t('Phone', 'ফোন'), <a key="p" href={`tel:${row.phone}`}>{n(row.phone)}</a>] as [string, ReactNode]] : []), [t('Licence or BMDC number', 'লাইসেন্স বা বিএমডিসি নম্বর'), row.regNo || t('Not given', 'দেওয়া নেই')],
            ...(row.note ? [[t('Note', 'নোট'), row.note] as [string, string]] : []), ...(row.reason ? [[t('Reason given', 'দেওয়া কারণ'), row.reason] as [string, string]] : []), ...(row.by ? [[t('Decided by', 'সিদ্ধান্ত নিয়েছেন'), row.by] as [string, string]] : []),
          ]} />
          {row.targetSlug ? <Link className="ad-btn ad-btn--ghost" to={`/${row.about === 'doctor' ? 'doctor' : 'place'}/${row.targetSlug}`} target="_blank">{t('Open the public page', 'পাবলিক পাতা খুলুন')}</Link> : null}
          {row.from === 'job' ? <p className="ad-note">{t('The hospital that posted this job decides.', 'যে হাসপাতাল চাকরি দিয়েছে তারাই সিদ্ধান্ত নেয়।')}</p> : null}
        </Drawer>
      ) : null}
      {done ? (
        <Drawer title={t('Give this to the owner', 'মালিককে এটি দিন')} onClose={() => setDone(undefined)} footer={<button type="button" className="ad-btn ad-btn--primary" onClick={() => setDone(undefined)}>{t('Done', 'হয়েছে')}</button>}>
          <KeyVal rows={[[t('Phone', 'ফোন'), n(done.phone)], [t('Sign-in name', 'সাইন ইন নাম'), done.username], [t('First password', 'প্রথম পাসওয়ার্ড'), done.password]]} />
          <p className="ad-muted">{t('The password is shown only this once. The owner must choose a new one at the first sign-in.', 'পাসওয়ার্ডটি শুধু একবারই দেখানো হচ্ছে। প্রথমবার সাইন ইন করেই মালিককে নতুন একটি বেছে নিতে হবে।')}</p>
        </Drawer>
      ) : null}
      {ask ? <ConfirmDialog ask={ask} onClose={() => setAsk(null)} /> : null}
    </div>
  );
};

export default Applications;
