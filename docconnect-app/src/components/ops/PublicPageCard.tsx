import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { errorText } from '../../lib/careErrors';
import type { DirectoryDoctor, Listing } from '../../lib/directory';

interface Own { listings: Listing[]; doctors: DirectoryDoctor[] }

/** The page patients find on the map, for an owner whose claim was approved.
 *  Nothing shows for a clinic that has none. */
const PublicPageCard = () => {
  const { t, lang } = useLang();
  const { ask, mode } = useCare();
  const toast = useToast();
  const [own, setOwn] = useState<Own>();
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (mode !== 'server') return undefined;
    let live = true;
    ask<Own>('listing').then((x) => { if (live) setOwn(x); }, () => undefined);
    return () => { live = false; };
  }, [mode, ask]);
  const save = (id: string) => async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    try {
      setOwn(await ask<Own>('listing', { id, fields: { ...Object.fromEntries(['nameBn', 'address', 'phones', 'website', 'hours'].map((k) => [k, String(f.get(k) ?? '')])), hasEmergency: f.has('hasEmergency') } }));
      toast(t('Your public page is changed', 'আপনার পাবলিক পাতা বদলেছে'));
    } catch (x) { toast(errorText(x)[lang === 'bn' ? 1 : 0]); }
    setBusy(false);
  };
  return own?.listings.map((x) => (
    <form key={x.id} className="c-card c-form" onSubmit={save(x.id)}>
      <h2 className="c-h2">{t('Your page on the map', 'ম্যাপে আপনার পাতা')}</h2>
      <p className="c-sub">{x.name}. <Link to={`/place/${x.slug}`}>{t('See it', 'দেখুন')}</Link>. {t('To change the English name or the place on the map, ask DocConnect.', 'ইংরেজি নাম বা ম্যাপের জায়গা বদলাতে ডককানেক্টকে বলুন।')}</p>
      <label className="c-field"><span>{t('Name in Bangla', 'বাংলা নাম')}</span><input className="form-input" name="nameBn" lang="bn" maxLength={140} defaultValue={x.nameBn} /></label>
      <label className="c-field"><span>{t('Address', 'ঠিকানা')}</span><input className="form-input" name="address" maxLength={200} defaultValue={x.address} /></label>
      <label className="c-field"><span>{t('Phones, with commas', 'ফোন, কমা দিয়ে')}</span><input className="form-input" name="phones" defaultValue={x.phones.join(', ')} /></label>
      <label className="c-field"><span>{t('Website', 'ওয়েবসাইট')}</span><input className="form-input" name="website" maxLength={200} defaultValue={x.website} /></label>
      <label className="c-field"><span>{t('Opening hours', 'খোলার সময়')}</span><input className="form-input" name="hours" maxLength={120} defaultValue={x.hours} /></label>
      <label className="c-switch"><span>{t('We have an emergency department', 'আমাদের জরুরি বিভাগ আছে')}</span><input type="checkbox" name="hasEmergency" defaultChecked={x.hasEmergency} /></label>
      <button type="submit" className="c-btn c-btn--primary" disabled={busy}>{t('Save', 'রাখুন')}</button>
    </form>
  )) ?? null;
};

export default PublicPageCard;
