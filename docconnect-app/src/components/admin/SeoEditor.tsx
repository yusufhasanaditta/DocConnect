import { useState, type FormEvent } from 'react';
import type { SeoFields, SeoPage } from '../../lib/siteTypes';
import { ISSUE_NAME } from './siteNames';
import { Drawer, Pill } from './ui';
import { useAdmin } from './useAdmin';

const BEST = { title: 60, description: 160 };

/** One page's words for search engines, beside how they will look. */
const SeoEditor = ({ page, siteUrl, onSave, onClose }: { page: SeoPage; siteUrl: string; onSave: (fields: SeoFields) => Promise<unknown>; onClose: () => void }) => {
  const { t, p, n } = useAdmin();
  const [f, setF] = useState<SeoFields>(page.own);
  const [busy, setBusy] = useState(false);
  const put = (k: keyof SeoFields) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const title = [f.title || (page.own.title ? '' : page.used.title.split(' | ').slice(0, page.own.titleBn ? -1 : undefined).join(' | ')), f.titleBn].filter(Boolean).join(' | ') || page.name;
  const description = f.description || (page.own.description ? '' : page.used.description);
  const image = f.image || page.used.image;
  const count = (v: string, best: number) => <em className={v.length > best ? 'is-long' : ''}>{t(`${v.length} of about ${best}`, `${n(v.length)}, ভালো হয় ${n(best)} এর মধ্যে`)}</em>;
  const submit = async (e: FormEvent) => { e.preventDefault(); setBusy(true); if (await onSave(f)) onClose(); setBusy(false); };
  return (
    <Drawer title={page.name} onClose={onClose}>
      <p className="ad-muted"><a href={page.path} target="_blank" rel="noreferrer">{siteUrl.replace(/^https?:\/\//, '')}{page.path}</a></p>
      {page.issues.length ? <p className="ad-acts">{page.issues.map((x) => <Pill key={x} tone="amber">{p(ISSUE_NAME[x] ?? [x, x])}</Pill>)}</p> : null}
      <div className="seo-look"><h3>{t('In Google', 'গুগলে')}</h3><div className="seo-google"><small>{siteUrl.replace(/^https?:\/\//, '')}{page.path}</small><b>{title}</b><p>{description}</p></div>
        <h3>{t('On Facebook, WhatsApp and X', 'ফেসবুক, হোয়াটসঅ্যাপ ও এক্সে')}</h3><div className="seo-share"><img src={image.startsWith(siteUrl) ? image.slice(siteUrl.length) : image} alt="" width={72} height={72} /><span><b>{title}</b><small>{description}</small></span></div></div>
      <form onSubmit={submit}>
        <p className="ad-muted">{t('An empty field uses the words made from the page itself.', 'ফাঁকা রাখলে পাতার নিজের তথ্য থেকে লেখা বসে।')}</p>
        <label className="ad-field"><span>{t('Title (English)', 'শিরোনাম (ইংরেজি)')} {count(f.title, BEST.title)}</span><input className="ad-input" value={f.title} onChange={put('title')} maxLength={120} placeholder={page.used.title} /></label>
        <label className="ad-field"><span>{t('Title (Bangla)', 'শিরোনাম (বাংলা)')}</span><input className="ad-input" lang="bn" value={f.titleBn} onChange={put('titleBn')} maxLength={120} /></label>
        <label className="ad-field"><span>{t('Description', 'বিবরণ')} {count(f.description, BEST.description)}</span><textarea className="ad-input" rows={3} value={f.description} onChange={put('description')} maxLength={320} placeholder={page.used.description} /></label>
        <label className="ad-field">{t('Keywords (Google ignores these)', 'কিওয়ার্ড (গুগল এটি দেখে না)')}<input className="ad-input" value={f.keywords} onChange={put('keywords')} maxLength={300} placeholder={page.used.keywords} /></label>
        <label className="ad-field">{t('Canonical address', 'ক্যানোনিকাল ঠিকানা')}<input className="ad-input" value={f.canonical} onChange={put('canonical')} maxLength={300} placeholder={page.used.canonical} /></label>
        <label className="ad-field">{t('Search engines may', 'সার্চ ইঞ্জিন')}<select className="ad-select" value={f.robots} onChange={put('robots')}><option value="">{t('Show the page and follow links', 'পাতা দেখাবে ও লিংক ধরবে')}</option><option value="noindex, follow">{t('Not show the page', 'পাতা দেখাবে না')}</option><option value="noindex, nofollow">{t('Not show it or follow links', 'দেখাবে না, লিংকও ধরবে না')}</option>{['', 'noindex, follow', 'noindex, nofollow'].includes(f.robots) ? null : <option>{f.robots}</option>}</select></label>
        <label className="ad-field">{t('Share picture (address)', 'শেয়ারের ছবি (ঠিকানা)')}<input className="ad-input" value={f.image} onChange={put('image')} maxLength={300} placeholder={page.used.image} /></label>
        <button type="submit" className="ad-btn ad-btn--primary ad-w-full" disabled={busy}>{t('Save', 'সেভ করুন')}</button>
      </form>
    </Drawer>
  );
};

export default SeoEditor;
