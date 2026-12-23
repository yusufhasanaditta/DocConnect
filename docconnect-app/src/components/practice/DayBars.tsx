import { useLang } from '../../hooks/usePrefs';

/** One measure over days. Every bar can be hovered, tapped or tabbed to. */
const DayBars = ({ title, rows, show }: { title: string; rows: { date: string; value: number }[]; show: (value: number) => string }) => {
  const { t, day, dateOf } = useLang();
  const max = Math.max(1, ...rows.map((r) => r.value));
  const step = Math.ceil(rows.length / 7);
  return (
    <section className="c-card chart-card">
      <h2 className="c-h2">{title}</h2>
      {rows.every((r) => !r.value) ? <p className="c-sub">{t('Nothing yet. The first day shows here by itself.', 'এখনো কিছু নেই। প্রথম দিনের হিসাব নিজে থেকেই আসবে।')}</p> : (
      <div>
        <div className="bars">
          {rows.map((r) => {
            const height = `${Math.max(r.value ? 2 : 0, (r.value / max) * 82)}%`;
            return <button key={r.date} type="button" style={{ '--h': height } as React.CSSProperties} aria-label={`${day(r.date)}: ${show(r.value)}`}><span>{day(r.date)}, {show(r.value)}</span><i style={{ height }} /></button>;
          })}
        </div>
        <div className="bars-x" aria-hidden="true">{rows.map((r, i) => <span key={r.date}>{(rows.length - 1 - i) % step ? '' : dateOf(r.date, { day: 'numeric' })}</span>)}</div>
      </div>
      )}
      <details>
        <summary className="c-sub">{t('Show as a table', 'টেবিল হিসেবে দেখুন')}</summary>
        <ul className="queue-list">{rows.map((r) => <li key={r.date} style={{ minHeight: 36 }}><span>{day(r.date)}</span><strong>{show(r.value)}</strong></li>)}</ul>
      </details>
    </section>
  );
};

export default DayBars;
