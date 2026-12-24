import { useLang } from '../../hooks/usePrefs';
import type { Vitals } from '../../lib/clinicTypes';

const VitalsFields = ({ value, onChange }: { value: Vitals; onChange: (v: Vitals) => void }) => {
  const { t } = useLang();
  const number = (key: 'pulse' | 'temp' | 'weight' | 'spo2' | 'sugar' | 'height', label: string, max: number, step = 1) => (
    <label className="c-field"><span>{label}</span><input className="form-input" type="number" inputMode="decimal" min={0} max={max} step={step} value={value[key] ?? ''} onChange={(e) => onChange({ ...value, [key]: e.target.value ? Number(e.target.value) : undefined })} /></label>
  );
  return (
    <div className="vitals">
      <label className="c-field"><span>{t('BP', 'রক্তচাপ')}</span><input className="form-input" value={value.bp ?? ''} placeholder="120/80" pattern="[0-9]{2,3}/[0-9]{2,3}" maxLength={7} onChange={(e) => onChange({ ...value, bp: e.target.value || undefined })} /></label>
      {number('pulse', t('Pulse', 'পালস'), 250)}
      {number('temp', t('Temp °F', 'তাপমাত্রা °ফা'), 115, 0.1)}
      {number('weight', t('Weight kg', 'ওজন কেজি'), 400, 0.1)}
      {number('spo2', 'SpO2 %', 100)}
      {number('sugar', t('Sugar mmol/L', 'সুগার mmol/L'), 60, 0.1)}
      {number('height', t('Height cm', 'উচ্চতা সেমি'), 250)}
    </div>
  );
};

export default VitalsFields;
