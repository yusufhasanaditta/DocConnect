import { useState, type FormEvent } from 'react';
import { Check, Search, UserPlus, X } from 'lucide-react';
import { careDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { dhakaDate } from '../../lib/careSlots';
import { errorText } from '../../lib/careErrors';
import { itemDrug } from '../../lib/medicine';
import { drugName } from '../../data/drugs';
import { RELATION, readVitals } from '../../lib/clinicText';
import type { Link, Relation, Relative, ShareItem } from '../../lib/clinicTypes';
import type { Found } from '../../lib/linkRules';
import { Chip } from '../care/CareBits';
import Sheet from '../doctor/Sheet';

const RELATIONS = ['child', 'parent', 'spouse', 'sibling', 'other'] as const;
const SHARES: ShareItem[] = ['card', 'medicines', 'reports', 'visits'];

const SharePick = ({ value, onChange }: { value: ShareItem[]; onChange: (v: ShareItem[]) => void }) => {
  const { t } = useLang();
  const names: Record<ShareItem, string> = { card: t('Emergency card', 'জরুরি কার্ড'), medicines: t('Medicines', 'ওষুধ'), reports: t('Reports and vitals', 'রিপোর্ট ও মাপ'), visits: t('Visits', 'ভিজিট') };
  return <fieldset><legend>{t('What they may see of mine', 'আমার কী কী দেখবেন')}</legend><div className="kin-shares">{SHARES.map((x) => <button key={x} type="button" className={`c-pill${value.includes(x) ? ' is-on' : ''}`} aria-pressed={value.includes(x)} onClick={() => onChange(value.includes(x) ? value.filter((y) => y !== x) : [...value, x])}>{names[x]}</button>)}</div></fieldset>;
};

/** What one relative chose to show me. */
const RelativeSheet = ({ relative, link, onClose }: { relative: Relative; link: Link; onClose: () => void }) => {
  const { t, p, n, day } = useLang();
  const { view, act } = useCare();
  const [mine, setMine] = useState<ShareItem[]>(link.fromId === view.me.id ? link.fromShare : link.toShare);
  const meds = relative.rxs.flatMap((r) => r.items.map((i) => ({ key: `${r.id}${i.drugId}`, name: (itemDrug(i) ? drugName(itemDrug(i)!) : i.drugId), from: r.date })));
  const share = (next: ShareItem[]) => { setMine(next); act({ type: 'family.share', id: link.id, share: next }); };
  return (
    <Sheet title={relative.name} onClose={onClose}>
      <div className="c-form">
        <p className="c-sub">{p(RELATION[relative.relation])}, {relative.uid}</p>
        {relative.shares.length ? null : <p className="c-body">{t('They have not shared anything with you.', 'তিনি আপনাকে কিছু দেখার অনুমতি দেননি।')}</p>}
        {relative.person ? <p className="c-body">{t('Blood group', 'রক্তের গ্রুপ')} <b>{relative.person.blood || '?'}</b>{relative.person.conditions ? `, ${relative.person.conditions}` : ''}</p> : null}
        {meds.length ? <section><h3 className="c-h2">{t('Medicines', 'ওষুধ')}</h3><ul className="queue-list">{meds.slice(0, 12).map((m) => <li key={m.key}><span><strong>{m.name}</strong><small>{day(m.from)}</small></span></li>)}</ul></section> : null}
        {relative.vitals.length ? <section><h3 className="c-h2">{t('Vitals', 'মাপ')}</h3><ul className="queue-list">{[...relative.vitals].sort((a, b) => b.at - a.at).slice(0, 6).map((v) => <li key={v.id}><span><strong>{readVitals(v.vitals, t, n)}</strong><small>{day(dhakaDate(v.at))}</small></span></li>)}</ul></section> : null}
        {relative.visits.length ? <section><h3 className="c-h2">{t('Visits', 'ভিজিট')}</h3><ul className="queue-list">{relative.visits.slice(0, 8).map((v) => <li key={`${v.date}${v.time}${v.doctorId}`}><span><strong>{p(careDoctor(v.doctorId)?.name ?? ['', ''])}</strong><small>{day(v.date)}</small></span></li>)}</ul></section> : null}
        <SharePick value={mine} onChange={share} />
        <button type="button" className="c-btn c-btn--quiet c-danger" onClick={() => { act({ type: 'link.end', id: link.id }); onClose(); }}>{t('Disconnect', 'সংযোগ বন্ধ করুন')}</button>
      </div>
    </Sheet>
  );
};

/** Relatives who have an account of their own: search, ask, and both agree. */
const KinLinks = () => {
  const { t, p } = useLang();
  const { view, act, ask } = useCare();
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const [found, setFound] = useState<Found[]>();
  const [picked, setPicked] = useState<Found>();
  const [relation, setRelation] = useState<Relation>('child');
  const [share, setShare] = useState<ShareItem[]>(['card']);
  const [answering, setAnswering] = useState<Link>();
  const [open, setOpen] = useState('');
  const me = view.me.id;
  const live = view.links.filter((x) => (x.kind === 'desk' ? x.status === 'asked' && x.toId === me : x.status === 'asked' || (x.status === 'no' && x.fromId === me)));
  const search = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try { setFound((await ask<{ found: Found[] }>('people', { q: new FormData(e.currentTarget).get('q') })).found); } catch (x) { toast(p(errorText(x))); }
  };
  const close = () => { setAdding(false); setFound(undefined); setPicked(undefined); };
  const relative = view.relatives.find((x) => x.linkId === open);
  return (
    <section className="kin">
      <div className="c-head"><h2>{t('Joined accounts', 'যুক্ত অ্যাকাউন্ট')}</h2><button type="button" className="c-btn c-btn--soft" onClick={() => setAdding(true)}><UserPlus size={17} aria-hidden="true" /> {t('Find a relative', 'আত্মীয় খুঁজুন')}</button></div>
      {live.map((x) => (
        <div key={x.id} className="c-card c-form">
          <p className="c-body">{x.toId === me
            ? x.kind === 'desk' ? t(`${x.fromName} wants to add its records to your account.`, `${x.fromName} আপনার অ্যাকাউন্টে তাদের রেকর্ড যোগ করতে চায়।`) : t(`${x.fromName} asks to join as family.`, `${x.fromName} পরিবার হিসেবে যুক্ত হতে চান।`)
            : x.status === 'no' ? t(`${x.toName} said no.`, `${x.toName} রাজি হননি।`) : t(`Waiting for ${x.toName} to answer.`, `${x.toName}-এর উত্তরের অপেক্ষায়।`)}</p>
          {x.toId === me ? (
            <div className="two-col"><button type="button" className="c-btn c-btn--primary" onClick={() => (x.kind === 'desk' ? act({ type: 'link.answer', id: x.id, yes: true }) : setAnswering(x))}><Check size={17} aria-hidden="true" /> {t('Accept', 'রাজি')}</button><button type="button" className="c-btn c-btn--soft" onClick={() => act({ type: 'link.answer', id: x.id, yes: false })}><X size={17} aria-hidden="true" /> {t('Refuse', 'না')}</button></div>
          ) : <button type="button" className="c-btn c-btn--quiet" onClick={() => act({ type: 'link.end', id: x.id })}>{x.status === 'no' ? t('Clear', 'মুছুন') : t('Cancel the request', 'অনুরোধ বাতিল')}</button>}
        </div>
      ))}
      {view.relatives.length ? <ul className="ops-list">{view.relatives.map((x) => <li key={x.linkId}><div className="grow"><strong>{x.name}</strong><small>{p(RELATION[x.relation])}, {x.uid}</small></div><Chip tone="now" label={t('Joined', 'যুক্ত')} /><button type="button" className="c-btn c-btn--soft" onClick={() => setOpen(x.linkId)}>{t('Open', 'খুলুন')}</button></li>)}</ul> : null}
      {!live.length && !view.relatives.length ? <p className="c-sub">{t('If a relative has their own DocConnect account, ask to join. Both of you must agree, and each chooses what the other sees.', 'আত্মীয়ের নিজের অ্যাকাউন্ট থাকলে যুক্ত হওয়ার অনুরোধ পাঠান। দুজনকেই রাজি হতে হবে, কে কী দেখবেন তা নিজেরা ঠিক করবেন।')}</p> : null}
      {relative ? <RelativeSheet relative={relative} link={view.links.find((x) => x.id === open)!} onClose={() => setOpen('')} /> : null}
      {answering ? <Sheet title={t(`Join ${answering.fromName}?`, `${answering.fromName}-এর সঙ্গে যুক্ত হবেন?`)} onClose={() => setAnswering(undefined)} footer={<button type="button" className="c-btn c-btn--primary c-btn--block" onClick={async () => { if (await act({ type: 'link.answer', id: answering.id, yes: true, share })) setAnswering(undefined); }}>{t('Join', 'যুক্ত হন')}</button>}><SharePick value={share} onChange={setShare} /></Sheet> : null}
      {adding ? (
        <Sheet title={t('Find a relative', 'আত্মীয় খুঁজুন')} onClose={close} footer={picked ? <button type="button" className="c-btn c-btn--primary c-btn--block" onClick={async () => { if (await act({ type: 'family.ask', uid: picked.uid, relation, share })) { toast(t('Request sent', 'অনুরোধ গেছে')); close(); } }}>{t('Send the request', 'অনুরোধ পাঠান')}</button> : undefined}>
          {picked ? (
            <div className="c-form">
              <p className="c-body"><strong>{picked.name}</strong> {picked.uid}</p>
              <label className="c-field"><span>{t('They are my', 'তিনি আমার')}</span><select className="form-input" value={relation} onChange={(e) => setRelation(e.target.value as Relation)}>{RELATIONS.map((r) => <option key={r} value={r}>{p(RELATION[r])}</option>)}</select></label>
              <SharePick value={share} onChange={setShare} />
            </div>
          ) : (
            <div className="c-form">
              <form className="claim" onSubmit={search}><label className="c-field"><span>{t('Name, whole mobile number or DocConnect ID', 'নাম, পুরো মোবাইল নম্বর বা ডককানেক্ট আইডি')}</span><input className="form-input" name="q" required minLength={3} maxLength={60} autoComplete="off" /></label><button type="submit" className="c-btn c-btn--soft"><Search size={17} aria-hidden="true" /> {t('Search', 'খুঁজুন')}</button></form>
              {found ? found.length ? <div className="found">{found.map((x) => <button key={x.uid} type="button" onClick={() => setPicked(x)}><span><strong>{x.name}</strong><small>{x.uid}{x.phone ? `, ${x.phone}` : ''}</small></span><UserPlus size={18} aria-hidden="true" /></button>)}</div> : <p className="c-sub">{t('Nobody found. Ask them for the ID on their Account page, or add them by hand below.', 'কাউকে পাওয়া যায়নি। তাঁর অ্যাকাউন্ট পাতার আইডি জেনে নিন, বা নিচে নিজে যোগ করুন।')}</p> : <p className="c-hint">{t('Names and numbers stay half hidden until they accept.', 'তিনি রাজি না হওয়া পর্যন্ত নাম ও নম্বর আধা ঢাকা থাকে।')}</p>}
            </div>
          )}
        </Sheet>
      ) : null}
    </section>
  );
};

export default KinLinks;
