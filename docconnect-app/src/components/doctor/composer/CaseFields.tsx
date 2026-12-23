import { ShieldAlert } from 'lucide-react';
import RegionPicker from './RegionPicker';
import type { ComposerDraft } from '../../../context/appState';

const STEPS = [
  { key: 'findings', label: 'Findings', placeholder: 'Presentation, exam, key results. Use an age range, not a birth date.' },
  { key: 'differential', label: 'Differential', placeholder: 'What you are considering, and what argues for or against each.' },
  { key: 'question', label: 'Question', placeholder: 'What would you like colleagues to weigh in on?' },
] as const;

/** The structured part of a case discussion: findings, then differential, then
 *  the question. Identifier warnings block posting and saving alike. */
const CaseFields = ({ draft, onChange, identifiers, confirmed, onConfirm }: {
  draft: ComposerDraft;
  onChange: (patch: Partial<ComposerDraft>) => void;
  identifiers: string[];
  confirmed: boolean;
  onConfirm: (v: boolean) => void;
}) => (
  <div className="case-form">
    <div className="case-banner">
      <ShieldAlert size={18} aria-hidden="true" />
      <p>
        <strong>Keep the patient anonymous.</strong> Leave out names, phone numbers, exact dates, ID, bed and ward
        numbers, and any photo that shows a face or a label.
      </p>
    </div>

    <RegionPicker value={draft.region} onChange={(region) => onChange({ region })} />

    {STEPS.map(({ key, label, placeholder }) => (
      <div key={key} className="form-group">
        <label className="form-label" htmlFor={`case-${key}`}>{label}</label>
        <textarea
          id={`case-${key}`}
          className="form-input"
          rows={3}
          maxLength={600}
          placeholder={placeholder}
          value={draft[key]}
          aria-invalid={identifiers.length > 0}
          aria-describedby={identifiers.length ? 'case-identifiers' : undefined}
          onChange={(e) => onChange({ [key]: e.target.value })}
        />
      </div>
    ))}

    {identifiers.length > 0 && (
      <p id="case-identifiers" className="field-error" role="alert">
        This looks like it contains {identifiers.join(', ')}. Remove it before you post or save.
      </p>
    )}

    <label className="case-confirm">
      <input type="checkbox" checked={confirmed} onChange={(e) => onConfirm(e.target.checked)} />
      <span>I have checked that nothing here, including photos, identifies the patient.</span>
    </label>
  </div>
);

export default CaseFields;
