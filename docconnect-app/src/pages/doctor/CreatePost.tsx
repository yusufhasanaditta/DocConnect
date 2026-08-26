import { useState } from 'react';
import {
  BarChart3, Check, ChevronDown, FileText, Globe, Image as ImageIcon,
  Lock, MapPin, Plus, Users, Video, X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, TopBar, Verified } from '../../components/doctor/Primitives';
import { ME } from '../../data/doctorData';
import { IMG } from '../../data/spotlightData';

const MAX = 500;

const AUDIENCES = [
  { id: 'public', label: 'Public', note: 'Anyone on DocConnect', Icon: Globe },
  { id: 'connections', label: 'Connections', note: 'Only doctors you are connected to', Icon: Users },
  { id: 'private', label: 'Only me', note: 'Visible to you alone', Icon: Lock },
];

/** Sample library stands in for the device picker, so the attach flow can be
 *  exercised end to end without native file access. */
const LIBRARY = [IMG.ecg, IMG.ward, IMG.surgery, IMG.lab, IMG.camp, IMG.conference, IMG.xray, IMG.stethoscope, IMG.pills];

const CreatePost = () => {
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const [audience, setAudience] = useState(AUDIENCES[0]);
  const [audienceOpen, setAudienceOpen] = useState(false);
  const [picker, setPicker] = useState(false);
  const [images, setImages] = useState<string[]>([]);

  const canPost = text.trim().length > 0 || images.length > 0;
  const left = MAX - text.length;

  const attach = (src: string) =>
    setImages(images.includes(src) ? images.filter((i) => i !== src) : [...images, src]);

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

          <textarea
            className="composer-area"
            placeholder="Share a case, an article or an update with the medical community..."
            value={text}
            maxLength={MAX}
            onChange={(e) => setText(e.target.value)}
            aria-label="Post content"
          />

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
            <button type="button" className="attach-more" onClick={() => setPicker(true)}>
              <Plus size={16} aria-hidden="true" /> Add more photos
            </button>
          )}

          {left < 80 && (
            <p className={`composer-count${left < 0 ? ' is-warn' : ''}`}>{left} characters left</p>
          )}
        </div>
      </div>

      {/* Attachment bar sits directly above the action bar, the way every
          social composer places it — reachable without scrolling. */}
      <div className="composer-dock">
        <div className="composer-bar">
          <button type="button" className="composer-chip" onClick={() => setPicker(true)}>
            <ImageIcon size={18} aria-hidden="true" style={{ color: '#1e9e57' }} /> Photo
          </button>
          <button type="button" className="composer-chip">
            <Video size={18} aria-hidden="true" style={{ color: '#d94a4a' }} /> Video
          </button>
          <button type="button" className="composer-chip">
            <FileText size={18} aria-hidden="true" style={{ color: '#2f7ed8' }} /> Document
          </button>
          <button type="button" className="composer-chip">
            <BarChart3 size={18} aria-hidden="true" style={{ color: '#7b5cd6' }} /> Poll
          </button>
          <button type="button" className="composer-chip">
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

      {picker && (
        <div className="sheet-backdrop" onClick={() => setPicker(false)} role="presentation">
          <section
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Choose photos"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="sheet-head">
              <span className="sheet-grip" aria-hidden="true" />
              <h2 className="sheet-title">Choose photos</h2>
              <button type="button" className="icon-btn" onClick={() => setPicker(false)} aria-label="Close picker">
                <X size={20} />
              </button>
            </header>
            <div className="sheet-body">
              <div className="picker-grid">
                {LIBRARY.map((src) => {
                  const on = images.includes(src);
                  return (
                    <button
                      key={src}
                      type="button"
                      className={`picker-cell${on ? ' is-on' : ''}`}
                      onClick={() => attach(src)}
                      aria-pressed={on}
                    >
                      <img src={src} alt="" aria-hidden="true" loading="lazy" />
                      <span className="picker-mark">{on ? <Check size={13} strokeWidth={3} /> : null}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="sheet-foot">
              <button type="button" className="btn-primary" onClick={() => setPicker(false)}>
                {images.length > 0 ? `Add ${images.length} photo${images.length > 1 ? 's' : ''}` : 'Done'}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
};

export default CreatePost;
