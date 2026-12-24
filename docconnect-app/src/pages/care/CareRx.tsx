import { useState, type FormEvent } from 'react';
import { Pill, Printer, ShoppingBag } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Chip } from '../../components/care/CareBits';
import CareTop from '../../components/care/CareTop';
import Sheet from '../../components/doctor/Sheet';
import Printable from '../../components/health/Printable';
import RxMedicines from '../../components/health/RxMedicines';
import RxPaper from '../../components/health/RxPaper';
import { AREAS } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useHere } from '../../hooks/useHere';
import { useLang } from '../../hooks/usePrefs';
import { ORDER_STATUS } from '../../lib/clinicText';
import type { Rx } from '../../lib/clinicTypes';
import { kmLabel, roadKm } from '../../lib/geo';
import { itemDrug, quantityOf } from '../../lib/medicine';
import NotFound from '../NotFound';

const OrderSheet = ({ rx, onClose }: { rx: Rx; onClose: () => void }) => {
  const { t, p, n, money } = useLang();
  const { view, act } = useCare();
  const here = useHere();
  const [mode, setMode] = useState<'pickup' | 'home'>('home');
  const shops = view.orgs.filter((o) => o.state === 'active' && o.modules.includes('pharmacy')).sort((a, b) => roadKm(here, a) - roadKm(here, b)).slice(0, 5);
  const total = Math.round(rx.items.reduce((sum, i) => sum + (itemDrug(i)?.price ?? 0) * quantityOf(i), 0));
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (await act({ type: 'order.place', rxId: rx.id, orgId: f.org, address: f.address ?? '', phone: f.phone, mode })) onClose();
  };
  return (
    <Sheet title={t('Send to a pharmacy', 'ফার্মেসিতে পাঠান')} onClose={onClose} footer={<button type="submit" form="order" className="c-btn c-btn--primary c-btn--block">{mode === 'home' ? t('Send, pay on delivery', 'পাঠান, পেয়ে টাকা দিন') : t('Send, I will collect it', 'পাঠান, আমি নিয়ে আসব')}</button>}>
      <form id="order" className="c-form" onSubmit={submit}>
        <div className="seg" role="group" aria-label={t('How to get it', 'কীভাবে নেবেন')}><button type="button" aria-pressed={mode === 'home'} onClick={() => setMode('home')}>{t('Bring it home', 'বাসায় আনুন')}</button><button type="button" aria-pressed={mode === 'pickup'} onClick={() => setMode('pickup')}>{t('I will collect', 'আমি নিয়ে আসব')}</button></div>
        <fieldset className="rides">
          <legend>{t('Pharmacy', 'ফার্মেসি')}</legend>
          {shops.map((o, i) => <label key={o.id} className="pick"><input type="radio" name="org" value={o.id} defaultChecked={!i} className="sr-only" /><span>{o.name}<small className="c-sub"> {p(AREAS[o.area].name)}, {n(kmLabel(roadKm(here, o)))} {t('km', 'কিমি')}</small></span></label>)}
        </fieldset>
        {mode === 'pickup' ? null : <label className="c-field"><span>{t('Deliver to', 'কোথায় পাঠাবে')}</span><input className="form-input" name="address" required maxLength={200} placeholder={t('House, road, area', 'বাসা, রোড, এলাকা')} autoComplete="street-address" /></label>}
        <label className="c-field"><span>{t('Mobile number', 'মোবাইল নম্বর')}</span><input className="form-input" name="phone" type="tel" inputMode="numeric" pattern="01[3-9][0-9]{8}" required placeholder="01XXXXXXXXX" autoComplete="tel-national" /></label>
        <div className="fare"><span>{t('About', 'আনুমানিক')}</span><b>{money(total)}</b></div>
        <p className="c-hint">{t('The pharmacy confirms the price when it packs. It sees the medicines, not your diagnosis.', 'প্যাক করার সময় ফার্মেসি দাম নিশ্চিত করবে। তারা ওষুধ দেখবে, রোগের নাম নয়।')}</p>
      </form>
    </Sheet>
  );
};

const CareRx = () => {
  const { id } = useParams();
  const { t, p } = useLang();
  const { view, act } = useCare();
  const [ordering, setOrdering] = useState(false);
  const rx = view.rxs.find((r) => r.id === id);
  if (!rx) return <NotFound home="/care/health" />;
  const order = view.orders.find((o) => o.rxId === rx.id && o.status !== 'cancelled');
  return (
    <div className="screen care-screen">
      <CareTop title={t('Prescription', 'প্রেসক্রিপশন')} right={<button type="button" className="icon-btn" onClick={() => window.print()} aria-label={t('Print or save as PDF', 'প্রিন্ট বা পিডিএফ')}><Printer size={20} /></button>} />
      <div className="care-pad care-narrow health-page">
        {order ? (
          <div className="c-card c-head"><span><strong>{view.orgs.find((o) => o.id === order.orgId)?.name}</strong><br /><Chip tone={ORDER_STATUS[order.status].tone} label={p(ORDER_STATUS[order.status].label)} /></span>
            {order.status === 'placed' ? <button type="button" className="c-btn c-btn--quiet c-danger" onClick={() => act({ type: 'order.step', id: order.id, status: 'cancelled' })}>{t('Cancel order', 'অর্ডার বাতিল')}</button> : null}</div>
        ) : null}
        <div className="doc-actions">
          {!order && !rx.dispensed && rx.items.length ? <button type="button" className="c-btn c-btn--primary" onClick={() => setOrdering(true)}><ShoppingBag size={18} aria-hidden="true" /> {t('Send to a pharmacy', 'ফার্মেসিতে পাঠান')}</button> : null}
          <Link to="/care/health" className="c-btn c-btn--soft"><Pill size={18} aria-hidden="true" /> {t('Medicine times', 'ওষুধের সময়')}</Link>
          <button type="button" className="c-btn c-btn--soft" onClick={() => window.print()}><Printer size={18} aria-hidden="true" /> {t('Print or PDF', 'প্রিন্ট বা পিডিএফ')}</button>
        </div>
        <RxMedicines rx={rx} />
        <Printable><RxPaper rx={rx} /></Printable>
      </div>
      {ordering ? <OrderSheet rx={rx} onClose={() => setOrdering(false)} /> : null}
    </div>
  );
};

export default CareRx;
