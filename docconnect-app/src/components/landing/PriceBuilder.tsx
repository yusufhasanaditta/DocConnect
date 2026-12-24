import { useState } from 'react';
import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MODULES, MODULE_IDS, MODULE_PRICE, ORG_KINDS, PLANS, priceOf } from '../../data/plans';
import { useLang } from '../../hooks/usePrefs';
import type { Module, OrgKind } from '../../lib/clinicTypes';

const KINDS = Object.keys(ORG_KINDS) as OrgKind[];

/** A price the visitor builds. Leave a part out and it comes off the total. */
const PriceBuilder = () => {
  const { t, p, n, money } = useLang();
  const [kind, setKind] = useState<OrgKind>('hospital');
  const [modules, setModules] = useState<Module[]>([...MODULE_IDS]);
  const plan = PLANS[kind];
  const total = priceOf(kind, modules);
  const flip = (m: Module) => setModules(modules.includes(m) ? modules.filter((x) => x !== m) : [...modules, m]);
  return (
    <section className="land-price" id="pricing">
      <div className="land-in">
        <div className="price-side">
          <h2>{t('Pay for the parts you use', 'যেটুকু ব্যবহার, সেটুকুর দাম')}</h2>
          <div className="pick-row" role="group" aria-label={t('What do you run?', 'আপনার কী আছে?')}>{KINDS.map((k) => <button key={k} type="button" aria-pressed={k === kind} onClick={() => setKind(k)}>{p(ORG_KINDS[k])}</button>)}</div>
          {plan.modules ? (
            <ul>
              {MODULE_IDS.map((m) => (
                <li key={m}><label><input type="checkbox" checked={modules.includes(m)} onChange={() => flip(m)} /><i aria-hidden="true"><Check size={17} strokeWidth={3} /></i><span>{p(MODULES[m])}</span><b>{money(MODULE_PRICE[m])}</b></label></li>
              ))}
            </ul>
          ) : <p className="land-lead">{p(plan.note)}.</p>}
        </div>
        <div className="price-total">
          <small>{t('A month', 'মাসে')}</small>
          <b key={total} aria-live="polite">{money(total)}</b>
          <p>{p(plan.note)}. {t(`Up to ${plan.staff} staff.`, `${n(plan.staff)} জন পর্যন্ত কর্মী।`)}</p>
          <Link to={`/desk/start?new=1&kind=${kind}`} className="c-btn c-btn--primary">{t('Start with this', 'এভাবে শুরু করুন')}</Link>
          <p>{t('One chamber, up to two doctors: free. Patients: always free.', 'এক চেম্বার, দুইজন ডাক্তার পর্যন্ত: ফ্রি। রোগী: সব সময় ফ্রি।')}</p>
          <p>{t('Sample prices. Nothing is charged in this version.', 'নমুনা দাম। এই সংস্করণে টাকা নেওয়া হয় না।')}</p>
        </div>
      </div>
    </section>
  );
};

export default PriceBuilder;
