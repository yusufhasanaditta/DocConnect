import { useLang } from '../../hooks/usePrefs';

/** 3 Jan 2027 was a Sunday. */
const WEEK = Array.from({ length: 7 }, (_, i) => `2027-01-0${3 + i}`);

const DayPicks = ({ days, onChange }: { days: number[]; onChange: (days: number[]) => void }) => {
  const { t, dateOf } = useLang();
  return <fieldset><legend>{t('Days', 'দিন')}</legend><div className="day-picks">{WEEK.map((key, i) => <button key={key} type="button" className="pick" aria-pressed={days.includes(i)} onClick={() => onChange(days.includes(i) ? days.filter((d) => d !== i) : [...days, i])}>{dateOf(key, { weekday: 'short' })}</button>)}</div></fieldset>;
};

export default DayPicks;
