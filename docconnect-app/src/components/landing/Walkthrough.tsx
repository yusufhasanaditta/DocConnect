import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { WALK } from '../../data/landing';
import { useInView } from '../../hooks/useInView';
import { useReducedMotion } from '../../hooks/useMediaQuery';
import { useLang } from '../../hooks/usePrefs';
import { Chip } from '../care/CareBits';

/** The explainer. It plays like a video, but it is drawn live, so it follows
 *  the chosen language and theme. The bar's own animation is the clock. */
const Walkthrough = () => {
  const { t, p, n } = useLang();
  const still = useReducedMotion();
  const [ref, inView] = useInView<HTMLElement>(0.35);
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const scene = WALK[step];
  const running = inView && !paused && !still;
  return (
    <section ref={ref} className="walk" id="how" aria-labelledby="walk-title">
      <div className="land-in">
        <h2 id="walk-title">{t('One visit, six people, one number', 'এক ভিজিট, ছয়জন মানুষ, এক নম্বর')}</h2>
        <div className="walk-stage" key={step}>
          <div className="walk-token"><small>{t('Serial', 'সিরিয়াল')}</small><b>{n(24)}</b><span>{p(scene.state)}</span></div>
          <div className="walk-card">
            <h3>{p(scene.title)}</h3>
            <ul>{scene.rows.map((r, i) => <li key={r.main[0]} style={{ '--i': i } as React.CSSProperties}><span>{p(r.main)}</span>{r.side ? (r.tone ? <Chip tone={r.tone} label={p(r.side)} /> : <em>{p(r.side)}</em>) : null}</li>)}</ul>
          </div>
          <p className="walk-line" aria-live={running ? 'off' : 'polite'}><strong>{p(scene.who)}</strong>{p(scene.line)}</p>
        </div>
        <div className="walk-bar">
          {still ? null : <button type="button" className="walk-play" onClick={() => setPaused(!paused)} aria-label={paused ? t('Play', 'চালান') : t('Pause', 'থামান')}>{paused ? <Play size={20} fill="currentColor" /> : <Pause size={20} fill="currentColor" />}</button>}
          <ol>
            {WALK.map((s, i) => (
              <li key={s.who[0]}>
                <button type="button" aria-current={i === step ? 'step' : undefined} onClick={() => setStep(i)}>
                  <i className={i < step ? 'is-done' : i === step && !still ? 'is-on' : i === step ? 'is-done' : ''} style={{ animationPlayState: running ? 'running' : 'paused' }} onAnimationEnd={() => setStep((step + 1) % WALK.length)} />
                  <span>{p(s.who).split(',')[0]}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default Walkthrough;
