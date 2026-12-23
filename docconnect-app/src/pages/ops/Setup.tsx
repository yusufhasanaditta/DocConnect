import { useState, type FormEvent } from 'react';
import { Check, Trash2 } from 'lucide-react';
import { Chip } from '../../components/care/CareBits';
import OpsPage from '../../components/ops/OpsPage';
import { MODULES, MODULE_IDS, ORG_TONES, PLANS, PLAN_IDS } from '../../data/plans';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { useToast } from '../../hooks/useToast';
import type { Module, PriceLine } from '../../lib/clinicTypes';

const split = (v: unknown) => String(v ?? '').split(',').map((x) => x.trim()).filter(Boolean);

const Setup = () => {
  const { t, p, n, money } = useLang();
  const { act, org } = useOps();
  const toast = useToast();
  const [services, setServices] = useState<PriceLine[]>(org.services);
  const saved = () => toast(t('Saved', 'সংরক্ষিত'));
  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (await act({ type: 'org.save', patch: { name: String(f.get('name')), tagline: String(f.get('tagline')), tone: String(f.get('tone')), departments: split(f.get('departments')), rooms: split(f.get('rooms')) } })) saved();
  };
  const saveServices = async (e: FormEvent) => {
    e.preventDefault();
    if (await act({ type: 'org.save', patch: { services } })) saved();
  };
  const flip = (m: Module) => act({ type: 'org.save', patch: { modules: org.modules.includes(m) ? org.modules.filter((x) => x !== m) : [...org.modules, m] } });
  const edit = (i: number, next: Partial<PriceLine>) => setServices(services.map((s, k) => (k === i ? { ...s, ...next } : s)));
  return (
    <OpsPage title={t('Clinic setup', 'ক্লিনিক সেটআপ')}>
      <div className="ops-split">
        <form className="c-card c-form" onSubmit={save}>
          <h2 className="c-h2">{t('Name and look', 'নাম ও চেহারা')}</h2>
          <label className="c-field"><span>{t('Name', 'নাম')}</span><input className="form-input" name="name" required maxLength={80} defaultValue={org.name} /></label>
          <label className="c-field"><span>{t('Line under the name', 'নামের নিচের লেখা')}</span><input className="form-input" name="tagline" maxLength={120} defaultValue={org.tagline} /></label>
          <fieldset><legend>{t('Colour on slips and prescriptions', 'স্লিপ ও প্রেসক্রিপশনের রং')}</legend><div className="tone-row">{Object.entries(ORG_TONES).map(([id, hex]) => <label key={id} style={{ background: hex }}><input type="radio" name="tone" value={id} defaultChecked={org.tone === id} className="sr-only" /><span className="sr-only">{id}</span><Check size={20} aria-hidden="true" /></label>)}</div></fieldset>
          <label className="c-field"><span>{t('Departments, with commas', 'বিভাগ, কমা দিয়ে')}</span><textarea className="form-input" name="departments" rows={3} defaultValue={org.departments.join(', ')} /></label>
          <label className="c-field"><span>{t('Rooms, with commas', 'রুম, কমা দিয়ে')}</span><textarea className="form-input" name="rooms" rows={2} defaultValue={org.rooms.join(', ')} /></label>
          <button type="submit" className="c-btn c-btn--primary">{t('Save', 'রাখুন')}</button>
        </form>
        <div className="c-form">
          <form className="c-card c-form" onSubmit={saveServices}>
            <h2 className="c-h2">{t('Services and prices', 'সেবা ও দাম')}</h2>
            {services.map((s, i) => (
              <div key={s.id} className="line-edit">
                <input className="form-input" aria-label={t('Service', 'সেবা')} required maxLength={80} value={s.name} onChange={(e) => edit(i, { name: e.target.value })} />
                <input className="form-input" aria-label={t('Price', 'দাম')} type="number" inputMode="numeric" min={0} max={1000000} required value={s.price} onChange={(e) => edit(i, { price: Number(e.target.value) })} />
                <button type="button" className="icon-btn" aria-label={t(`Remove ${s.name}`, `${s.name} বাদ দিন`)} onClick={() => setServices(services.filter((x) => x !== s))}><Trash2 size={17} /></button>
              </div>
            ))}
            <div className="two-col"><button type="button" className="c-btn c-btn--soft" onClick={() => setServices([...services, { id: crypto.randomUUID(), name: '', price: 0 }])}>{t('Add a service', 'সেবা যোগ')}</button><button type="submit" className="c-btn c-btn--primary">{t('Save', 'রাখুন')}</button></div>
          </form>
          <section className="c-card">
            <h2 className="c-h2">{t('Parts of the clinic', 'ক্লিনিকের অংশ')}</h2>
            {MODULE_IDS.map((m) => <label key={m} className="c-switch"><span>{p(MODULES[m])}</span><input type="checkbox" checked={org.modules.includes(m)} onChange={() => flip(m)} /></label>)}
          </section>
          <section className="c-form">
            <h2 className="c-h2">{t('Plan', 'প্ল্যান')}</h2>
            {PLAN_IDS.map((id) => (
              <article key={id} className="c-card">
                <div className="c-head"><h2>{p(PLANS[id].name)}</h2><strong>{PLANS[id].price ? `${money(PLANS[id].price)} ${t('a month', 'মাসে')}` : t('Free', 'ফ্রি')}</strong></div>
                <p className="c-sub">{p(PLANS[id].note)}. {t(`${PLANS[id].staff} staff`, `${n(PLANS[id].staff)} জন কর্মী`)}</p><br />
                {org.plan === id ? <Chip tone="now" label={t('Your plan', 'আপনার প্ল্যান')} /> : <button type="button" className="c-btn c-btn--soft" onClick={async () => { if (await act({ type: 'org.plan', plan: id })) saved(); }}>{t('Switch to this', 'এটি নিন')}</button>}
              </article>
            ))}
            <p className="c-hint">{t('Sample prices. Nothing is charged, because no payment gateway is connected.', 'নমুনা দাম। কোনো টাকা কাটা হয় না, কারণ পেমেন্ট গেটওয়ে যুক্ত নেই।')}</p>
          </section>
        </div>
      </div>
    </OpsPage>
  );
};

export default Setup;
