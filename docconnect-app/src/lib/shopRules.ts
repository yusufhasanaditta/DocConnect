import { drugOf } from '../data/drugs.ts';
import { amount, count, dateOf, fail, maybe, oneOf, phoneOf, some, text } from './careRules.ts';
import { dhakaDate } from './careSlots.ts';
import type { CareState } from './careTypes.ts';
import { byId, checkTrx, moved, need, newBill, ofOrg, postOf, put, round, takeStock, type Do } from './clinicCore.ts';
import type { Bill, BillLine, Rx } from './clinicTypes.ts';
import { itemDrug } from './medicine.ts';

/** The counter: stock in, sales, returns, and the drawer at closing. */
export type ShopAction = 'stock.add' | 'sale.make' | 'sale.return' | 'rx.missing' | 'purchase.pay' | 'closing.make';
type Shop = NonNullable<Rx['shop']>;
const PAY = ['cash', 'bkash', 'card'] as const;

/** A swap has to be the same medicine under another name. */
const sameMedicine = (from: string, to: string, rx: Rx) => {
  const [a, b] = [itemDrug(rx.items.find((i) => i.drugId === from) ?? { drugId: from }), drugOf(to)];
  const plain = (x: string) => x.toLowerCase().replace(/\s+/g, '');
  return Boolean(a && b && plain(a.generic) === plain(b.generic) && plain(a.strength) === plain(b.strength) && a.form === b.form);
};
/** All of a prescription has been handed over, or is known to be missing. */
const isDone = (rx: Rx, shop: Shop) => rx.items.every((i) => shop.gave[i.drugId]) && !shop.missing.length;

/** Cash that should be in the drawer: what came in today less what went back. */
export const drawer = (bills: Bill[], desk: 'desk' | 'pharmacy', date: string) => round(bills.filter((b) => (b.kind === 'pharmacy') === (desk === 'pharmacy') && b.kind !== 'ambulance').reduce((t, b) => {
  const cashIn = (b.pays ?? [{ amount: b.paid, by: b.by, at: b.at }]).filter((p) => p.by === 'cash' && dhakaDate(p.at) === date).reduce((x, p) => x + p.amount, 0);
  return t + cashIn - (b.by === 'cash' && dhakaDate(b.at) === date ? b.refunded : 0);
}, 0));

export const SHOP: { [T in ShopAction]: Do<T> } = {
  'stock.add': (s, a, me, c) => {
    const { org } = need(s, me, 'pharmacy');
    const drug = drugOf(a.drugId) ?? fail('invalid');
    const expiry = dateOf(a.expiry);
    if (expiry <= dhakaDate(c.now)) fail('invalid');
    const row = { id: c.id(), orgId: org.id, drugId: drug.id, med: drug, batch: text(a.batch, 30), expiry, qty: count(a.qty, 1_000_000) || fail('invalid'), price: amount(a.price, 100_000, 0.01), cost: amount(a.cost ?? 0, 100_000), barcode: maybe(a.barcode, 60), low: count(a.low ?? 0, 100_000) };
    const total = round(row.qty * row.cost);
    const supplier = maybe(a.supplier, 80);
    const purchases = supplier ? [{ id: c.id(), orgId: org.id, supplier, phone: a.phone ? phoneOf(a.phone) : '', label: `${drug.brand} ${drug.strength}, ${row.batch}`, qty: row.qty, total, paid: amount(a.paid ?? total, total), by: me.name, at: c.now }, ...s.purchases] : s.purchases;
    return [{ stock: [...s.stock, row], purchases, stockMoves: [...moved(c, me, [], [row], supplier ? `From ${supplier}` : 'Received'), ...s.stockMoves] }, org.id, `${drug.brand} +${row.qty}`];
  },
  'purchase.pay': (s, a, me) => {
    const { org } = need(s, me, 'pharmacy');
    const x = ofOrg(s.purchases, a.id, org.id);
    const paid = round(x.paid + amount(a.amount, 10_000_000, 0.01));
    if (paid > x.total) fail('invalid');
    return [{ purchases: put(s.purchases, { ...x, paid }) }, org.id, `${x.supplier} paid ${a.amount} taka`];
  },
  'sale.make': (s, a, me, c) => {
    const { org } = need(s, me, 'pharmacy');
    const rx = a.rxId ? s.rxs.find((r) => r.id === a.rxId && r.openTo.includes(org.id)) ?? fail('not_found') : undefined;
    if (rx?.dispensed) fail('dispensed');
    const lines = some(a.lines, 40, (x) => { const l = x as { drugId: string; qty: number; for?: string }; return { drugId: drugOf(l?.drugId)?.id ?? fail('invalid'), qty: count(l.qty, 10_000) || fail('invalid'), for: l.for }; });
    if (!lines.length) fail('invalid');
    const shop: Shop = { orgId: org.id, gave: { ...rx?.shop?.gave }, missing: [...(rx?.shop?.missing ?? [])], swaps: [...(rx?.shop?.swaps ?? [])] };
    if (rx) for (const l of lines) {
      const from = l.for ?? l.drugId;
      if (!rx.items.some((i) => i.drugId === from)) continue;
      if (l.drugId !== from) {
        if (!sameMedicine(from, l.drugId, rx)) fail('invalid');
        shop.swaps.push({ from, to: l.drugId, by: me.name });
      }
      shop.gave[from] = (shop.gave[from] ?? 0) + l.qty;
      shop.missing = shop.missing.filter((x) => x !== from);
    }
    const { stock, bill: sold } = takeStock(s.stock, org.id, lines, dhakaDate(c.now));
    const file = a.fileId ? ofOrg(s.files, a.fileId, org.id) : undefined;
    const patientName = rx?.patientName ?? file?.name ?? (maybe(a.name, 60) || 'Walk-in');
    // Somebody has to be named before anything is given on credit.
    if (a.paid !== undefined && !rx && !file && !maybe(a.name, 60)) fail('invalid');
    const bill = newBill(s, c, me, { orgId: org.id, kind: 'pharmacy', patientId: rx?.patientId ?? file?.patientId ?? '', patientName, lines: sold, discount: amount(a.discount ?? 0, 1_000_000), paid: a.paid, by: oneOf(a.by, PAY), trx: maybe(a.trx, 20) });
    return [{ stock, stockMoves: [...moved(c, me, s.stock, stock, `Sale ${bill.no}`), ...s.stockMoves], bills: [...s.bills, bill], rxs: rx ? put(s.rxs, { ...rx, shop, dispensed: isDone(rx, shop) }) : s.rxs }, org.id, `Sale ${bill.no}${rx ? `, ${rx.code}` : ''}`];
  },
  /** Medicine brought back. It only returns to the shelf when it may be sold again. */
  'sale.return': (s, a, me, c) => {
    const { org } = need(s, me, 'pharmacy');
    const bill = ofOrg(s.bills, a.billId, org.id);
    const line: BillLine = bill.lines[count(a.line, 100)] ?? fail('not_found');
    const qty = count(a.qty, (line.qty ?? 0) - (line.back ?? 0)) || fail('invalid');
    const why = text(a.why, 160);
    // The same share of the discount goes back with it.
    const worth = round((line.amount / line.qty!) * qty * (bill.total / (bill.total + bill.discount || 1)));
    const money = Math.min(worth, round(bill.paid - bill.refunded));
    let left = qty;
    const stock = a.keep !== true ? s.stock : s.stock.map((x) => {
      const took = line.from?.find((f) => f.id === x.id)?.qty ?? 0;
      const back = Math.min(took, left);
      left -= back;
      return back ? { ...x, qty: x.qty + back } : x;
    });
    const next: Bill = { ...bill, lines: bill.lines.map((l) => (l === line ? { ...l, back: (l.back ?? 0) + qty } : l)), refunded: round(bill.refunded + money), refundWhy: why };
    return [{ bills: put(s.bills, next), stock, stockMoves: [...moved(c, me, s.stock, stock, `Returned, sale ${bill.no}`), ...s.stockMoves] }, org.id, `Sale ${bill.no}: ${qty} returned, ${money} taka back`];
  },
  'rx.missing': (s, a, me) => {
    const { org } = need(s, me, 'pharmacy');
    const rx = s.rxs.find((r) => r.id === a.rxId && r.openTo.includes(org.id)) ?? fail('not_found');
    const missing = [...new Set(some(a.drugIds, 20, (x) => (rx.items.some((i) => i.drugId === x) ? (x as string) : fail('invalid'))))];
    return [{ rxs: put(s.rxs, { ...rx, shop: { gave: {}, swaps: [], ...rx.shop, orgId: org.id, missing } }) }, org.id, `${rx.code}: ${missing.length} not in stock`];
  },
  'closing.make': (s, a, me, c) => {
    const desk = oneOf(a.desk, ['desk', 'pharmacy'] as const);
    const { org } = need(s, me, desk === 'desk' ? 'money' : 'pharmacy');
    const date = dhakaDate(c.now);
    const row = { id: c.id(), orgId: org.id, desk, date, expected: drawer(s.bills.filter((b) => b.orgId === org.id), desk, date), counted: amount(a.counted, 100_000_000), note: maybe(a.note, 200), by: me.name, at: c.now };
    if (row.counted !== row.expected && !row.note) fail('invalid');
    return [{ closings: [row, ...s.closings] }, org.id, `Drawer closed: ${row.counted} of ${row.expected} taka`];
  },
};
/** Bills a person of this clinic may take money for. */
export const mayTake = (s: CareState, me: Parameters<typeof postOf>[1], b: Bill) => Boolean(postOf(s, me)?.areas.some((x) => x === 'money' || x === 'books' || (x === 'pharmacy' && b.kind === 'pharmacy')));
export const payBill = (bill: Bill, sum: number, by: Bill['by'], trx: string, staff: string, at: number): Bill => {
  const paid = round(bill.paid + amount(sum, 10_000_000, 0.01));
  if (bill.void || paid > bill.total) fail('invalid');
  checkTrx(by, trx);
  const first = bill.pays ?? (bill.paid ? [{ amount: bill.paid, by: bill.by, trx: bill.trx, staff: bill.staff, at: bill.at }] : []);
  return { ...bill, paid, by: bill.paid ? bill.by : by, trx: bill.paid ? bill.trx : trx, pays: [...first, { amount: sum, by, trx, staff, at }] };
};
export { byId };
