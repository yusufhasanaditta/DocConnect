import { useState } from 'react';
import { Chip } from '../../components/care/CareBits';
import BillSheet from '../../components/ops/BillSheet';
import OpsPage from '../../components/ops/OpsPage';
import SellPanel from '../../components/ops/SellPanel';
import ShopSales from '../../components/ops/ShopSales';
import StockPanel from '../../components/ops/StockPanel';
import Suppliers from '../../components/ops/Suppliers';
import TokenDesk from '../../components/ops/TokenDesk';
import { drugName } from '../../data/drugs';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { dhakaDate } from '../../lib/careSlots';
import { ORDER_STATUS, kept } from '../../lib/clinicText';
import type { OrderStatus } from '../../lib/clinicTypes';
import { itemDrug, quantityOf } from '../../lib/medicine';

const Pharmacy = () => {
  const { t, p, n, money } = useLang();
  const { view, act, org } = useOps();
  const now = useNow();
  const [tab, setTab] = useState<'sell' | 'orders' | 'stock' | 'sales' | 'suppliers' | 'tokens'>('sell');
  const [slip, setSlip] = useState('');
  const orders = view.orders.filter((o) => o.orgId === org.id).sort((a, b) => b.at - a.at);
  const open = orders.filter((o) => o.status === 'placed').length;
  const today = view.bills.filter((b) => b.orgId === org.id && b.kind === 'pharmacy' && dhakaDate(b.at) === dhakaDate(now));
  const step: Partial<Record<OrderStatus, [OrderStatus, string]>> = { placed: ['packed', t('Packed', 'প্যাক হয়েছে')], packed: ['out', t('Sent out', 'পাঠানো হয়েছে')], out: ['delivered', t('Delivered, cash taken', 'পৌঁছেছে, টাকা নেওয়া')] };
  return (
    <OpsPage title={t('Pharmacy', 'ফার্মেসি')} note={t(`Today ${money(today.reduce((s, b) => s + kept(b), 0))}, ${today.length} bills`, `আজ ${money(today.reduce((s, b) => s + kept(b), 0))}, ${n(today.length)}টি বিল`)}>
      <div className="tabs-row" role="group" aria-label={t('Show', 'দেখান')} style={{ '--tabs-bleed': '0px' } as React.CSSProperties}>
        <button type="button" aria-pressed={tab === 'sell'} onClick={() => setTab('sell')}>{t('Counter', 'কাউন্টার')}</button>
        <button type="button" aria-pressed={tab === 'orders'} onClick={() => setTab('orders')}>{t('Orders', 'অর্ডার')}{open ? ` ${n(open)}` : ''}</button>
        <button type="button" aria-pressed={tab === 'stock'} onClick={() => setTab('stock')}>{t('Stock', 'স্টক')}</button>
        <button type="button" aria-pressed={tab === 'sales'} onClick={() => setTab('sales')}>{t('Sales', 'বিক্রি')}</button>
        <button type="button" aria-pressed={tab === 'suppliers'} onClick={() => setTab('suppliers')}>{t('Suppliers', 'সরবরাহকারী')}</button>
        <button type="button" aria-pressed={tab === 'tokens'} onClick={() => setTab('tokens')}>{t('Tokens', 'টোকেন')}</button>
      </div>
      {tab === 'sell' ? <SellPanel onSold={setSlip} /> : null}
      {tab === 'stock' ? <StockPanel /> : null}
      {tab === 'sales' ? <ShopSales onOpen={setSlip} /> : null}
      {tab === 'suppliers' ? <Suppliers /> : null}
      {tab === 'tokens' ? <TokenDesk desk="pharmacy" /> : null}
      {tab === 'orders' ? (orders.length ? (
        <ul className="ops-list">
          {orders.map((o) => {
            const next = o.mode === 'pickup' && o.status === 'packed' ? (['delivered', t('Handed over, cash taken', 'দেওয়া হয়েছে, টাকা নেওয়া')] as [OrderStatus, string]) : step[o.status];
            const rx = view.rxs.find((r) => r.id === o.rxId);
            return (
              <li key={o.id} id={o.id}>
                <div className="grow"><strong>{o.patientName}</strong><small>{o.mode === 'pickup' ? t('Collects at the counter', 'কাউন্টার থেকে নেবেন') : o.address}, {n(o.phone)}</small><small>{rx?.items.map((i) => `${drugName(itemDrug(i)!)} × ${n(quantityOf(i))}`).join(', ')}</small></div>
                <Chip tone={ORDER_STATUS[o.status].tone} label={p(ORDER_STATUS[o.status].label)} /><span className="sum">{money(o.total)}</span>
                {next ? <button type="button" className="c-btn c-btn--primary" onClick={() => act({ type: 'order.step', id: o.id, status: next[0] })}>{next[1]}</button> : null}
              </li>
            );
          })}
        </ul>
      ) : <p className="c-sub">{t('No orders from patients yet.', 'রোগীদের কোনো অর্ডার এখনো নেই।')}</p>) : null}
      {slip ? <BillSheet id={slip} onClose={() => setSlip('')} /> : null}
    </OpsPage>
  );
};

export default Pharmacy;
