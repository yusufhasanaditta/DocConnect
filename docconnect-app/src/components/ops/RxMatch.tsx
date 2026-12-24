import { ArrowLeftRight, CircleSlash } from 'lucide-react';
import { drugName, drugOf, type Drug } from '../../data/drugs';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import type { Rx } from '../../lib/clinicTypes';
import { itemDrug, quantityOf } from '../../lib/medicine';
import { isSameMedicine } from '../../lib/shopRules';
import type { SaleLine } from './SellPanel';

/** Each prescribed medicine against the shelf: enough, a little, or none. A
 *  swap is only offered inside the same generic, strength and form, and only
 *  happens when the pharmacist picks it. */
const RxMatch = ({ rx, left, lines, onLines }: { rx: Rx; left: (id: string) => number; lines: SaleLine[]; onLines: (next: SaleLine[]) => void }) => {
  const { t, n } = useLang();
  const { view, act } = useOps();
  const missing = rx.shop?.missing ?? [];
  const shelf = [...new Set(view.stock.map((x) => x.drugId))].map(drugOf).filter((d): d is Drug => Boolean(d && left(d.id)));
  const flag = (id: string) => act({ type: 'rx.missing', rxId: rx.id, drugIds: missing.includes(id) ? missing.filter((x) => x !== id) : [...missing, id] });
  return (
    <ul className="ops-list rx-match">
      {rx.items.map((item) => {
        const drug = itemDrug(item);
        if (!drug) return null;
        const need = Math.max(0, quantityOf(item) - (rx.shop?.gave[item.drugId] ?? 0));
        const have = left(item.drugId);
        const line = lines.find((l) => (l.for ?? l.drugId) === item.drugId);
        const swaps = have < need ? shelf.filter((d) => d.id !== item.drugId && isSameMedicine(drug, d)) : [];
        const put = (drugId: string) => onLines([...lines.filter((l) => l !== line), { drugId, qty: Math.max(1, Math.min(need || 1, left(drugId))), for: item.drugId }]);
        return (
          <li key={item.drugId}>
            <div className="grow"><strong>{drugName(drug)}</strong><small>{drug.generic}, {need ? t(`needs ${need}`, `লাগবে ${n(need)}টি`) : t('all given', 'সব দেওয়া হয়েছে')}</small>
              <small className={have >= need ? '' : 'c-danger'}>{have >= need ? t(`${have} in stock`, `স্টকে ${n(have)}টি`) : have ? t(`Only ${have} in stock`, `স্টকে মাত্র ${n(have)}টি`) : t('Not in stock', 'স্টকে নেই')}{missing.includes(item.drugId) ? `, ${t('patient told', 'রোগীকে জানানো হয়েছে')}` : ''}</small>
              {line && line.drugId !== item.drugId ? <small>{t('Giving', 'দেওয়া হচ্ছে')} {drugName(drugOf(line.drugId)!)}</small> : null}</div>
            {need && have && !line ? <button type="button" className="c-btn c-btn--soft" onClick={() => put(item.drugId)}>{t('Add', 'যোগ')}</button> : null}
            {swaps.slice(0, 4).map((d) => <button key={d.id} type="button" className={`c-btn ${line?.drugId === d.id ? 'c-btn--primary' : 'c-btn--quiet'}`} aria-pressed={line?.drugId === d.id} onClick={() => put(d.id)}><ArrowLeftRight size={16} aria-hidden="true" /> {drugName(d)}</button>)}
            {need && have < need ? <button type="button" className="c-btn c-btn--quiet" aria-pressed={missing.includes(item.drugId)} onClick={() => flag(item.drugId)}><CircleSlash size={16} aria-hidden="true" /> {missing.includes(item.drugId) ? t('Has come in', 'এসেছে') : t('Mark missing', 'নেই লিখুন')}</button> : null}
          </li>
        );
      })}
    </ul>
  );
};

export default RxMatch;
