import type { LucideIcon } from 'lucide-react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLang } from '../../hooks/usePrefs';
import { Sparkline } from './Charts';
import CountUp from './CountUp';

export interface Kpi { label: string; value: number; Icon: LucideIcon; to?: string; format?: (n: number) => string; spark?: number[]; delta?: number; note?: string; tone?: 'plain' | 'hot' }

/** One headline number: it counts up, and says what it is compared with. */
const KpiCard = ({ label, value, Icon, to, format, spark, delta, note, tone = 'plain' }: Kpi) => {
  const { n, t } = useLang();
  const body = (
    <>
      <span className="kpi-top"><i><Icon size={17} aria-hidden="true" /></i>{label}</span>
      <strong><CountUp value={value} format={format ?? ((v) => n(v.toLocaleString('en-IN')))} /></strong>
      <span className="kpi-foot">
        {delta === undefined ? <span>{note}</span> : (
          <span className={delta < 0 ? 'is-down' : 'is-up'}>
            {delta < 0 ? <TrendingDown size={14} aria-hidden="true" /> : <TrendingUp size={14} aria-hidden="true" />}
            {n(Math.abs(delta))}% <em>{note ?? (delta < 0 ? t('less than the week before', 'আগের সপ্তাহের চেয়ে কম') : t('more than the week before', 'আগের সপ্তাহের চেয়ে বেশি'))}</em>
          </span>
        )}
        {spark && spark.some(Boolean) ? <Sparkline data={spark} tone={tone === 'hot' ? 'red' : 'green'} /> : null}
      </span>
    </>
  );
  const look = `kpi kpi--${tone}`;
  return to ? <Link className={look} to={to}>{body}</Link> : <div className={look}>{body}</div>;
};

export default KpiCard;
