import { useState, type FormEvent, type InputHTMLAttributes } from 'react';
import { DISTRICTS, DOCTOR_FIELDS, LISTING_TYPES, TYPE_NAME, districtName, type DirectoryDoctor, type DoctorField, type Listing } from '../../lib/directory';
import { Drawer } from './ui';
import { useAdmin } from './useAdmin';

type Save = (fields: Record<string, unknown>) => Promise<unknown>;

/** Adds a place or changes one. An unknown field is left empty, never guessed. */
export const ListingForm = ({ row, onSave, onClose }: { row?: Listing; onSave: Save; onClose: () => void }) => {
  const { t, p } = useAdmin();
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const ok = await onSave({ ...Object.fromEntries(['name', 'nameBn', 'type', 'district', 'upazila', 'address', 'phones', 'website', 'hours', 'lat', 'lng'].map((k) => [k, String(f.get(k) ?? '')])), hasEmergency: f.has('hasEmergency'), isPublic: f.has('isPublic') });
    setBusy(false);
    if (ok) onClose();
  };
  const field = (name: keyof Listing, label: string, rest: InputHTMLAttributes<HTMLInputElement> = {}) => <label className="ad-field">{label}<input className="ad-input" name={name} defaultValue={row ? String(row[name]) : ''} {...rest} /></label>;
  return (
    <Drawer title={row ? t('Edit the listing', 'তালিকা বদলান') : t('Add a place', 'জায়গা যোগ করুন')} onClose={onClose}>
      <form onSubmit={submit}>
        <p className="ad-muted">{t('Leave empty what you do not know for certain.', 'যা নিশ্চিত জানেন না তা ফাঁকা রাখুন।')}</p>
        {field('name', t('Name (English)', 'নাম (ইংরেজি)'), { required: true, minLength: 2, maxLength: 140 })}
        {field('nameBn', t('Name (Bangla)', 'নাম (বাংলা)'), { maxLength: 140, lang: 'bn' })}
        <label className="ad-field">{t('Type', 'ধরন')}<select className="ad-select" name="type" defaultValue={row?.type ?? 'clinic'}>{LISTING_TYPES.map((x) => <option key={x} value={x}>{p(TYPE_NAME[x])}</option>)}</select></label>
        <label className="ad-field">{t('District', 'জেলা')}<select className="ad-select" name="district" defaultValue={row?.district ?? 'Dhaka'}>{DISTRICTS.map((d) => <option key={d} value={d}>{p(districtName(d))}</option>)}</select></label>
        {field('upazila', t('Upazila or area', 'উপজেলা বা এলাকা'), { maxLength: 60 })}{field('address', t('Address', 'ঠিকানা'), { maxLength: 200 })}
        <label className="ad-field">{t('Phones, with commas between', 'ফোন, কমা দিয়ে')}<input className="ad-input" name="phones" defaultValue={row?.phones.join(', ')} /></label>
        {field('website', t('Website', 'ওয়েবসাইট'), { maxLength: 200 })}{field('hours', t('Hours', 'সময়'), { maxLength: 120 })}
        {field('lat', t('Latitude', 'অক্ষাংশ'), { required: true, inputMode: 'decimal' })}{field('lng', t('Longitude', 'দ্রাঘিমাংশ'), { required: true, inputMode: 'decimal' })}
        <fieldset className="ad-checks"><legend>{t('Also', 'আরও')}</legend><label><input type="checkbox" name="isPublic" defaultChecked={row?.isPublic} />{t('Government', 'সরকারি')}</label><label><input type="checkbox" name="hasEmergency" defaultChecked={row?.hasEmergency} />{t('Emergency department', 'জরুরি বিভাগ')}</label></fieldset>
        <button type="submit" className="ad-btn ad-btn--primary ad-w-full" disabled={busy}>{t('Save', 'সেভ করুন')}</button>
      </form>
    </Drawer>
  );
};

export const PersonForm = ({ row, onSave, onClose }: { row: DirectoryDoctor; onSave: Save; onClose: () => void }) => {
  const { t, p } = useAdmin();
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    const ok = await onSave(Object.fromEntries(new FormData(e.currentTarget)));
    setBusy(false);
    if (ok) onClose();
  };
  const field = (name: keyof DirectoryDoctor, label: string, max: number) => <label className="ad-field">{label}<input className="ad-input" name={name} maxLength={max} required={name === 'name'} defaultValue={String(row[name])} /></label>;
  return (
    <Drawer title={t('Edit the doctor', 'ডাক্তারের তথ্য বদলান')} onClose={onClose}>
      <form onSubmit={submit}>
        {field('name', t('Name (English)', 'নাম (ইংরেজি)'), 100)}{field('nameBn', t('Name (Bangla)', 'নাম (বাংলা)'), 100)}
        <label className="ad-field">{t('Field', 'বিষয়')}<select className="ad-select" name="specialty" defaultValue={row.specialty}><option value="">{t('Not known', 'জানা নেই')}</option>{(Object.keys(DOCTOR_FIELDS) as DoctorField[]).map((k) => <option key={k} value={k}>{p([DOCTOR_FIELDS[k][0], DOCTOR_FIELDS[k][1]])}</option>)}</select></label>
        {field('department', t('Department', 'বিভাগ'), 100)}{field('post', t('Post', 'পদ'), 100)}{field('degrees', t('Degrees', 'ডিগ্রি'), 160)}{field('bmdc', t('BMDC number, only from the doctor or the register', 'বিএমডিসি নম্বর, শুধু ডাক্তার বা রেজিস্টার থেকে'), 12)}
        <button type="submit" className="ad-btn ad-btn--primary ad-w-full" disabled={busy}>{t('Save', 'সেভ করুন')}</button>
      </form>
    </Drawer>
  );
};
