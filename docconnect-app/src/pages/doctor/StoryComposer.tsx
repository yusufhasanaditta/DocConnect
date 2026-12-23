import { useState } from 'react';
import {
  AlignCenter, AlignLeft, AlignRight, Check, Image as ImageIcon,
  Palette, Type, X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar } from '../../components/doctor/Primitives';
import Sheet from '../../components/doctor/Sheet';
import { useAppState } from '../../context/AppStateContext';
import { useToast } from '../../hooks/useToast';
import { useMe } from '../../context/selectors';
import { IMG } from '../../data/spotlightData';

/** Gradient backgrounds, kept in the clinical palette rather than the loud
 *  consumer-app spectrum — this is a professional network. */
const CANVASES = [
  { id: 'clinical', label: 'Clinical', css: 'linear-gradient(150deg, #0f4c81 0%, #1d6fd0 100%)' },
  { id: 'warm', label: 'Warm', css: 'linear-gradient(150deg, #ff6a13 0%, #ff9a5c 100%)' },
  { id: 'calm', label: 'Calm', css: 'linear-gradient(150deg, #1e8e45 0%, #4fbe7a 100%)' },
  { id: 'slate', label: 'Slate', css: 'linear-gradient(150deg, #232830 0%, #454d5a 100%)' },
  { id: 'teal', label: 'Teal', css: 'linear-gradient(150deg, #0b5563 0%, #1a8597 100%)' },
];

const PHOTOS = [IMG.ecg, IMG.ward, IMG.surgery, IMG.lab, IMG.conference, IMG.hospitalExterior];

const TEXT_COLOURS = ['#ffffff', '#121417', '#ffe08a', '#ffd0b0', '#c9e8ff'];
const SIZES = [
  { id: 'sm', label: 'S', px: 18 },
  { id: 'md', label: 'M', px: 24 },
  { id: 'lg', label: 'L', px: 32 },
];
const ALIGNS = [
  { id: 'left', Icon: AlignLeft },
  { id: 'center', Icon: AlignCenter },
  { id: 'right', Icon: AlignRight },
] as const;

const StoryComposer = () => {
  const navigate = useNavigate();
  const me = useMe();
  const toast = useToast();
  const { update } = useAppState();
  const [canvas, setCanvas] = useState(CANVASES[0]);
  const [photo, setPhoto] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [colour, setColour] = useState(TEXT_COLOURS[0]);
  const [size, setSize] = useState(SIZES[1]);
  const [align, setAlign] = useState<(typeof ALIGNS)[number]['id']>('center');
  const [animate, setAnimate] = useState(true);
  const [panel, setPanel] = useState<'canvas' | 'photo' | null>(null);

  return (
    <div className="story-composer">
      <div
        className="story-canvas"
        style={photo ? undefined : { background: canvas.css }}
      >
        {photo ? (
          <>
            <img className="story-canvas-img" src={photo} alt="" aria-hidden="true" />
            <span className="story-canvas-scrim" aria-hidden="true" />
          </>
        ) : null}

        <header className="story-composer-bar">
          <button type="button" className="icon-btn story-ctrl" onClick={() => navigate(-1)} aria-label="Cancel story">
            <X size={22} />
          </button>
          <span className="story-composer-who">
            <Avatar src={me.avatar} name={me.name} size={28} />
            {me.name}
          </span>
        </header>

        <textarea
          className={`story-text${animate ? ' is-animated' : ''}`}
          style={{ color: colour, fontSize: size.px, textAlign: align }}
          placeholder="Share something with your peers..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={180}
          aria-label="Story text"
        />

        <footer className="story-composer-tools">
          <button
            type="button"
            className="story-tool"
            onClick={() => setPanel('canvas')}
            aria-label="Background colour"
          >
            <Palette size={19} />
          </button>
          <button type="button" className="story-tool" onClick={() => setPanel('photo')} aria-label="Background photo">
            <ImageIcon size={19} />
          </button>

          <span className="story-swatches" role="group" aria-label="Text colour">
            {TEXT_COLOURS.map((c) => (
              <button
                key={c}
                type="button"
                className={`story-swatch${colour === c ? ' is-on' : ''}`}
                style={{ background: c }}
                onClick={() => setColour(c)}
                aria-label={`Text colour ${c}`}
              />
            ))}
          </span>

          <span className="story-sizes" role="group" aria-label="Text size">
            {SIZES.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`story-size${size.id === s.id ? ' is-on' : ''}`}
                onClick={() => setSize(s)}
              >
                {s.label}
              </button>
            ))}
          </span>

          <span className="story-aligns" role="group" aria-label="Text alignment">
            {ALIGNS.map(({ id, Icon }) => (
              <button
                key={id}
                type="button"
                className={`story-tool${align === id ? ' is-on' : ''}`}
                onClick={() => setAlign(id)}
                aria-label={`Align ${id}`}
              >
                <Icon size={17} />
              </button>
            ))}
          </span>

          <button
            type="button"
            className={`story-tool story-tool--wide${animate ? ' is-on' : ''}`}
            onClick={() => setAnimate(!animate)}
            aria-pressed={animate}
          >
            <Type size={17} aria-hidden="true" /> Motion
          </button>
        </footer>
      </div>

      <div className="story-composer-actions">
        <button type="button" className="btn-outline-gray" style={{ flex: 1 }} onClick={() => navigate(-1)}>
          Cancel
        </button>
        <button
          type="button"
          className="btn-primary"
          style={{ flex: 2 }}
          disabled={!text.trim() && !photo}
          onClick={() => {
            update(() => ({ myStory: { text: text.trim(), background: canvas.css, photo: photo ?? '', createdAt: new Date().toISOString() } }));
            toast('Story shared for 24 hours');
            navigate('/app');
          }}
        >
          Share Story
        </button>
      </div>

      {panel === 'canvas' && (
        <Sheet title="Background" onClose={() => setPanel(null)}>
          <div className="canvas-grid">
            {CANVASES.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`canvas-cell${!photo && canvas.id === c.id ? ' is-on' : ''}`}
                style={{ background: c.css }}
                onClick={() => { setCanvas(c); setPhoto(null); setPanel(null); }}
              >
                <span className="canvas-label">{c.label}</span>
                {!photo && canvas.id === c.id ? (
                  <span className="canvas-mark"><Check size={13} strokeWidth={3} /></span>
                ) : null}
              </button>
            ))}
          </div>
        </Sheet>
      )}

      {panel === 'photo' && (
        <Sheet title="Background photo" onClose={() => setPanel(null)}>
          <div className="picker-grid">
            {PHOTOS.map((src) => (
              <button
                key={src}
                type="button"
                className={`picker-cell${photo === src ? ' is-on' : ''}`}
                onClick={() => { setPhoto(photo === src ? null : src); setPanel(null); }}
                aria-pressed={photo === src}
              >
                <img src={src} alt="" aria-hidden="true" loading="lazy" />
                <span className="picker-mark">{photo === src ? <Check size={13} strokeWidth={3} /> : null}</span>
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </div>
  );
};

export default StoryComposer;
