import { useState } from 'react';
import { Check, Globe, Image as ImageIcon, X } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Avatar, SectionHeader, TopBar, Verified } from '../../components/doctor/Primitives';
import Sheet from '../../components/doctor/Sheet';
import { useAppState } from '../../context/AppStateContext';
import { useHospital } from '../../context/selectors';
import { POST_KINDS, type HospitalPost, type PostState } from '../../data/hospitalData';
import { IMG } from '../../data/spotlightData';
import { useToast } from '../../hooks/useToast';

const MAX = 500;
const LIBRARY = [IMG.hospitalExterior, IMG.hospitalLobby, IMG.surgery, IMG.ward, IMG.camp, IMG.conference, IMG.lab, IMG.clinician, IMG.ambulance];

const CreatePost = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const hospital = useHospital();
  const [params] = useSearchParams();
  const { state, update } = useAppState();
  const editing = state.hospitalPosts.find((p) => p.id === params.get('edit'));
  const [text, setText] = useState(editing?.body ?? '');
  const [kind, setKind] = useState(editing?.kind ?? POST_KINDS[0].name);
  const [images, setImages] = useState<string[]>(editing?.images ?? []);
  const [picker, setPicker] = useState(false);

  const canPost = text.trim().length > 0 || images.length > 0;
  const left = MAX - text.length;
  const kinds = POST_KINDS.some((k) => k.name === kind) ? POST_KINDS : [...POST_KINDS, { id: kind, name: kind, note: 'Current type of this post' }];
  const toggleImage = (src: string) => setImages(images.includes(src) ? images.filter((i) => i !== src) : [...images, src]);

  const save = (next: PostState) => {
    const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const post: HospitalPost = {
      ...(editing ?? { id: crypto.randomUUID(), likes: 0, comments: 0 }),
      state: next, kind, body: text.trim(), images,
      date: next === 'Draft' ? `Saved ${today}` : editing?.state === 'Published' ? editing.date : today,
    };
    update((s) => ({
      hospitalPosts: editing ? s.hospitalPosts.map((p) => (p.id === post.id ? post : p)) : [post, ...s.hospitalPosts],
    }));
    toast(next === 'Draft' ? 'Draft saved' : editing ? 'Post updated' : 'Post published');
    navigate('/hospital/posts');
  };

  return (
    <>
      <div className="screen">
        <TopBar
          title={editing ? 'Edit Post' : 'Create a Post'}
          right={<button type="button" className="composer-post" disabled={!canPost} onClick={() => save('Published')}>Post</button>}
        />

        <div className="screen-pad composer-form">
          <div className="composer-identity">
            <Avatar src={hospital.logo} name={hospital.name} size={46} hospital />
            <div className="composer-who">
              <p className="composer-name">{hospital.name}<Verified size={14} /></p>
              <span className="audience-pill"><Globe size={12} aria-hidden="true" /> Public</span>
            </div>
          </div>

          <textarea
            className="composer-area"
            placeholder="Share an update with the medical community"
            value={text}
            maxLength={MAX}
            onChange={(e) => setText(e.target.value)}
            aria-label="Post text"
          />
          {left < 80 ? <p className="composer-count" aria-live="polite">{left} characters left</p> : null}

          {images.length > 0 && (
            <div className={`attach-grid count-${Math.min(images.length, 3)}`}>
              {images.map((src, i) => (
                <div key={src} className="attach-cell">
                  <img src={src} alt={`Attached photo ${i + 1}`} loading="lazy" />
                  <button type="button" className="attach-remove" onClick={() => toggleImage(src)} aria-label={`Remove photo ${i + 1}`}>
                    <X size={14} strokeWidth={3} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <SectionHeader title="Post Type" />
          <div className="type-grid">
            {kinds.map((p) => (
              <button key={p.id} type="button" className={`type-cell${kind === p.name ? ' is-on' : ''}`} onClick={() => setKind(p.name)} aria-pressed={kind === p.name}>
                <span className="type-name">{p.name}</span>
                <span className="type-note">{p.note}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="composer-dock">
        <div className="composer-bar">
          <button type="button" className="composer-chip" onClick={() => setPicker(true)}><ImageIcon size={18} aria-hidden="true" /> Photo</button>
        </div>
        <div className="composer-actions">
          <button type="button" className="btn-outline-gray" disabled={!canPost} onClick={() => save('Draft')}>Save as draft</button>
          <button type="button" className="btn-primary" disabled={!canPost} onClick={() => save('Published')}>{editing?.state === 'Published' ? 'Update post' : 'Post now'}</button>
        </div>
      </div>

      {picker && (
        <Sheet title="Choose photos" onClose={() => setPicker(false)} footer={<button type="button" className="btn-primary" onClick={() => setPicker(false)}>Done</button>}>
          <div className="picker-grid">
            {LIBRARY.map((src, i) => {
              const on = images.includes(src);
              return (
                <button key={src} type="button" className={`picker-cell${on ? ' is-on' : ''}`} onClick={() => toggleImage(src)} aria-label={`Photo ${i + 1}`} aria-pressed={on}>
                  <img src={src} alt="" loading="lazy" />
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
