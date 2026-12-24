import { useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { JOBS } from '../../data/plans';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import type { Worker } from '../../lib/clinicTypes';
import { Chip } from '../care/CareBits';
import Sheet from '../doctor/Sheet';

/** Everybody on the payroll and what this month still owes them. Somebody with
 *  no sign-in, like a cleaner, is added by name only. */
const Payroll = ({ month }: { month: string }) => {
  const { t, p, n, money, dateOf } = useLang();
  const { view, act, org, today } = useOps();
  const [editing, setEditing] = useState<Worker | 'new'>();
  const [paying, setPaying] = useState<Worker>();
  const [link, setLink] = useState('');
  const monthName = dateOf(`${month}-01`, { month: 'long' });
  const rows = view.workers.filter((w) => w.orgId === org.id && w.joined.slice(0, 7) <= month && (!w.left || w.left.slice(0, 7) >= month)).map((w) => {
    const paid = view.expenses.filter((x) => x.workerId === w.id && x.month === month).reduce((s, x) => s + x.amount, 0);
    const days = Object.entries(w.here ?? {}).filter(([d]) => d.startsWith(month));
    return { w, paid, due: Math.max(0, w.salary - paid), away: days.filter(([, s]) => s === 'absent').length, leave: days.filter(([, s]) => s === 'leave').length };
  });
  const old = editing === 'new' ? undefined : editing;
  const linked = view.staff.find((x) => x.id === link);
  const open = (w: Worker | 'new') => { setLink(w === 'new' ? '' : w.staffId); setEditing(w); };
  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (await act({ type: 'worker.save', worker: { id: old?.id, name: f.name, role: f.role, phone: f.phone, salary: Number(f.salary), joined: f.joined, note: f.note, staffId: link, left: f.left ?? '' } })) setEditing(undefined);
  };
  const pay = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (await act({ type: 'expense.add', kind: 'salary', label: '', amount: Number(f.amount), date: f.date, workerId: paying!.id, month })) setPaying(undefined);
  };
  const dueNow = paying ? rows.find((r) => r.w.id === paying.id)?.due ?? 0 : 0;
  return (
    <section className="c-form">
      <div className="c-head"><h2 className="c-h2">{t(`Salaries for ${monthName}`, `${monthName} মাসের বেতন`)}</h2><button type="button" className="c-btn c-btn--soft" onClick={() => open('new')}><Plus size={17} aria-hidden="true" /> {t('Employee', 'কর্মচারী')}</button></div>
      {rows.length ? (
        <>
          <p className="c-sub">{t('Still to pay', 'এখনো দিতে হবে')}: <b>{money(rows.reduce((s, r) => s + r.due, 0))}</b></p>
          <ul className="ops-list">
            {rows.map(({ w, paid, due, away, leave }) => (
              <li key={w.id}>
                <button type="button" className="ops-open grow" onClick={() => open(w)}><strong>{w.name}</strong><small>{w.role}, {money(w.salary)}</small><small>{t(`Paid ${money(paid)}`, `দেওয়া ${money(paid)}`)}{due ? t(`, due ${money(due)}`, `, বাকি ${money(due)}`) : ''}{away || leave ? t(`, absent ${away}, leave ${leave}`, `, অনুপস্থিত ${n(away)}, ছুটি ${n(leave)}`) : ''}</small></button>
                <Chip tone={!due ? 'now' : paid ? 'busy' : 'off'} label={!due ? t('Paid', 'পরিশোধ') : paid ? t('Part paid', 'আংশিক') : t('Due', 'বাকি')} />
                {due ? <button type="button" className="c-btn c-btn--primary" onClick={() => setPaying(w)}>{t('Pay', 'দিন')}</button> : null}
              </li>
            ))}
          </ul>
        </>
      ) : <p className="c-sub">{t('Nobody on the payroll this month.', 'এই মাসে বেতনের তালিকায় কেউ নেই।')}</p>}
      {editing ? (
        <Sheet title={old?.name ?? t('Add an employee', 'কর্মচারী যোগ')} onClose={() => setEditing(undefined)} footer={<button type="submit" form="worker" className="c-btn c-btn--primary c-btn--block">{t('Save', 'রাখুন')}</button>}>
          <form id="worker" key={link} className="c-form" onSubmit={save}>
            <label className="c-field"><span>{t('Has a sign-in here?', 'এখানে অ্যাকাউন্ট আছে?')}</span><select className="form-input" value={link} onChange={(e) => setLink(e.target.value)}><option value="">{t('No, name only', 'না, শুধু নাম')}</option>{view.staff.filter((x) => x.orgId === org.id && (x.id === old?.staffId || !view.workers.some((w) => w.staffId === x.id))).map((x) => <option key={x.id} value={x.id}>{x.name}, {p(JOBS[x.job].name)}</option>)}</select></label>
            <div className="two-col">
              <label className="c-field"><span>{t('Name', 'নাম')}</span><input className="form-input" name="name" required maxLength={60} defaultValue={old?.name ?? linked?.name} /></label>
              <label className="c-field"><span>{t('Role', 'পদ')}</span><input className="form-input" name="role" required maxLength={60} defaultValue={old?.role ?? (linked && p(JOBS[linked.job].name))} /></label>
              <label className="c-field"><span>{t('Mobile', 'মোবাইল')}</span><input className="form-input" name="phone" type="tel" inputMode="numeric" pattern="01[3-9][0-9]{8}|0170000[0-9]{4}" defaultValue={old?.phone ?? linked?.phone} /></label>
              <label className="c-field"><span>{t('Salary a month', 'মাসিক বেতন')} (৳)</span><input className="form-input" name="salary" type="number" inputMode="numeric" min={0} max={10000000} required defaultValue={old?.salary} /></label>
              <label className="c-field"><span>{t('Joined', 'যোগদান')}</span><input className="form-input" name="joined" type="date" required defaultValue={old?.joined ?? today} /></label>
              {old ? <label className="c-field"><span>{t('Left on (if gone)', 'চলে যাওয়ার তারিখ')}</span><input className="form-input" name="left" type="date" min={old.joined} defaultValue={old.left} /></label> : null}
            </div>
            <label className="c-field"><span>{t('Note', 'নোট')}</span><textarea className="form-input" name="note" rows={2} maxLength={300} defaultValue={old?.note} /></label>
          </form>
        </Sheet>
      ) : null}
      {paying ? (
        <Sheet title={t(`Pay ${paying.name}`, `${paying.name}-কে বেতন`)} onClose={() => setPaying(undefined)} footer={<button type="submit" form="wage" className="c-btn c-btn--primary c-btn--block">{t('Write it down', 'লিখে রাখুন')}</button>}>
          <form id="wage" className="c-form" onSubmit={pay}>
            <p className="c-sub">{t(`${monthName}, ${money(dueNow)} still due. Pay less to keep the rest as due.`, `${monthName}, ${money(dueNow)} বাকি। কম দিলে বাকিটা থেকে যাবে।`)}</p>
            <div className="two-col"><label className="c-field"><span>{t('Amount', 'টাকা')} (৳)</span><input className="form-input" name="amount" type="number" inputMode="decimal" min={1} max={dueNow} required defaultValue={dueNow} /></label><label className="c-field"><span>{t('Date', 'তারিখ')}</span><input className="form-input" name="date" type="date" max={today} defaultValue={today} required /></label></div>
          </form>
        </Sheet>
      ) : null}
    </section>
  );
};

export default Payroll;
