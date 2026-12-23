import { MODULES, MODULE_IDS, MODULE_PRICE, PLANS, PLANS_FOR, priceOf } from '../../data/plans';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import type { Module } from '../../lib/clinicTypes';
import { Chip } from '../care/CareBits';

/** The plan and its parts. Turning a part off takes its price off. */
const PlanPicker = ({ onSaved }: { onSaved: () => void }) => {
  const { t, p, n, money } = useLang();
  const { act, org } = useOps();
  const flip = (m: Module) => act({ type: 'org.save', patch: { modules: org.modules.includes(m) ? org.modules.filter((x) => x !== m) : [...org.modules, m] } });
  const price = priceOf(org.plan, org.modules);
  return (
    <section className="c-form">
      <div className="plan-now"><span>{t('You pay a month', 'মাসে দেবেন')}</span><b>{price ? money(price) : t('Free', 'ফ্রি')}</b><small>{p(PLANS[org.plan].name)}</small></div>
      {PLANS[org.plan].modules ? (
        <div className="c-card"><h2 className="c-h2">{t('Parts you use', 'যে অংশ ব্যবহার করেন')}</h2>
          {MODULE_IDS.map((m) => <label key={m} className="c-switch"><span>{p(MODULES[m])}<small className="c-sub"> {money(MODULE_PRICE[m])}</small></span><input type="checkbox" checked={org.modules.includes(m)} onChange={() => flip(m)} /></label>)}
        </div>
      ) : null}
      {PLANS_FOR[org.kind].map((id) => (
        <article key={id} className="c-card c-form">
          <div className="c-head"><h2>{p(PLANS[id].name)}</h2><strong>{PLANS[id].price ? `${money(PLANS[id].price)}${PLANS[id].modules ? t(' and up', ' থেকে') : ''}` : t('Free', 'ফ্রি')}</strong></div>
          <p className="c-sub">{p(PLANS[id].note)}. {t(`${PLANS[id].staff} staff`, `${n(PLANS[id].staff)} জন কর্মী`)}</p>
          {org.plan === id ? <Chip tone="now" label={t('Your plan', 'আপনার প্ল্যান')} /> : <button type="button" className="c-btn c-btn--soft" onClick={async () => { if (await act({ type: 'org.plan', plan: id })) onSaved(); }}>{t('Switch to this', 'এটি নিন')}</button>}
        </article>
      ))}
      <p className="c-hint">{t('Sample prices. Nothing is charged, because no payment gateway is connected.', 'নমুনা দাম। কোনো টাকা কাটা হয় না, কারণ পেমেন্ট গেটওয়ে যুক্ত নেই।')}</p>
    </section>
  );
};

export default PlanPicker;
