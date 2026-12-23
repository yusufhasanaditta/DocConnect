import Sheet from '../doctor/Sheet';
import {
  AVAILABILITY, CITIES, EXPERIENCE, NO_FILTERS, SPECIALTIES, SPECIALTY_LABEL, type DoctorFilterValues,
} from './doctorFilters';

const DoctorFilterSheet = ({ value, count, onChange, onClose }: {
  value: DoctorFilterValues;
  count: number;
  onChange: (v: DoctorFilterValues) => void;
  onClose: () => void;
}) => {
  const select = (key: keyof DoctorFilterValues, label: string, options: [string, string][]) => (
    <div className="form-group">
      <label className="form-label" htmlFor={`fd-${key}`}>{label}</label>
      <select id={`fd-${key}`} className="form-input" value={value[key]} onChange={(e) => onChange({ ...value, [key]: e.target.value })}>
        {options.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
      </select>
    </div>
  );
  return (
    <Sheet
      title="Filters"
      onClose={onClose}
      footer={
        <div className="btn-row">
          <button type="button" className="btn-outline-gray" onClick={() => onChange(NO_FILTERS)}>Reset</button>
          <button type="button" className="btn-primary" onClick={onClose}>Show {count} {count === 1 ? 'doctor' : 'doctors'}</button>
        </div>
      }
    >
      <div className="sheet-form">
        {select('specialty', 'Specialization', [['', 'Any specialization'], ...SPECIALTIES.map((s): [string, string] => [s, SPECIALTY_LABEL[s]])])}
        {select('experience', 'Experience', [['', 'Any experience'], ...Object.keys(EXPERIENCE).map((e): [string, string] => [e, e])])}
        {select('city', 'Location', [['', 'Anywhere'], ...CITIES.map((c): [string, string] => [c, c])])}
        {select('availability', 'Career status', Object.entries(AVAILABILITY))}
        {select('sort', 'Sort by', [['relevant', 'Most relevant'], ['experience', 'Most experienced']])}
      </div>
    </Sheet>
  );
};

export default DoctorFilterSheet;
