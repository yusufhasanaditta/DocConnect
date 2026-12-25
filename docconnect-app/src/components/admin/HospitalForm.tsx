import { useState, type FormEvent } from 'react';
import { AREAS, type AreaId } from '../../data/careData';
import { MODULES, MODULE_IDS, ORG_KINDS, PLANS, PLANS_FOR } from '../../data/plans';
import { errorText } from '../../lib/careErrors';
import type { GivenLogin } from '../../lib/careClient';
import type { Module, OrgKind, Plan, TenantRow } from '../../lib/clinicTypes';
import { Drawer, KeyVal } from './ui';
import { useAdmin } from './useAdmin';

/** Adds a hospital, or changes the details of one that is here already. */
const HospitalForm = ({ org, onClose }: { org?: TenantRow; onClose: () => void }) => {
  const { t, p, lang, run, ask, show } = useAdmin();
  const [kind, setKind] = useState<OrgKind>(org?.kind ?? 'hospital');
  const [plan, setPlan] = useState<Plan>(org?.plan ?? 'hospital');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [login, setLogin] = useState<GivenLogin | null>(null);
  const canPick = org ? PLANS[plan].modules : kind === 'hospital' || kind === 'clinic';
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const [name, regNo, area] = ['name', 'regNo', 'area'].map((k) => String(f.get(k)).trim());
    const modules = f.getAll('modules') as Module[];
    setBusy(true);
    setError('');
    if (org) {
      if (await run({ type: 'admin.org', orgId: org.id, name, regNo, area: area as AreaId, plan, modules }, t('Saved', 'সেভ হয়েছে'))) onClose();
    } else {
      try {
        setLogin(await ask<GivenLogin>('admin/org', { name, regNo, area, kind, modules, owner: f.get('owner'), phone: f.get('phone') }));
        show(t('Hospital added', 'হাসপাতাল যোগ হয়েছে'));
      } catch (x) { setError(errorText(x)[lang === 'bn' ? 1 : 0]); }
    }
    setBusy(false);
  };
  if (login) {
    return (
      <Drawer title={t('Give this to the owner', 'মালিককে এটি দিন')} onClose={onClose} footer={<button type="button" className="ad-btn ad-btn--primary" onClick={onClose}>{t('Done', 'হয়েছে')}</button>}>
        <KeyVal rows={[[t('Sign-in name', 'সাইন ইন নাম'), login.username ?? ''], [t('First password', 'প্রথম পাসওয়ার্ড'), login.password || t('Not needed on the sample site', 'নমুনা সাইটে লাগে না')]]} />
        <p className="ad-muted">{t('The password is shown only this once. The owner must choose a new one at the first sign-in.', 'পাসওয়ার্ডটি শুধু একবারই দেখানো হচ্ছে। প্রথমবার সাইন ইন করেই মালিককে নতুন পাসওয়ার্ড দিতে হবে।')}</p>
      </Drawer>
    );
  }
  return (
    <Drawer title={org ? t('Edit details', 'তথ্য বদলান') : t('Add a hospital', 'হাসপাতাল যোগ করুন')} onClose={onClose}>
      <form onSubmit={submit}>
        <label className="ad-field">{t('Name', 'নাম')}<input className="ad-input" name="name" required maxLength={80} defaultValue={org?.name} /></label>
        {org ? (
          <label className="ad-field">{t('Plan', 'প্ল্যান')}<select className="ad-select" value={plan} onChange={(e) => setPlan(e.target.value as Plan)}>{PLANS_FOR[org.kind].map((x) => <option key={x} value={x}>{p(PLANS[x].name)}</option>)}</select></label>
        ) : <label className="ad-field">{t('Kind', 'ধরন')}<select className="ad-select" value={kind} onChange={(e) => setKind(e.target.value as OrgKind)}>{Object.entries(ORG_KINDS).map(([k, name]) => <option key={k} value={k}>{p(name)}</option>)}</select></label>}
        <label className="ad-field">{t('Area', 'এলাকা')}<select className="ad-select" name="area" defaultValue={org?.area ?? 'dhanmondi'}>{Object.entries(AREAS).map(([k, a]) => <option key={k} value={k}>{p(a.name)}</option>)}</select></label>
        <label className="ad-field">{t('Licence or BMDC number', 'লাইসেন্স বা বিএমডিসি নম্বর')}<input className="ad-input" name="regNo" required={!org} minLength={4} maxLength={40} defaultValue={org?.regNo} /></label>
        {canPick ? <fieldset className="ad-checks"><legend>{t('Parts', 'অংশ')}</legend>{MODULE_IDS.map((m) => <label key={m}><input type="checkbox" name="modules" value={m} defaultChecked={org ? org.modules.includes(m) : true} />{p(MODULES[m])}</label>)}</fieldset> : null}
        {org ? null : <>
          <label className="ad-field">{t('Owner’s name', 'মালিকের নাম')}<input className="ad-input" name="owner" required maxLength={60} /></label>
          <label className="ad-field">{t('Owner’s mobile number', 'মালিকের মোবাইল নম্বর')}<input className="ad-input" name="phone" type="tel" inputMode="numeric" required pattern="01[3-9][0-9]{8}" placeholder="01XXXXXXXXX" /></label>
        </>}
        {error ? <p className="ad-gate-error" role="alert">{error}</p> : null}
        <button type="submit" className="ad-btn ad-btn--primary ad-w-full" disabled={busy}>{org ? t('Save', 'সেভ করুন') : t('Add', 'যোগ করুন')}</button>
      </form>
    </Drawer>
  );
};

export default HospitalForm;
