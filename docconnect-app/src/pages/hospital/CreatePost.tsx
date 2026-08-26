import { useState } from 'react';
import {
  BarChart3, Check, FileText, Globe, Image as ImageIcon, Plus, Video, X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, SectionHeader, TopBar, Verified } from '../../components/doctor/Primitives';
import Sheet from '../../components/doctor/Sheet';
import { HOSPITAL, POST_KINDS } from '../../data/hospitalData';
import { IMG } from '../../data/spotlightData';

const MAX = 500;
const LIBRARY = [IMG.hospitalExterior, IMG.hospitalLobby, IMG.surgery, IMG.ward, IMG.camp, IMG.conference, IMG.lab, IMG.clinician, IMG.ambulance];

const CreatePost = () => {
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const [kind, setKind] = useState(POST_KINDS[0].id);
  const [images, setImages] = useState<string[]>([]);
  const [picker, setPicker] = useState(false);

  const canPost = text.trim().length > 0 || images.length > 0;
  const left = MAX - text.length;

  const attach = (src: string) =>
    setImages(images.includes(src) ? images.filter((i) => i !== src) : [...images, src]);

  return (
    <>
      <div className="screen">
        <TopBar
          title="Create a Post"
          onBack={() => navigate(-1)}
          right={
            <button type="button" className="composer-post" disabled={!canPost} onClick={() => navigate('/hospital/posts')}>
              Post
            </button>
          }
        />

        <div className="screen-pad" style={{ paddingTop: 14 }}>
          <div className="composer-identity">
            <Avatar src={HOSPITAL.logo} name={HOSPITAL.name} size={46} hospital />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p className="composer-name">
                {HOSPITAL.name}
                <Verified size={14} />
              </p>
              <span className="audience-pill">
                <Globe size={12} aria-hidden="true" /> Public
              </span>
            </div>
          </div>

          <textarea
            className="composer-area"
            placeholder="Share an update with the medical community..."
            value={text}
            maxLength={MAX}
            onChange={(e) => setText(e.target.value)}
            aria-label="Post content"
          />

          {images.length > 0 && (
            <>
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
              <button type="button" className="attach-more" onClick={() => setPicker(true)}>
                <Plus size={16} aria-hidden="true" /> Add more photos
              </button>
            </>
          )}

          {left < 80 && <p className={`composer-count${left < 0 ? ' is-warn' : ''}`}>{left} characters left</p>}

          <SectionHeader title="Post Type" />
          <div className="type-grid">
            {POST_KINDS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`type-cell${kind === p.id ? ' is-on' : ''}`}
                onClick={() => setKind(p.id)}
                aria-pressed={kind === p.id}
              >
                <span className="type-name">{p.name}</span>
                <span className="type-note">{p.note}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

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
        </div>

        <div className="composer-actions">
          <button type="button" className="btn-outline-gray" style={{ flex: 1 }} onClick={() => navigate('/hospital/posts')}>
            Save as Draft
          </button>
          <button
            type="button"
            className="btn-primary"
            style={{ flex: 2 }}
            disabled={!canPost}
            onClick={() => navigate('/hospital/posts')}
          >
            Post Now
          </button>
        </div>
      </div>

      {picker && (
        <Sheet
          title="Choose photos"
          onClose={() => setPicker(false)}
          footer={
            <button type="button" className="btn-primary" onClick={() => setPicker(false)}>
              {images.length > 0 ? `Add ${images.length} photo${images.length > 1 ? 's' : ''}` : 'Done'}
            </button>
          }
        >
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
        </Sheet>
      )}
    </>
  );
};

export default CreatePost;
