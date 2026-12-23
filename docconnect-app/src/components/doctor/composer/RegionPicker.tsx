import AnatomyPin3D from '../../three/AnatomyPin3D';
import { BODY_REGIONS, type BodyRegion } from '../../../data/doctorData';

/** Body region for a case. Optional; pressing the chosen region clears it. */
const RegionPicker = ({ value, onChange }: { value: BodyRegion | ''; onChange: (v: BodyRegion | '') => void }) => {
  const toggle = (r: BodyRegion) => onChange(value === r ? '' : r);
  return (
    <fieldset className="region-picker">
      <legend className="form-label">Body region (optional)</legend>
      <AnatomyPin3D value={value} onPick={toggle} />
      <div className="chip-row">
        {BODY_REGIONS.map((r) => (
          <button
            key={r}
            type="button"
            className={`filter-chip${value === r ? ' is-active' : ''}`}
            aria-pressed={value === r}
            onClick={() => toggle(r)}
          >
            {r}
          </button>
        ))}
      </div>
    </fieldset>
  );
};

export default RegionPicker;
