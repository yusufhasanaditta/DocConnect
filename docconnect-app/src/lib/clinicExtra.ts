import { FORM_UNIT, classesFor, drugOf, type Form } from '../data/drugs.ts';
import { amount, clockOf, count, dateOf, fail, maybe, oneOf, some, text } from './careRules.ts';
import { closingOn, dhakaDate, plusDays } from './careSlots.ts';
import type { CareState } from './careTypes.ts';
import { byId, doctorOnly, logVitals, moved, need, ofOrg, patientOnly, put, vitalsOf, type Do } from './clinicCore.ts';
import type { ChartLine, ClinicAction, Paper } from './clinicTypes.ts';
import { personKey } from './person.ts';
import { mayTake, payBill } from './shopRules.ts';

/** Papers and reminders, private notes, ward charts, the stock book and the
 *  accounts. Same shape as the other rules: a state in, a patch out. */
export type ExtraAction =
  | 'dose.shift' | 'paper.save' | 'paper.remove' | 'sos.send' | 'chamber.extend' | 'note.save' | 'bill.pay' | 'bill.refund' | 'expense.add' | 'expense.remove'
  | 'med.suggest' | 'med.decide' | 'lab.told' | 'stock.out' | 'chart.set' | 'chart.mark' | 'ward.note' | 'ward.done';

const MAX_EXTRA = 180;
/** A doctor may add to the papers of somebody they are seeing now. */
const mayWrite = (s: CareState, doctorId: string, patientId: string, personId: string) => {
  const key = personKey({ patientId, personId });
  return s.persons.some((p) => p.id === key && p.share)
    && s.visits.some((v) => v.doctorId === doctorId && personKey(v) === key && (v.status === 'booked' || v.status === 'serving'));
};

export const EXTRA: { [T in Extract<ClinicAction['type'], ExtraAction>]: Do<T> } = {
  'dose.shift': (s, a, me) => {
    patientOnly(me);
    const line = text(a.line, 120);
    const [rxId, index, slot] = line.split('|');
    if (!s.rxs.some((r) => r.id === rxId && r.patientId === me.id && r.items[Number(index)]) || !['morning', 'noon', 'night'].includes(slot)) fail('not_found');
    const rest = s.doseShifts.filter((x) => x.ownerId !== me.id || x.line !== line);
    return { doseShifts: a.time ? [...rest, { ownerId: me.id, line, time: clockOf(a.time) }] : rest };
  },
  'paper.save': (s, { paper: p }, me, c) => {
    if (me.role !== 'patient' && me.role !== 'doctor') fail('forbidden');
    const old = p.id ? byId(s.papers, p.id) : undefined;
    const patientId = old?.patientId ?? (me.role === 'patient' ? me.id : text(p.patientId, 80));
    const personId = old?.personId ?? maybe(p.personId, 80);
    if (me.role === 'patient' ? patientId !== me.id : !mayWrite(s, me.id, patientId, personId)) fail('forbidden');
    if (me.role === 'patient' && personId && !s.persons.some((x) => x.id === personId && x.ownerId === me.id)) fail('not_found');
    const fileId = maybe(p.fileId, 80);
    if (fileId && fileId !== old?.fileId && byId(s.uploads, fileId).ownerId !== me.id) fail('forbidden');
    const next: Paper = {
      id: old?.id ?? c.id(), patientId, personId, kind: oneOf(p.kind, ['rx', 'report'] as const), title: text(p.title, 100), date: dateOf(p.date), doctor: maybe(p.doctor, 80), place: maybe(p.place, 80),
      items: some(p.items, 30, (x) => { const i = x as Paper['items'][number]; return { name: text(i?.name, 80), dose: maybe(i.dose, 40), days: count(i.days, 365), note: maybe(i.note, 160) }; }),
      results: some(p.results, 60, (x) => { const r = x as Paper['results'][number]; return { name: text(r?.name, 80), value: text(r.value, 60), unit: maybe(r.unit, 30) }; }),
      text: maybe(p.text, 6000), fileId, by: me.name, at: c.now,
    };
    if (!old && s.papers.filter((x) => x.patientId === patientId).length >= 200) fail('invalid');
    return { papers: put(s.papers, next) };
  },
  'paper.remove': (s, a, me) => {
    const paper = byId(s.papers, a.id);
    if (paper.patientId !== me.id) fail('forbidden');
    return { papers: s.papers.filter((x) => x !== paper), uploads: s.uploads.filter((x) => x.id !== paper.fileId) };
  },
  'sos.send': (s, a, me, c) => {
    patientOnly(me);
    const kind = oneOf(a.kind, ['sos', 'surgery'] as const);
    const to = s.persons.filter((p) => p.ownerId === me.id && p.phone && (kind === 'sos' ? p.onSos : p.onSurgery)).map((p) => ({ name: p.name, phone: p.phone }));
    if (!to.length) fail('not_found');
    return { sos: [{ id: c.id(), ownerId: me.id, kind, text: text(a.text, 400), to, at: c.now }, ...s.sos].slice(0, 500) };
  },
  'chamber.extend': (s, a, me, c) => {
    doctorOnly(me);
    const ch = byId(s.chambers, a.id);
    if (ch.doctorId !== me.id) fail('forbidden');
    const date = dateOf(a.date);
    const today = dhakaDate(c.now);
    const minutes = count(a.minutes, MAX_EXTRA);
    if (date < today || !ch.days.includes(new Date(`${date}T00:00Z`).getUTCDay())) fail('invalid');
    const next = { ...ch, extra: { ...Object.fromEntries(Object.entries(ch.extra).filter(([d]) => d >= plusDays(today, -1))), [date]: minutes } };
    if (!minutes) delete next.extra[date];
    const end = closingOn(next, date);
    const clash = s.chambers.some((o) => o.id !== ch.id && o.doctorId === me.id && o.open && !o.leave.includes(date) && o.days.includes(new Date(`${date}T00:00Z`).getUTCDay()) && o.start >= ch.end && o.start < end);
    if (clash) fail('already_booked');
    return { chambers: put(s.chambers, next) };
  },
  'note.save': (s, a, me, c) => {
    doctorOnly(me);
    const about = text(a.about, 80);
    const mine = s.rxs.some((r) => r.id === about && r.doctorId === me.id) || s.labs.some((l) => l.id === about && l.doctorId === me.id) || s.visits.some((v) => v.doctorId === me.id && (v.id === about || personKey(v) === about));
    if (!mine) fail('not_found');
    const rest = s.notes.filter((n) => n.doctorId !== me.id || n.about !== about);
    const body = maybe(a.text, 2000);
    return { notes: body ? [...rest, { id: c.id(), doctorId: me.id, about, text: body, at: c.now }] : rest };
  },
  'bill.pay': (s, a, me, c) => {
    const bill = byId(s.bills, a.id);
    const by = oneOf(a.by ?? 'cash', ['cash', 'bkash', 'card'] as const);
    const own = !bill.orgId && bill.doctorId === me.id;
    if (!own) { const { org } = need(s, me, 'money', 'books', 'pharmacy'); if (bill.orgId !== org.id) fail('not_found'); if (!mayTake(s, me, bill)) fail('forbidden'); }
    const patch = { bills: put(s.bills, payBill(bill, a.amount, by, maybe(a.trx, 20), me.name, c.now)) };
    return own ? patch : [patch, bill.orgId, `Bill ${bill.no}: ${a.amount} taka more`];
  },
  'bill.refund': (s, a, me) => {
    const { org } = need(s, me, 'refund');
    const bill = ofOrg(s.bills, a.id, org.id);
    const refunded = Math.round((bill.refunded + amount(a.amount, 1_000_000, 0.01)) * 100) / 100;
    if (refunded > bill.paid) fail('invalid');
    const why = text(a.why, 160);
    return [{ bills: put(s.bills, { ...bill, refunded, refundWhy: why }) }, org.id, `Bill ${bill.no}: ${a.amount} taka refunded, ${why}`];
  },
  'expense.add': (s, a, me, c) => {
    const { org } = need(s, me, 'books');
    const worker = a.workerId ? ofOrg(s.workers, a.workerId, org.id) : undefined;
    const month = worker ? (/^\d{4}-(0[1-9]|1[0-2])$/.test(a.month ?? '') ? a.month : fail('invalid')) : undefined;
    const row = { id: c.id(), orgId: org.id, kind: oneOf(a.kind, ['expense', 'salary'] as const), label: worker ? `${worker.name}, ${worker.role}` : text(a.label, 100), ...(worker ? { workerId: worker.id, month } : {}), amount: amount(a.amount, 10_000_000, 0.01), date: dateOf(a.date), by: me.name, at: c.now };
    if (row.date > dhakaDate(c.now)) fail('invalid');
    return [{ expenses: [row, ...s.expenses] }, org.id, `${row.kind === 'salary' ? 'Salary' : 'Expense'}: ${row.label}, ${row.amount} taka`];
  },
  'expense.remove': (s, a, me) => {
    const { org } = need(s, me, 'books');
    const row = ofOrg(s.expenses, a.id, org.id);
    return [{ expenses: s.expenses.filter((x) => x !== row) }, org.id, `Removed: ${row.label}, ${row.amount} taka`];
  },
  'lab.told': (s, a, me) => {
    const { org } = need(s, me, 'sign');
    const job = ofOrg(s.labs, a.id, org.id);
    return [{ labs: put(s.labs, { ...job, told: `${text(a.who, 80)}, ${me.name}` }) }, org.id, `${job.code}: urgent value passed on`];
  },
  /** Not in the list, or wrong in it. It joins the list once an admin agrees. */
  'med.suggest': (s, a, me, c) => {
    if (me.role !== 'doctor') need(s, me, 'pharmacy');
    const old = a.id ? drugOf(a.id) ?? fail('not_found') : undefined;
    if (s.medFixes.filter((x) => x.byId === me.id && x.status === 'waiting').length >= 30) fail('too_many');
    const id = c.id();
    const generic = text(a.drug?.generic, 160);
    const classes = classesFor(generic);
    const drug = {
      dose: [0, 0, 0] as [number, number, number], days: 0, food: 'any' as const, ...old, id: old?.id ?? `x-${id}`, brand: text(a.drug.brand, 80), generic, strength: maybe(a.drug.strength, 80),
      form: oneOf(a.drug.form, Object.keys(FORM_UNIT) as Form[]), maker: text(a.drug.maker, 100), use: maybe(a.drug.use, 300), price: amount(a.drug.price, 1_000_000), classes, cls: old?.cls ?? classes[0] ?? 'other',
      source: 'Added on DocConnect', sourceDate: dhakaDate(c.now), priceDate: dhakaDate(c.now),
    };
    return { medFixes: [{ id, kind: old ? 'fix' : 'add', drug, note: maybe(a.note, 300), byId: me.id, by: me.name, at: c.now, status: 'waiting' }, ...s.medFixes] };
  },
  'med.decide': (s, a, me) => {
    if (me.role !== 'super') fail('forbidden');
    const fix = byId(s.medFixes, a.id);
    if (fix.status !== 'waiting') fail('invalid');
    return { medFixes: put(s.medFixes, { ...fix, status: a.yes === true ? 'yes' : 'no' }) };
  },
  'stock.out': (s, a, me, c) => {
    const { org } = need(s, me, 'pharmacy');
    const row = ofOrg(s.stock, a.id, org.id);
    const qty = count(a.qty, row.qty) || fail('invalid');
    const why = text(a.why, 80);
    const stock = put(s.stock, { ...row, qty: row.qty - qty });
    return [{ stock, stockMoves: [...moved(c, me, s.stock, stock, why), ...s.stockMoves] }, org.id, `${drugOf(row.drugId)?.brand} -${qty}: ${why}`];
  },
  'chart.set': (s, a, me, c) => {
    const { org } = need(s, me, 'care');
    const stay = ofOrg(s.stays, a.stayId, org.id);
    const chart = some(a.lines, 20, (x): ChartLine => {
      const l = x as ChartLine;
      const dose = some(l?.dose, 3, (n) => amount(n, 10));
      if (!drugOf(l.drugId) || dose.length !== 3 || !dose.some(Boolean)) fail('invalid');
      // Same medicine and dose keeps its line, so earlier ticks stay with it.
      const old = stay.chart.find((o) => o.drugId === l.drugId && o.dose.join() === dose.join());
      return { id: old?.id ?? c.id(), drugId: l.drugId, med: old?.med ?? drugOf(l.drugId), dose: dose as ChartLine['dose'], note: maybe(l.note, 160) };
    });
    return [{ stays: put(s.stays, { ...stay, chart }) }, org.id, `Medicine chart, bed ${stay.bed}`];
  },
  'chart.mark': (s, a, me, c) => {
    const { org } = need(s, me, 'care');
    const stay = ofOrg(s.stays, a.stayId, org.id);
    const slot = oneOf(a.slot, ['morning', 'noon', 'night'] as const);
    if (!stay.chart.find((l) => l.id === a.lineId)?.dose[['morning', 'noon', 'night'].indexOf(slot)]) fail('not_found');
    const date = dhakaDate(c.now);
    const rest = s.given.filter((g) => !(g.stayId === stay.id && g.lineId === a.lineId && g.date === date && g.slot === slot));
    const status = oneOf(a.status, ['given', 'refused', 'missed'] as const);
    return [{ given: [...rest, { id: c.id(), orgId: org.id, stayId: stay.id, lineId: a.lineId, date, slot, status, by: me.name, at: c.now }] }, org.id, `Bed ${stay.bed}, ${slot} medicine: ${status}`];
  },
  'ward.note': (s, a, me, c) => {
    const { org } = need(s, me, 'care');
    const kind = oneOf(a.kind, ['task', 'vitals', 'handover'] as const);
    const stay = a.stayId ? ofOrg(s.stays, a.stayId, org.id) : undefined;
    const vitals = kind === 'vitals' ? vitalsOf(a.vitals) : {};
    if (kind === 'vitals' && (!stay || !Object.keys(vitals).length)) fail('invalid');
    const body = kind === 'vitals' ? maybe(a.text, 600) : text(a.text, 600);
    const card = stay && s.files.find((f) => f.id === stay.fileId);
    const vitalLogs = kind === 'vitals' && card ? logVitals(s, c, me, { patientId: card.patientId, personId: '', orgId: org.id, visitId: '', place: `${org.name}, ${s.wards.find((w) => w.id === stay!.wardId)?.name ?? ''} ${stay!.bed}` }, vitals) : s.vitalLogs;
    return [{ vitalLogs, wardNotes: [{ id: c.id(), orgId: org.id, stayId: stay?.id ?? '', kind, text: body, vitals, done: false, by: me.name, at: c.now }, ...s.wardNotes].slice(0, 5000) }, org.id, kind === 'handover' ? 'Shift handover' : `${kind === 'task' ? 'Ward task' : 'Vitals'}${stay ? `, bed ${stay.bed}` : ''}`];
  },
  'ward.done': (s, a, me) => {
    const { org } = need(s, me, 'care');
    const note = ofOrg(s.wardNotes, a.id, org.id);
    if (note.kind !== 'task') fail('invalid');
    return { wardNotes: put(s.wardNotes, { ...note, done: !note.done }) };
  },
};
