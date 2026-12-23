import { useState } from 'react';
import { Printer } from 'lucide-react';
import { Chip } from '../../components/care/CareBits';
import Sheet from '../../components/doctor/Sheet';
import OpsPage from '../../components/ops/OpsPage';
import SellPanel from '../../components/ops/SellPanel';
import Slip from '../../components/ops/Slip';
import StockPanel from '../../components/ops/StockPanel';
import { drugName, drugOf } from '../../data/drugs';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { ORDER_STATUS } from '../../lib/clinicText';
import type { OrderStatus } from '../../lib/clinicTypes';
import { quantityOf } from '../../lib/medicine';

const Pharmacy = () => {
  const { t, p, n, money } = useLang();
  const { view, act, org } = useOps();
  const [tab, setTab] = useState<'sell' | 'orders' | 'stock'>('sell');
  const [slip, setSlip] = useState('');
  const orders = view.orders.filter((o) => o.orgId === org.id).sort((a, b) => b.at - a.at);
  const open = orders.filter((o) => o.status === 'placed').length;
  const step: Partial<Record<OrderStatus, [OrderStatus, string]>> = { placed: ['packed', t('Packed', 'প্যাক হয়েছে')], packed: ['out', t('Sent out', 'পাঠানো হয়েছে')], out: ['delivered', t('Delivered, cash taken', 'পৌঁছেছে, টাকা নেওয়া')] };
  const bill = view.bills.find((b) => b.id === slip);
  return (
    <OpsPage title={t('Pharmacy', 'ফার্মেসি')}>
      <div className="seg" role="group" aria-label={t('Show', 'দেখান')}>
        <button type="button" aria-pressed={tab === 'sell'} onClick={() => setTab('sell')}>{t('Counter', 'কাউন্টার')}</button>
        <button type="button" aria-pressed={tab === 'orders'} onClick={() => setTab('orders')}>{t('Orders', 'অর্ডার')}{open ? ` ${n(open)}` : ''}</button>
        <button type="button" aria-pressed={tab === 'stock'} onClick={() => setTab('stock')}>{t('Stock', 'স্টক')}</button>
      </div>
      {tab === 'sell' ? <SellPanel onSold={setSlip} /> : null}
      {tab === 'stock' ? <StockPanel /> : null}
      {tab === 'orders' ? (orders.length ? (
        <ul className="ops-list">
          {orders.map((o) => {
            const next = step[o.status];
            const rx = view.rxs.find((r) => r.id === o.rxId);
            return (
              <li key={o.id}>
                <div className="grow"><strong>{o.patientName}</strong><small>{o.address}, {n(o.phone)}</small><small>{rx?.items.map((i) => `${drugName(drugOf(i.drugId)!)} × ${n(quantityOf(i))}`).join(', ')}</small></div>
                <Chip tone={ORDER_STATUS[o.status].tone} label={p(ORDER_STATUS[o.status].label)} /><span className="sum">{money(o.total)}</span>
                {next ? <button type="button" className="c-btn c-btn--primary" onClick={() => act({ type: 'order.step', id: o.id, status: next[0] })}>{next[1]}</button> : null}
              </li>
            );
          })}
        </ul>
      ) : <p className="c-sub">{t('No orders from patients yet.', 'রোগীদের কোনো অর্ডার এখনো নেই।')}</p>) : null}
      {bill ? <Sheet title={t('Receipt', 'রসিদ')} onClose={() => setSlip('')} footer={<button type="button" className="c-btn c-btn--primary c-btn--block" onClick={() => window.print()}><Printer size={18} aria-hidden="true" /> {t('Print', 'প্রিন্ট')}</button>}><Slip bill={bill} /></Sheet> : null}
    </OpsPage>
  );
};

export default Pharmacy;
