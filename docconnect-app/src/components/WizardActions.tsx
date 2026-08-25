interface WizardActionsProps {
  onSkip?: () => void;
  onNext: () => void;
  nextLabel?: string;
}

/** Sticky Skip/Next pair for wizard steps. Stays reachable at the bottom of
 *  the viewport while a long form scrolls behind it. */
const WizardActions = ({ onSkip, onNext, nextLabel = 'Next' }: WizardActionsProps) => (
  <div className="auth-actions">
    {onSkip ? (
      <button type="button" className="btn-outline-gray" onClick={onSkip} style={{ flex: 1 }}>
        Skip
      </button>
    ) : null}
    <button type="button" className="btn-primary" onClick={onNext} style={{ flex: 2 }}>
      {nextLabel}
    </button>
  </div>
);

export default WizardActions;
