import { plusDays } from './careSlots.ts';
import type { Stock } from './clinicTypes.ts';

const LOW = 50;
const SOON_DAYS = 60;

/** Batches near their end, and medicines with little left that is still good. A
 *  pharmacy's own warning level counts before the usual one. */
export const stockAlerts = (stock: Stock[], today: string) => {
  const expiring = stock.filter((x) => x.qty > 0 && x.expiry <= plusDays(today, SOON_DAYS)).sort((a, b) => a.expiry.localeCompare(b.expiry));
  const left = new Map<string, number>();
  for (const x of stock) left.set(x.drugId, (left.get(x.drugId) ?? 0) + (x.expiry > today ? x.qty : 0));
  const low = [...left].filter(([id, qty]) => qty < Math.max(0, ...stock.filter((x) => x.drugId === id).map((x) => x.low ?? 0)) || (qty < LOW && !stock.some((x) => x.drugId === id && x.low))).map(([drugId, qty]) => ({ drugId, qty })).sort((a, b) => a.qty - b.qty);
  return { expiring, low };
};
