import { Check, CreditCard, Download, Receipt } from 'lucide-react';
import { SectionHeader, Tag, TopBar } from '../../components/doctor/Primitives';

const PLANS = [
  {
    id: 'starter', name: 'Starter', price: '৳ 0', period: 'Free',
    features: ['1 active job post', 'Basic applicant list', 'Community support'],
    current: false,
  },
  {
    id: 'professional', name: 'Professional', price: '৳ 12,000', period: 'per month',
    features: ['Unlimited job posts', 'Full hiring pipeline', 'Talent pool and invitations', 'Analytics and reports', 'Up to 10 team members'],
    current: true,
  },
  {
    id: 'enterprise', name: 'Enterprise', price: 'Custom', period: 'Contact sales',
    features: ['Everything in Professional', 'Multi-branch management', 'API and HRIS integration', 'Dedicated account manager'],
    current: false,
  },
];

const INVOICES = [
  { id: 'inv-04', date: '01 Apr 2026', amount: '৳ 12,000', status: 'Paid' },
  { id: 'inv-03', date: '01 Mar 2026', amount: '৳ 12,000', status: 'Paid' },
  { id: 'inv-02', date: '01 Feb 2026', amount: '৳ 12,000', status: 'Paid' },
];

const Billing = () => (
  <>
    <div className="screen">
      <TopBar title="Subscription & Billing" subtitle="Professional plan" />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        <div className="plan-banner">
          <div style={{ flex: 1 }}>
            <p className="plan-banner-label">Current plan</p>
            <p className="plan-banner-name">Professional</p>
            <p className="plan-banner-note">Renews 01 May 2026 &middot; ৳ 12,000 / month</p>
          </div>
          <Tag tone="success">Active</Tag>
        </div>

        <SectionHeader title="Plans" />
        <div className="card-list">
          {PLANS.map((p) => (
            <article key={p.id} className={`plan-card${p.current ? ' is-current' : ''}`}>
              <header className="plan-head">
                <div>
                  <p className="plan-name">{p.name}</p>
                  <p className="plan-price">
                    {p.price}
                    <span className="plan-period"> {p.period}</span>
                  </p>
                </div>
                {p.current ? <Tag tone="accent">Current</Tag> : null}
              </header>
              <ul className="plan-features">
                {p.features.map((f) => (
                  <li key={f}>
                    <Check size={14} aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
              {!p.current && (
                <button type="button" className="btn-outline-gray">
                  {p.id === 'enterprise' ? 'Contact Sales' : 'Switch to ' + p.name}
                </button>
              )}
            </article>
          ))}
        </div>

        <SectionHeader title="Payment method" />
        <div className="card" style={{ padding: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="option-row-icon">
            <CreditCard size={19} aria-hidden="true" />
          </span>
          <span style={{ flex: 1, textAlign: 'left' }}>
            <span style={{ display: 'block', fontSize: 13.5, fontWeight: 700 }}>Visa ending 4821</span>
            <span style={{ display: 'block', fontSize: 11.5, color: 'var(--text-secondary)' }}>Expires 09 / 2028</span>
          </span>
          <button type="button" className="section-action">Change</button>
        </div>

        <SectionHeader title="Invoices" />
        <div className="card-list">
          {INVOICES.map((i) => (
            <button key={i.id} type="button" className="invoice-row">
              <span className="option-row-icon">
                <Receipt size={18} aria-hidden="true" />
              </span>
              <span className="invoice-body">
                <span className="invoice-date">{i.date}</span>
                <span className="invoice-amount">{i.amount}</span>
              </span>
              <Tag tone="success">{i.status}</Tag>
              <Download size={17} aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    </div>

    <div className="sticky-actions">
      <button type="button" className="btn-outline-gray" style={{ flex: 1 }}>
        Cancel Plan
      </button>
      <button type="button" className="btn-primary" style={{ flex: 2 }}>
        Manage Subscription
      </button>
    </div>
  </>
);

export default Billing;
