import { useState, type FormEvent, type ReactNode } from 'react';
import { Pencil } from 'lucide-react';
import { SectionHeader } from '../Primitives';
import Sheet from '../Sheet';

export interface Field {
  key: string;
  label: string;
  type?: 'text' | 'month' | 'textarea';
  required?: boolean;
  placeholder?: string;
  hint?: string;
}

type Draft = Record<string, string>;

const ItemForm = ({
  title, fields, initial, onSave, onDelete, onClose,
}: {
  title: string;
  fields: Field[];
  initial: Draft;
  onSave: (d: Draft) => void;
  onDelete?: () => void;
  onClose: () => void;
}) => {
  const [draft, setDraft] = useState(initial);
  const [tried, setTried] = useState(false);
  const missing = (f: Field) => Boolean(f.required && !draft[f.key]?.trim());

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    const bad = fields.find(missing);
    if (bad) {
      document.getElementById(`item-${bad.key}`)?.focus();
      return;
    }
    onSave(Object.fromEntries(Object.entries(draft).map(([k, v]) => [k, v.trim()])));
    onClose();
  };

  return (
    <Sheet
      title={title}
      onClose={onClose}
      footer={
        <div className="btn-row">
          {onDelete ? (
            <button type="button" className="btn-outline-gray btn-danger" onClick={() => { onDelete(); onClose(); }}>Delete</button>
          ) : null}
          <button type="submit" form="item-form" className="btn-primary">Save</button>
        </div>
      }
    >
      <form id="item-form" className="sheet-form" onSubmit={submit} noValidate>
        {fields.map((f) => {
          const error = tried && missing(f);
          const props = {
            id: `item-${f.key}`,
            className: 'form-input',
            value: draft[f.key] ?? '',
            placeholder: f.placeholder,
            maxLength: f.type === 'textarea' ? 400 : 90,
            onChange: (e: { target: { value: string } }) => setDraft({ ...draft, [f.key]: e.target.value }),
            'aria-invalid': error,
            'aria-describedby': error || f.hint ? `item-${f.key}-note` : undefined,
          };
          return (
            <div key={f.key} className="form-group">
              <label className="form-label" htmlFor={props.id}>{f.label}</label>
              {f.type === 'textarea' ? <textarea {...props} /> : <input type={f.type ?? 'text'} {...props} />}
              {error
                ? <p id={`item-${f.key}-note`} className="field-error" role="alert">Fill in {f.label.toLowerCase()}.</p>
                : f.hint ? <p id={`item-${f.key}-note`} className="field-hint">{f.hint}</p> : null}
            </div>
          );
        })}
      </form>
    </Sheet>
  );
};

export const EditButton = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <button type="button" className="icon-btn" aria-label={`Edit ${label}`} onClick={onClick}>
    <Pencil size={15} />
  </button>
);

/** A profile list the owner can add to, edit and delete from. Every such list
 *  uses this one component; only its fields and row markup differ. */
const EditableSection = <T extends object>({
  title, noun, items, fields, className, addTo = 'end', render, onChange,
}: {
  title: string;
  /** What one entry is called, for the form title. */
  noun: string;
  items: T[];
  fields: Field[];
  className: string;
  addTo?: 'start' | 'end';
  render: (item: T, edit: () => void) => ReactNode;
  onChange: (items: T[]) => void;
}) => {
  const [editing, setEditing] = useState<number | 'new' | null>(null);
  const current = typeof editing === 'number' ? items[editing] : undefined;
  const initial = Object.fromEntries(
    fields.map((f) => [f.key, String((current as Draft | undefined)?.[f.key] ?? '')])
  );

  const save = (draft: Draft) => {
    const next = { ...current, ...draft } as T;
    if (typeof editing === 'number') onChange(items.map((x, i) => (i === editing ? next : x)));
    else onChange(addTo === 'start' ? [next, ...items] : [...items, next]);
  };

  return (
    <>
      <SectionHeader title={title} action="Add" onAction={() => setEditing('new')} />
      {items.length
        ? <div className={className}>{items.map((item, i) => <div key={i} className="editable-item">{render(item, () => setEditing(i))}</div>)}</div>
        : <p className="inline-empty">Nothing added yet.</p>}
      {editing !== null && (
        <ItemForm
          title={`${editing === 'new' ? 'Add' : 'Edit'} ${noun}`}
          fields={fields}
          initial={initial}
          onSave={save}
          onDelete={typeof editing === 'number' ? () => onChange(items.filter((_, i) => i !== editing)) : undefined}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
};

export default EditableSection;
