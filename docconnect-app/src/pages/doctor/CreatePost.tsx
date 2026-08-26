import { useState } from 'react';
import { BarChart3, Check, FileText, Globe, Image, Video } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, SectionHeader, TopBar } from '../../components/doctor/Primitives';
import { ME, POST_TYPES } from '../../data/doctorData';

const MAX = 500;

const CreatePost = () => {
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const [type, setType] = useState(POST_TYPES[0].id);

  return (
    <>
      <div className="screen">
        <TopBar title="Create a Post" onBack={() => navigate(-1)} />

        <div className="screen-pad" style={{ paddingTop: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <Avatar src={ME.avatar} name={ME.name} size={44} />
            <div style={{ textAlign: 'left' }}>
              <p style={{ fontSize: 14, fontWeight: 700 }}>{ME.name}</p>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Globe size={12} aria-hidden="true" /> Public
              </p>
            </div>
          </div>

          <div className="card" style={{ padding: 14 }}>
            <textarea
              className="compose-area"
              placeholder="Share an update with the medical community..."
              value={text}
              maxLength={MAX}
              onChange={(e) => setText(e.target.value)}
              aria-label="Post content"
            />
            <p style={{ fontSize: 11.5, color: 'var(--text-light)', textAlign: 'right' }}>
              {text.length}/{MAX}
            </p>
          </div>

          <div className="compose-tools">
            <button type="button" className="compose-tool"><Image size={17} aria-hidden="true" /> Image</button>
            <button type="button" className="compose-tool"><Video size={17} aria-hidden="true" /> Video</button>
            <button type="button" className="compose-tool"><FileText size={17} aria-hidden="true" /> Document</button>
            <button type="button" className="compose-tool"><BarChart3 size={17} aria-hidden="true" /> Poll</button>
          </div>

          <SectionHeader title="Post Type" />
          {POST_TYPES.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`option-card${type === p.id ? ' is-selected' : ''}`}
              onClick={() => setType(p.id)}
              aria-pressed={type === p.id}
            >
              <span className="option-body">
                <span className="option-name">{p.name}</span>
                <span className="option-note">{p.note}</span>
              </span>
              <span className="option-mark">{type === p.id ? <Check size={13} strokeWidth={3} /> : null}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="sticky-actions">
        <button type="button" className="btn-outline-gray" style={{ flex: 1 }} onClick={() => navigate(-1)}>
          Save as Draft
        </button>
        <button type="button" className="btn-primary" style={{ flex: 2 }} disabled={!text.trim()} onClick={() => navigate('/app')}>
          Post Now
        </button>
      </div>
    </>
  );
};

export default CreatePost;
