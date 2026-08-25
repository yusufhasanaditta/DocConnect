interface StepProgressProps {
  current: number;
  total: number;
}

/** Segmented wizard progress bar, shared by the doctor and hospital setups. */
const StepProgress = ({ current, total }: StepProgressProps) => (
  <div className="step-progress">
    <p className="step-progress-label">Step {current} of {total}</p>
    <div
      className="step-progress-track"
      role="progressbar"
      aria-valuenow={current}
      aria-valuemin={1}
      aria-valuemax={total}
      aria-label={`Step ${current} of ${total}`}
    >
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`step-progress-segment${i < current ? ' is-done' : ''}`}
        />
      ))}
    </div>
  </div>
);

export default StepProgress;
