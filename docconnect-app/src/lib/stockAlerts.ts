import { plusDays } from './careSlots';
import type { Stock } from './clinicTypes';

const LOW = 50;
const SOON_DAYS = 60;

/** Batches near their end, and medicines with little left that is still good. */
export const stockAlerts = (stock: Stock[], today: string) => {
  const expiring = stock.filter((x) => x.qty > 0 && x.expiry <= plusDays(today, SOON_DAYS)).sort((a, b) => a.expiry.localeCompare(b.expiry));
  const left = new Map<string, number>();
  for (const x of stock) left.set(x.drugId, (left.get(x.drugId) ?? 0) + (x.expiry > today ? x.qty : 0));
  const low = [...left].filter(([, qty]) => qty < LOW).map(([drugId, qty]) => ({ drugId, qty })).sort((a, b) => a.qty - b.qty);
  return { expiring, low };
};
