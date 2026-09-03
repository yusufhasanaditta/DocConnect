import { useState, useRef } from 'react';
import {
  BarChart3, Check, ChevronDown, ChevronRight, FileText, Globe,
  Image as ImageIcon, Lock, MapPin, Minus, Plus, Trash2, Users, Video, X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, TopBar, Verified } from '../../components/doctor/Primitives';
import { ME } from '../../data/doctorData';
import { IMG } from '../../data/spotlightData';
import Sheet from '../../components/doctor/Sheet';

const MAX = 500;

const AUDIENCES = [
  { id: 'public',      label: 'Public',      note: 'Anyone on DocConnect',               Icon: Globe },
  { id: 'connections', label: 'Connections', note: 'Only doctors you are connected to',   Icon: Users },
  { id: 'private',     label: 'Only me',     note: 'Visible to you alone',                Icon: Lock  },
];

const LIBRARY = [IMG.ecg, IMG.ward, IMG.surgery, IMG.lab, IMG.camp, IMG.conference, IMG.xray, IMG.stethoscope, IMG.pills];

const CITIES = [
  'Dhaka, Bangladesh', 'Chittagong, Bangladesh', 'Sylhet, Bangladesh',
  'Rajshahi, Bangladesh', 'Khulna, Bangladesh', 'Mymensingh, Bangladesh',
  'Comilla, Bangladesh', 'Cox\'s Bazar, Bangladesh',
];

/* ── Poll option row ─────────────────────────────────────────────────────── */
const PollOption = ({
  value, onChange, onRemove, canRemove, placeholder,
}: { value: string; onChange: (v: string) => void; onRemove: () => void; canRemove: boolean; placeholder: string }) => (
  <div className="poll-option-row">
    <input
      className="form-input"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      maxLength={60}
    />
    {canRemove && (
      <button type="button" className="poll-option-remove" onClick={onRemove} aria-label="Remove option">
        <Minus size={16} />
      </button>
    )}
  </div>
);

/* ── Main component ──────────────────────────────────────────────────────── */
type ActiveSheet = 'photo' | 'video' | 'document' | 'poll' | 'location' | null;

const CreatePost = () => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLInputElement>(null);

  // Core
  const [text, setText] = useState('');
  const [audience, setAudience] = useState(AUDIENCES[0]);
  const [audienceOpen, setAudienceOpen] = useState(false);
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);

  // Photo
  const [images, setImages] = useState<string[]>([]);

  // Video
  const [videoName, setVideoName] = useState('');
  const [videoPreview, setVideoPreview] = useState('');

  // Document
  const [docName, setDocName] = useState('');

  // Poll
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [pollDuration, setPollDuration] = useState('1 week');

  // Location
  const [location, setLocation] = useState('');
  const [citySearch, setCitySearch] = useState('');

  const filteredCities = CITIES.filter((c) =>
    c.toLowerCase().includes(citySearch.toLowerCase())
  );

  const canPost = text.trim().length > 0 || images.length > 0 || videoName || docName || pollOptions.some((o) => o.trim());
  const left = MAX - text.length;

  /* ── Helpers ─────────────────────────────────────────────────────────── */
  const attachPhoto = (src: string) =>
    setImages((prev) => prev.includes(src) ? prev.filter((i) => i !== src) : [...prev, src]);

  const handleVideoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVideoName(file.name);
    setVideoPreview(URL.createObjectURL(file));
    setActiveSheet(null);
  };

  const handleDocFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDocName(file.name);
    setActiveSheet(null);
  };

  const addPollOption = () => {
    if (pollOptions.length < 5) setPollOptions([...pollOptions, '']);
  };
  const removePollOption = (i: number) =>
    setPollOptions(pollOptions.filter((_, idx) => idx !== i));
  const updatePollOption = (i: number, v: string) =>
    setPollOptions(pollOptions.map((o, idx) => (idx === i ? v : o)));

  /* ── Render ──────────────────────────────────────────────────────────── */
  return (
    <>
      <div className="screen">
        <TopBar
          title="Create Post"
          onBack={() => navigate(-1)}
          right={
            <button type="button" className="composer-post" disabled={!canPost} onClick={() => navigate('/app')}>
              Post
            </button>
          }
        />

        <div className="screen-pad" style={{ paddingTop: 14 }}>
          {/* Identity & Audience */}
          <div className="composer-identity">
            <Avatar src={ME.avatar} name={ME.name} size={46} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p className="composer-name">
                {ME.name}
                <Verified size={14} />
              </p>
              <button
                type="button"
                className="audience-pill"
                onClick={() => setAudienceOpen(!audienceOpen)}
                aria-expanded={audienceOpen}
              >
                <audience.Icon size={12} aria-hidden="true" />
                {audience.label}
                <ChevronDown size={13} aria-hidden="true" />
              </button>
            </div>
          </div>

          {audienceOpen && (
            <div className="audience-menu">
              {AUDIENCES.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  className={`audience-opt${audience.id === a.id ? ' is-on' : ''}`}
                  onClick={() => { setAudience(a); setAudienceOpen(false); }}
                >
                  <a.Icon size={17} aria-hidden="true" />
                  <span>
                    <span className="audience-opt-label">{a.label}</span>
                    <span className="audience-opt-note">{a.note}</span>
                  </span>
                  {audience.id === a.id ? <Check size={16} aria-hidden="true" /> : null}
                </button>
              ))}
            </div>
          )}

          {/* Text area */}
          <textarea
            className="composer-area"
            placeholder="Share a case, an article or an update with the medical community..."
            value={text}
            maxLength={MAX}
            onChange={(e) => setText(e.target.value)}
            aria-label="Post content"
          />

          {/* Location tag */}
          {location && (
            <div className="cp-tag">
              <MapPin size={13} style={{ color: '#d1550a' }} />
              <span>{location}</span>
              <button type="button" className="cp-tag-remove" onClick={() => setLocation('')} aria-label="Remove location">
                <X size={13} />
              </button>
            </div>
          )}

          {/* Photo grid */}
          {images.length > 0 && (
            <div className={`attach-grid count-${Math.min(images.length, 3)}`}>
              {images.map((src) => (
                <div key={src} className="attach-cell">
                  <img src={src} alt="Attached" loading="lazy" />
                  <button
                    type="button"
                    className="attach-remove"
                    onClick={() => setImages(images.filter((i) => i !== src))}
                    aria-label="Remove image"
                  >
                    <X size={14} strokeWidth={3} />
                  </button>
                </div>
              ))}
            </div>
          )}
          {images.length > 0 && (
            <button type="button" className="attach-more" onClick={() => setActiveSheet('photo')}>
              <Plus size={16} aria-hidden="true" /> Add more photos
            </button>
          )}

          {/* Video preview */}
          {videoPreview && (
            <div className="cp-media-preview">
              <video src={videoPreview} controls className="cp-video-preview" />
              <button type="button" className="cp-media-remove" onClick={() => { setVideoName(''); setVideoPreview(''); }} aria-label="Remove video">
                <Trash2 size={15} />
              </button>
            </div>
          )}

          {/* Document tag */}
          {docName && (
            <div className="cp-tag cp-tag--doc">
              <FileText size={13} style={{ color: '#2f7ed8' }} />
              <span className="cp-tag-text">{docName}</span>
              <button type="button" className="cp-tag-remove" onClick={() => setDocName('')} aria-label="Remove document">
                <X size={13} />
              </button>
            </div>
          )}

          {/* Poll preview */}
          {pollOptions.some((o) => o.trim()) && (
            <div className="cp-poll-preview">
              <p className="cp-poll-preview-label">📊 Poll · {pollDuration}</p>
              {pollOptions.filter((o) => o.trim()).map((o, i) => (
                <div key={i} className="cp-poll-bar">
                  <span className="cp-poll-bar-fill" style={{ width: `${30 + i * 15}%` }} />
                  <span className="cp-poll-bar-label">{o}</span>
                </div>
              ))}
              <button type="button" className="cp-poll-edit-btn" onClick={() => setActiveSheet('poll')}>
                Edit poll
              </button>
            </div>
          )}

          {left < 80 && (
            <p className={`composer-count${left < 0 ? ' is-warn' : ''}`}>{left} characters left</p>
          )}
        </div>
      </div>

      {/* ── Bottom dock ─────────────────────────────────────────────────── */}
      <div className="composer-dock">
        <div className="composer-bar">
          <button type="button" className="composer-chip" onClick={() => setActiveSheet('photo')}>
            <ImageIcon size={18} aria-hidden="true" style={{ color: '#1e9e57' }} /> Photo
          </button>
          <button type="button" className="composer-chip" onClick={() => setActiveSheet('video')}>
            <Video size={18} aria-hidden="true" style={{ color: '#d94a4a' }} /> Video
          </button>
          <button type="button" className="composer-chip" onClick={() => setActiveSheet('document')}>
            <FileText size={18} aria-hidden="true" style={{ color: '#2f7ed8' }} /> Document
          </button>
          <button type="button" className="composer-chip" onClick={() => setActiveSheet('poll')}>
            <BarChart3 size={18} aria-hidden="true" style={{ color: '#7b5cd6' }} /> Poll
          </button>
          <button type="button" className="composer-chip" onClick={() => setActiveSheet('location')}>
            <MapPin size={18} aria-hidden="true" style={{ color: '#d1550a' }} /> Location
          </button>
        </div>

        <div className="composer-actions">
          <button type="button" className="btn-outline-gray" style={{ flex: 1 }} onClick={() => navigate(-1)}>
            Draft
          </button>
          <button type="button" className="btn-primary" style={{ flex: 2 }} disabled={!canPost} onClick={() => navigate('/app')}>
            Post Now
          </button>
        </div>
      </div>

      {/* Hidden file inputs */}
      <input ref={videoRef} type="file" accept="video/*" style={{ display: 'none' }} onChange={handleVideoFile} />

      {/* ── Photo sheet ──────────────────────────────────────────────────── */}
      {activeSheet === 'photo' && (
        <Sheet title="Choose Photos" onClose={() => setActiveSheet(null)} footer={
          <button type="button" className="btn-primary" onClick={() => setActiveSheet(null)}>
            {images.length > 0 ? `Add ${images.length} photo${images.length > 1 ? 's' : ''}` : 'Done'}
          </button>
        }>
          <div className="picker-grid">
            {LIBRARY.map((src) => {
              const on = images.includes(src);
              return (
                <button
                  key={src}
                  type="button"
                  className={`picker-cell${on ? ' is-on' : ''}`}
                  onClick={() => attachPhoto(src)}
                  aria-pressed={on}
                >
                  <img src={src} alt="" aria-hidden="true" loading="lazy" />
                  <span className="picker-mark">{on ? <Check size={13} strokeWidth={3} /> : null}</span>
                </button>
              );
            })}
          </div>
        </Sheet>
      )}

      {/* ── Video sheet ──────────────────────────────────────────────────── */}
      {activeSheet === 'video' && (
        <Sheet title="Add Video" onClose={() => setActiveSheet(null)}>
          <div className="cp-sheet-body">
            <div className="cp-upload-zone" onClick={() => videoRef.current?.click()} role="button" tabIndex={0}>
              <Video size={32} style={{ color: '#d94a4a', marginBottom: 12 }} />
              <p className="cp-upload-title">Upload a video</p>
              <p className="cp-upload-note">MP4, MOV, AVI · Max 500 MB</p>
              <button type="button" className="btn-primary" style={{ marginTop: 16 }}>
                Choose from device
              </button>
            </div>
            <p className="cp-sheet-divider">or paste a link</p>
            <div className="form-group">
              <input
                className="form-input"
                placeholder="https://youtube.com/..."
                onChange={(e) => { if (e.target.value) { setVideoName('Video link'); setActiveSheet(null); } }}
              />
            </div>
          </div>
        </Sheet>
      )}

      {/* ── Document sheet ───────────────────────────────────────────────── */}
      {activeSheet === 'document' && (
        <Sheet title="Add Document" onClose={() => setActiveSheet(null)}>
          <div className="cp-sheet-body">
            <label className="cp-upload-zone" htmlFor="doc-input">
              <FileText size={32} style={{ color: '#2f7ed8', marginBottom: 12 }} />
              <p className="cp-upload-title">Upload a document</p>
              <p className="cp-upload-note">PDF, DOCX, PPTX, XLSX · Max 100 MB</p>
              <button type="button" className="btn-primary" style={{ marginTop: 16 }}>
                Browse files
              </button>
              <input
                id="doc-input"
                type="file"
                accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx"
                style={{ display: 'none' }}
                onChange={handleDocFile}
              />
            </label>
            <div className="cp-doc-types">
              {['PDF', 'Word', 'PowerPoint', 'Excel'].map((t) => (
                <span key={t} className="cp-doc-type-chip">{t}</span>
              ))}
            </div>
          </div>
        </Sheet>
      )}

      {/* ── Poll sheet ───────────────────────────────────────────────────── */}
      {activeSheet === 'poll' && (
        <Sheet title="Create Poll" onClose={() => setActiveSheet(null)} footer={
          <button type="button" className="btn-primary" onClick={() => setActiveSheet(null)}
            disabled={pollOptions.filter((o) => o.trim()).length < 2}>
            Add Poll
          </button>
        }>
          <div className="cp-sheet-body">
            <p className="cp-sheet-section-label">Question</p>
            <div className="form-group">
              <textarea
                className="form-input"
                placeholder="Ask a question to the community..."
                style={{ minHeight: 72, resize: 'none' }}
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </div>

            <p className="cp-sheet-section-label">Options</p>
            {pollOptions.map((opt, i) => (
              <PollOption
                key={i}
                value={opt}
                onChange={(v) => updatePollOption(i, v)}
                onRemove={() => removePollOption(i)}
                canRemove={pollOptions.length > 2}
                placeholder={`Option ${i + 1}`}
              />
            ))}
            {pollOptions.length < 5 && (
              <button type="button" className="cp-add-option-btn" onClick={addPollOption}>
                <Plus size={15} /> Add option
              </button>
            )}

            <p className="cp-sheet-section-label" style={{ marginTop: 20 }}>Poll duration</p>
            <div className="cp-duration-chips">
              {['1 day', '3 days', '1 week', '2 weeks'].map((d) => (
                <button
                  key={d}
                  type="button"
                  className={`cp-duration-chip${pollDuration === d ? ' is-active' : ''}`}
                  onClick={() => setPollDuration(d)}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </Sheet>
      )}

      {/* ── Location sheet ───────────────────────────────────────────────── */}
      {activeSheet === 'location' && (
        <Sheet title="Add Location" onClose={() => setActiveSheet(null)}>
          <div className="cp-sheet-body">
            <div className="form-group">
              <input
                className="form-input"
                placeholder="Search city or hospital..."
                value={citySearch}
                onChange={(e) => setCitySearch(e.target.value)}
                autoFocus
              />
            </div>
            <ul className="cp-location-list">
              {filteredCities.map((city) => (
                <li key={city}>
                  <button
                    type="button"
                    className={`cp-location-row${location === city ? ' is-selected' : ''}`}
                    onClick={() => { setLocation(city); setActiveSheet(null); }}
                  >
                    <MapPin size={16} style={{ color: '#d1550a', flexShrink: 0 }} />
                    <span>{city}</span>
                    {location === city && <Check size={15} style={{ color: '#ff6a13', marginLeft: 'auto' }} />}
                    {location !== city && <ChevronRight size={15} style={{ color: '#8e969d', marginLeft: 'auto' }} />}
                  </button>
                </li>
              ))}
              {filteredCities.length === 0 && (
                <li style={{ padding: '24px 16px', textAlign: 'center', color: '#8e969d', fontSize: 13 }}>
                  No locations found
                </li>
              )}
            </ul>
          </div>
        </Sheet>
      )}
    </>
  );
};

export default CreatePost;
