import { useState, type FormEvent } from 'react';
import { Check, FileText, MapPin, Minus, Plus } from 'lucide-react';
import Sheet from '../Sheet';
import { IMG } from '../../../data/spotlightData';
import type { ComposerDraft } from '../../../context/appState';

export type Attachment = 'photo' | 'video' | 'document' | 'poll' | 'location';

interface SheetProps {
  draft: ComposerDraft;
  onChange: (patch: Partial<ComposerDraft>) => void;
  onClose: () => void;
}

const LIBRARY = [IMG.ecg, IMG.ward, IMG.surgery, IMG.lab, IMG.camp, IMG.conference, IMG.xray, IMG.stethoscope, IMG.pills];
const CITIES = ['Dhaka', 'Chattogram', 'Sylhet', 'Rajshahi', 'Khulna', 'Mymensingh', 'Cumilla', "Cox's Bazar"];
const MAX_OPTIONS = 5;

const PhotoSheet = ({ draft, onChange, onClose }: SheetProps) => (
  <Sheet title="Choose photos" onClose={onClose} footer={<button type="button" className="btn-primary" onClick={onClose}>Done</button>}>
    <div className="picker-grid">
      {LIBRARY.map((src, i) => {
        const on = draft.images.includes(src);
        return (
          <button
            key={src}
            type="button"
            className={`picker-cell${on ? ' is-on' : ''}`}
            aria-label={`Photo ${i + 1}`}
            aria-pressed={on}
            onClick={() => onChange({ images: on ? draft.images.filter((x) => x !== src) : [...draft.images, src] })}
          >
            <img src={src} alt="" loading="lazy" />
            <span className="picker-mark">{on ? <Check size={13} strokeWidth={3} /> : null}</span>
          </button>
        );
      })}
    </div>
  </Sheet>
);

const isHttps = (value: string) => {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
};

const VideoSheet = ({ draft, onChange, onClose }: SheetProps) => {
  const [url, setUrl] = useState(draft.video);
  const [error, setError] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!isHttps(url.trim())) {
      setError(true);
      return;
    }
    onChange({ video: url.trim() });
    onClose();
  };
  return (
    <Sheet title="Add a video link" onClose={onClose} footer={<button type="submit" form="video-form" className="btn-primary">Add link</button>}>
      <form id="video-form" className="sheet-form" onSubmit={submit} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="video-url">Video address</label>
          <input
            id="video-url"
            type="url"
            className="form-input"
            placeholder="https://"
            value={url}
            onChange={(e) => { setUrl(e.target.value); setError(false); }}
            aria-invalid={error}
            aria-describedby="video-note"
          />
          {error
            ? <p id="video-note" className="field-error" role="alert">Enter a full address that starts with https://</p>
            : <p id="video-note" className="field-hint">Link to a video that is already hosted elsewhere.</p>}
        </div>
      </form>
    </Sheet>
  );
};

const DocumentSheet = ({ onChange, onClose }: SheetProps) => (
  <Sheet title="Add a document" onClose={onClose}>
    <div className="sheet-form">
      <label className="cp-upload-zone">
        <FileText size={30} aria-hidden="true" />
        <span className="cp-upload-title">Choose a file</span>
        <span className="cp-upload-note">PDF, Word, PowerPoint or Excel. Only the file name is shown until file storage is connected.</span>
        <input
          className="sr-only"
          type="file"
          accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            onChange({ document: file.name });
            onClose();
          }}
        />
      </label>
    </div>
  </Sheet>
);

const PollSheet = ({ draft, onChange, onClose }: SheetProps) => {
  const [options, setOptions] = useState(draft.poll.length ? draft.poll : ['', '']);
  const filled = [...new Set(options.map((o) => o.trim()).filter(Boolean))];
  return (
    <Sheet
      title="Poll options"
      onClose={onClose}
      footer={
        <button type="button" className="btn-primary" disabled={filled.length < 2} onClick={() => { onChange({ poll: filled }); onClose(); }}>
          {draft.poll.length ? 'Update poll' : 'Add poll'}
        </button>
      }
    >
      <div className="sheet-form">
        <p className="field-hint">Ask the question in the post itself, then list at least two different answers.</p>
        {options.map((o, i) => (
          <div key={i} className="poll-option-row">
            <input
              className="form-input"
              aria-label={`Option ${i + 1}`}
              placeholder={`Option ${i + 1}`}
              maxLength={60}
              value={o}
              onChange={(e) => setOptions(options.map((x, j) => (j === i ? e.target.value : x)))}
            />
            {options.length > 2 && (
              <button type="button" className="icon-btn" aria-label={`Remove option ${i + 1}`} onClick={() => setOptions(options.filter((_, j) => j !== i))}>
                <Minus size={16} />
              </button>
            )}
          </div>
        ))}
        {options.length < MAX_OPTIONS && (
          <button type="button" className="cp-add-option-btn" onClick={() => setOptions([...options, ''])}>
            <Plus size={15} aria-hidden="true" /> Add option
          </button>
        )}
      </div>
    </Sheet>
  );
};

const LocationSheet = ({ draft, onChange, onClose }: SheetProps) => {
  const [query, setQuery] = useState('');
  const q = query.trim();
  const matches = CITIES.filter((c) => c.toLowerCase().includes(q.toLowerCase()));
  const rows = matches.length || !q ? matches : [q];
  return (
    <Sheet title="Add a location" onClose={onClose}>
      <div className="sheet-form">
        <input className="form-input" aria-label="Search a city or type a place" placeholder="Search a city or type a place" maxLength={60} value={query} onChange={(e) => setQuery(e.target.value)} />
        <ul className="cp-location-list">
          {rows.map((place) => (
            <li key={place}>
              <button
                type="button"
                className={`cp-location-row${draft.location === place ? ' is-selected' : ''}`}
                onClick={() => { onChange({ location: place }); onClose(); }}
              >
                <MapPin size={16} aria-hidden="true" />
                <span>{matches.length ? place : `Use “${place}”`}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Sheet>
  );
};

const SHEETS = { photo: PhotoSheet, video: VideoSheet, document: DocumentSheet, poll: PollSheet, location: LocationSheet };

const ComposerSheet = ({ kind, ...props }: SheetProps & { kind: Attachment }) => {
  const Body = SHEETS[kind];
  return <Body {...props} />;
};

export default ComposerSheet;
