import { useState, type FormEvent } from 'react';
import { Check, Trash2 } from 'lucide-react';
import OpsPage from '../../components/ops/OpsPage';
import PublicPageCard from '../../components/ops/PublicPageCard';
import { ORG_TONES } from '../../data/plans';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { useToast } from '../../hooks/useToast';
import { dhakaDate } from '../../lib/careSlots';
import type { PriceLine } from '../../lib/clinicTypes';

const split = (v: unknown) => String(v ?? '').split(',').map((x) => x.trim()).filter(Boolean);

const Setup = () => {
  const { t, day, money } = useLang();
  const { view, act, org, post } = useOps();
  const prices = view.priceLog.slice(0, 20);
  const toast = useToast();
  const [services, setServices] = useState<PriceLine[]>(org.services);
  const saved = () => toast(t('Saved', 'সংরক্ষিত'));
  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (await act({ type: 'org.save', patch: { name: String(f.get('name')), tagline: String(f.get('tagline')), tone: String(f.get('tone')), departments: split(f.get('departments')), rooms: split(f.get('rooms')), phone: String(f.get('phone')), ...(post.main && org.modules.includes('wards') ? { overrideBeds: f.has('overrideBeds') } : {}) } })) saved();
  };
  const saveServices = async (e: FormEvent) => {
    e.preventDefault();
    if (await act({ type: 'org.save', patch: { services } })) saved();
  };
  const edit = (i: number, next: Partial<PriceLine>) => setServices(services.map((s, k) => (k === i ? { ...s, ...next } : s)));
  return (
    <OpsPage title={t('Clinic setup', 'ক্লিনিক সেটআপ')}>
      <div className="ops-split">
        <form className="c-card c-form" onSubmit={save}>
          <h2 className="c-h2">{t('Name and look', 'নাম ও চেহারা')}</h2>
          <label className="c-field"><span>{t('Name', 'নাম')}</span><input className="form-input" name="name" required maxLength={80} defaultValue={org.name} /></label>
          <label className="c-field"><span>{t('Line under the name', 'নামের নিচের লেখা')}</span><input className="form-input" name="tagline" maxLength={120} defaultValue={org.tagline} /></label>
          <label className="c-field"><span>{t('Phone, for slips and patients', 'ফোন, স্লিপ ও রোগীর জন্য')}</span><input className="form-input" name="phone" type="tel" inputMode="numeric" pattern="01[0-9]{9}" title={t('11 digits, starting with 01', '০১ দিয়ে শুরু ১১ সংখ্যা')} defaultValue={org.phone} /></label>
          <fieldset><legend>{t('Colour on slips and prescriptions', 'স্লিপ ও প্রেসক্রিপশনের রং')}</legend><div className="tone-row">{Object.entries(ORG_TONES).map(([id, hex]) => <label key={id} style={{ background: hex }}><input type="radio" name="tone" value={id} defaultChecked={org.tone === id} className="sr-only" /><span className="sr-only">{id}</span><Check size={20} aria-hidden="true" /></label>)}</div></fieldset>
          <label className="c-field"><span>{t('Departments, with commas', 'বিভাগ, কমা দিয়ে')}</span><textarea className="form-input" name="departments" rows={3} defaultValue={org.departments.join(', ')} /></label>
          <label className="c-field"><span>{t('Rooms, with commas', 'রুম, কমা দিয়ে')}</span><textarea className="form-input" name="rooms" rows={2} defaultValue={org.rooms.join(', ')} /></label>
          {post.main && org.modules.includes('wards') ? <><label className="c-switch"><span>{t('In an emergency, give a bed before payment', 'জরুরি হলে টাকার আগেই বেড দেওয়া যাবে')}</span><input type="checkbox" name="overrideBeds" defaultChecked={org.overrideBeds} /></label><p className="c-hint">{t('A reason must be written, the bill stays due, and it goes into the log.', 'কারণ লিখতে হবে, বিল বাকি থাকবে, আর লগে উঠবে।')}</p></> : null}
          <button type="submit" className="c-btn c-btn--primary">{t('Save', 'রাখুন')}</button>
        </form>
        <div className="c-form">
          <PublicPageCard />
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
            <h2 className="c-h2">{t('Price changes', 'দাম বদলের ইতিহাস')}</h2>
            {prices.length ? <ul className="queue-list">{prices.map((x) => <li key={x.id}><span><strong>{x.what}</strong><small>{day(dhakaDate(x.at))}, {x.by}</small></span><span>{money(x.was)} → <b>{money(x.now)}</b></span></li>)}</ul> : <p className="c-sub">{t('No price has changed yet.', 'এখনো কোনো দাম বদলায়নি।')}</p>}
            <p className="c-hint">{t('Bills already made keep their old price.', 'আগের বিলে আগের দামই থাকে।')}</p>
          </section>
        </div>
      </div>
    </OpsPage>
  );
};

export default Setup;
