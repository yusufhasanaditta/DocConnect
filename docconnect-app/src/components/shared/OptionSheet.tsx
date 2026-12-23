import type { LucideIcon } from 'lucide-react';
import Sheet from '../doctor/Sheet';

export interface Option {
  label: string;
  Icon: LucideIcon;
  run: () => void;
  danger?: boolean;
}

/** Overflow menu: closes itself, then runs the chosen action. */
const OptionSheet = ({ title, options, onClose }: { title: string; options: Option[]; onClose: () => void }) => (
  <Sheet title={title} onClose={onClose}>
    <div className="option-list">
      {options.map(({ label, Icon, run, danger }) => (
        <button key={label} type="button" className={`option-row${danger ? ' option-row--danger' : ''}`} onClick={() => { onClose(); run(); }}>
          <span className="option-row-icon"><Icon size={19} aria-hidden="true" /></span>
          <span className="option-row-body"><span className="option-row-label">{label}</span></span>
        </button>
      ))}
    </div>
  </Sheet>
);

export default OptionSheet;
