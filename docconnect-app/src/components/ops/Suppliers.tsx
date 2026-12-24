import { useState, type FormEvent } from 'react';
import { Phone } from 'lucide-react';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { useStamp } from '../../hooks/useStamp';

/** What was bought, from whom, and what is still owed to them. */
const Suppliers = () => {
  const { t, n, money } = useLang();
  const { view, act, org } = useOps();
  const stamp = useStamp();
  const [paying, setPaying] = useState('');
  const list = view.purchases.filter((x) => x.orgId === org.id);
  const names = [...new Set(list.map((x) => x.supplier))].map((name) => { const mine = list.filter((x) => x.supplier === name); return { name, phone: mine.find((x) => x.phone)?.phone ?? '', due: mine.reduce((s, x) => s + x.total - x.paid, 0), mine }; }).sort((a, b) => b.due - a.due);
  const pay = async (e: FormEvent<HTMLFormElement>, id: string) => { e.preventDefault(); if (await act({ type: 'purchase.pay', id, amount: Number(new FormData(e.currentTarget).get('amount')) })) setPaying(''); };
  if (!list.length) return <p className="c-sub">{t('Write the supplier when you add stock, and the purchase and its due show here.', 'স্টক যোগের সময় সরবরাহকারী লিখলে কেনা ও বাকি এখানে দেখাবে।')}</p>;
  return (
    <div className="c-form">
      <div className="kpis"><div className="kpi"><span>{t('Owed to suppliers', 'সরবরাহকারীর পাওনা')}</span><b>{money(names.reduce((s, x) => s + x.due, 0))}</b></div><div className="kpi"><span>{t('Suppliers', 'সরবরাহকারী')}</span><b>{n(names.length)}</b></div></div>
      {names.map((s) => (
        <section key={s.name} className="c-card c-form">
          <div className="c-head"><h2>{s.name}</h2>{s.phone ? <a className="icon-btn" href={`tel:${s.phone}`} aria-label={t(`Call ${s.name}`, `${s.name}-কে কল করুন`)}><Phone size={18} /></a> : null}</div>
          <p className={s.due ? 'c-danger' : 'c-sub'}>{s.due ? `${t('Due', 'বাকি')} ${money(s.due)}` : t('Nothing due', 'বাকি নেই')}</p>
          <ul className="ops-list">{s.mine.map((x) => (
            <li key={x.id}><div className="grow"><strong>{x.label}</strong><small>{t(`${x.qty} pieces`, `${n(x.qty)}টি`)}, {stamp(x.at)}, {x.by}</small></div><span className="sum">{money(x.total)}</span>
              {x.total > x.paid ? paying === x.id ? <form className="claim" onSubmit={(e) => pay(e, x.id)}><label className="c-field"><span>{t('Pay now', 'এখন দিন')} (৳)</span><input className="form-input" name="amount" type="number" inputMode="decimal" min={0.01} step={0.01} max={x.total - x.paid} defaultValue={x.total - x.paid} required autoFocus /></label><button type="submit" className="c-btn c-btn--primary">{t('Save', 'রাখুন')}</button></form> : <button type="button" className="c-btn c-btn--soft" onClick={() => setPaying(x.id)}>{t('Pay', 'দিন')} {money(x.total - x.paid)}</button> : null}</li>
          ))}</ul>
        </section>
      ))}
    </div>
  );
};

export default Suppliers;
