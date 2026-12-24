import { BedDouble, Clock3, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { careDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { useStamp } from '../../hooks/useStamp';
import { daysIn, holdsNow } from '../../lib/bedRules';
import { readVitals } from '../../lib/clinicText';
import { Chip } from './CareBits';

/** What is happening to this person at a hospital right now: the bed they are
 *  in, a bed waiting to be paid for, and a number in a line. */
const MyNow = () => {
  const { t, p, n } = useLang();
  const { view } = useCare();
  const now = useNow();
  const stamp = useStamp();
  const wardOf = (id: string) => view.wards.find((w) => w.id === id)?.name ?? '';
  const orgOf = (id: string) => view.orgs.find((o) => o.id === id)?.name ?? '';
  const holds = holdsNow(view, now).filter((h) => !view.stays.some((s) => s.fileId === h.fileId));
  const tokens = view.tokens.filter((x) => x.status === 'waiting' || x.status === 'serving' || x.status === 'hold');
  const last = view.vitalLogs.reduce<typeof view.vitalLogs[number] | undefined>((a, b) => (!a || b.at > a.at ? b : a), undefined);
  if (!view.stays.length && !holds.length && !tokens.length) return null;
  const desk = { reception: t('Reception', 'রিসেপশন'), lab: t('Lab', 'ল্যাব'), pharmacy: t('Pharmacy', 'ফার্মেসি') };
  return (
    <section className="my-now" aria-label={t('Right now', 'এখন')}>
      {view.stays.map((s) => (
        <article key={s.id} className="c-card">
          <div className="c-head"><h2 className="c-inline"><BedDouble size={21} aria-hidden="true" /> {wardOf(s.wardId)}, {t(`bed ${s.bed}`, `বেড ${n(s.bed)}`)}</h2><Chip tone="now" label={t('Admitted', 'ভর্তি')} /></div>
          <dl className="visit-info">
            <div><dt>{t('Hospital', 'হাসপাতাল')}</dt><dd>{orgOf(s.orgId)}</dd></div>
            {s.doctorId ? <div><dt>{t('Doctor', 'ডাক্তার')}</dt><dd>{p(careDoctor(s.doctorId)?.name ?? ['', ''])}</dd></div> : null}
            <div><dt>{t('Since', 'ভর্তির সময়')}</dt><dd>{stamp(s.at)}, {t(`day ${daysIn(s.at, now)}`, `${n(daysIn(s.at, now))} দিন`)}</dd></div>
            {last && last.at > s.at ? <div><dt>{t('Last reading', 'শেষ মাপ')}</dt><dd>{readVitals(last.vitals, t, n)}<small className="c-sub"> {stamp(last.at)}</small></dd></div> : null}
          </dl>
          <div className="doc-actions" style={{ marginInline: 0 }}><Link className="c-btn c-btn--soft" to="/care/health?tab=vitals">{t('All readings', 'সব মাপ')}</Link><Link className="c-btn c-btn--soft" to="/care/costs">{t('Bills', 'বিল')}</Link></div>
        </article>
      ))}
      {holds.map((h) => <Link key={h.id} to="/care/costs" className="next-visit"><Clock3 size={22} aria-hidden="true" /><span><strong>{t(`${wardOf(h.wardId)}, bed ${h.bed} is held for you`, `${wardOf(h.wardId)}, বেড ${n(h.bed)} আপনার জন্য রাখা`)}</strong><small>{t(`Pay at ${orgOf(h.orgId)} by ${stamp(h.until)}`, `${stamp(h.until)}-এর মধ্যে ${orgOf(h.orgId)}-এ টাকা দিন`)}</small></span></Link>)}
      {tokens.map((x) => <div key={x.id} className={`next-visit${x.status === 'serving' ? ' is-turn' : ''}`} role="status"><Ticket size={22} aria-hidden="true" /><span><strong>{desk[x.desk]}, {t(`token ${x.no}`, `টোকেন ${n(x.no)}`)}</strong><small>{x.status === 'serving' ? t(`Go to counter ${x.counter}`, `${n(x.counter)} নম্বর কাউন্টারে যান`) : x.status === 'hold' ? t('Kept aside. Speak to the desk', 'আলাদা রাখা হয়েছে, ডেস্কে কথা বলুন') : t(`${x.ahead ?? 0} ahead of you, ${orgOf(x.orgId)}`, `আপনার আগে ${n(x.ahead ?? 0)} জন, ${orgOf(x.orgId)}`)}</small></span></div>)}
    </section>
  );
};

export default MyNow;
