import { useCallback, useEffect, useRef, useState } from 'react';
import { useDialog } from '../../hooks/useDialog';
import { useReducedMotion } from '../../hooks/useMediaQuery';
import { createPortal } from 'react-dom';
import { ChevronRight, Pause, Play, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, Verified } from './Primitives';
import { KIND_LABEL, type Spotlight } from '../../data/spotlightData';

const SLIDE_MS = 6000;
const TICK_MS = 50;

interface StoryViewerProps {
  items: Spotlight[];
  startIndex: number;
  onClose: () => void;
}

/** Full-screen story player. Frames advance on a timer, the progress bars fill
 *  in step, and tapping the left or right of the screen steps between frames —
 *  the pattern people already know from Stories. */
const StoryViewer = ({ items, startIndex, onClose }: StoryViewerProps) => {
  const navigate = useNavigate();
  const [index, setIndex] = useState(startIndex);
  const [slide, setSlide] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  // Auto-advancing slides are motion too: start paused when it is unwanted.
  const [paused, setPaused] = useState(useReducedMotion());
  const dialogRef = useDialog<HTMLDivElement>(onClose);
  const touchStart = useRef<number | null>(null);

  const story = items[index];
  const frames = story.slides;

  const goTo = useCallback(
    (nextIndex: number, nextSlide = 0) => {
      if (nextIndex < 0) return;
      if (nextIndex >= items.length) {
        onClose();
        return;
      }
      setIndex(nextIndex);
      setSlide(nextSlide);
      setElapsed(0);
    },
    [items.length, onClose]
  );

  const next = useCallback(() => {
    if (slide < frames.length - 1) {
      setSlide(slide + 1);
      setElapsed(0);
    } else {
      goTo(index + 1);
    }
  }, [slide, frames.length, goTo, index]);

  const prev = useCallback(() => {
    if (slide > 0) {
      setSlide(slide - 1);
      setElapsed(0);
    } else if (index > 0) {
      const prevStory = items[index - 1];
      goTo(index - 1, prevStory.slides.length - 1);
    }
  }, [slide, index, items, goTo]);

  // Drive the progress bar and hand off to the next frame when it fills.
  useEffect(() => {
    if (paused) return undefined;
    const timer = window.setInterval(() => {
      setElapsed((e) => {
        if (e + TICK_MS >= SLIDE_MS) {
          next();
          return 0;
        }
        return e + TICK_MS;
      });
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [paused, next]);

  // Arrow keys, so the viewer works on a desktop too.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev]);

  const frame = frames[slide];

  const act = () => {
    onClose();
    navigate(story.cta.to);
  };

  return createPortal(
    <div
      ref={dialogRef}
      tabIndex={-1}
      className="story-viewer"
      role="dialog"
      aria-modal="true"
      aria-label={`${story.title} story`}
      onTouchStart={(e) => { touchStart.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchStart.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStart.current;
        if (Math.abs(dx) > 60) { if (dx < 0) next(); else prev(); }
        touchStart.current = null;
      }}
    >
      {/* Ken Burns drift keeps a still photo feeling alive between frames. */}
      {frame.image
        ? <img key={`${story.id}-${slide}`} className="story-image" src={frame.image} alt="" />
        : <span className="story-image" style={{ background: frame.background }} aria-hidden="true" />}
      <span className="story-scrim" aria-hidden="true" />

      <div className="story-progress">
        {frames.map((_, i) => (
          <span key={i} className="story-progress-track">
            <span
              className="story-progress-fill"
              style={{ transform: `scaleX(${i < slide ? 1 : i === slide ? elapsed / SLIDE_MS : 0})` }}
            />
          </span>
        ))}
      </div>

      <header className="story-head">
        <Avatar
          src={story.authorAvatar}
          name={story.author}
          size={36}
          hospital={!story.authorAvatar}
        />
        <div className="story-head-body">
          <p className="story-author">
            {story.author}
            {story.kind === 'doctor' || story.kind === 'hospital' ? <Verified size={14} /> : null}
          </p>
          <p className="story-posted">
            {story.sponsored ? 'Sponsored' : KIND_LABEL[story.kind]} &middot; {story.posted}
          </p>
        </div>
        <button
          type="button"
          className="icon-btn story-ctrl"
          onClick={() => setPaused(!paused)}
          aria-label={paused ? 'Play' : 'Pause'}
        >
          {paused ? <Play size={18} /> : <Pause size={18} />}
        </button>
        <button type="button" className="icon-btn story-ctrl" onClick={onClose} aria-label="Close story">
          <X size={22} />
        </button>
      </header>

      {/* Invisible halves handle step-back / step-forward taps. */}
      <button type="button" className="story-tap story-tap--prev" onClick={prev} aria-label="Previous frame" />
      <button type="button" className="story-tap story-tap--next" onClick={next} aria-label="Next frame" />

      <footer className="story-foot">
        <span className={`story-chip kind-${story.kind}`}>{story.badge}</span>
        <h2 className="story-headline">{frame.headline}</h2>
        {frame.body ? <p className="story-body">{frame.body}</p> : null}
        <button type="button" className="story-cta" onClick={act}>
          {story.cta.label}
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </footer>
    </div>,
    document.body
  );
};

export default StoryViewer;
