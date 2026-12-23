import { useState } from 'react';
import { Banknote, Check, Copy, Download, Plus, Trash2, Undo2 } from 'lucide-react';
import PaySheet from '../../components/doctor/PaySheet';
import { EmptyState, FilterChips, SectionHeader, Tag, TopBar } from '../../components/doctor/Primitives';
import { useAppState } from '../../context/AppStateContext';
import { useMe } from '../../context/selectors';
import { useToast } from '../../hooks/useToast';
import { downloadText, toCsv } from '../../lib/download';
import { taka } from '../../lib/money';
import { daysLate, hourly, lateLabel, payStatus, reminderText, totalOf, type PayRecord, type PayStatus } from '../../lib/pay';
import { formatDate, toDateKey, type ScheduleEntry } from '../../lib/schedule';

const FILTERS = ['Late', 'Waiting', 'Paid'] as const;
const ORDER: PayStatus[] = ['late', 'waiting', 'paid'];
const TONE = { late: 'danger', waiting: 'warning', paid: 'success' } as const;

const statusLabel = (r: PayRecord) => {
  const status = payStatus(r);
  if (status === 'paid') return `Paid ${formatDate(r.paidOn)}`;
  if (status === 'waiting') return `Due ${formatDate(r.due)}`;
  return lateLabel(daysLate(r));
};

/** What each shift paid, what is still owed, and a message to chase it. */
const ShiftPay = () => {
  const { state, update } = useAppState();
  const me = useMe();
  const toast = useToast();
  const [filter, setFilter] = useState<(typeof FILTERS)[number] | null>(null);
  const [sheet, setSheet] = useState<{ shift?: ScheduleEntry } | null>(null);
  const today = toDateKey(new Date());

  const of = (status: PayStatus) => state.pay.filter((r) => payStatus(r) === status);
  const shown = ORDER.filter((s) => !filter || s === filter.toLowerCase()).flatMap(of);
  const unrecorded = state.schedule.filter((e) => e.kind === 'LOCUM' && e.date < today && !state.pay.some((r) => r.shiftId === e.id));
  const totals = [
    { label: 'Owed to you', value: totalOf([...of('late'), ...of('waiting')]) },
    { label: 'Late', value: totalOf(of('late')), late: of('late').length > 0 },
    { label: 'Received', value: totalOf(of('paid')) },
  ];

  const setPaid = (id: string, paidOn: string) =>
    update((s) => ({ pay: s.pay.map((r) => (r.id === id ? { ...r, paidOn } : r)) }));

  const copyReminder = async (r: PayRecord) => {
    try {
      await navigator.clipboard.writeText(reminderText(r, me.name));
      toast('Reminder copied. Paste it into a message.');
    } catch {
      toast('Could not copy the reminder');
    }
  };

  const exportCsv = () => downloadText('shift-pay.csv', toCsv([
    ['Date', 'Role', 'Place', 'Start', 'End', 'Amount (BDT)', 'Due', 'Paid on'],
    ...state.pay.map((r) => [r.date, r.title, r.place, r.start, r.end, r.amount, r.due, r.paidOn]),
  ]), 'text/csv');

  return (
    <div className="screen screen--wide">
      <TopBar
        title="Shift pay"
        subtitle="Only you can see this"
        right={
          <button type="button" className="icon-btn" aria-label="Download as a spreadsheet" title="Download as a spreadsheet" onClick={exportCsv} disabled={!state.pay.length}>
            <Download size={19} />
          </button>
        }
      />
      <div className="screen-pad screen-top">
        <dl className="pay-totals">
          {totals.map((t) => (
            <div key={t.label} className={t.late ? 'is-late' : undefined}>
              <dt>{t.label}</dt>
              <dd>{taka(t.value)}</dd>
            </div>
          ))}
        </dl>
        <button type="button" className="btn-primary page-action" onClick={() => setSheet({})}>
          <Plus size={17} aria-hidden="true" /> Record shift pay
        </button>

        {unrecorded.map((e) => (
          <button key={e.id} type="button" className="settings-row" onClick={() => setSheet({ shift: e })}>
            <Banknote size={18} aria-hidden="true" />
            <span>{e.title}<small>Worked {formatDate(e.date)}. Add what it pays.</small></span>
            <Plus size={17} aria-hidden="true" />
          </button>
        ))}

        <SectionHeader title="Shifts" />
        <FilterChips options={FILTERS} active={filter} onChange={setFilter} />
        {shown.length ? (
          <div className="card-list">
            {shown.map((r) => {
              const status = payStatus(r);
              return (
                <article key={r.id} className="card pay-card">
                  <div className="pay-head">
                    <div>
                      <h3>{r.title}</h3>
                      <p>{r.place}</p>
                      <p>{formatDate(r.date)}</p>
                    </div>
                    <div className="pay-amount">
                      <strong>{taka(r.amount)}</strong>
                      <span>{taka(hourly(r))} an hour</span>
                    </div>
                  </div>
                  <Tag tone={TONE[status]}>{statusLabel(r)}</Tag>
                  <div className="pay-actions">
                    {status === 'paid' ? (
                      <button type="button" className="btn-accent-sm btn-accent-sm--quiet" onClick={() => setPaid(r.id, '')}>
                        <Undo2 size={15} aria-hidden="true" /> Not paid
                      </button>
                    ) : (
                      <button type="button" className="btn-accent-sm" onClick={() => { setPaid(r.id, today); toast(`${taka(r.amount)} marked as paid`); }}>
                        <Check size={15} aria-hidden="true" /> Mark paid
                      </button>
                    )}
                    {status === 'late' ? (
                      <button type="button" className="btn-accent-sm btn-accent-sm--quiet" onClick={() => copyReminder(r)}>
                        <Copy size={15} aria-hidden="true" /> Copy reminder
                      </button>
                    ) : null}
                    <button type="button" className="icon-btn" aria-label={`Remove ${r.title}, ${formatDate(r.date)}`} onClick={() => { update((s) => ({ pay: s.pay.filter((x) => x.id !== r.id) })); toast('Record removed'); }}>
                      <Trash2 size={17} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState icon={<Banknote size={26} />} title="Nothing here yet" note="Record what a shift pays and when it is due." />
        )}
      </div>
      {sheet && <PaySheet shift={sheet.shift} onClose={() => setSheet(null)} />}
    </div>
  );
};

export default ShiftPay;
