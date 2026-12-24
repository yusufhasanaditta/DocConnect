import { useState, type FormEvent, type ReactNode } from 'react';
import { Pill, PlusCircle, Search } from 'lucide-react';
import { DRUGS, FORM_UNIT, drugName, registerDrugs, type Drug, type Form } from '../../data/drugs';
import { useCare } from '../../context/careContext';
import { useMedicines } from '../../hooks/useMedicines';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { FORM_NAME } from '../../lib/clinicText';
import { Chip } from '../care/CareBits';
import Sheet from '../doctor/Sheet';
import MedicineInfo from './MedicineInfo';

const SuggestSheet = ({ drug, brand, onClose }: { drug?: Drug; brand: string; onClose: () => void }) => {
  const { t, p } = useLang();
  const { act } = useCare();
  const toast = useToast();
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (await act({ type: 'med.suggest', id: drug?.id, note: f.note, drug: { brand: f.brand, generic: f.generic, strength: f.strength, form: f.form as Form, maker: f.maker, use: f.use, price: Number(f.price || 0) } })) { toast(t('Sent. It joins the list once an admin agrees', 'পাঠানো হয়েছে। অ্যাডমিন রাজি হলে তালিকায় আসবে')); onClose(); }
  };
  const line = (name: string, label: string, value = '', required = false, max = 100) => <label className="c-field"><span>{label}</span><input className="form-input" name={name} defaultValue={value} required={required} maxLength={max} autoComplete="off" /></label>;
  return (
    <Sheet title={drug ? t('Correct this medicine', 'এই ওষুধের তথ্য ঠিক করুন') : t('Add a missing medicine', 'তালিকায় নেই এমন ওষুধ')} onClose={onClose} footer={<button type="submit" form="med-suggest" className="c-btn c-btn--primary c-btn--block">{t('Send for approval', 'অনুমোদনের জন্য পাঠান')}</button>}>
      <form id="med-suggest" className="c-form" onSubmit={submit}>
        {line('brand', t('Brand name', 'ব্র্যান্ড নাম'), drug?.brand ?? brand, true, 80)}
        {line('generic', t('Generic name', 'জেনেরিক নাম'), drug?.generic, true, 160)}
        <div className="two-col">{line('strength', t('Strength', 'মাত্রা'), drug?.strength, false, 80)}<label className="c-field"><span>{t('Form', 'ধরন')}</span><select className="form-input" name="form" defaultValue={drug?.form ?? 'tablet'}>{(Object.keys(FORM_UNIT) as Form[]).map((f) => <option key={f} value={f}>{p(FORM_NAME[f])}</option>)}</select></label></div>
        {line('maker', t('Made by', 'প্রস্তুতকারক'), drug?.maker, true)}
        <label className="c-field"><span>{t('Price of one, in taka', 'একটির দাম, টাকা')}</span><input className="form-input" type="number" name="price" inputMode="decimal" min={0} step="0.01" defaultValue={drug?.price || ''} /></label>
        {line('use', t('What it is for', 'কীসের জন্য'), drug?.use, false, 300)}
        {line('note', t('Where you saw this', 'কোথায় দেখেছেন'), '', false, 300)}
      </form>
    </Sheet>
  );
};

/** The full medicine list: search, read, and report what is missing or wrong. */
const MedicineBook = ({ action, extra }: { action?: (drug: Drug, close: () => void) => ReactNode; extra?: (drug: Drug) => ReactNode }) => {
  const { t, p, n, money } = useLang();
  const { view } = useCare();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Drug>();
  const [suggest, setSuggest] = useState<{ drug?: Drug }>();
  const { items, sources, count, busy, failed } = useMedicines({ q: query });
  const mayAdd = view.me.role === 'doctor' || Boolean(view.post?.areas.includes('pharmacy'));
  const list = query.trim() ? items : DRUGS;
  const mine = view.medFixes.filter((x) => x.byId === view.me.id);
  return (
    <div className="c-form med-book">
      <div className="care-searchbar"><Search size={18} aria-hidden="true" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Brand or generic name', 'ব্র্যান্ড বা জেনেরিক নাম')} aria-label={t('Find a medicine', 'ওষুধ খুঁজুন')} autoComplete="off" /></div>
      <p className="c-sub" role="status">{query.trim() ? busy && !items.length ? t('Searching…', 'খোঁজা হচ্ছে…') : failed ? t('The full list did not open. Showing everyday medicines only.', 'পুরো তালিকা খোলেনি। শুধু সাধারণ ওষুধ দেখানো হচ্ছে।') : t(`${items.length} shown from ${count.toLocaleString('en')} medicines`, `${n(count.toLocaleString('en'))}টি ওষুধ থেকে ${n(items.length)}টি`) : t('Everyday medicines. Type to search the full Bangladesh list.', 'সাধারণ ওষুধ। বাংলাদেশের পুরো তালিকা খুঁজতে লিখুন।')}</p>
      <ul className="med-list">
        {list.map((d) => (
          <li key={d.id}><button type="button" onClick={() => { registerDrugs([d]); setOpen(d); }}><Pill size={18} aria-hidden="true" /><span><strong lang="en">{drugName(d)}</strong><small><span lang="en">{d.generic}</span>, {p(FORM_NAME[d.form])}</small>{d.maker ? <small lang="en">{d.maker}</small> : null}</span><span className="med-price">{d.price ? <b>{money(d.price)}</b> : <small>{t('No price', 'দাম নেই')}</small>}{d.price && d.priceDate ? <small>{n(d.priceDate)}</small> : null}</span></button>{extra?.(d)}</li>
        ))}
      </ul>
      {!list.length && !busy ? <p className="c-empty">{t('Nothing by that name.', 'এই নামে কিছু নেই।')}</p> : null}
      {mayAdd ? <button type="button" className="c-btn c-btn--soft" onClick={() => setSuggest({})}><PlusCircle size={18} aria-hidden="true" /> {t('Add a missing medicine', 'তালিকায় নেই এমন ওষুধ')}</button> : null}
      {mine.length ? <section><h3 className="c-h2">{t('What you sent', 'আপনি যা পাঠিয়েছেন')}</h3><ul className="med-list">{mine.slice(0, 20).map((x) => <li key={x.id} className="med-sent"><span><strong lang="en">{drugName(x.drug)}</strong><small lang="en">{x.drug.generic}</small></span><Chip tone={x.status === 'yes' ? 'open' : x.status === 'no' ? 'full' : 'busy'} label={x.status === 'yes' ? t('In the list', 'তালিকায় আছে') : x.status === 'no' ? t('Not accepted', 'গৃহীত হয়নি') : t('Waiting', 'অপেক্ষায়')} /></li>)}</ul></section> : null}
      {sources.length ? <details className="med-more"><summary>{t('Where this list comes from', 'তালিকাটি কোথা থেকে')}</summary>{sources.map((s) => <p key={s.id} className="c-hint"><a href={s.url} target="_blank" rel="noreferrer">{s.name}</a>, {s.date}. {s.licence}.</p>)}<p className="c-hint">{t('Old prices are for reference. Each pharmacy sets its own.', 'পুরোনো দাম শুধু ধারণার জন্য। প্রতিটি ফার্মেসির দাম আলাদা।')}</p></details> : null}
      {open ? <MedicineInfo drug={open} onClose={() => setOpen(undefined)} footer={action || mayAdd ? <div className="two-col">{action?.(open, () => setOpen(undefined))}{mayAdd ? <button type="button" className="c-btn c-btn--quiet" onClick={() => { setSuggest({ drug: open }); setOpen(undefined); }}>{t('Something is wrong', 'তথ্যে ভুল আছে')}</button> : null}</div> : undefined} /> : null}
      {suggest ? <SuggestSheet drug={suggest.drug} brand={query} onClose={() => setSuggest(undefined)} /> : null}
    </div>
  );
};

export default MedicineBook;
