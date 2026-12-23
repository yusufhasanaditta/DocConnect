import { Link } from 'react-router-dom';
import { PLANS, PLAN_IDS } from '../../data/plans';
import { useLang } from '../../hooks/usePrefs';

const Plans = () => {
  const { t, p, n, money } = useLang();
  return (
    <section className="land-in land-sec" id="pricing">
      <h2>{t('Free for patients. Clinics pay as they grow', 'রোগীদের জন্য ফ্রি। ক্লিনিক বাড়লে খরচ')}</h2>
      <div className="plan-row">
        {PLAN_IDS.map((id) => {
          const plan = PLANS[id];
          return (
            <article key={id} className={id === 'clinic' ? 'is-main' : ''}>
              <h3>{p(plan.name)}</h3>
              <p className="plan-price">{plan.price ? money(plan.price) : t('Free', 'ফ্রি')}{plan.price ? <small>{t('a month', 'মাসে')}</small> : null}</p>
              <p>{p(plan.note)}</p>
              <p>{t(`Up to ${plan.staff} staff`, `${n(plan.staff)} জন পর্যন্ত কর্মী`)}</p>
              <Link to={id === 'solo' ? '/app/chambers' : '/desk/start?new=1'} className={`c-btn ${id === 'clinic' ? 'c-btn--primary' : 'c-btn--soft'}`}>{id === 'solo' ? t('Open my chamber', 'আমার চেম্বার খুলুন') : t('Open a clinic', 'ক্লিনিক খুলুন')}</Link>
            </article>
          );
        })}
      </div>
      <p className="land-note">{t('Sample prices. Nothing is charged in this version.', 'নমুনা দাম। এই সংস্করণে কোনো টাকা নেওয়া হয় না।')}</p>
    </section>
  );
};

export default Plans;
