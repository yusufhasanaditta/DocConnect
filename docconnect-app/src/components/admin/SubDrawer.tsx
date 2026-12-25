import { useState, type FormEvent } from 'react';
import { MODULES, MODULE_IDS, PLANS, PLANS_FOR } from '../../data/plans';
import type { Module, Plan } from '../../lib/clinicTypes';
import { PAY_METHODS, type SubRow } from '../../lib/siteTypes';
import type { Ask } from './ConfirmDialog';
import { PAY_NAME, SUB_LOOK } from './siteNames';
import { Drawer, KeyVal, Pill, Segmented } from './ui';
import { useAdmin } from './useAdmin';

type Send = (change: { type: string } & Record<string, unknown>, said: string) => Promise<unknown>;
const JOBS = ['look', 'pay', 'extend', 'plan'] as const;

/** One organisation's subscription: what it paid, and everything to change. */
const SubDrawer = ({ row: r, send, setAsk, onClose }: { row: SubRow; send: Send; setAsk: (a: Ask) => void; onClose: () => void }) => {
  const { t, p, n, money, dateOf, today, orgName } = useAdmin();
  const [job, setJob] = useState<(typeof JOBS)[number]>('look');
  const [plan, setPlan] = useState<Plan>(r.plan);
  const [busy, setBusy] = useState(false);
  const day = (d: string) => (d ? dateOf(d, { day: 'numeric', month: 'short', year: 'numeric' }) : t('None', 'নেই'));
  const submit = (type: string, said: string, read: (f: FormData) => object) => async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    if (await send({ type, orgId: r.orgId, ...read(f) }, said)) setJob('look');
    setBusy(false);
  };
  const askWhy = (type: string, title: string, body: string, yes: string, said: string, danger = false) => setAsk({ title, body, yes, danger, reason: t('Reason', 'কারণ'), onYes: (reason) => send({ type, orgId: r.orgId, reason }, said) });
  const names = { look: t('Details', 'বিবরণ'), pay: t('Add payment', 'পেমেন্ট যোগ'), extend: t('Extend', 'মেয়াদ বাড়ান'), plan: t('Plan', 'প্ল্যান') };
  return (
    <Drawer title={orgName(r.orgId)} onClose={onClose}>
      <Segmented options={JOBS} value={job} onChange={setJob} nameOf={(j) => names[j]} />
      {job === 'look' ? (
        <>
          <KeyVal rows={[
            [t('Status', 'অবস্থা'), <Pill key="s" tone={SUB_LOOK[r.status].tone}>{p(SUB_LOOK[r.status].name)}</Pill>], [t('Plan', 'প্ল্যান'), p(PLANS[r.plan].name)],
            [t('Parts taken', 'নেওয়া অংশ'), r.modules.map((m) => p(MODULES[m])).join(', ') || t('None', 'নেই')], [t('Parts left out', 'বাদ দেওয়া অংশ'), MODULE_IDS.filter((m) => !r.modules.includes(m)).map((m) => p(MODULES[m])).join(', ') || t('None', 'নেই')],
            [t('List price a month', 'মাসিক তালিকা মূল্য'), money(r.price)], [t('Paid from', 'শুরু'), day(r.starts)], [t('Paid until', 'শেষ'), day(r.ends)], [t('Agreed to renew', 'নবায়নে রাজি'), r.autoRenew ? t('Yes', 'হ্যাঁ') : t('No', 'না')],
            ...(r.note ? [[t('Note', 'নোট'), r.note] as [string, string]] : []),
          ]} />
          <div className="ad-acts">
            {r.status === 'active' ? <button type="button" className="ad-btn ad-btn--ghost" onClick={() => askWhy('sub.pause', t('Pause this subscription?', 'সাবস্ক্রিপশন থামাবেন?'), t('Paid days stop running until you resume. The hospital can still sign in; suspend it on the Hospitals page to stop that.', 'আবার চালু না করা পর্যন্ত দিন কাটবে না। হাসপাতাল তবু সাইন ইন করতে পারবে; তা বন্ধ করতে হাসপাতাল পাতায় স্থগিত করুন।'), t('Pause', 'থামান'), t('Paused', 'থামানো হয়েছে'))}>{t('Pause', 'থামান')}</button> : null}
            {r.state !== 'on' ? <button type="button" className="ad-btn ad-btn--ghost" onClick={() => void send({ type: 'sub.resume', orgId: r.orgId }, t('Running again', 'আবার চালু'))}>{t('Resume', 'আবার চালু')}</button> : null}
            <button type="button" className="ad-btn ad-btn--ghost" onClick={() => void send({ type: 'sub.renew', orgId: r.orgId, on: !r.autoRenew }, t('Saved', 'সেভ হয়েছে'))}>{r.autoRenew ? t('Will not renew', 'নবায়ন করবে না') : t('Agreed to renew', 'নবায়নে রাজি')}</button>
            {r.state !== 'cancelled' ? <button type="button" className="ad-btn ad-btn--danger" onClick={() => askWhy('sub.cancel', t('Cancel this subscription?', 'সাবস্ক্রিপশন বাতিল করবেন?'), t('No money is sent back by itself. Records stay.', 'টাকা নিজে থেকে ফেরত যায় না। রেকর্ড থাকবে।'), t('Cancel it', 'বাতিল করুন'), t('Cancelled', 'বাতিল হয়েছে'), true)}>{t('Cancel', 'বাতিল')}</button> : null}
          </div>
          <h3>{t('Payments', 'পেমেন্ট')}</h3>
          {r.payments.length ? <ul className="ad-lines">{r.payments.map((x) => <li key={x.id}><b>{money(x.amount)}</b><span>{p(PAY_NAME[x.method])}{x.txn ? `, ${x.txn}` : ''}</span><span>{day(x.paidOn)}, {t(`${x.months} month${x.months === 1 ? '' : 's'}`, `${n(x.months)} মাস`)}{x.isSample ? ` (${t('sample', 'নমুনা')})` : ''}</span></li>)}</ul> : <p className="ad-muted">{t('Nothing paid yet.', 'এখনো টাকা আসেনি।')}</p>}
        </>
      ) : job === 'pay' ? (
        <form onSubmit={submit('sub.pay', t('Payment saved', 'পেমেন্ট সেভ হয়েছে'), (f) => ({ amount: Number(f.get('amount')), months: Number(f.get('months')), method: f.get('method'), txn: f.get('txn'), paidOn: f.get('paidOn') }))}>
          <p className="ad-muted">{t('Write down money that has already reached you. Nothing is charged from here.', 'যে টাকা হাতে এসেছে সেটি লিখুন। এখান থেকে টাকা কাটা হয় না।')}</p>
          <label className="ad-field">{t('Months', 'মাস')}<input className="ad-input" name="months" type="number" min={1} max={36} required defaultValue={1} /></label>
          <label className="ad-field">{t('Amount in taka', 'টাকার পরিমাণ')}<input className="ad-input" name="amount" type="number" min={1} max={10000000} required defaultValue={r.price || undefined} /></label>
          <label className="ad-field">{t('Paid by', 'মাধ্যম')}<select className="ad-select" name="method">{PAY_METHODS.map((m) => <option key={m} value={m}>{p(PAY_NAME[m])}</option>)}</select></label>
          <label className="ad-field">{t('Transaction ID (not needed for cash)', 'ট্রানজেকশন আইডি (ক্যাশে লাগে না)')}<input className="ad-input" name="txn" maxLength={60} autoComplete="off" /></label>
          <label className="ad-field">{t('Paid on', 'তারিখ')}<input className="ad-input" name="paidOn" type="date" max={today} defaultValue={today} required /></label>
          <button type="submit" className="ad-btn ad-btn--primary ad-w-full" disabled={busy}>{t('Save payment', 'পেমেন্ট সেভ করুন')}</button>
        </form>
      ) : job === 'extend' ? (
        <form onSubmit={submit('sub.extend', t('Extended', 'মেয়াদ বেড়েছে'), (f) => ({ days: Number(f.get('days')), reason: f.get('reason') }))}>
          <label className="ad-field">{t('Days', 'দিন')}<input className="ad-input" name="days" type="number" min={1} max={366} required defaultValue={7} /></label>
          <label className="ad-field">{t('Reason', 'কারণ')}<input className="ad-input" name="reason" required minLength={3} maxLength={200} /></label>
          <button type="submit" className="ad-btn ad-btn--primary ad-w-full" disabled={busy}>{t('Extend', 'মেয়াদ বাড়ান')}</button>
        </form>
      ) : (
        <form onSubmit={submit('sub.plan', t('Plan changed', 'প্ল্যান বদলেছে'), (f) => ({ plan, modules: PLANS[plan].modules ? (f.getAll('modules') as Module[]) : [] }))}>
          <label className="ad-field">{t('Plan', 'প্ল্যান')}<select className="ad-select" value={plan} onChange={(e) => setPlan(e.target.value as Plan)}>{PLANS_FOR[r.kind].map((x) => <option key={x} value={x}>{p(PLANS[x].name)}, {money(PLANS[x].price)}</option>)}</select></label>
          {PLANS[plan].modules ? <fieldset className="ad-checks"><legend>{t('Parts', 'অংশ')}</legend>{MODULE_IDS.map((m) => <label key={m}><input type="checkbox" name="modules" value={m} defaultChecked={r.modules.includes(m)} />{p(MODULES[m])}</label>)}</fieldset> : null}
          <button type="submit" className="ad-btn ad-btn--primary ad-w-full" disabled={busy}>{t('Change plan', 'প্ল্যান বদলান')}</button>
        </form>
      )}
    </Drawer>
  );
};

export default SubDrawer;
