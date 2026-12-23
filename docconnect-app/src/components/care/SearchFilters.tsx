import { AREAS, AREA_IDS } from '../../data/careData';
import { useLang } from '../../hooks/usePrefs';
import Sheet from '../doctor/Sheet';

type Filters = Record<'area' | 'fee' | 'today' | 'video' | 'now', string>;
interface Props { value: Filters; count: number; onChange: (patch: Partial<Filters> & Record<string, string>) => void; onClose: () => void }

const MAX_FEE = 1500;
const MIN_FEE = 500;

const SearchFilters = ({ value, count, onChange, onClose }: Props) => {
  const { t, p, n, money } = useLang();
  const fee = Number(value.fee) || MAX_FEE;
  const switches = [
    { key: 'now', label: t('Available now', 'এখন আছেন') },
    { key: 'today', label: t('Has a time today', 'আজ সময় আছে') },
    { key: 'video', label: t('Sees patients by video', 'ভিডিওতে রোগী দেখেন') },
  ] as const;

  return (
    <Sheet
      title={t('Filters', 'ফিল্টার')} onClose={onClose}
      footer={<button type="button" className="c-btn c-btn--primary c-btn--block" onClick={onClose}>{t(`Show ${count} doctors`, `${n(count)} জন ডাক্তার দেখুন`)}</button>}
    >
      <div className="c-form">
        {switches.map(({ key, label }) => (
          <label key={key} className="c-switch">
            {label}<input type="checkbox" role="switch" checked={Boolean(value[key])} onChange={(e) => onChange({ [key]: e.target.checked ? '1' : '' })} />
          </label>
        ))}
        <label className="c-field">
          <span>{t('Highest fee', 'সর্বোচ্চ ফি')} <b>{fee >= MAX_FEE ? t('Any', 'যেকোনো') : money(fee)}</b></span>
          <input type="range" min={MIN_FEE} max={MAX_FEE} step={100} value={fee} onChange={(e) => onChange({ fee: Number(e.target.value) >= MAX_FEE ? '' : e.target.value })} />
        </label>
        <label className="c-field">
          <span>{t('Area', 'এলাকা')}</span>
          <select className="form-input" value={value.area} onChange={(e) => onChange({ area: e.target.value })}>
            <option value="">{t('All of Dhaka', 'পুরো ঢাকা')}</option>
            {AREA_IDS.map((id) => <option key={id} value={id}>{p(AREAS[id].name)}</option>)}
          </select>
        </label>
        <button type="button" className="c-btn c-btn--quiet" onClick={() => onChange({ area: '', fee: '', today: '', video: '', now: '' })}>{t('Clear filters', 'ফিল্টার মুছুন')}</button>
      </div>
    </Sheet>
  );
};

export default SearchFilters;
